# ARORA deployment refresh

## 2026-12-31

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
