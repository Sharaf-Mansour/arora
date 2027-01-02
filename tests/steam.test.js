import { expect, spyOn, test } from "bun:test";
import { GET } from "../app/api/steam/route";
import { fetchSteamPresence, parseSteamProfile, steam } from "../data/steam";
import { readShowcase } from "../scripts/refresh-steam";

const profile = (state, fields = "") => `<profile>
  <steamID64>${steam.id}</steamID64><privacyState>public</privacyState><visibilityState>3</visibilityState>
  <onlineState>${state}</onlineState>
  <summary><![CDATA[<onlineState>in-game</onlineState>]]></summary>
  <realname>Omit this</realname>${fields}
</profile>`;
const playing = "<inGameInfo><gameName><![CDATA[Game & Co.]]></gameName></inGameInfo>";
test("Steam status returns only presence and the currently running game", () => {
  const unrelated = "<mostPlayedGames><mostPlayedGame><hoursOnRecord>42</hoursOnRecord></mostPlayedGame></mostPlayedGames>";
  expect(parseSteamProfile(profile("offline", unrelated + playing))).toEqual({
    state: "offline", detail: null, game: null,
  });
  expect(parseSteamProfile(profile("in-game", playing))).toEqual({
    state: "in-game", detail: null, game: "Game & Co.",
  });
  expect(parseSteamProfile(profile("in-game")).game).toBeNull();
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
    expect(ok.headers.get("x-robots-tag")).toBe("noindex");
    expect((await ok.json()).game).toBe("Game & Co.");
    request.mockResolvedValueOnce(new Response(profile("offline")));
    const status = await (await GET()).json();
    expect(Object.keys(status).sort()).toEqual(["checkedAt", "detail", "game", "state"]);
    expect(status.state).toBe("offline");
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

test("Steam refresh uses only the owner's public level and collection counts", async () => {
  const html = `
    <span class="friendPlayerLevelNum">12</span>
    <div class="profile_header"><div class="persona_level"><span class="friendPlayerLevelNum">131</span></div></div>
    <div class="profile_count_link"><a href="/games/?tab=all"><span class="profile_count_link_total"> 1,042 </span></a></div>
    <div class="profile_count_link"><a href="/badges/"><span class="profile_count_link_total">283</span></a></div>
    <div class="favoritegame_showcase">unrelated</div>`;
  expect(await readShowcase(html)).toEqual({ level: 131, games: 1042, badges: 283 });
  await expect(readShowcase(html.replace("283", ""))).rejects.toThrow();
});
