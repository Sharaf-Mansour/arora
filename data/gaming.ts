import { z } from "zod";
import { steam } from "./steam";
import replayData from "./replays.json";
import snapshot from "./gaming.json";
import { steamLibrary } from "./steam-library";
import librarySnapshot from "./steam-library.json";

const count = z.int().nonnegative();
const positive = z.int().positive();
const name = z.string().trim().min(1).max(100);
export const playerId = Number(BigInt(steam.id) - BigInt("76561197960265728"));

export const gamingRecord = z.object({
  asOf: z.iso.date(),
  steamId: z.literal(steam.id),
  dota: z.object({
    playerId: z.literal(playerId), wins: count, losses: count, kills: count, assists: count,
    heroesPlayed: positive,
    heroes: z.array(z.object({
      name, games: positive, wins: count,
    }).refine(hero => hero.wins <= hero.games)).length(5),
  }).refine(dota => dota.heroesPlayed >= dota.heroes.length &&
    dota.heroes.every((hero, index, heroes) => hero.games <= (heroes[index - 1]?.games ?? dota.wins + dota.losses)) &&
    new Set(dota.heroes.map(hero => hero.name)).size === dota.heroes.length,
    "Invalid list of most played heroes"),
});
export const gaming = {
  ...gamingRecord.parse(snapshot),
  library: steamLibrary.parse(librarySnapshot),
};
export type GamingRecord = typeof gaming;
export const libraryDotaHours = Number((gaming.library.games.find(game => game.id === 570)!.minutes / 60).toFixed(1));

const replay = z.object({
  year: z.int().min(2022), games: positive, newGames: count, achievements: count,
  rare: count, streak: positive.max(366), sessions: positive.optional(),
  top: z.array(z.object({ title: name, share: positive.max(100), sessions: positive })).length(3),
}).refine(row => row.rare <= row.achievements && row.newGames <= row.games &&
  row.top.reduce((sum, game) => sum + game.share, 0) <= 100 &&
  row.top.reduce((sum, game) => sum + game.sessions, 0) <= (row.sessions ?? Infinity));
export const replays = z.array(replay).min(1).refine(rows =>
  rows.every((row, index) => !index || row.year < rows[index - 1].year)).parse(replayData);
export type Replay = z.infer<typeof replay>;
