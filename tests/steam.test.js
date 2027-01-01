import { expect, spyOn, test } from "bun:test";
import { GET } from "../app/api/steam/route";
import { fetchSteamPresence, parseSteamProfile, steam } from "../data/steam";
import { libraryDotaHours } from "../data/gaming";
import { readShowcase } from "../scripts/refresh-steam";

const profile = (state, fields = "") => `<profile>
  <steamID64>${steam.id}</steamID64><privacyState>public</privacyState><visibilityState>3</visibilityState>
  <onlineState>${state}</onlineState>
  <summary><![CDATA[<onlineState>in-game</onlineState>]]></summary>
  <realname>Omit this</realname>${fields}
</profile>`;
const playing = "<inGameInfo><gameName><![CDATA[Game & Co.]]></gameName></inGameInfo>";
const game = (id, hours) => `<mostPlayedGame>
  <gameLink>https://steamcommunity.com/app/${id}</gameLink>
  <hoursPlayed>9.3</hoursPlayed><hoursOnRecord>${hours}</hoursOnRecord>
</mostPlayedGame>`;

test("Steam reads lifetime hours for app 570, independent of the current game or list order", () => {
  const games = `<mostPlayedGames>${game(12, 47)}${game(570, "26,109")}</mostPlayedGames>`;
  expect(parseSteamProfile(profile("offline", games + playing))).toEqual({
    state: "offline", detail: null, game: null, dotaHours: 26109,
  });
  expect(parseSteamProfile(profile("in-game", playing + game(1, 33)))).toEqual({
    state: "in-game", detail: null, game: "Game & Co.", dotaHours: null,
  });
  expect(parseSteamProfile(profile("in-game")).game).toBeNull();
  expect(parseSteamProfile(profile("online", game(570, "hidden"))).dotaHours).toBeNull();
  expect(parseSteamProfile(profile("online", "<stateMessage>Away</stateMessage>")).detail).toBe("Away");
});

test("Steam rejects mismatched accounts, nonpublic profiles, unknown states and malformed XML", () => {
  const valid = profile("online");
  for (const xml of [
    valid.replace(steam.id, "76561198000000000"), valid.replace("public", "private"),
    valid.replace(">3<", ">1<"), profile("unknown"), valid.slice(0, -10),
    "<!DOCTYPE profile>" + valid, "<html>Not available</html>",
  ]) expect(() => parseSteamProfile(xml)).toThrow();
});

test("presence uses a fixed public URL, no credentials and no page cache", async () => {
  const result = await fetchSteamPresence((url, options) => {
    expect(url).toBe("https://steamcommunity.com/id/zxdelta/?xml=1&l=english");
    expect(options.cache).toBe("no-store");
    expect(new Headers(options.headers).has("authorization")).toBe(false);
    return new Response(profile("online"));
  });
  expect(result.state).toBe("online");
  expect(new Date(result.checkedAt).getTime()).toBeGreaterThan(Date.now() - 5000);
  await expect(fetchSteamPresence(() => new Response(profile("online"), {
    headers: { date: new Date(0).toUTCString() },
  }))).rejects.toThrow("Stale");
});

test("the public route never substitutes offline for missing, private or failed responses", async () => {
  const request = spyOn(globalThis, "fetch");
  try {
    request.mockResolvedValueOnce(new Response(profile("in-game", playing)));
    const ok = await GET();
    expect(ok.headers.get("cache-control")).toContain("s-maxage=60");
    expect((await ok.json()).game).toBe("Game & Co.");
    for (const hours of ["26,109", "26,111.2", "27,012.7"]) {
      request.mockResolvedValueOnce(new Response(profile("offline", game(570, hours))));
      const status = await (await GET()).json();
      expect(status.dotaHours).toBe(Math.max(libraryDotaHours, Number(hours.replace(",", ""))));
      expect(status.state).toBe("offline");
    }
    request.mockResolvedValueOnce(new Response(null, { status: 429 }))
      .mockResolvedValueOnce(new Response(profile("offline").replace("public", "private")))
      .mockRejectedValueOnce(new Error("Connection unavailable"));
    for (let i = 0; i < 3; i++) {
      const unavailable = await GET();
      expect(await unavailable.json()).toBeNull();
      expect(unavailable.headers.get("cache-control")).toContain("s-maxage=15");
    }
  } finally {
    request.mockRestore();
  }
});

test("the snapshot uses the owner's level and never attributes another game's hours to Dota 2", async () => {
  const html = `
    <span class="friendPlayerLevelNum">12</span>
    <div class="profile_header"><div class="persona_level"><span class="friendPlayerLevelNum">131</span></div></div>
    <div class="profile_count_link"><a href="/games/?tab=all"><span class="profile_count_link_total"> 1,042 </span></a></div>
    <div class="profile_count_link"><a href="/badges/"><span class="profile_count_link_total">283</span></a></div>
    <div class="favoritegame_showcase">
      <div class="favorite_game_cap"><a href="https://steamcommunity.com/app/570">Dota 2</a></div>
      <div class="showcase_stat"><div class="value">26,109</div></div>
    </div>`;
  expect(await readShowcase(html)).toEqual({ level: 131, games: 1042, badges: 283, dotaHours: 26109 });
  expect((await readShowcase(html.replace("app/570", "app/7"))).dotaHours).toBeNull();
  await expect(readShowcase(html.replace("283", ""))).rejects.toThrow();
});
