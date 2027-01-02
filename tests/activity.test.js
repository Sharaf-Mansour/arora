import { expect, test } from "bun:test";
import { companyAccount, companyProfile, fetchCompanyProfile, parseContributions } from "../data/procare";
import savedCompany from "../data/procare.json";
import { library, replays } from "../data/gaming";
import { steam } from "../data/steam";
import { getPortfolio } from "../data/portfolio";
import { readChannel, uploadsPlaylist, withPublicUploads } from "../data/youtube";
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


test("the saved library and annual replays belong to this Steam profile", () => {
  expect(library.steamId).toBe(steam.id);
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
  const video = {
    contentId: 'gU6bg20lPcA',
    metadata: { lockupMetadataViewModel: {
      title: { content: 'Lord Arora 2027' },
      metadata: { contentMetadataViewModel: { metadataRows: [{ metadataParts: [{ accessibilityLabel: "1,042 views" }] }] } },
    } },
    contentImage: { thumbnailViewModel: { overlays: [
      { thumbnailBottomOverlayViewModel: { badges: [{ thumbnailBadgeViewModel: { text: '4:55' } }] } },
    ] } },
  };
  const data = {
    contents: { twoColumnBrowseResultsRenderer: { tabs: [{ tabRenderer: {
      selected: true, content: { richGridRenderer: { contents: [
        { richItemRenderer: { content: { lockupViewModel: video } } }, { continuationItemRenderer: {} },
      ] } },
    } }] } },
    metadata: { channelMetadataRenderer: { externalId: channelStats.channelId } },
    header: { pageHeaderRenderer: { content: { pageHeaderViewModel: {
      metadata: { contentMetadataViewModel: { metadataRows: [{ metadataParts: parts }] } },
    } } } },
  };
  const header = `<script>var ytInitialData = ${JSON.stringify(data)};</script>`;
  const date = "2027-01-01";
  expect(readChannel(header, date)).toEqual({
    channelId: channelStats.channelId, asOf: date, subscribers: 743, videos: 108,
    uploads: [{ id: video.contentId, title: 'Lord Arora 2027', duration: '4:55', views: 1042 }],
  });
  expect(readChannel(header.replace('1,042 views', '1K views'), date).uploads[0].views).toBeUndefined();
  for (const bad of [
    header.replace('4:55', 'live'), header.replace(video.contentId, 'invalid-id'),
    "", header.replace(channelStats.channelId, "another-channel"), header.replace("@SharafMansour", "@another"),
    header.replace("743", "1.2K"), header.replace("743", "7,4"), header.replace("108 videos", "1 video"),
  ]) expect(() => readChannel(bad, date)).toThrow();
});

test("the public uploads refresh checks playlist ownership, each credit and the recent tab", () => {
  const browseId = channelStats.channelId;
  const row = { id: "gU6bg20lPcA", title: "Lord Arora", duration: "4:55", views: 77 };
  const stats = { ...channelStats, uploads: [row] };
  function makeVideo(id, duration, author = browseId) {
    return { lockupViewModel: {
      contentId: id, contentType: "LOCKUP_CONTENT_TYPE_VIDEO",
      metadata: { lockupMetadataViewModel: {
        title: { content: row.title },
        metadata: { contentMetadataViewModel: { metadataRows: [
          { metadataParts: [{ text: { commandRuns: [{ onTap: { innertubeCommand: { browseEndpoint: { browseId: author } } } }] } }] },
          { metadataParts: [{ accessibilityLabel: "77 views" }] },
        ] } },
      } },
      contentImage: { thumbnailViewModel: { overlays: [
        { thumbnailBottomOverlayViewModel: { badges: [{ thumbnailBadgeViewModel: { text: duration } }] } },
      ] } },
    } };
  }
  const first = makeVideo(row.id, row.duration);
  const second = makeVideo("0t8gsTDkNvo", "1:15:07");
  const live = makeVideo("hFOU-b_sH_g", undefined);
  const page = (...contents) => `<script>var ytInitialData = ${JSON.stringify({
    header: { playlistHeaderRenderer: {
      playlistId: uploadsPlaylist, ownerEndpoint: { browseEndpoint: { browseId } }, numVideosText: { runs: [{ text: "3" }] },
    } },
    contents: { twoColumnBrowseResultsRenderer: { tabs: [{ tabRenderer: { content: { sectionListRenderer: {
      contents: [{ itemSectionRenderer: { contents } }],
    } } } }] } },
  })};</script>`;
  const html = page(first, second, live, { continuationItemViewModel: {} });
  const videos = withPublicUploads(stats, html).uploads;
  expect(videos).toEqual([row, { ...row, id: "0t8gsTDkNvo", duration: "1:15:07" }]);
  expect(withPublicUploads(stats, html.replace("77 views", "2.2 thousand views")).uploads[0].views).toBeUndefined();
  for (const invalid of [
    html.replace(uploadsPlaylist, "another playlist"), html.replace(browseId, "another channel"),
    page(first, second), page(first, second, makeVideo("2czs5jEQC7s", "0:31", "someone else")),
    page(first, first, live), page(first, makeVideo("broken", "0:55"), live),
    html.replace(row.duration, "2:05"), html.replace(row.id, "2czs5jEQC7s"),
  ]) expect(() => withPublicUploads(stats, invalid)).toThrow();
});
