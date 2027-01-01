import { writeFile } from "node:fs/promises";
import content from "../data/content.json";
import { readChannel } from "../data/youtube";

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
  const page = await get(channel.url + "/videos?hl=en");
  const asOf = new Date(page.headers.get("date") ?? Date.now()).toISOString().slice(0, 10);
  const stats = readChannel(await page.text(), asOf);
  for (const video of channel.featured) {
    const link = encodeURIComponent("https://www.youtube.com/watch?v=" + video.id);
    const response = await get("https://www.youtube.com/oembed?format=json&url=" + link);
    const metadata = await response.json();
    if (metadata.author_url !== channel.url) throw new Error(`Check the channel for ${video.id}`);
  }
  await writeFile(new URL("../data/youtube.json", import.meta.url), JSON.stringify(stats, null, 2) + "\n");
  console.log(`${stats.asOf} · ${stats.subscribers} subscribers · ${stats.videos} videos · ${channel.featured.length} credits verified`);
}

refresh().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
