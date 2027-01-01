import { writeFile } from "node:fs/promises";
import { fetchSteamPresence, steam, steamProfile } from "../data/steam";

// Steam exposes the level and collection counts only on the HTML profile.
// Read those during an explicit refresh, never for each presence check.
export async function readShowcase(html) {
  const counts = { level: "", games: "", badges: "", hours: "" };
  const rewriter = new HTMLRewriter();
  const fields = {
    level: ".profile_header .persona_level .friendPlayerLevelNum",
    games: '.profile_count_link a[href$="/games/?tab=all"] .profile_count_link_total',
    badges: '.profile_count_link a[href$="/badges/"] .profile_count_link_total',
    hours: ".favoritegame_showcase .showcase_stat .value",
  };
  for (const [key, selector] of Object.entries(fields)) {
    rewriter.on(selector, { text(chunk) { counts[key] += chunk.text; } });
  }
  let favorite;
  rewriter.on(".favorite_game_cap a", { element(link) { favorite = link.getAttribute("href"); } });
  await rewriter.transform(new Response(html)).text();
  function number(text) {
    const value = text.trim();
    if (!/^(?:\d{1,3}(?:,\d{3})+|\d+)$/.test(value)) throw new Error("Missing or invalid Steam count");
    return Number(value.replaceAll(",", ""));
  }
  return {
    level: number(counts.level), games: number(counts.games), badges: number(counts.badges),
    dotaHours: favorite === "https://steamcommunity.com/app/570" ? number(counts.hours) : null,
  };
}

async function refresh() {
  const [presence, response] = await Promise.all([
    fetchSteamPresence(),
    fetch(`${steam.url}/?l=english`, { signal: AbortSignal.timeout(10000) }),
  ]);
  if (!response.ok) throw new Error(`Steam returned ${response.status}`);
  const html = await response.text();
  if (!html.includes(`"steamid":"${steam.id}"`)) throw new Error("Steam account mismatch");
  const showcase = await readShowcase(html);
  if (showcase.dotaHours !== null && presence.dotaHours !== null && showcase.dotaHours !== presence.dotaHours) {
    throw new Error("Steam playtime differs between the profile and feed. Check before updating.");
  }
  const record = steamProfile.parse({
    ...steam, ...showcase, asOf: presence.checkedAt.slice(0, 10),
    dotaHours: showcase.dotaHours ?? presence.dotaHours,
  });
  await writeFile(new URL("../data/steam.json", import.meta.url), JSON.stringify(record, null, 2) + "\n");
  console.log(`${record.asOf} · Steam level ${record.level} · ${record.games} games · ${record.badges} badges · ${record.dotaHours} Dota 2 hours`);
}

if (import.meta.main) await refresh();
