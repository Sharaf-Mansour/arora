import { z } from "zod";
import replayData from "./replays.json";
import { steamLibrary } from "./steam-library";
import librarySnapshot from "./steam-library.json";

export const library = steamLibrary.parse(librarySnapshot);
export const totalMinutes = library.games.reduce((sum, game) => sum + game.minutes, 0);

const count = z.int().nonnegative();
const positive = z.int().positive();
const name = z.string().trim().min(1).max(100);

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
