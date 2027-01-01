import { z } from "zod";
import content from "./content.json";

const channel = content.profile.youtube;

export const channelStats = z.object({
  channelId: z.literal(channel.channelId),
  asOf: z.iso.date(),
  subscribers: z.int().nonnegative(),
  videos: z.int().min(channel.featured.length),
});

export function readChannel(html: string, asOf: string) {
  const match = html.match(/(?:var )?ytInitialData = (\{[\s\S]+?\});<\/script>/);
  if (!match) throw new Error("No public YouTube header found");
  const page = JSON.parse(match[1]);
  const channelId = page.metadata?.channelMetadataRenderer?.externalId;
  const header = page.header?.pageHeaderRenderer?.content?.pageHeaderViewModel;
  const metadata = header?.metadata?.contentMetadataViewModel;
  const parts = metadata?.metadataRows?.[0]?.metadataParts;
  if (parts?.[0]?.text?.content !== channel.url.split("/").at(-1)) throw new Error("Unexpected YouTube handle");
  // Do not convert an abbreviated subscriber count into a fabricated exact figure.
  const counts = parts[1]?.accessibilityLabel?.match(/^(\d{1,3}(?:,\d{3})*|\d+) subscribers?, (\d{1,3}(?:,\d{3})*|\d+) videos?$/);
  if (!counts) throw new Error("Review the public YouTube counts before refreshing");
  return channelStats.parse({
    channelId, asOf,
    subscribers: Number(counts[1].replaceAll(",", "")),
    videos: Number(counts[2].replaceAll(",", "")),
  });
}
