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

Import the project root into Vercel with the Next.js preset. [vercel.json](vercel.json) uses `bun@latest` for frozen installs and builds. Vercel manages the Functions runtime separately: `1.4.x` is the newest [supported Bun runtime](https://vercel.com/docs/functions/runtimes/bun#configuring-the-runtime). No API keys or dashboard command overrides are needed.

Keep server rendering enabled. The page revalidates and [data/portfolio.ts](data/portfolio.ts) fetches the public GitHub repository count with a six-hour cache. On timeout or invalid response, the site uses the count in the profile.

To run a production build locally:

```sh
bun run build
bun run start
```

Before publishing, check the throne scene on High and Ultra. Three.js 0.188.0 is outside the peer range declared by `postprocessing` 6.39.6 (`<0.188.0`).

## Content updates

Edit [data/content.json](data/content.json), commit the changes and redeploy. The server validates the records, HTTPS links, local image paths and project references when loading the data. The `order` field controls the display sequence within each list.

- `profile`: identity, contact links, achievements, repository count, philosophy and talents. If changing the site owner, also update the GitHub API path in [data/portfolio.ts](data/portfolio.ts) and regenerate the social share image.
- `chapters`: organization, role, dates, expanded record, optional project slug and local environment image.
- `domains`: technical tools and related project slugs.
- `projects`: unique slug, title, domain, release status, problem, approach, stack, outcome, optional HTTPS link and procedural form. Update any references in `chapters` and `domains` when renaming a slug. Keep unknown stacks empty; do not turn announcements into launch claims.
- Artwork is in `public/realms/`. The original throne painting is registered to the projected crystal coordinates in `components/three/throne-scene.tsx`. A differently composed painting requires matching UVs. The eclipse, citadel and neural images are optimized derivatives of the supplied materials. The portal is original artwork inspired by the architectural reference. Project visuals are generative illustrations, not screenshots. GitHub and LinkedIn marks are from theSVG.org and remain the trademarks of their respective owners. Confirm usage rights before publishing.

## Controls and rendering

- First visit: Escape, scroll or **Skip intro** dismisses the opening. A first-party `arora_seen` preference cookie suppresses it for 30 days. Replay it in settings. Reduced motion skips the opening.
- The gear chooses **Auto**, **Low**, **Medium**, **High**, or **Ultra**. The active renderer adapts resolution below that tier’s ceiling. Higher tiers add postprocessing. Reduced motion uses still scenes, and WebGL failure retains the portfolio, DOM domain controls and a CPU field in the lab. Heavy scenes load on demand and stop when not visible. The sound switch starts original synthesized ambience only on request.
- **Ctrl/Cmd + K** or the terminal icon opens ARORA OS. Try `help`, `whoami`, `skills`, `experience`, `projects`, `achievements`, `github`, `contact`, `clear`, `theme`, `awaken` and `lab`. `theme` switches back from The Abyss. The hidden sequence is Up, Up, Down, Down, Left, Right, Left, Right, B, A.
- The footer sigil also opens the laboratory. Move or drag across a simulation, or focus it and use arrows and Space. Each experiment has adjustable inputs, playback, reset and measured frame timing. These are illustrative simulations, not medical or production benchmarks.

## Implementation map

`app/` owns the route, metadata and design system. `components/cinematic/` handles the opening and case-study art; `components/three/` the two GPU scenes; `components/sections/` the eight realms; `components/terminal/` and `components/lab/` the optional tools. `shaders/` holds GLSL, `hooks/` handles visibility and scrolling, and `lib/` contains rendering and audio utilities.
