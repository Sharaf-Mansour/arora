import { z } from "zod";
import content from "./content.json";

const channel = content.profile.youtube;
const runningTime = /^(?:\d+:)?\d+:[0-5]\d$/;
export const uploadsPlaylist = "UUXVgRrbibLfvDFzSb0jroLw";

const upload = z.object({
  id: z.string().regex(/^[\w-]{11}$/),
  title: z.string().trim().min(1).max(200),
  duration: z.string().regex(runningTime),
  views: z.int().nonnegative().optional(),
});

export const channelStats = z.object({
  channelId: z.literal(channel.channelId),
  asOf: z.iso.date(),
  subscribers: z.int().nonnegative(),
  videos: z.int().min(channel.featured.length),
  uploads: z.array(upload).nonempty().refine(rows => new Set(rows.map(row => row.id)).size === rows.length),
});

type Badge = { thumbnailBadgeViewModel?: { text?: string } };
type Overlay = { thumbnailBottomOverlayViewModel?: { badges?: Badge[] } };
type MetadataPart = {
  accessibilityLabel?: string;
  text?: { commandRuns?: { onTap?: { innertubeCommand?: { browseEndpoint?: { browseId?: string } } } }[] };
};
type Video = {
  contentId?: string;
  contentType?: string;
  contentImage?: { thumbnailViewModel?: { overlays?: Overlay[] } };
  metadata?: { lockupMetadataViewModel?: {
    title?: { content?: string };
    metadata?: { contentMetadataViewModel?: { metadataRows?: { metadataParts?: MetadataPart[] }[] } };
  } };
};
type Item = { richItemRenderer?: { content?: { lockupViewModel?: Video } } };
type Tab = { tabRenderer?: { selected?: boolean; content?: { richGridRenderer?: { contents?: Item[] } } } };

// Both public pages use video lockups. The uploads playlist also lists
// a channel before the view count, so verify that attribution per video.
function readUpload(video?: Video, playlist = false) {
  if (!video) return [];
  const metadata = video.metadata?.lockupMetadataViewModel;
  const rows = metadata?.metadata?.contentMetadataViewModel?.metadataRows;
  if (playlist) {
    const owner = rows?.[0]?.metadataParts?.[0]?.text?.commandRuns?.[0]?.onTap?.innertubeCommand?.browseEndpoint?.browseId;
    if (owner !== channel.channelId || video.contentType !== "LOCKUP_CONTENT_TYPE_VIDEO") throw new Error("Unexpected upload owner or format");
  }
  const overlays = video.contentImage?.thumbnailViewModel?.overlays;
  const duration = overlays?.flatMap(layer => layer.thumbnailBottomOverlayViewModel?.badges ?? [])
    .map(badge => badge.thumbnailBadgeViewModel?.text).find(text => text && runningTime.test(text));
  if (!duration) return [];
  const label = rows?.[playlist ? 1 : 0]?.metadataParts?.[0]?.accessibilityLabel;
  const views = label?.match(/^(\d{1,3}(?:,\d{3})*|\d+) views?$/)?.[1];
  return [upload.parse({
    id: video.contentId, title: metadata?.title?.content, duration,
    ...(views && { views: Number(views.replaceAll(",", "")) }),
  })];
}

function publicPage(html: string) {
  const match = html.match(/(?:var )?ytInitialData = (\{[\s\S]+?\});<\/script>/);
  if (!match) throw new Error("No public YouTube header found");
  return JSON.parse(match[1]);
}

export function readChannel(html: string, asOf: string) {
  const page = publicPage(html);
  const channelId = page.metadata?.channelMetadataRenderer?.externalId;
  const header = page.header?.pageHeaderRenderer?.content?.pageHeaderViewModel;
  const metadata = header?.metadata?.contentMetadataViewModel;
  const parts = metadata?.metadataRows?.[0]?.metadataParts;
  if (parts?.[0]?.text?.content !== channel.url.split("/").at(-1)) throw new Error("Unexpected YouTube handle");
  // Do not convert an abbreviated subscriber count into a fabricated exact figure.
  const counts = parts[1]?.accessibilityLabel?.match(/^(\d{1,3}(?:,\d{3})*|\d+) subscribers?, (\d{1,3}(?:,\d{3})*|\d+) videos?$/);
  if (!counts) throw new Error("Review the public YouTube counts before refreshing");
  const tabs: Tab[] | undefined = page.contents?.twoColumnBrowseResultsRenderer?.tabs;
  const grid = tabs?.find(tab => tab.tabRenderer?.selected)?.tabRenderer?.content?.richGridRenderer;
  const uploads = grid?.contents?.flatMap(item => readUpload(item.richItemRenderer?.content?.lockupViewModel));
  if (!uploads?.length) throw new Error("No videos found on the public Videos tab");
  return channelStats.parse({
    channelId, asOf, uploads,
    subscribers: Number(counts[1].replaceAll(",", "")),
    videos: Number(counts[2].replaceAll(",", "")),
  });
}

// Keep the public header as the source of the channel total. The playlist
// includes Shorts and may contain streams without a recorded duration.
export function withPublicUploads(stats: z.infer<typeof channelStats>, html: string) {
  const page = publicPage(html);
  const header = page.header?.playlistHeaderRenderer;
  if (header?.playlistId !== uploadsPlaylist || header.ownerEndpoint?.browseEndpoint?.browseId !== channel.channelId) {
    throw new Error("Unexpected YouTube uploads playlist");
  }
  const sections = page.contents?.twoColumnBrowseResultsRenderer?.tabs?.[0]?.tabRenderer?.content?.sectionListRenderer?.contents;
  const rows: { lockupViewModel?: Video }[] = sections?.[0]?.itemSectionRenderer?.contents ?? [];
  const videos = rows.flatMap(row => row.lockupViewModel ?? []);
  const count = header.numVideosText?.runs?.[0]?.text;
  if (!/^\d+(?:,\d{3})*$/.test(count) || videos.length < Math.min(100, Number(count.replaceAll(",", "")))) {
    throw new Error("Incomplete public uploads page");
  }
  const uploads = videos.flatMap(video => readUpload(video, true));
  if (stats.uploads.some(item => !uploads.some(row => row.id === item.id && row.duration === item.duration))) {
    throw new Error("YouTube uploads disagree with the Videos tab");
  }
  return channelStats.parse({ ...stats, uploads });
}
