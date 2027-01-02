# ARORA — The Architect of Realms

[Sharaf Mansour (Lord Arora)](https://lord.inovext.co.uk/) shares his career, software projects and open-source work in this cinematic portfolio. Built with Next.js App Router, React, strict TypeScript and Tailwind. The public site needs no accounts, paid API, database, or API keys.

## Installation and development

Use the latest stable Bun release (currently 1.5.0). From the project root:

```sh
bun install --frozen-lockfile
bun run dev
```

Open `http://localhost:3000`. The Next.js scripts run under Bun. Commit [bun.lock](bun.lock) with [package.json](package.json) when updating dependencies. Cinzel and Space Grotesk are served locally from the installed Fontsource packages.

## Deployment

Use the Next.js preset in Vercel. [vercel.json](vercel.json) runs `bun i` and `bun run build`. The project requests the [Bun 1.4.x Functions runtime](https://vercel.com/docs/functions/runtimes/bun#configuring-the-runtime). Check the actual runtime in the preview deployment along with the build log.

Keep server rendering enabled. Next.js revalidates the portfolio pages and sitemap every six hours on demand. The loader reads every page of the [public GitHub inventory](data/github.ts) without credentials and checks ownership and visibility. Pages generated in the same process within 30 seconds share the complete result. If any request fails, the site uses the complete [dated snapshot](data/github.json).

The gallery ranks original repositories by stars, then by latest push and name. It includes every starred original and every case study. Projects without a case study link directly to GitHub. The [ProCare graph](data/procare.ts) has its own public inventory and [dated fallback](data/procare.json). Its daily values must match the total shown on the company account. GitHub may include anonymized private activity in that total. Only public repositories are linked.

The ProCare timeline has a calendar and an interactive [3D view](components/three/contribution-landscape.tsx). Each column represents a day. Height above the base and color use the square root of the count relative to the peak, so small contributions remain visible. Select a cell or column for the exact value. Use Up and Down for days, Left and Right for weeks, and Home and End for the first and last dates. The calendar works without WebGL.

The Gamer and Steam sections call [`/api/steam`](app/api/steam/route.ts) on entry and every minute while visible. The server checks the public [Steam feed](https://steamcommunity.com/id/zxdelta/?xml=1&l=english) against the expected account ID. Shared caches may reuse a result for 60 seconds. The status reads “Status unavailable” if the feed is private, stale, malformed or unreachable. The profile link and [dated stats](data/steam.json) remain available. The page never saves an online status.

To run a production build locally:

```sh
bun run build
bun run start
```

Before publishing, check the throne scene on High and Ultra. Three.js 0.188.0 is outside the peer range declared by `postprocessing` 6.39.6 (`<0.188.0`).

## Search and social previews

[Sharaf Mansour (Lord Arora)](https://lord.inovext.co.uk/) has one [canonical domain](lib/seo.ts) across all builds. The homepage names him both ways in its title, description and main heading. The [structured data](components/structured-data.tsx) uses `https://lord.inovext.co.uk/#person` for the author of every page, with `Sharaf Mansour` as the name and `Lord Arora` as the alternate name. Vercel previews emit `noindex, nofollow` and keep the production canonical URLs.

The homepage links to [the full career history](app/%28portfolio%29/career/page.tsx), [the project index](app/%28portfolio%29/projects/page.tsx) and each public case study. Normal clicks in the carousel open the quick view. **Full case study** and opening a card in a new tab both lead to `/projects/<slug>`. The standalone pages work without JavaScript. Each project has a share image at `/projects/<slug>/share-image`. Its `topic` appears in the title and image, `description` supplies the search and social summary, and `example` explains a design decision in the full article.

With a production build running locally, run `bun run check:seo` in a second terminal. Pass the server address if it differs from `http://localhost:3000`. The [audit](scripts/check-seo.js) checks both names, the public domain, rendered HTML, internal links, metadata, structured data, social images, the favicon and a missing project.

After deployment, run `bun run check:seo https://lord.inovext.co.uk`. In [Google Search Console](https://search.google.com/search-console), submit the [sitemap](https://lord.inovext.co.uk/sitemap.xml) and inspect the homepage and a case study. Check the Performance report for each name separately. Review the profile and breadcrumb markup with the [Rich Results Test](https://search.google.com/test/rich-results).

## Content updates

Review [the source notes and agent checklist](AGENT_TASKS.md) and [open questions for Sharaf](HUMAN_TASKS.md) before changing a claim. LinkedIn roles, product descriptions, package milestones and featured case studies are editorial records in [data/content.json](data/content.json). They do not update automatically.

Refresh the snapshots before a release, and refresh the relevant GitHub inventory after changing a repository’s visibility. Review the resulting diff. A repository that changes visibility can remain in an older cached page or offline snapshot until that data is replaced.

```sh
bun run refresh:github
bun run refresh:procare
bun run refresh:steam
bun run refresh:library
bun run refresh:youtube
bun test
bun run tsc --noEmit --incremental false
bun run build
```

The GitHub refresh rejects missing or forked featured repositories and missing GitHub companion links before writing. Remove or replace those references in the content file and rerun the command. The deployed site hides affected case studies when a successful refresh no longer finds an eligible repository. The search index includes public forks and archives with labels.

The [Steam profile refresh](scripts/refresh-steam.js) reads level, games owned and badges. Live status only includes presence, the game currently running and the time of the check. The profile and presence checks use the public Steam account.

The local [Steam library refresh](scripts/refresh-library.ts) reads `STEAM_WEB_API_KEY` from the ignored `.env.local` and calls Valve’s [GetOwnedGames](https://partner.steamgames.com/doc/webapi/IPlayerService#GetOwnedGames) with the key in a request header. Only this command needs the key. Keep it off the public site. Run `bun run refresh:library --check` to preview the totals without writing. A refresh saves only played, nonprivate apps in [steam-library.json](data/steam-library.json). It includes software and played free titles. Order uses lifetime plus disconnected minutes, keeping Steam’s order for ties. Rounding happens only for display.

The [Steam Replay entries](data/replays.json) record annual sessions and shares of playtime. Check the new [year in review](https://store.steampowered.com/yearinreview/76561198086692477/2026) before adding a year. The two views share a section at `#game-records` and `#steam-replay`. Choose Games, Achievements or Streak days to compare years, then select a year for its session counts and shares. “Other titles” is the remainder after the three percentages published by Steam. Select a title to see its lifetime rank and hours. A title without a unique library match stays visible as plain text.

The [YouTube refresh](scripts/refresh-youtube.ts) checks the channel ID and handle, verifies featured credits with oEmbed and cross-checks the public Videos tab against the first page of [Sharaf’s uploads playlist](https://www.youtube.com/playlist?list=UUXVgRrbibLfvDFzSb0jroLw). Every indexed video must credit this channel. The playlist is capped at 100 entries per page, and the gallery skips streams without a duration. The channel header supplies the full video count. The search field shows the size of the indexed selection. The [snapshot](data/youtube.json) includes dated counts, titles, durations and exact view counts when available. The Featured playlist uses [content.json](data/content.json). Sort uploads by age or duration. Search covers upload titles, editorial names and categories. In the search field, Down moves to the first result. In the list, Up and Down cycle through videos and Home and End jump to the first and last. The screen opens the selected video on YouTube. A matching public project adds a case study link.

- `profile` supplies identity, contact links, source-linked achievements, philosophy and talents. Use the canonical GitHub profile URL without a trailing slash. Keep the current title in sync with the last chapter.
- `chapters` contains dated roles, education, company products, evidence links and optional related project slugs. The highest `order` opens first.
- `domains` connects tools to featured projects by slug.
- `projects` contains one case study per selected public non-fork. Use the exact GitHub repository name in `repository`. The site builds its primary link from the profile. An optional `link` and `linkTitle` point to a demo, package or related repository. Update references in chapters and domains when renaming a slug.
- Artwork is in `public/realms/`. The original throne painting is registered to the projected crystal coordinates in `components/three/throne-scene.tsx`. A differently composed painting requires matching UVs. The eclipse, citadel and neural images are optimized derivatives of the supplied materials. The portal is original artwork inspired by the architectural reference. Project visuals are generative illustrations, not screenshots. GitHub and LinkedIn marks are from theSVG.org and remain the trademarks of their respective owners. Confirm usage rights before publishing.

## Controls and rendering

- The intro plays on every full homepage load and refresh, including links to specific sections. Career and project pages open directly. In-page navigation leaves playback alone. Press Escape, scroll or choose **Skip intro** to dismiss it. The system’s reduced-motion preference skips automatic playback. Use **Replay intro** in settings to play it manually.
- The desktop header, side rail and **Open navigation** menu share all eleven sections. **Steam** and **Steam Replay** have separate links in chapter 09. The menu also opens **Public repositories** and the **Laboratory** on phones and desktops.
- The gear chooses **Auto**, **Low**, **Medium**, **High**, or **Ultra**. The active renderer adapts resolution below that tier’s ceiling. Higher tiers add postprocessing. Reduced motion uses still scenes, and WebGL failure retains the portfolio, DOM domain controls and a CPU field in the lab. Heavy scenes load on demand and stop when not visible. The sound switch starts original synthesized ambience only on request.
- **Ctrl/Cmd + K** or the terminal icon opens ARORA OS. The first commands are `procare`, `steam`, `replay` and `youtube`. Use `gamer` for the Steam profile, `games` for the searchable library, `repos` for public repositories and `github` for the account. Try `steam Warframe`, `steam 730`, `replay 2024` or `youtube PlasticDash` to focus an individual item. Bare names and years also work. Use the arrow keys and Enter to choose a result or `help` for all commands. The hidden sequence is Up, Up, Down, Down, Left, Right, Left, Right, B, A.
- The footer sigil also opens the laboratory. Move or drag across a simulation, or focus it and use arrows and Space. Each experiment has adjustable inputs, playback, reset and measured frame timing. These are illustrative simulations, not medical or production benchmarks.

## Implementation map

`app/` owns the route, metadata and design system. `components/sections/` contains the eleven realms listed in [realms.ts](data/realms.ts). `components/cinematic/` handles the opening, artwork and visibility of the 3D scenes. The observatory, arena and theatre pair [paintings](ARTWORK.md) with [animated models](components/three/instruments.tsx). The 3D renderers, shaders and utilities live in `components/three/`, `shaders/`, `hooks/` and `lib/`. The console and experiments live in `components/terminal/` and `components/lab/`.
