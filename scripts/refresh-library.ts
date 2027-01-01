import { writeFile } from "node:fs/promises";
import { z } from "zod";
import { steam } from "../data/steam";
import { steamLibrary } from "../data/steam-library";

const ownedGames = z.object({
  response: z.object({
    game_count: z.int().positive(),
    games: z.array(z.object({
      appid: z.int().positive(),
      name: z.string().optional(),
      playtime_forever: z.int().nonnegative(),
      playtime_disconnected: z.int().nonnegative().optional().default(0),
      is_private: z.boolean().optional(),
    })),
  }),
});

export async function getOwnedGames(key: string | undefined, request = fetch) {
  const token = key?.trim();
  if (!token) throw new Error("Set STEAM_WEB_API_KEY in the ignored .env.local file to refresh the library.");
  const url = new URL("https://api.steampowered.com/IPlayerService/GetOwnedGames/v1/");
  url.search = new URLSearchParams({
    steamid: steam.id, include_appinfo: "1", include_played_free_games: "1",
    include_free_sub: "1", skip_unvetted_apps: "0", language: "english", format: "json",
  }).toString();
  // This local command is the only consumer of the key. Never include it in a
  // URL or log the response body or an exception carrying the request headers.
  let response: Response;
  try {
    response = await request(url.toString(), {
      headers: { "x-webapi-key": token, Accept: "application/json" },
      redirect: "error", cache: "no-store", signal: AbortSignal.timeout(20000),
    });
  } catch {
    throw new Error("Steam library request failed. Check connectivity and try again.");
  }
  if (!response.ok) throw new Error(`Steam GetOwnedGames returned HTTP ${response.status}. Check the local key and Steam access.`);
  const parsed = ownedGames.safeParse(await response.json().catch(() => null));
  if (!parsed.success) throw new Error("Steam returned a hidden or invalid library. The last snapshot was kept.");
  const { games, game_count } = parsed.data.response;
  if (game_count !== games.length || new Set(games.map(game => game.appid)).size !== game_count) {
    throw new Error("Incomplete or duplicate Steam library results. The last snapshot was kept.");
  }
  return games.filter(game => !game.is_private);
}

export function prepareLibrary(rows: Awaited<ReturnType<typeof getOwnedGames>>, asOf: string) {
  // The Steam library includes disconnected minutes in Total Played. Comparing
  // the six owner-supplied titles confirmed this, including Dota 2 and CS2.
  const games = rows.map(row => ({
    id: row.appid, title: row.name, minutes: row.playtime_forever + row.playtime_disconnected,
  })).filter(game => game.minutes > 0);
  return steamLibrary.parse({ steamId: steam.id, asOf, source: "api", games });
}

async function refresh() {
  const rows = await getOwnedGames(process.env.STEAM_WEB_API_KEY);
  const library = prepareLibrary(rows, new Date().toISOString().slice(0, 10));
  const minutes = library.games.reduce((sum, game) => sum + game.minutes, 0);
  console.log(`${library.asOf} · ${library.games.length} played Steam titles · ${Math.round(minutes / 6) / 10} hours`);
  if (process.argv.includes("--check")) return;
  const lines = library.games.map(game => JSON.stringify(game)).join(",\n    ");
  const json = `{\n  "steamId": "${library.steamId}",\n  "asOf": "${library.asOf}",\n  "source": "api",\n  "games": [\n    ${lines}\n  ]\n}\n`;
  await writeFile(new URL("../data/steam-library.json", import.meta.url), json);
}

if (import.meta.main) refresh().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
