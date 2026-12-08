# Song discovery and guitar reader

The local static export contains a searchable library and three original guitar arrangements. The captures below show the library and the first screen of “After the Rain”. They were taken in Chromium on desktop and Playwright WebKit using iPhone 15 and iPad profiles.

| Layout  | Library                                                               | Song reader                                                         |
| ------- | --------------------------------------------------------------------- | ------------------------------------------------------------------- |
| Phone   | [Light](phone-library-light.png) · [Dark](phone-library-dark.png)     | [Light](phone-reader-light.png) · [Dark](phone-reader-dark.png)     |
| Tablet  | [Light](tablet-library-light.png) · [Dark](tablet-library-dark.png)   | [Light](tablet-reader-light.png) · [Dark](tablet-reader-dark.png)   |
| Desktop | [Light](desktop-library-light.png) · [Dark](desktop-library-dark.png) | [Light](desktop-reader-light.png) · [Dark](desktop-reader-dark.png) |

## Decisions and limits

The catalogue uses three project-authored songs with documented provenance. Search matches titles, artists and curated Malayalam transliterations. Adding songs requires a rebuild. Chords use concert pitch, with a separate standard-tuning guitar voicing layer. The reader supports six chord qualities, transposition up or down six semitones and multiple fingerings per chord. Autoscroll is a reading aid with three speeds and stops at the end of the sheet. Play chord synthesizes the selected fingering locally with Web Audio, omitting muted strings.

The interface uses locally served Instrument Sans and Noto Sans Malayalam under the SIL Open Font License. The prototype adds no package dependencies or recurring services. The palettes retain their internal token definitions. A single appearance button controls the visible theme.

Physical-device ergonomics, screen-reader listening sessions, musician review of the arrangements and rights review for a public release remain open. The original foundation Lighthouse measurements predate this redesign. GitHub-hosted CI requires a remote run. See the [architecture](../../ARCHITECTURE.md) and [content inventory](../../CONTENT_POLICY.md).

## Verification

The frozen install, Prettier (including README.md), ESLint, strict type check, 29 unit tests and production build passed locally. All 61 Playwright tests passed across seven Chromium and WebKit profiles. Coverage includes search and language filters, song navigation, both themes, chord diagrams, transposition, autoscroll, performance mode, keyboard access, safe-area reflow and automated accessibility checks. The export contains three song routes and excludes the design-system route.
