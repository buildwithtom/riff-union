# Milestone 01 engineering report

Riff Union Play · 7 December 2026

## 1. Executive summary

The local application lets a musician read an original practice study, change the visual theme and inspect the design system. Its mobile-first shell starts at 320 CSS pixels. The same static pages serve phones, tablets and desktops.

## 2. Milestone completion status

Milestone 01 engineering is complete and ready for independent review. All local acceptance checks passed, including the mobile-first amendment. Product sign-off, public deployment and subsequent milestones require a separate decision.

## 3. Implemented functionality

- The homepage includes the brand mark, original six-string illustration and “After the rain”, a four-bar study in G major. The last bar resolves Dsus4 to D on beat three.
- Union Press is the first-visit theme. Dark Performance and System are available through a native selector. The app restores the preference before rendering the body, updates open tabs and follows OS changes in System mode. Blocking storage limits persistence to the open page.
- The internal showcase displays color roles, heading and body specimens, Malayalam text, chord notation and functional controls. The shell supports touch, keyboard and browser zoom.
- Preview metadata blocks indexing. A deliberate release build enables the homepage's canonical address, Open Graph URL, WebSite structured data and sitemap entry. The specimen always carries noindex.

## 4. Files created and modified

| Area                       | Files                                                                                                                                             |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| Project                    | `package.json`, `pnpm-lock.yaml`, `.nvmrc`, `.env.example`, Next.js, TypeScript, ESLint, Prettier, Vitest and Playwright configurations           |
| Application                | `src/app/` for routes and metadata, `src/components/` for the shell, artwork and UI, `src/features/practice/` for the authored study              |
| Theme and release policies | `src/lib/`, `src/styles/`, `public/theme-init.js`, `public/fonts/`                                                                                |
| Verification               | `tests/unit/`, `tests/e2e/`, `.github/workflows/ci.yml`                                                                                           |
| Permanent documentation    | `AGENTS.md`, `README.md`, `CHANGELOG.md` and the product, architecture, design system, roadmap, decisions and content policy documents in `docs/` |

## 5. Technology versions selected

| Runtime and application                    | Tooling                           |
| ------------------------------------------ | --------------------------------- |
| Node 24.23.0, pnpm 12.26.0                 | ESLint 10.16.0, Prettier 3.10.2   |
| Next.js 16.5.0, React and React DOM 19.3.1 | Vitest 5.1.2, Playwright 1.65.2   |
| TypeScript 6.0.3 in strict mode            | axe Playwright integration 4.14.1 |

The manifest pins direct dependencies. The lockfile pins transitive dependencies. Compiler and lint selections follow the verified peer ranges. [Dependency decisions](DECISIONS.md)

## 6. Architecture and design decisions

The modular monolith exports HTML and assets from Next.js App Router. Server components own the pages and original practice content. The theme selector is the interactive client component. CSS Modules consume shared semantic tokens. Narrow layouts are the base, with fluid type, safe-area gutters, dynamic viewport height and minimum-width enhancements. Local fonts cover Latin display and Malayalam text. A pure music engine, instrument renderers and audio adapters have documented future boundaries. [Architecture](ARCHITECTURE.md) · [Design system](DESIGN_SYSTEM.md)

## 7. Alternatives considered and trade-offs

Static export keeps runtime costs low and requires rebuilding to publish changes. Request-time identity or personalization will need a server-enabled deployment. The local pre-paint theme script introduces a small blocking request and prevents a saved dark preference from briefly showing a light page. Device profiles keep browser checks repeatable in CI, while physical reach, native pickers and assistive technology require hardware validation. [Decision record](DECISIONS.md)

## 8. Dependencies and licences

The three direct runtime packages use MIT licences. TypeScript and Playwright use Apache-2.0, the axe integration uses MPL-2.0 and the remaining direct development packages use MIT licences. Fraunces and Noto Sans Malayalam are distributed as unmodified WOFF2 subsets from Fontsource 5.3.1 with both OFL notices. The illustration, mark and practice exercise were created for this repository. The foundation uses no commercial catalogue, recordings, paid typefaces or licensed third-party song charts. [Content inventory](CONTENT_POLICY.md)

## 9. Commands executed

- Initialized the local milestone branch, checked the configured Git identity, queried official package metadata, installed the pinned toolchain and generated the pnpm lockfile.
- Ran `pnpm install --frozen-lockfile` and a fresh-directory `pnpm install --frozen-lockfile --offline` against the populated package store.
- Ran `pnpm format`, `pnpm format:check`, `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build`, `pnpm audit --json` and Playwright browser tests.
- Served `out/` on loopback. Exercised the development server and both preview and opt-in release builds. Used a reserved example origin for the release metadata test. Ran local Lighthouse audits with temporary tooling outside the repository.

