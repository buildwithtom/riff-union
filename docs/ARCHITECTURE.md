# Architecture

The static App Router export contains the searchable library and a dedicated route for each original arrangement. Song content is authored locally and validated by domain tests. Search and language filters operate in the browser. The reader groups lyric fragments with chord events so text can wrap without losing chord placement. Transposition and guitar voicing selection live outside React. Autoscroll and reading mode are local reader interactions.

Public components consume the same mobile-first semantic tokens and light/dark palettes. The bootstrap applies saved or system appearance before hydration. Split content, musical calculations and playable guitar voicings when adding instruments. The chord preview schedules a short Web Audio strum from the selected guitar frets. Audio starts on user interaction and stops when the shape changes or the dialog closes.

## Export and indexing

`next build` evaluates routes and writes the static site to `out/`. A static host can serve those files directly. Refreshing content requires a rebuild. A future server-enabled deployment can provide request-time rendering, cookies, server actions, authenticated APIs or incremental revalidation. Introducing one of these features requires changing the output mode, choosing a compatible runtime and testing its caching and authorization behavior. Static hosting has no runtime database connection, server process or image optimization service. [Next.js static export documentation](https://nextjs.org/docs/app/guides/static-exports)

Preview builds opt out of indexing. An approved public release may set `RIFF_PUBLIC_ORIGIN` to the HTTPS origin to emit a public homepage canonical URL, Open Graph URL, WebSite structured data and a sitemap containing the library and the three original arrangements. The prototype song pages are available for review and the development showcase has been removed. Robots rules and noindex describe intended crawler behavior. Treat every file in a published export as publicly readable.

## Accounts

A statically exported account shell uses a browser Supabase client. Supabase Auth verifies credentials and PostgreSQL row-level policies restrict profile data. [Authentication setup and security boundaries](AUTHENTICATION.md)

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
