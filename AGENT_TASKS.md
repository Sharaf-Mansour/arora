# ARORA agent tasks

## Search visibility · January 2, 2027

- [x] Add [career](https://lord.inovext.co.uk/career), [projects](https://lord.inovext.co.uk/projects) and 16 linked case studies with public source checks, readable HTML, technical examples and individual social previews. Preserve the homepage intro, gallery dialogs, archived labels and profile privacy decisions.
- [x] Verify the production domain override and preview indexing settings. All 19 pages in a simulated Vercel preview had `noindex, nofollow` and used the production hostname. Check tracking parameters on the homepage, career, projects and CVBuilder with Googlebot, Bingbot, Twitterbot and Facebook crawler user agents.
- [x] Run TypeScript, 33 tests with 386 assertions, production build `gihlsE0sgB2SVzv5jj28R` and [the HTTP audit](scripts/check-seo.js). The local build used the saved inventory. An independent live GitHub check found all 16 studies among 130 public repositories. Verify 19 reachable pages, 17 distinct social images, a square icon, sitemap, crawler rules, missing project responses and the Steam `noindex` header.
- [x] Check the reading pages for horizontal overflow on phones and tablets. Verify the gallery dialog, switching projects, full-page links, keyboard focus restoration, terminal and navigation menu. Confirm that the new section headings fit at 320 pixels.
- [x] Pin [the public domain](https://lord.inovext.co.uk/) and associate Sharaf Mansour with Lord Arora. Check the site live, then build locally with conflicting host settings. Both crawls found the same author on 19 pages and verified 17 social images. The updated suite passed 34 tests with 402 assertions.

The [release notes](README.md#search-and-social-previews) cover the domain and post-deployment checks. Sharaf handles deployment.

## Navigation and intro · January 2, 2027

- [x] Use one [destination list](data/realms.ts) for the header, side rail and numbered menu. Restore Monument and Mind to the header. Give Steam Replay a separate link and active state within chapter 09.
- [x] Make the full menu available on desktop and mobile. Add shortcuts to Public repositories and Laboratory. Follow all 12 links on each of the three navigation surfaces, check header spacing through 2,048 pixels and open both shortcuts at 320 × 568.
- [x] Play the [opening](components/cinematic/opening-script.ts) on each full load and refresh. Remove the 30-day cookie check and writer. Align bookmarked sections behind the intro, including YouTube after switching Steam views. Preserve reduced motion, Skip intro, Escape and manual replay.
- [x] Add [navigation and intro tests](tests/navigation.test.js). All 28 tests passed with 271 assertions. TypeScript and local production build `qMa2Em-MFzyajOyq7wl8i` passed. Check the compiled script on the homepage and all 12 bookmarks with both motion preferences.
- [x] Verify repeated homepage playback, the YouTube console command and direct refreshes. The homepage, throne artwork and Steam status returned HTTP 200 after clearing the generated compiler cache. The final browser check loaded the throne texture and showed the existing Three.js clock deprecation warning.

The [local preview](http://127.0.0.1:3147/#youtube) is ready. About 152 MiB remained free on the project drive. [Sharaf handles deployment](HUMAN_TASKS.md).

## Search and interactive charts · January 1, 2027

- [x] Make [ARORA OS](components/terminal/arora-os.tsx) find Steam titles by name or app ID, annual Replays by year and YouTube videos by either title or category. Keep the original playtime rank and avoid duplicate videos.
- [x] Expand the [screening room](components/sections/channel.tsx) from 30 to 99 searchable uploads. Cross-check the [public playlist](https://www.youtube.com/playlist?list=UUXVgRrbibLfvDFzSb0jroLw) with the [Videos tab](https://www.youtube.com/@SharafMansour/videos). The first 100 entries all credit Sharaf’s channel. Exclude the stream with no duration. Keep YouTube’s channel total of 108 separate from the gallery count. Verify six featured credits with oEmbed.
- [x] Add search, keyboard navigation and four upload sort orders. Limit reel acceleration on jumps across the archive. Check all 99 rows for overflow at 320, 802 and 1,280 pixels.
- [x] Compare the [annual Steam records](components/sections/game-records.tsx) by games, achievements and longest streak. Keep the top three and remaining share tied to the selected year. Link titles with a unique library match to lifetime hours.
- [x] Draw the company’s daily totals as an [interactive 3D graph](components/three/contribution-landscape.tsx) with a keyboard-accessible calendar fallback.
- [x] Run all 24 tests with 227 assertions, TypeScript and the local production build. Build `d6OI0sV9_WVidB0o97y-a` passed. The homepage and Steam status returned HTTP 200 after the compiler cache was cleared. No local Steam credential was found in the project files or production bundles.
- [x] Verify the desktop and phone menus, reduced motion, the company peak day, first and last dates, 3D picking and calendar controls. Check that ARORA OS lands on the selected search result, including Steam rank 634 and YouTube upload 32. Follow Bridge Constructor Portal from the 2023 Replay to rank 42, and use Back to return to 2023.
- [x] Test the throne on High and Ultra locally and restore automatic graphics. No browser errors appeared. React Three Fiber still reports the existing Three.js clock deprecation warning.

The [preview](http://127.0.0.1:3147/#youtube) is local. About 157 MiB remained on the project drive after clearing the ignored Turbopack compiler cache. The [human checklist](HUMAN_TASKS.md) has no pending decisions.

## ProCare, Steam and YouTube redesign · January 1, 2027

Starting revision `8ca8b54`. The [human checklist](HUMAN_TASKS.md) records Sharaf’s updated requests. This revision replaces the earlier review-based ranking, match statistics and three-thumbnail gallery.

- [x] Add ProCare, Steam and YouTube to the [realm index](data/realms.ts), primary navigation, side rail and phone menu. Add direct Replay links. Surface `procare`, `steam`, `replay` and `youtube` at the top of [ARORA OS](components/terminal/arora-os.tsx).
- [x] Add [three original paintings](ARTWORK.md) and [interactive 3D models](components/three/instruments.tsx). The ProCare atom responds to contributions, the hourglass dial follows the Replay year and the projector reels respond to video selection. Check that hidden scenes stop and the controls work with motion reduced.
- [x] Keep [ProCare’s timeline](components/sections/company-activity.tsx) separate from personal work. The company’s 370-day public graph sums to 17,215 contributions. Confirm eight public repository links, peak-day selection and daily controls.
- [x] Remove the separate Dota 2 match panel, data, refresh script and command references. Use Steam for live status and [lifetime hours](data/steam-library.json). The library contains 658 played titles totaling 2,752,162 minutes or 45,869.4 hours. The ranked list includes software and excludes private titles. Keep the five [Steam Replay years](data/replays.json) separate from lifetime totals.
- [x] Check all six titles and hours against Sharaf’s Steam screenshot. Test search, tie order, disconnected time, pagination, malformed data and rejected requests. The [local refresh script](scripts/refresh-library.ts) reads the key from the ignored environment. Exclude local environment files from Git and Vercel.
- [x] Verify six featured video credits and fetch 30 recent uploads with [the YouTube refresh](scripts/refresh-youtube.ts). The [public snapshot](data/youtube.json) shows 744 subscribers and 108 videos. Test the playlist switch, previous and next controls, wraparound, external watch destinations and the matching Cinematic Video Starter case study.
- [x] Verify local production build `vPQc-bWXwGCHBUxTe5Odb` with Bun 1.5.0 and Next.js 16.5.3. TypeScript and 19 tests with 162 assertions passed. The homepage and Steam endpoint returned HTTP 200. The final clean build completed without the earlier Turbopack cache warning. A scan of 313 project and production files found no copy of the local Steam key.
- [x] Check the original throne, new destinations, console, linked project, library search, Steam Replay, company calendar, YouTube controls and motion settings in the local browser. At 320 pixels, the first four console rows fit without scrolling. Tested layouts through 1,681 pixels. No browser errors appeared. The existing Three.js clock deprecation warning remains.

The [local preview](http://127.0.0.1:3147/#youtube) uses port 3147. The project drive had about 116 MiB free after the build. Only generated Turbopack caches in this project were cleared. Deployment remains with Sharaf.

## Steam playtime order · January 1, 2027

- [x] Correct the prior review-based list using Sharaf’s six Total Played rows. The later [Steam library](data/steam-library.json) refresh supersedes the separate review list from local build `1Y0u54Ur5svPsNkq9E4Kq`. The screenshot values remain covered by [regression tests](tests/steam-library.test.js).

## Portfolio review and public activity · January 1, 2027

Starting revision `08829f0`. The first four decisions are in the history through `65d6b72`. The remaining work builds on that revision. See [Sharaf’s decisions](HUMAN_TASKS.md).

- [x] Keep personal location off the site, as requested in chat. The profile, terminal and structured data already omit a personal base.
- [x] Add the ProRad announcement to the ProCare record in [content](data/content.json) with a source link. Keep it separate from launched products.
- [x] Revise the Gamer introduction to focus on play and highlights without claiming a player title.
- [x] Rank the gallery and public search by GitHub stars, breaking ties by recent pushes. Include the original archived exam project alongside its successor. The [inventory](data/github.json) includes forks, while the gallery shows originals. All 16 case studies remain available.
- [x] Record Sharaf’s approval of the local portfolio in [human tasks](HUMAN_TASKS.md) for decision 5. Leave the reviewed design and public content as approved.
- [x] Record decision 6 in [human tasks](HUMAN_TASKS.md). Sharaf requested a local build and will handle deployment. No Vercel preview or production deployment is in scope.
- [x] Match [ProCare Experts](https://github.com/mmgalal2002) to the supplied screenshot and [company site](https://www.procare.expert/). Verify the [public graph](https://github.com/users/mmgalal2002/contributions) against its daily counts. Show the account separately with [eight public repositories](data/procare.json), including three forks.
- [x] Compare the initial gaming records with the supplied Steam profile. The redesign above retains [Steam Replay](data/replays.json) and replaces the earlier match and review panels.
- [x] Verify [Sharaf Mansour on YouTube](https://www.youtube.com/@SharafMansour) against the [channel feed](https://www.youtube.com/feeds/videos.xml?channel_id=UCXVgRrbibLfvDFzSb0jroLw). Feature [Lord Arora 2027](https://www.youtube.com/watch?v=gU6bg20lPcA), [Zeus vs. Void](https://www.youtube.com/watch?v=mTFgKxRsZE8) and [PlasticDash](https://www.youtube.com/watch?v=0t8gsTDkNvo). Add YouTube to the profile metadata, contact links and video starter case study.
- [x] Check the revised data, production build, desktop layout, mobile layout and interactions. Local build `buC_gqED8TZUXr5F1nXYn` ran under Bun 1.5.0 on port 3147. Verify the 16 structured project records, four profile links, company profile, social image, Steam status, leading gallery cards, archive link, calendar day selector, eight company links, five Replay years, hero results, review hours and three video thumbnails at desktop and phone widths. Widths checked include 1280, 390 and 320 pixels.
- [x] Add the [YouTube refresh](scripts/refresh-youtube.ts) to verify the channel ID and all three video credits before writing the [dated counts](data/youtube.json). The figures and video selection match the reviewed version. Document the five manual refresh commands in [README](README.md#content-updates).
- [x] Select High and Ultra in the local production preview and verify the WebGL throne renders in each setting. No browser errors appeared. Three.js reported a deprecation warning for `THREE.Clock`.
- [x] Verify local production build `gBpa12gy8wQSBO3aPdS3s` using Bun 1.5.0 and Next.js 16.5.3. Frozen installation, TypeScript, 17 tests with 139 assertions and `bun run build` passed. Compared with the approved build, the server-rendered text, 79 links, eight image sources, 24 metadata elements and JSON-LD matched. The homepage and Steam endpoint returned HTTP 200. The endpoint reported offline and 26,109 Dota 2 hours at 08:31 UTC. Tested `games`, `youtube` and `procare` from the terminal and verified all three thumbnails loaded.

### Public activity sources checked January 1

- GitHub’s year view for the company account covered December 28, 2025 through January 1, 2027. The 370 daily counts added up to 17,215 contributions across 328 active days. The longest run was 39 days. June 15 reached 548. [GitHub counts multiple kinds of contributions](https://docs.github.com/en/account-and-profile/reference/profile-contributions-reference), which can include anonymized private activity. Only public repositories appear by name.
- The two [Steam review pages](https://steamcommunity.com/id/zxdelta/recommended/?l=english) provide lifetime hours for 11 titles. These cover a subset of the library. The five annual [Steam Replay reports](https://store.steampowered.com/yearinreview/76561198086692477/2026) give sessions and percentages of time. The 2026 profile showcase gives the total of 1,194 sessions.
- The earlier [YouTube header](https://www.youtube.com/@SharafMansour/videos) showed 743 subscribers and 108 videos. The [dated counts](data/youtube.json) are separate from the video selections in [content](data/content.json).

## Public portfolio refresh · December 31, 2026 – January 1, 2027

- [x] Compare the profile with LinkedIn Experience, Education, Projects, certificates and dated posts. Check the current ProCare site and its three linked product guides.
- [x] Enumerate both pages of the unauthenticated GitHub repository list. Cross-check 130 public repositories against the profile API, including 49 forks and one archived project.
- [x] Correct the ProCare title in the timeline, profile, terminal, page description, and structured data. Add the consultancy and Inovext records, and distinguish ElitesXTech ownership from the earlier CEO role.
- [x] Correct the GPA attribution, add both master’s degrees and update the internship and certification history. Link each achievement to its source.
- [x] Separate the ProCare product portfolio and government work from 15 public GitHub case studies. Connect all six technical domains to public code.
- [x] Add the searchable repository index, six-hour revalidation and `bun run refresh:github` to update the dated fallback. Include archived repositories and forks in the index with labels.
- [x] Verify the 15 primary repository URLs, four related repositories, GitHub Pages, NuGet, Steam and company links. All 33 distinct non-LinkedIn destinations checked on January 1 returned HTTP 200. Use the full LinkedIn profile for dated records because search previews omit roles and lag behind.
- [x] Run `bun test`, TypeScript checks, and production builds. Test pagination, visibility, rate-limit fallback and removal of unavailable projects.
- [x] Match Sharaf’s supplied [Steam link](https://steamcommunity.com/id/zxdelta) to the public profile feed. Compare Dota 2 playtime with the favorite game showcase.
- [x] Add public Steam presence to Gamer with direct navigation, a contact link, structured profile data and the `steam` terminal command. Add `bun run refresh:steam` for the dated stats.
- [x] Test online, away, offline, in-game, private, malformed, stale and failed responses. Compare the local production endpoint with the public feed. Only offline was observed live. Other conditions used test data.
- [x] Confirm the visible Steam status refreshes without navigation. The browser’s check time advanced from 00:10:10 to 00:11:10 UTC on January 1.
- [x] Fix the older GitHub response surviving a rebuild. Keep the six-hour page cache and fetch both pages of the inventory together on regeneration. Verify the January 1 order starts with `arora`.
- [x] Check all eight career chapters, all 15 case studies, personal and team records, search and filters, terminal focus, Steam and contact links. Review layouts at 320, 390 and 1280 pixels and desktop navigation at 1001 and 1201 pixels.
- [x] Review the social preview image, metadata and structured data. Confirm the person record includes GitHub, LinkedIn and Steam, and each featured project has a public source URL.

See [human tasks](HUMAN_TASKS.md) for decisions that need Sharaf.

### Source notes

| Record | Evidence and decision |
| --- | --- |
| Current positions | [Experience](https://www.linkedin.com/in/sharaf-mansour/details/experience/) and the [November leadership announcement](https://www.linkedin.com/feed/update/urn:li:activity:7523241420489637888/) give the ProCare progression from consultant in March 2025 to CTO in November 2025 and CTOO in November 2026. The generic LinkedIn headline still says CTO. [Inovext](https://www.inovext.co.uk/) also lists Sharaf as CTO. |
| Founding and mentorship | [ElitesXTech](https://www.linkedin.com/company/elitesxtech/) dates the new 17-person team to 2023. LinkedIn records the switch to owner in March 2025. See the [SvelteKit history](https://www.linkedin.com/feed/update/urn:li:activity:7264763005777666048/), [escape room project](https://www.linkedin.com/feed/update/urn:li:activity:7262056615711793152/) and [Inovext internship](https://www.linkedin.com/feed/update/urn:li:activity:7336129034759618560/). |
| Education and earlier work | [Education](https://www.linkedin.com/in/sharaf-mansour/details/education/) attributes the 4.0 GPA to Cairo University’s 2022 diploma. Software engineering and data science master’s degrees followed in 2023 and 2024. [Certifications](https://www.linkedin.com/in/sharaf-mansour/details/certifications/) list later SvelteKit and ALX courses. [Projects](https://www.linkedin.com/in/sharaf-mansour/details/projects/) dates the reporting, Eco Courts and exam projects. |
| ProCare products | The [current catalog](https://www.procare.expert/#products) links [BSmarter](https://brochure.procare.expert/), [ProART](https://artatlas.procare.expert/) and [BeamHub](https://beambrochure.procare.expert/). The 49 routes come from the 2026 ProART guide. [BeamHub Hello](https://github.com/Sharaf-Mansour/Beamhub-Hello) contains a mobile handoff page only. |
| Historical milestones | The [first six months as CTO](https://www.linkedin.com/feed/update/urn:li:activity:7448474457897345024/) cover team totals and the [ProShield preview](https://www.linkedin.com/feed/update/urn:li:activity:7441548328963678208/). Keep those separate from personal public repository counts. |
| GitHub | The [public API](https://api.github.com/users/Sharaf-Mansour) and [paginated list](https://api.github.com/users/Sharaf-Mansour/repos?type=owner&per_page=100) agreed at 130. The indexed profile still showed 128. Each case study links its source. [CVBuilder’s project file](https://github.com/Sharaf-Mansour/CVBuilder/blob/main/CVBuilder.csproj) also confirms its use of three Arora libraries. |
| Packages | [LordArora on NuGet](https://www.nuget.org/profiles/LordArora) listed eight packages in December and 13,155 total downloads on January 1. The portfolio shows the 13,000+ milestone. A person may download a package multiple times. |
| Steam | The [profile](https://steamcommunity.com/id/zxdelta) and [public feed](https://steamcommunity.com/id/zxdelta/?xml=1&l=english) showed 26,109 lifetime Dota 2 hours on January 1. The profile listed level 131, 1,042 games and 283 badges. The account dates to March 20, 2013. The [gaming post](https://www.linkedin.com/feed/update/urn:li:activity:7398399415302029312/) supports the personal history. Professional competition remains unverified. |

### Maintaining the records

Both [GitHub](data/github.json) and [Steam](data/steam.json) snapshots were refreshed on January 1, 2027. For future changes, check the sources listed above, incorporate any decisions from [human tasks](HUMAN_TASKS.md), then run the [refresh and verification commands](README.md#content-updates).

The frozen install, nine tests with 86 assertions, TypeScript and the production build passed. The local preview served the homepage with six-hour revalidation and a separate dynamic Steam endpoint. The browser showed no errors. React Three Fiber still uses the deprecated `THREE.Clock` API.

## Deployment refresh · 2026-12-31

- [x] Configure the Next.js scripts and Vercel deployment for Bun in `package.json` and `vercel.json`.
- [x] Replace the CMS and its file tracing with validated local data in `data/content.json` and `data/portfolio.ts`.
- [x] Set all 30 direct packages to the registry's latest stable caret ranges and refresh `bun.lock`.
- [x] Remove obsolete branding from `README.md` and update content and deployment instructions.

`bun run build --help` resolved the Next.js CLI under Bun. The new loader matched both profile consumers, five chapters, nine projects and six domains against the original CMS output, including order and slugs, before the original records were removed.

`bunx bun@latest install --frozen-lockfile` used Bun 1.5.0 and reported no changes. All 30 direct caret ranges matched the installed and locked versions. The workspace search found no remaining original branding, and the empty CMS directories were removed.

Next.js 16.5.3 reported ready at `http://127.0.0.1:3001` under Bun. Vercel currently supports `1.4.x` for managed Functions. Three.js 0.188.0 is beyond the declared range of `postprocessing` 6.39.6.

### Local build verification

- [x] `bun run tsc --noEmit --incremental false --pretty false` completed without diagnostics.
- [x] Set `turbopack.root` in `next.config.mjs` to the project directory to avoid picking up a home-directory lockfile.
- [x] `bun run build` completed with no warnings or errors, including Next.js type checking and static page generation (4/4).
