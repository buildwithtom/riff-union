# Design system

Riff Union is a musician’s working library. The first screen offers title and artist search, language filters and full-row links to playable guitar arrangements. Each row identifies the original key, song, artist, language and difficulty. The shared header contains a home link and an appearance toggle. Tokens and this document are the design reference.

## Start at 320 CSS pixels

Place the search above the filters and results. Each language filter has a minimum 44-pixel target. An empty result set offers one action to reset the filters. The song list starts as a single column with metadata under the title. At 42rem there is room to align language and difficulty across rows. Keep the link target across the full row and preserve reading order when users zoom. The available result count is a live region.

Use the available viewport height and safe-area insets. Song readers can hide surrounding navigation during performance. Allow chord/lyric groups to wrap without detaching the chord from its lyric. Keep accidental signs and finger positions readable on a phone. Reduced-motion settings suppress incidental transitions. Autoscroll is a musician-controlled reading action.

## Color roles

| Role                         | Union Press | Dark Performance |
| ---------------------------- | ----------- | ---------------- |
| Canvas                       | `#F5F0E6`   | `#191A17`        |
| Surface                      | `#E9E1D3`   | `#292B25`        |
| Primary ink                  | `#1D1C19`   | `#F5F0E6`        |
| Brand, primary action, focus | `#AD3828`   | `#FF775E`        |
| Primary action label         | `#FFFFFF`   | `#191A17`        |
| Muted text                   | `#685F54`   | `#B3AEA2`        |
| Success                      | `#326634`   | `#90C99C`        |
| Warning                      | `#795717`   | `#E4BE6F`        |
| Danger                       | `#953421`   | `#FF9585`        |

Use the brand token for keyboard focus and active chord emphasis. Secondary ink represents inactive chords. Disabled text inherits the muted token. Keep disabled state programmatically exposed. The muted border separates decorative sections, while `--color-border-control` identifies interactive controls against the surface.

The approved light stone, `#71695F`, reaches only 4.16∶1 on sand. Darkening the muted text to `#685F54` yields 4.82∶1 there. The primary label/action pairs reach 6.23∶1 in Union Press and 6.70∶1 in Dark Performance. Ratios use WCAG relative luminance and refer to opaque solid pairs. Evaluate every additional foreground/background combination in its actual context. Distinguish choice, status and disabled controls through labels or shape as well as color. [WCAG 2.2 quick reference](https://www.w3.org/WAI/WCAG22/quickref/)

## Typography and language

Instrument Sans is the shared interface and title face. Its broad lowercase forms keep artist names and short search queries legible. A single variable font supplies weights 400–700, including compact semibold song titles and the wordmark. Barlow’s narrower forms and IBM Plex Sans’s more technical appearance were alternatives. Instrument Sans gives the dense library a consistent line of type from the search field into each arrangement.

Notation uses the system monospace stack (SFMono-Regular, Menlo, Consolas or monospace) for aligned guitar positions, pitches and technical values. Noto Sans Malayalam supplies Malayalam glyphs in every role. Use `lang="ml"` for Malayalam titles and passages and retain normal tracking for the script.

The locally served Latin weight subset of Instrument Sans comes from `@fontsource-variable/instrument-sans@5.3.1`. The local Noto Sans Malayalam subset loads for its Unicode range. Both carry the SIL Open Font License 1.1 in `public/fonts/`. System fallback fonts use installed device faces. [Instrument Sans upstream](https://github.com/Instrument/instrument-sans) · [Noto Sans Malayalam upstream](https://github.com/google/fonts/tree/main/ofl/notosansmalayalam) · [SIL Open Font License](https://openfontlicense.org/open-font-license-official-text/)

## Working with tokens

Use semantic properties such as `--color-text-primary`, `--color-surface`, `--color-action-primary-text`, `--font-display`, `--font-ui` and `--font-mono`. Define new shared measurements and interaction roles in `src/styles/`. Component CSS Modules own layout and local composition. Keep screen-reader order logical when desktop columns collapse. Give titles room to scale with text zoom and chord groups room to wrap.

Union Press is the first-visit default and Dark Performance is the internal dark palette. The accessible “Dark mode” button shows a moon in light mode and a sun in dark mode. It exposes the current state with `aria-pressed`. Previously saved system preferences continue following the operating system. A click explicitly selects light or dark and persists that choice when storage is available. The reader’s performance mode controls its interface density independently.

## Interaction review

Use native controls with meaningful labels, visible focus, a bypass link and generous touch targets. Keep essential context available with reduced motion. Give meaningful illustrations text alternatives and hide redundant visual marks from assistive technology. Validate normal text at 4.5∶1, large text and meaningful UI boundaries at 3∶1, and reflow at 320 CSS pixels. Automated validation supplements keyboard, screen-reader and real-device review. [WCAG 2.2 quick reference](https://www.w3.org/WAI/WCAG22/quickref/)

## Interaction feedback

Give every enabled button, icon control and link visible hover feedback inside `@media (hover: hover)`. Keep keyboard focus visible and touch actions available on the first tap. Use short, token-based transitions and honor reduced-motion preferences for dialog entry and dismissal. [CSS hover capability](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/hover) · [WCAG focus visibility](https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html) · [WCAG interaction motion](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html)

Chord previews anchor to the selected lyric cue or fingering button. Prefer placement above, flip below when space is limited, and keep the panel within the safe-area gutters. Center the full chord symbol above the diagram. Hover previews leave focus in place. Click, tap, Enter or Space pins the preview for browsing shapes and playing audio.

The primary navigation shows Songs, Academy and Pro. On narrow screens the links occupy a second header row. Wider layouts place them between the brand and the account controls. The filled account link opens login for guests and the profile for signed-in musicians.
