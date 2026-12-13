# Architecture

Next.js renders published arrangements and their metadata on request using anonymous Supabase reads. Public discovery queries return bounded pages. A build without a Supabase connection or release origin can demonstrate the three bundled originals. A configured catalogue failure surfaces an error.

Public components consume the same mobile-first semantic tokens and light/dark palettes. The bootstrap applies saved or system appearance before hydration. Split content, musical calculations and playable guitar voicings when adding instruments. The chord preview schedules a short Web Audio strum from the selected guitar frets. Audio starts on user interaction and stops when the shape changes or the dialog closes.

## Runtime and indexing

A Node-compatible host serves the library, published song routes and current sitemap. Public indexing requires an explicitly approved HTTPS origin. Private Studio pages opt out of indexing. See [Song Studio operations](SONG_STUDIO.md) and [architecture decisions](DECISIONS.md#database-backed-song-publication).

## Accounts

The account shell uses a browser Supabase client. Supabase Auth verifies credentials and PostgreSQL row-level policies restrict profile data. [Authentication setup and security boundaries](AUTHENTICATION.md)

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
