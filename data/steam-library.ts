import { z } from "zod";
import { steam } from "./steam";

const title = z.string().trim().min(1).max(300);
const entry = z.object({ id: z.int().positive(), title, minutes: z.int().positive() });

export const steamLibrary = z.object({
  steamId: z.literal(steam.id),
  asOf: z.iso.date(),
  source: z.enum(["capture", "api"]),
  games: z.array(entry).nonempty()
    .refine(rows => new Set(rows.map(game => game.id)).size === rows.length, "Duplicate Steam app")
    .refine(rows => rows.some(game => game.id === 570), "Missing Dota 2 library entry")
    // Sort the exact durations before formatting hours. Stable sorting preserves Steam's order for ties.
    .transform(rows => rows.sort((a, b) => b.minutes - a.minutes)),
});
export type SteamLibrary = z.infer<typeof steamLibrary>;
