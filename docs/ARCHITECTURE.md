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

## Popular songs

Public song routes record one point on visible open and two more after 30 visible seconds. Background time pauses the timer. Studio previews and prefetches do not mount the tracker. The existing Supabase session supplies the verified subject when signed in. Anonymous browsers use a random local identifier rotated on the next visit after 24 hours. The client skips collection for Do Not Track or Global Privacy Control. A storage or telemetry failure leaves the reader usable.

PostgreSQL checks publication on each call, assigns time and points, and enforces one open and one bonus per work and identity in a 24-hour receipt. Repeated opens cannot add another bonus. Receipts store a work-specific hash, timestamp and bonus flag. Accepted events prune expired receipts in batches, so inactive sites may retain expired rows until traffic resumes. Only aggregate points are retained long term. The ranking tables store no raw account ID, IP, email or user agent. Verify hosting log retention and applicable consent requirements before activation. Clearing browser storage, identity changes and scripted anonymous IDs can bypass deduplication. Apply gateway rate limits if needed.

The ranking RPC sums UTC hourly buckets for Today (current hour plus 23 prior hours), This week (current hour plus 167 prior hours) and All time. Movement compares adjacent windows, or lifetime rank 24 hourly buckets earlier. A new entry had no score in the comparison period. Older buckets roll into lifetime totals on writes. Language selection and current publication eligibility apply before grouping by work. A work links to its highest scoring visible arrangement, breaking ties by slug. Equal work totals use stable song IDs. The response contains at most ten summaries and movement, with a private 30-second browser cache. A withdrawn title may briefly remain in cached results, while the reader checks live publication.

Each participating page view makes up to two existing Supabase RPC requests, and each chart load uses one bounded result query. No external analytics package or scheduled worker is required. Monitor write contention and all-time aggregation cost as the catalogue grows.
