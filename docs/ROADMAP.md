# Product roadmap

Review and approve each milestone before beginning the next. The owner accepted the engineering foundation and authorized an overlapping prototype of discovery, transposition, guitar diagrams and the song workspace. Its review scope is three original songs, language and artist search, and a mobile guitar reader. Future milestones below describe the broader platform.

| Milestone                  | Acceptance criteria                                                                                                                                                                                                                                                                                                                                                                                                           |
| -------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 01 · Product foundation    | A frozen pnpm install, formatting, lint, strict type checks, meaningful unit tests, production export and browser smoke tests pass. Review the homepage, original static practice sheet and internal showcase on narrow and wide screens. Switch among the two brand themes and system preference, reload, and use the shell by keyboard. Inspect documentation, licensing, accessibility findings and any verification gaps. |
| 02 · Discovery             | Find cleared items using representative Malayalam, Manglish and English queries. Verify useful empty results, stable song and artist URLs, real content metadata and a sitemap limited to approved public pages.                                                                                                                                                                                                              |
| 03 · Core music engine     | Parse and transpose supported chords consistently, retain meaningful enharmonic spelling and distinguish sounding pitch from capo shapes. Test intervals, keys, qualities, extensions, inversions and invalid input independently of a browser. Aim for at least 90% coverage of critical domain logic and review the musical correctness of examples.                                                                        |
| Later · Instrument engine  | Render verified playable guitar voicings and piano note positions from shared chord data. Verify tuning, fret limits, alternative voicings and accessible text descriptions against reference cases.                                                                                                                                                                                                                          |
| Later · Song workspace     | Read a cleared chord sheet, change key or capo, use autoscroll and operate practice and performance controls with touch and keyboard.                                                                                                                                                                                                                                                                                         |
| 06 · Audio and playback    | Hear original synthesized previews after a user gesture, play a timed progression, change tempo and stop cleanly. Load audio code only on routes that use it.                                                                                                                                                                                                                                                                 |
| 07 · Content and community | Enforce authorization in storage and data access. Verify private songbooks, moderation, correction history, rights evidence and publication approval before a submission appears publicly.                                                                                                                                                                                                                                    |
| 08 · Product validation    | Audit accessibility, SEO and performance on representative devices. Record test conditions and musician feedback. Establish permission for deployment and any privacy-preserving measurement.                                                                                                                                                                                                                                 |

## Milestone 04 · Song Studio

The owner brought forward administrator authoring, dynamic publication and revision recovery. See the [engineering handoff](HANDOFF.md) for current validation and outstanding release decisions. Additional instruments remain future work.

## Milestone 05 · Song Discovery & Popularity

Review the weekly default, time and language filters, private deduplication and public ranking movement on the homepage. Production activation requires the popularity migration and a privacy review.

## Mobile acceptance for every milestone

Demonstrate each core workflow from 320 CSS pixels upwards with touch and keyboard. Check iOS Safari and Android Chrome experiences, tablet layouts and short landscape viewports. Verify safe-area spacing, dynamic viewport changes, readable text, 44-pixel controls and availability of actions without hover. Include mobile viewport coverage in CI. Evaluate slower-network performance in the lab and verify on representative physical devices as part of release validation.

## Validation targets

Aim for Lighthouse performance ≥90 and technical SEO 100 on indexable public pages under recorded test conditions. At launch measure LCP ≤2.5 seconds, INP ≤200 milliseconds and CLS ≤0.1 at the 75th percentile when sufficient real-user data is available. Local audits and field data answer different questions. Preview robots directives intentionally prevent indexing.

## Later product decisions

Advanced tablature, licensed commercial works, additional instruments, band or choir collaboration, offline delivery, premium subscriptions, Academy and AI-assisted tools each need product validation and a rights, privacy and cost review before implementation.
