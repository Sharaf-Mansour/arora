# ARORA agent tasks

## Portfolio review and public activity · January 1, 2027

Starting revision `08829f0`. See [Sharaf’s decisions](HUMAN_TASKS.md).

- [x] Keep personal location off the site, as requested in chat. The profile, terminal and structured data already omit a personal base.
- [x] Add the ProRad announcement to the ProCare record in [content](data/content.json) with a source link. Keep it separate from launched products.
- [x] Revise the Gamer introduction to focus on play and highlights without claiming a player title.
- [ ] Rank the gallery and public search by GitHub stars, breaking ties by recent pushes. Include the original archived exam project alongside its successor.
- [ ] Apply each remaining decision to the public content and record its scope.
- [ ] Verify the ProCare account, distinguish the company contribution graph from personal activity and link the public repositories.
- [ ] Expand the Gamer section with verifiable Steam playtime and performance figures.
- [ ] Verify the supplied YouTube channel and curate public videos.
- [ ] Check the revised data, production build, desktop layout, mobile layout and interactions.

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
