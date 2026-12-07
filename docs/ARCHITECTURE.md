# Architecture

Riff Union starts as one Next.js application with build-time rendering. Both foundation routes share the same layout and design tokens. The app ships HTML for the introductory page, original progression and reference specimens. Browser code handles the user's appearance preference.

## Boundaries in the foundation

| Location                 | Responsibility                                                                   |
| ------------------------ | -------------------------------------------------------------------------------- |
| `src/app/`               | Route composition, shared document layout, page metadata and crawl configuration |
| `src/components/layout/` | Brand, navigation and footer shared between routes                               |
| `src/components/ui/`     | Semantic primitives and the accessible theme control                             |
| `src/components/art/`    | Original editorial illustration                                                  |
| `src/features/practice/` | Practice sheet, original progression and bar-by-bar presentation                 |
| `src/lib/`               | Small shared policies used by rendering or interactions                          |
| `src/styles/`            | Global baseline, shared token roles and theme assignments                        |
| `public/`                | Assets served directly from the same origin                                      |
| `tests/`                 | Unit and browser checks for implemented behaviors                                |

Keep React rendering separate from persistence and music rules. The current practice preview is a fixed editorial example with no playback clock or theory dependency. Local browser storage holds the appearance choice. No account or backend participates.

## Mobile rendering and verification

The base CSS renders the 320-pixel reading and interaction flow. CSS Modules progressively add wider layouts. Shared tokens define fluid type, spacing, control dimensions and safe-area gutters. The document uses a device-width, zoomable viewport with edge-to-edge inset support and a flexible minimum height based on the dynamic viewport. Content stays in normal document flow as browser chrome changes height. Readable static HTML, a local font subset per script and deferred internal-reference navigation keep the first visit inexpensive.

Playwright exercises the production export with mobile Chromium and WebKit device profiles, a narrow-width boundary, tablet and landscape contexts and a desktop browser. Simulated safe-area fixtures test padding independently of emulators exposing physical cutouts. Release testing on physical devices covers operating-system UI, real touch ergonomics and lower-end hardware.

## Export and indexing

`next build` evaluates routes and writes the static site to `out/`. A static host can serve those files directly. Refreshing content requires a rebuild. A future server-enabled deployment can provide request-time rendering, cookies, server actions, authenticated APIs or incremental revalidation. Introducing one of these features requires changing the output mode, choosing a compatible runtime and testing its caching and authorization behavior. Static hosting has no runtime database connection, server process or image optimization service. [Next.js static export documentation](https://nextjs.org/docs/app/guides/static-exports)

Preview builds opt out of indexing. An approved public release may set `RIFF_PUBLIC_ORIGIN` to the HTTPS origin to emit a public homepage canonical URL, Open Graph URL, WebSite structured data and a sitemap containing the homepage. The design-system reference always has a noindex directive. Robots rules and noindex describe intended crawler behavior. Treat every file in a published export as publicly readable.

## Future music and data boundaries

| Concern                   | Intended responsibility                                                                                                                                                                                                                                                                                             |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Work and arrangement      | A work has a stable identity, language, aliases and rights provenance. An arrangement owns playable material for an instrument or ensemble. A guitar tab and a piano arrangement can describe different musical choices.                                                                                            |
| Music theory              | Pure functions and types represent pitch classes, spelling, intervals, chord qualities, extensions, inversions, slash bass, keys and transpositions. Model a chord such as Am7 once and pass its musical meaning to instrument-specific renderers.                                                                  |
| Structure and time        | Represent sections, meter, tempo and beat-relative chord events independently of scrolling speed or an audio clock.                                                                                                                                                                                                 |
| Instruments               | Resolve tunings, capo, playable voicings, finger positions and keyboard mappings. With a capo at fret 2, a G shape sounds A. Preserve both the shape shown to the guitarist and the sounding key used by other musicians. Verified guitar fingerings require additional constraints beyond identifying chord tones. |
| Audio                     | A browser-only adapter starts on user interaction, schedules timed events and releases resources. Load it on demand.                                                                                                                                                                                                |
| Discovery and persistence | Search across Malayalam script, English names and romanized aliases. Add validation and data-access boundaries when importing external records. Enforce authorization where data is accessed once accounts exist.                                                                                                   |

Play, Academy and Studio may share these capabilities as demand emerges. Add theory, notation or audio dependencies at the milestone that can verify their correctness and licensing. A migration to PostgreSQL, a hosted identity provider or paid infrastructure requires its own scope and operating-cost decision.
