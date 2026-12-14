# Riff Union

Search published English and Malayalam songs, open a guitar arrangement, transpose it and practice with chord diagrams and autoscroll.

Review the [pre-merge engineering validation](docs/PREMERGE_VALIDATION.md) and [prototype screenshots](docs/review/song-prototype/README.md).

The historical [Milestone 01 engineering report](docs/MILESTONE_01_REPORT.md) records the verification results, mobile test conditions, operating costs and outstanding release checks.

## Run locally

Use Node 24.23.0 (pinned in `.nvmrc`), pnpm 12.26.0. With nvm and the Node distribution's Corepack installed:

```sh
nvm install
nvm use
corepack enable pnpm
pnpm install --frozen-lockfile
pnpm dev
```

Open [the song library](http://localhost:3000/) or [After the Rain](http://localhost:3000/songs/after-the-rain/). The theme setting uses browser-local storage. Song discovery and practice are public. For optional account access, see the [authentication setup, verification and screenshots](docs/AUTHENTICATION.md).

## Build and verify

```sh
pnpm format:check
pnpm lint
pnpm typecheck
pnpm test
pnpm build
pnpm exec playwright install chromium webkit
pnpm test:e2e
pnpm preview
```

`pnpm format` applies Prettier. On Linux, Playwright can install its OS dependencies with `pnpm exec playwright install --with-deps chromium webkit`. Tests launch a Next.js production server on port 4173. Stop a running preview before starting them. After testing, `pnpm preview` serves the production build at [127.0.0.1:4173](http://127.0.0.1:4173/). Production requires a Next.js-compatible runtime. See [Song Studio setup and publishing](docs/SONG_STUDIO.md).

## Mobile-first verification

Build the base layout at 320 CSS pixels and exercise the primary task by touch before adding wider layouts. The full browser suite runs narrow mobile, Pixel 7 Chromium, iPhone 15 WebKit in both orientations, iPad WebKit in both orientations, and desktop Chromium. To repeat an individual project after building, run `pnpm test:e2e --project=iphone-safari` or `pnpm test:e2e --project=android-chrome`. Device profiles approximate mobile browsers. They do not measure physical screen cutouts, OS pickers, assistive technology or real hardware performance.

## Scope and release

The library lives at `/` and arrangements at `/songs/[slug]/`. Use the sun/moon button to change appearance. See [product scope](docs/PRODUCT.md) and [milestone criteria](docs/ROADMAP.md) for future work.

Local builds and previews block indexing. For an approved public release only, set the bare HTTPS `RIFF_PUBLIC_ORIGIN` at build time, as described in [.env.example](.env.example). This enables homepage indexing, its canonical address, social URL, website structured data and a sitemap of the library and cleared arrangements. No hosting account or credentials are required to review the foundation.

## Popular songs

Apply the [popularity migration](supabase/migrations/20261214000100_popular_songs.sql) after Song Studio on a disposable local Supabase instance. With Supabase configured, open a published song and revisit the library to see the ranking. Allow up to 30 seconds for cached results to refresh. The unconfigured demo displays an empty chart. See [scoring and privacy](docs/ARCHITECTURE.md#popular-songs).

## Engineering references

Read [AGENTS.md](AGENTS.md), [architecture](docs/ARCHITECTURE.md), [design system](docs/DESIGN_SYSTEM.md), [decisions](docs/DECISIONS.md) and [content policy](docs/CONTENT_POLICY.md) before extending the application. The [changelog](CHANGELOG.md) records delivered features.

The direct production packages are Next.js, React, React DOM and the Supabase JavaScript client (MIT). Development tooling includes TypeScript and Playwright (Apache-2.0), Vitest, ESLint, Prettier and pnpm (MIT), and the axe Playwright integration (MPL-2.0). Fontsource 5.3.1 supplied the two unmodified variable WOFF2 subsets. Their OFL notices ship beside them in [public/fonts](public/fonts/). Package licences remain available with frozen installations.
