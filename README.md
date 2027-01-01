# ARORA — The Architect of Realms

Sharaf Mansour’s cinematic portfolio. Built with Next.js App Router, React, strict TypeScript and Tailwind. The public site needs no accounts, paid API, database, or API keys.

## Installation and development

Use the latest stable Bun release (currently 1.5.0). From the project root:

```sh
bun install --frozen-lockfile
bun run dev
```

Open `http://localhost:3000`. The Next.js scripts run under Bun. Commit [bun.lock](bun.lock) with [package.json](package.json) when updating dependencies. Cinzel and Space Grotesk are served locally from the installed Fontsource packages.

## Deployment

Use the Next.js preset in Vercel. [vercel.json](vercel.json) runs `bun i` and `bun run build`. The project requests the [Bun 1.4.x Functions runtime](https://vercel.com/docs/functions/runtimes/bun#configuring-the-runtime). Check the actual runtime in the preview deployment along with the build log.

Keep server rendering enabled. Next.js revalidates the page every six hours on demand. Each build or regeneration reads every page of the [public GitHub inventory](data/github.ts) without credentials or a separate fetch cache. The loader checks ownership and visibility. The gallery, repository search, public total and structured data share one inventory. If any request fails, the site uses the complete [dated snapshot](data/github.json).

The gallery ranks original repositories by stars, then by latest push and name. It includes every starred original and every case study. Projects without a case study link directly to GitHub. The [ProCare graph](data/procare.ts) has its own public inventory and [dated fallback](data/procare.json). Its daily values must match the total shown on the company account. GitHub may include anonymized private activity in that total. Only public repositories are linked.

The Gamer section calls [`/api/steam`](app/api/steam/route.ts) on entry and every minute while visible. The server checks the public [Steam feed](https://steamcommunity.com/id/zxdelta/?xml=1&l=english) against the expected account ID. Shared caches may reuse a result for 60 seconds. The status reads “Status unavailable” if the feed is private, stale, malformed or unreachable. The profile link and [dated stats](data/steam.json) remain available. The page never saves an online status.

To run a production build locally:

```sh
bun run build
bun run start
```

Before publishing, check the throne scene on High and Ultra. Three.js 0.188.0 is outside the peer range declared by `postprocessing` 6.39.6 (`<0.188.0`).

## Content updates

Review [the source notes and agent checklist](AGENT_TASKS.md) and [open questions for Sharaf](HUMAN_TASKS.md) before changing a claim. LinkedIn roles, product descriptions, package milestones and featured case studies are editorial records in [data/content.json](data/content.json). They do not update automatically.

Refresh the snapshots before a release, and refresh the relevant GitHub inventory after changing a repository’s visibility. Review the resulting diff. A repository that changes visibility can remain in an older cached page or offline snapshot until that data is replaced.

```sh
bun run refresh:github
bun run refresh:procare
bun run refresh:steam
bun run refresh:gaming
bun run refresh:youtube
bun test
bun run tsc --noEmit --incremental false
bun run build
```

The GitHub refresh rejects missing or forked featured repositories and missing GitHub companion links before writing. Remove or replace those references in the content file and rerun the command. The deployed site hides affected case studies when a successful refresh no longer finds an eligible repository. The search index includes public forks and archives with labels.

The [Steam refresh](scripts/refresh-steam.js) reads level, games and badges from the public profile and checks Dota 2 playtime against the feed when both sources show it. The Gamer section starts with Dota 2 hours from the Steam library. The status endpoint also checks the public feed and uses a higher lifetime value when available. No Steam Web API key or sign-in is needed for the public refreshes.

The Game hours ranking comes from the owner’s Steam library. Update `games` and `libraryAsOf` in [gaming.json](data/gaming.json) from the **Total Played** view, including software such as OBS Studio. Keep the exact displayed precision and Steam order for ties. Move any overlapping entries out of `reviewedGames` when adding titles. The January 1 library capture shows six titles.

The [gaming refresh](scripts/refresh-gaming.ts) preserves that ranking and date. It fills `reviewedGames` with additional public review hours and excludes apps already ranked. Check the title map against Steam when a review appears or disappears. The command checks the OpenDota account against the Steam ID and compares match totals before writing. Add an entry to [replays.json](data/replays.json) when a new public [Steam Replay](https://store.steampowered.com/yearinreview/76561198086692477/2026) is available. Keep annual percentages separate from lifetime hours.

The [YouTube refresh](scripts/refresh-youtube.ts) checks the channel ID, handle and video credits before writing [channel counts](data/youtube.json). The video selection, display titles and durations live in [content.json](data/content.json). Thumbnails link directly to YouTube. Videos play only on YouTube.

- `profile` supplies identity, contact links, source-linked achievements, philosophy and talents. Use the canonical GitHub profile URL without a trailing slash. Keep the current title in sync with the last chapter.
- `chapters` contains dated roles, education, company products, evidence links and optional related project slugs. The highest `order` opens first.
- `domains` connects tools to featured projects by slug.
- `projects` contains one case study per selected public non-fork. Use the exact GitHub repository name in `repository`. The site builds its primary link from the profile. An optional `link` and `linkTitle` point to a demo, package or related repository. Update references in chapters and domains when renaming a slug.
- Artwork is in `public/realms/`. The original throne painting is registered to the projected crystal coordinates in `components/three/throne-scene.tsx`. A differently composed painting requires matching UVs. The eclipse, citadel and neural images are optimized derivatives of the supplied materials. The portal is original artwork inspired by the architectural reference. Project visuals are generative illustrations, not screenshots. GitHub and LinkedIn marks are from theSVG.org and remain the trademarks of their respective owners. Confirm usage rights before publishing.

## Controls and rendering

- First visit: Escape, scroll or **Skip intro** dismisses the opening. A first-party `arora_seen` preference cookie suppresses it for 30 days. Replay it in settings. Reduced motion skips the opening.
- The gear chooses **Auto**, **Low**, **Medium**, **High**, or **Ultra**. The active renderer adapts resolution below that tier’s ceiling. Higher tiers add postprocessing. Reduced motion uses still scenes, and WebGL failure retains the portfolio, DOM domain controls and a CPU field in the lab. Heavy scenes load on demand and stop when not visible. The sound switch starts original synthesized ambience only on request.
- **Ctrl/Cmd + K** or the terminal icon opens ARORA OS. Use `procare` for company activity, `steam` for status, `games` for playtime and Dota 2 results, `youtube` for videos, `repos` for search and `github` to open the profile. Try `help`, `whoami`, `skills`, `experience`, `projects`, `achievements`, `contact`, `clear`, `theme`, `awaken` and `lab`. The hidden sequence is Up, Up, Down, Down, Left, Right, Left, Right, B, A.
- The footer sigil also opens the laboratory. Move or drag across a simulation, or focus it and use arrows and Space. Each experiment has adjustable inputs, playback, reset and measured frame timing. These are illustrative simulations, not medical or production benchmarks.

## Implementation map

`app/` owns the route, metadata and design system. `components/cinematic/` handles the opening and case-study art; `components/three/` the two GPU scenes; `components/sections/` the eight realms; `components/terminal/` and `components/lab/` the optional tools. `shaders/` holds GLSL, `hooks/` handles visibility and scrolling, and `lib/` contains rendering and audio utilities.
