# Riff Union

United by music. Riff Union Play starts with an original four-bar practice sheet for guitarists and a visual system for a future multilingual music product.

The [Milestone 01 engineering report](docs/MILESTONE_01_REPORT.md) records the verification results, mobile test conditions, operating costs and outstanding release checks.

## Run locally

Use Node 24.23.0 (pinned in `.nvmrc`), pnpm 12.26.0 and Python 3 for the local static preview and end-to-end test server. With nvm and the Node distribution's Corepack installed:

```sh
nvm install
nvm use
corepack enable pnpm
pnpm install --frozen-lockfile
pnpm dev
```

Open [the homepage](http://localhost:3000/) or [the design-system showcase](http://localhost:3000/design-system/). The practice sheet is readable in the exported HTML. The theme setting uses browser-local storage. The app makes no account, analytics or audio requests.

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

`pnpm format` applies Prettier. On Linux, Playwright can install its OS dependencies with `pnpm exec playwright install --with-deps chromium webkit`. Tests launch their own loopback server for `out/` on port 4173. Stop a running preview before starting them. After testing, `pnpm preview` serves the same files at [127.0.0.1:4173](http://127.0.0.1:4173/). Python and Node are development tools. The exported files can be served by a static web host.

## Mobile-first verification

Build the base layout at 320 CSS pixels and exercise the primary task by touch before adding wider layouts. The full browser suite runs narrow mobile, Pixel 7 Chromium, iPhone 15 WebKit in both orientations, iPad WebKit in both orientations, and desktop Chromium. To repeat an individual project after building, run `pnpm test:e2e --project=iphone-safari` or `pnpm test:e2e --project=android-chrome`. Device profiles approximate mobile browsers. They do not measure physical screen cutouts, OS pickers, assistive technology or real hardware performance.

## Scope and release

The implemented routes are `/` and `/design-system/`. The foundation includes a keyboard skip link, reusable controls, both editions, a system appearance setting, the illustrated practice sheet and a Malayalam typography specimen. See [product scope](docs/PRODUCT.md) and [milestone criteria](docs/ROADMAP.md) for future work.

Local builds and previews block indexing. For an approved public release only, set the bare HTTPS `RIFF_PUBLIC_ORIGIN` at build time, as described in [.env.example](.env.example). This enables homepage indexing, its canonical address, social URL, website structured data and a home-only sitemap. The internal specimen is accessible to anyone with the URL and carries a noindex directive. No hosting account or credentials are required to review the foundation.

## Engineering references

Read [AGENTS.md](AGENTS.md), [architecture](docs/ARCHITECTURE.md), [design system](docs/DESIGN_SYSTEM.md), [decisions](docs/DECISIONS.md) and [content policy](docs/CONTENT_POLICY.md) before extending the application. The [changelog](CHANGELOG.md) records delivered features.

The only direct production packages are Next.js, React and React DOM (MIT). Development tooling includes TypeScript and Playwright (Apache-2.0), Vitest, ESLint, Prettier and pnpm (MIT), and the axe Playwright integration (MPL-2.0). Fontsource 5.3.1 supplied the two unmodified variable WOFF2 subsets. Their OFL notices ship beside them in [public/fonts](public/fonts/). Package licences remain available with frozen installations.
# riff-union
