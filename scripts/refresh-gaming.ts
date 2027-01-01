import { writeFile } from "node:fs/promises";
import { z } from "zod";
import { gamingRecord, playerId } from "../data/gaming";
import { steam } from "../data/steam";

async function get(url: string, request: typeof fetch) {
  const response = await request(url, { signal: AbortSignal.timeout(15000) });
  if (!response.ok) throw new Error(`${url} returned ${response.status}`);
  return response;
}

const count = z.int().nonnegative();
export async function readDota(request = fetch) {
  const api = "https://api.opendota.com/api";
  const player = `${api}/players/${playerId}`;
  const json = async (url: string) => (await get(url, request)).json();
  const account = await json(player);
  z.object({ profile: z.object({ steamid: z.literal(steam.id), account_id: z.literal(playerId) }) }).parse(account);
  const [record, totals, played, roster] = await Promise.all([
    json(player + "/wl"), json(player + "/totals"), json(player + "/heroes"), json(api + "/heroes"),
  ]);
  const { win, lose } = z.object({ win: count, lose: count }).parse(record);
  const fields = z.array(z.object({ field: z.string(), n: count, sum: z.number() })).parse(totals);
  function sum(key: string) {
    const field = fields.find(field => field.field === key);
    if (field?.n !== win + lose) throw new Error(`Check match count for ${key}`);
    return field.sum;
  }
  const names = new Map(z.array(z.object({ id: count, localized_name: z.string() })).parse(roster)
    .map(hero => [hero.id, hero.localized_name]));
  const heroes = z.array(z.object({ hero_id: count, games: count, win: count })).parse(played)
    .filter(hero => hero.games > 0).sort((a, b) => b.games - a.games);
  return {
    playerId, wins: win, losses: lose, kills: sum("kills"), assists: sum("assists"), heroesPlayed: heroes.length,
    heroes: heroes.slice(0, 5).map(hero => ({ name: names.get(hero.hero_id), games: hero.games, wins: hero.win })),
  };
}

export async function refreshGaming(request = fetch) {
  return gamingRecord.parse({
    steamId: steam.id, asOf: new Date().toISOString().slice(0, 10), dota: await readDota(request),
  });
}

async function save() {
  const data = await refreshGaming();
  await writeFile(new URL("../data/gaming.json", import.meta.url), JSON.stringify(data, null, 2) + "\n");
  console.log(`${data.asOf} · ${data.dota.wins} wins on OpenDota`);
}

if (import.meta.main) save().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
