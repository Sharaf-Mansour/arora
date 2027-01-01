import { z } from "zod";
import { fetchInventory, inventory } from "./github";

export const companyAccount = "mmgalal2002";
const dayMs = 86_400_000;
const activity = z.object({
  start: z.iso.date(),
  end: z.iso.date(),
  total: z.int().nonnegative(),
  counts: z.array(z.int().nonnegative()).min(365).max(372),
}).refine(({ counts, start, end, total }) =>
  new Date(start).getUTCDay() === 0 &&
  Date.parse(end) - Date.parse(start) === (counts.length - 1) * dayMs &&
  counts.reduce((sum, value) => sum + value, 0) === total, "Incomplete GitHub contribution calendar");

export const companyProfile = z.object({
  github: inventory.refine(value => value.owner === companyAccount),
  activity,
});
export type CompanyProfile = z.infer<typeof companyProfile>;

// GitHub's public calendar includes the partial weeks at the ends of the year.
// Pair each day with its accessible tooltip, then verify the displayed total.
export function parseContributions(html: string) {
  if (!html.includes(`data-graph-url="/users/${companyAccount}/contributions"`)) {
    throw new Error("Unexpected GitHub account");
  }
  const heading = html.match(/id="js-contribution-activity-description"[^>]*>\s*([\d,]+)\s+contributions?\s+in the last year/i);
  if (!heading) throw new Error("Missing GitHub contribution total");
  const countsById = new Map<string, number>();
  for (const [, id, value] of html.matchAll(/<tool-tip\b[^>]*\bfor="(contribution-day-[^"]+)"[^>]*>\s*(No|[\d,]+) contributions? on /gi)) {
    countsById.set(id, value === "No" ? 0 : Number(value.replaceAll(",", "")));
  }
  const days = Array.from(html.matchAll(/<td\b[^>]*data-date="([\d-]+)"[^>]*id="(contribution-day-[^"]+)"/g),
    ([, date, id]) => ({ date, count: countsById.get(id) })).sort((a, b) => a.date.localeCompare(b.date));
  if (days.some(({ date }, i) => Date.parse(date) !== Date.parse(days[0].date) + i * dayMs)) {
    throw new Error("Nonconsecutive dates in GitHub calendar");
  }
  return activity.parse({
    start: days[0]?.date, end: days.at(-1)?.date,
    total: Number(heading[1].replaceAll(",", "")), counts: days.map(day => day.count),
  });
}

export async function fetchCompanyProfile(request = fetch) {
  const [github, calendar] = await Promise.all([
    fetchInventory(companyAccount, request),
    request(`https://github.com/users/${companyAccount}/contributions`, {
      cache: "no-store", signal: AbortSignal.timeout(8000),
      headers: { "Accept-Language": "en-US", "User-Agent": "arora-portfolio" },
    }),
  ]);
  if (!calendar.ok) throw new Error(`GitHub calendar returned ${calendar.status}`);
  return companyProfile.parse({ github, activity: parseContributions(await calendar.text()) });
}
