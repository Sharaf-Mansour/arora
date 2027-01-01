import { DOMParser, onWarningStopParsing, type Element } from "@xmldom/xmldom";
import { z } from "zod";
import snapshot from "./steam.json";

const count = z.int().nonnegative();
export const steamProfile = z.object({
  url: z.string().regex(/^https:\/\/steamcommunity\.com\/id\/[\w-]+$/),
  id: z.string().regex(/^\d{17}$/),
  memberSince: z.iso.date(),
  asOf: z.iso.date(),
  dotaHours: count,
  level: count,
  games: count,
  badges: count,
});
export const steam = steamProfile.parse(snapshot);

function field(element: Element, name: string) {
  return Array.from(element.children).find(child => child.tagName === name)?.textContent?.trim();
}

export function parseSteamProfile(xml: string) {
  if (xml.length > 512_000 || /<!DOCTYPE/i.test(xml)) throw new Error("Unexpected Steam document");
  const parser = new DOMParser({ onError: onWarningStopParsing });
  const profile = parser.parseFromString(xml, "application/xml").documentElement;
  // Only read top-level fields from the public account behind the supplied vanity URL.
  if (profile?.tagName !== "profile" || field(profile, "steamID64") !== steam.id ||
      field(profile, "privacyState") !== "public" || field(profile, "visibilityState") !== "3") {
    throw new Error("Public Steam profile unavailable");
  }

  const state = z.enum(["offline", "online", "in-game"]).parse(field(profile, "onlineState"));
  const message = field(profile, "stateMessage");
  const detail = state === "online" && (message === "Away" || message === "Busy" || message === "Snooze")
    ? message : null;
  const playing = profile.getElementsByTagName("inGameInfo").item(0);
  const game = state === "in-game" && playing ? field(playing, "gameName")?.slice(0, 120) || null : null;
  const dota = Array.from(profile.getElementsByTagName("mostPlayedGame")).find(
    item => field(item, "gameLink") === "https://steamcommunity.com/app/570",
  );
  const hours = dota && field(dota, "hoursOnRecord");
  const dotaHours = hours && /^(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?$/.test(hours)
    ? Math.floor(Number(hours.replaceAll(",", ""))) : null;
  return { state, detail, game, dotaHours };
}

export async function fetchSteamPresence(request = fetch) {
  const response = await request(`${steam.url}/?xml=1&l=english`, {
    cache: "no-store",
    signal: AbortSignal.timeout(5000),
    headers: { Accept: "application/xml, text/xml", "User-Agent": "arora-portfolio" },
  });
  if (!response.ok) throw new Error(`Steam returned ${response.status}`);
  const profile = parseSteamProfile(await response.text());
  const checkedAt = new Date(response.headers.get("date") ?? Date.now());
  if (Math.abs(Date.now() - checkedAt.getTime()) > 120_000) throw new Error("Stale Steam data");
  return { ...profile, checkedAt: checkedAt.toISOString() };
}

export type SteamPresence = Awaited<ReturnType<typeof fetchSteamPresence>>;