## 10. Test results

All 13 Vitest cases and 54 Playwright cases passed. The Playwright run completed in 38.9 seconds with two workers. It covered 320-pixel and Pixel 7 Chromium, iPhone 15 and iPad WebKit in portrait and landscape, and desktop Chromium. An additional sweep checked 13 widths from 320 to 1440 CSS pixels for horizontal overflow.

The unit cases cover theme restoration, OS preference resolution, denied storage, explicit release opt-in and invalid origins. A regression test delays hydration in a second tab and changes the theme in the first, reproducing a lost-update bug discovered in WebKit and verifying its fix. The browser suite exercises real navigation, theme persistence, cross-tab updates, system appearance changes, content before hydration and disabled storage. Mobile projects also exercise touch navigation, control dimensions, safe-area spacing and dynamic-height changes.

## 11. Build and lint results

The production build generated the homepage, internal design-system route, 404, icon, robots file and sitemap. Direct visits to both application pages returned HTTP 200 through the development server. The final export uses the default preview crawl policy. Formatting, ESLint with zero warnings, strict type checking and clean frozen installation passed.

## 12. Accessibility considerations

The app provides a skip link, ordered landmarks and headings, visible focus, a native theme selector, reduced-motion handling and textual musical information. A darker light-theme muted ink improves contrast on sand to 4.82∶1. Checks include mobile touch targets, both themes, portrait and landscape, and automated axe checks on both routes. Manual screen-reader testing and physical-device ergonomic review remain release activities.

## 13. Security considerations

The audited lockfile returned zero known advisories. The frontend stores a theme enum. It collects no analytics, credentials, microphone input or personal accounts. The release origin must be bare HTTPS. JSON-LD is generated from controlled data with less-than signs escaped. Actions have read-only repository permission, pinned revisions and no persisted checkout credentials. A source scan checked common secret patterns. All published static files would be public, including the specimen.

## 14. Performance measurements

One Lighthouse 13.7.0 navigation per route, run locally against the mobile-first production export in Headless Chrome 159 on macOS, with the indexable release configuration. Mobile emulation used a 412 × 823 viewport, 4× CPU slowdown, 150 ms simulated RTT and 1,638 Kbps throughput. SEO was measured on the homepage. The internal specimen intentionally opts out of indexing.

| Route                  | Performance | Accessibility | SEO |    LCP |    CLS |
| ---------------------- | ----------: | ------------: | --: | -----: | -----: |
| Homepage               |          99 |           100 | 100 | 1.27 s | 0.0007 |
| Design-system specimen |         100 |           100 |   — | 1.09 s | 0.0000 |

These local navigation runs measure lab behavior. Production p75 Core Web Vitals and real-user INP require traffic and remain unmeasured.

## 15. Known issues and technical debt

GitHub-hosted CI awaits its first authorized push. Mobile browser profiles and synthetic inset values provide repeatable engine and geometry coverage. Physical iOS Safari, Android Chrome, VoiceOver and TalkBack sessions are outstanding. Fonts, controls and reach should also be checked on lower-end hardware before release. Brand trademark clearance and commercial music rights remain open business work.

## 16. Current and potential operating costs

New recurring infrastructure cost is zero. Local verification used existing hardware and free software. Eventual hosting, domains, commercial content rights and CI usage beyond included allowances will depend on the chosen provider, traffic and rights agreements.

## 17. Git branch and commits

Work is local on `feature/product-foundation`. Commits include `9d7b6f7` for tooling, `282d7cf` for the initial Play shell, `7cd68d5` for the mobile-first implementation, `4293e22` for the hydration timing fix and `dd27f4b` for tests and CI. The documentation commit contains this report. A remote repository, merge and deployment are outside this milestone.

## 18. Running locally

```sh
nvm install
nvm use
corepack enable pnpm
pnpm install --frozen-lockfile
pnpm dev
```

Visit [the homepage](http://localhost:3000/) and [the design-system specimen](http://localhost:3000/design-system/). Full static-build and browser-test commands are in the [README](../README.md).

## 19. Recommended next milestone

Review the foundation on a phone and a landscape tablet, including the practice sheet, both themes and persistence. Following sign-off, Milestone 02 can introduce discovery for cleared Malayalam and English content, including Manglish queries. [Roadmap](ROADMAP.md)
