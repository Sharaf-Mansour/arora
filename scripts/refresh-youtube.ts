import { writeFile } from "node:fs/promises";
import content from "../data/content.json";
import { readChannel, uploadsPlaylist, withPublicUploads } from "../data/youtube";

const channel = content.profile.youtube;

async function get(url: string) {
  const response = await fetch(url, {
    signal: AbortSignal.timeout(15000),
    headers: { "Accept-Language": "en-US,en;q=0.9" },
  });
  if (!response.ok) throw new Error(`${url} returned ${response.status}`);
  return response;
}

async function refresh() {
  const [page, playlist] = await Promise.all([
    get(channel.url + "/videos?hl=en"),
    get("https://www.youtube.com/playlist?list=" + uploadsPlaylist + "&hl=en"),
  ]);
  const asOf = new Date(page.headers.get("date") ?? Date.now()).toISOString().slice(0, 10);
  const stats = withPublicUploads(readChannel(await page.text(), asOf), await playlist.text());
  for (const video of channel.featured) {
    const link = encodeURIComponent("https://www.youtube.com/watch?v=" + video.id);
    const response = await get("https://www.youtube.com/oembed?format=json&url=" + link);
    const metadata = await response.json();
    if (metadata.author_url !== channel.url) throw new Error(`Check the channel for ${video.id}`);
    const upload = stats.uploads.find(row => row.id === video.id);
    if (upload && upload.duration !== video.duration) throw new Error(`Check the running time for ${video.id}`);
  }
  await writeFile(new URL("../data/youtube.json", import.meta.url), JSON.stringify(stats, null, 2) + "\n");
  console.log(`${stats.asOf} · ${stats.subscribers} subscribers · ${stats.videos} videos · ${stats.uploads.length} searchable · ${channel.featured.length} credits verified`);
}

refresh().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
