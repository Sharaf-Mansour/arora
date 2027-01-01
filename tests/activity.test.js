import { expect, test } from "bun:test";
import { companyAccount, companyProfile, fetchCompanyProfile, parseContributions } from "../data/procare";
import savedCompany from "../data/procare.json";
import gaming from "../data/gaming.json";
import { gamingRecord, playerId, replays } from "../data/gaming";
import { readDota } from "../scripts/refresh-gaming";
import { steam } from "../data/steam";
import { getPortfolio } from "../data/portfolio";
import { readChannel } from "../data/youtube";
import channelStats from "../data/youtube.json";

const entries = Array.from({ length: 365 }, (_, index) => {
  const date = new Date(Date.UTC(2026, 0, 4 + index)).toISOString().slice(0, 10);
  const label = index === 0 ? "1,000 contributions" : index === 1 ? "1 contribution" : "No contributions";
  return `<td data-date="${date}" id="contribution-day-${index}"></td><tool-tip for="contribution-day-${index}">${label} on ${date}</tool-tip>`;
});
const html = `<div data-graph-url="/users/${companyAccount}/contributions">
  <h2 id="js-contribution-activity-description">1,001 contributions in the last year</h2>
  ${entries.reverse().join("")}</div>`;

test("the company calendar matches each tooltip to the correct day and account", async () => {
  const result = await fetchCompanyProfile(async (url, opts) => {
    expect(opts.cache).toBe("no-store");
    expect(new Headers(opts.headers).has("authorization")).toBe(false);
    if (url === "https://github.com/users/mmgalal2002/contributions") return new Response(html);
    expect(url).toStartWith("https://api.github.com/users/mmgalal2002/repos?");
    return Response.json([]);
  });
  expect(result.github.owner).toBe("mmgalal2002");
  expect(result.activity.start).toBe("2026-01-04");
  expect(result.activity.end).toBe("2027-01-03");
  expect(result.activity.total).toBe(1001);
  expect(result.activity.counts.slice(0, 3)).toEqual([1000, 1, 0]);
  expect(companyProfile.parse(savedCompany)).toEqual(savedCompany);
});

test("rejects incomplete, mismatched or corrupt public contribution data", () => {
  for (const broken of [
    html.replace(companyAccount, "Sharaf-Mansour"),
    html.replace("1,001", "1,002"),
    html.replace('for="contribution-day-23"', 'for="missing"'),
    html.replace('data-date="2026-01-06"', 'data-date="2026-01-07"'),
    html.replace(entries[20], ""),
    "",
  ]) expect(() => parseContributions(broken)).toThrow();
});


test("OpenDota checks the Steam account and match sample before accepting results", async () => {
  const player = `https://api.opendota.com/api/players/${playerId}`;
  await expect(readDota(url => {
    expect(url).toBe(player);
    return Response.json({ profile: { steamid: "0", account_id: playerId } });
  })).rejects.toThrow();
  await expect(readDota(url => {
    if (url === player) return Response.json({ profile: { steamid: steam.id, account_id: playerId } });
    if (url === player + "/wl") return Response.json({ win: 10, lose: 20 });
    if (url === player + "/totals") return Response.json([{ field: "kills", n: 29, sum: 70 }]);
    return Response.json([]);
  })).rejects.toThrow("Check match count");
});

test("the saved gaming profile keeps the right identity and replay years", () => {
  const record = gamingRecord.parse(gaming);
  expect(record.steamId).toBe(steam.id);
  expect(record.dota.playerId).toBe(126426749);
  const bad = structuredClone(gaming);
  bad.dota.heroes[0].wins = bad.dota.heroes[0].games + 1;
  expect(() => gamingRecord.parse(bad)).toThrow();
  expect(replays.map(row => row.year)).toContainValues([2026, 2025, 2024, 2023, 2022]);
});


test("profile decisions, company link and video project survive the offline fallback", async () => {
  const { profile, chapters, projects, github } = await getPortfolio(() => Promise.reject(new Error("offline")));
  expect(profile).not.toHaveProperty("location");
  expect(profile.gamer).not.toMatch(/professional|pro player/i);
  expect(chapters.at(-1).companyActivity).toBe(true);
  expect(chapters.at(-1).record).toContain("announced ProRad");
  expect(chapters.at(-1).links.some(link => link.label === "ProRad")).toBe(false);
  expect(github.owner).not.toBe(companyAccount);
  expect(profile.youtube.url).toBe("https://www.youtube.com/@SharafMansour");
  const starter = projects.find(project => project.repository === "Lyrics-music-video-maker");
  expect(profile.youtube.featured.some(video => starter.link === `https://www.youtube.com/watch?v=${video.id}`)).toBe(true);
});

test("YouTube refresh checks the channel ID, handle and precise counts", () => {
  const parts = [{ text: { content: "@SharafMansour" } }, { accessibilityLabel: "743 subscribers, 108 videos" }];
  const data = {
    metadata: { channelMetadataRenderer: { externalId: channelStats.channelId } },
    header: { pageHeaderRenderer: { content: { pageHeaderViewModel: {
      metadata: { contentMetadataViewModel: { metadataRows: [{ metadataParts: parts }] } },
    } } } },
  };
  const header = `<script>var ytInitialData = ${JSON.stringify(data)};</script>`;
  const date = "2027-01-01";
  expect(readChannel(header, date)).toEqual({ channelId: channelStats.channelId, asOf: date, subscribers: 743, videos: 108 });
  for (const bad of [
    "", header.replace(channelStats.channelId, "another-channel"), header.replace("@SharafMansour", "@another"),
    header.replace("743", "1.2K"), header.replace("743", "7,4"), header.replace("108 videos", "1 video"),
  ]) expect(() => readChannel(bad, date)).toThrow();
});
