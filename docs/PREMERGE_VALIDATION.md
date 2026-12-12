# Song discovery and reader pre-merge validation

Reviewed on 9 December 2026 against remote main at `263e348`. Main is an ancestor of the local feature branch. PR #1 still pointed at `c056e5e` when inspected. The merge gate is a successful hosted run on the candidate SHA. [Pull request](https://github.com/buildwithtom/riff-union/pull/1)

## Hosted CI diagnosis

| Run on 7 December (UTC)                                                                             | Evidence                                                                                                                                                                |
| --------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [PR, 19:23](https://github.com/buildwithtom/riff-union/actions/runs/47900299684)                    | Startup failure, zero jobs. GitHub reported an unexpected internal error. Support request ID `3EC1:3D6FC2:19324:27614:6B170792`.                                        |
| [Push, 19:26](https://github.com/buildwithtom/riff-union/actions/runs/47900557299)                  | Same annotation, zero jobs. Request ID `3E2E:3844E4:194A3:2763D:6B170780`. GitHub rejected a failed-jobs retry with HTTP 403 and “This workflow run cannot be retried”. |
| [Main, 10:46](https://github.com/buildwithtom/riff-union/actions/runs/47803506349/job/146575346208) | Checkout, Node, pnpm and frozen installation succeeded. Prettier reported README.md at step 6. The feature branch already contains the formatted README.                |

GitHub Status recorded an Actions and Pages disruption at 19:29 UTC involving workflow queueing and execution. The timestamps and annotations point to a service-side startup failure. The public incident update and run records do not identify an internal component or explicitly attribute those request IDs to the incident. GitHub Support can correlate them if the failure recurs. The workflow is identical to the one that started on main. All checks remain enabled. [Incident timeline](https://www.githubstatus.com/incidents/cnznxb68y8n8)

## Local checks

- Node 24.23.0, pnpm 12.26.0. Frozen installation, formatting, ESLint, strict TypeScript, 29 unit tests and the production static export passed. All three song routes were built.
- All 76 applicable browser cases passed. Six mobile profiles omit the desktop-only hover case and exercise touch paths instead. The desktop placement assertion raced the browser scroll event in the first run. It now waits for the same four-pixel alignment and passed five additional consecutive runs.
- The browser matrix covers 320 px, Android Chromium, iPhone WebKit portrait and landscape, iPad WebKit portrait and landscape, and desktop Chromium. It exercises native-script and transliterated search, language filtering, keyboard navigation, chord shapes and playback controls, transposition, autoscroll, performance mode, focus and reduced motion. Both themes are checked for reflow and automated accessibility violations on the library and the English and Malayalam readers.
- Verified the Malayalam lyric and language tag, loading of the local Malayalam font, and the rendered 320 px sheet in both themes. Decoded the SVG for all three D fingerings and matched each string to the accessible description. Physical-device testing, screen-reader listening and guitar-in-hand review remain release checks.

## Musical and engineering review

Across 12 roots and six qualities, all 153 offered forms contain the complete expected pitch-class set, with the root in the bass. Reviewed the 14 preferred shapes and both movable templates for each quality. Tests enumerate every form, compare its six strings to standard tuning and playback pitches, and check reach and fretting-finger count. Finger counts allow partial barres over higher frets while keeping open and muted strings clear. The maximum is four fingers, the widest fretted interval is four frets and the highest position is fret 15. High positions and low-position stretches can still be demanding on some instruments.

The E-root add9 grip now uses an adjacent-string partial barre when shifted, reducing its maximum reach from four fret intervals to two. The A-root alternative remains available. Every catalogue cue retains its harmonic identity across an octave in either direction. Fixed an inconsistent input check that accepted an invalid original key for zero or whole-octave transposition.

The dependency review found three direct runtime packages (Next.js, React and React DOM). Each development dependency is used by the build, checks or type system. The small pre-paint theme script duplicates preference resolution to apply the theme before hydration. Existing hydration and storage tests cover that boundary. ActionLink and SectionLabel have no current callers. The reader computes transposed names separately for the chord list and lyric cues using the same domain function. These are maintenance observations. This validation adds no dependencies, services or architecture changes.

## Owner action

Publish the validated feature head to PR #1 and confirm the hosted verify job succeeds on that revision before merging. If a fresh event again creates zero jobs, give GitHub Support both request IDs above and the new run URL.
