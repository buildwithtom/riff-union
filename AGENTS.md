# Working on Riff Union

Read the applicable instructions and relevant documents in `docs/` before editing. Inspect the worktree, branch and existing implementation. Preserve other contributors’ changes.

## Product and scope

Build a mobile-first, accessible music product for Malayalam and English audiences. Prioritize accurate musical information, clear, compact song discovery and musician workflows. Play is the first module. Obtain review of the current milestone before proceeding down the [roadmap](docs/ROADMAP.md). Present only working actions and clearly label original demonstration content.

The public entry point is a searchable song library. Build musician-facing workflows with real content, usable touch targets and working controls. Keep design specifications and milestone explanations in repository documentation. Song pages pair lyric cues with instrument-independent chords and derive guitar diagrams from verified voicings.

## Mobile-first development is permanent

Start each view and workflow at 320 CSS pixels with real content and touch input. Put the narrow layout in the base CSS. Progressively enhance it with fluid semantic tokens and content-driven minimum-width queries. Preserve every core action across phone, tablet, landscape and desktop. Place frequent actions where one hand can reach them, keep controls at least 44 CSS pixels in each dimension, and support keyboard, screen readers and visible focus. Give every enabled button, icon control and link visible hover feedback inside `@media (hover: hover)`. Keep keyboard focus visible and touch actions available on the first tap. Use short, token-based transitions and honor reduced-motion preferences for dialog entry and dismissal.

Use the shared safe-area gutters and dynamic viewport sizing. Keep zoom enabled, respect reduced motion and allow text to reflow without clipping or horizontal page scrolling. Prefer static HTML, local subset fonts and small route-specific assets. Evaluate changes on slower networks and lower-end mobile hardware. Treat a tablet on a music stand and a phone turned sideways as design inputs from the start.

Run the mobile CI matrix when changing a core flow. Check 320 px, Android Chrome and iOS Safari experiences, landscape, tablet and wide layouts. Record engine, device profile, orientation and any physical-device verification gaps. Release validation includes representative real iOS and Android hardware.

## Engineering and design

- Use the Next.js App Router, strict TypeScript, CSS Modules and the pinned pnpm lockfile. Prefer server-rendered components. Keep client code close to interactive controls and browser APIs.
- Keep presentation, musical calculations, instrument-specific arrangements, audio and external data access separate. Add directories when they have a real consumer. Keep future musical calculations pure and independent of framework and instrument UI.
- Prefer named exports except where the framework expects a default. Use PascalCase component filenames, camelCase functions and variables, kebab-case routes and utility files, and descriptive names.
- Use semantic tokens for brand, typography, focus, spacing, borders and motion. Validate Union Press, Dark Performance and system mode. Preserve legibility of Malayalam text. Follow [design guidance](docs/DESIGN_SYSTEM.md).
- Target WCAG 2.2 AA. Check native semantics, keyboard flow, focus visibility, touch targets, contrast, reduced motion and narrow-screen reflow. Provide text equivalents for future musical diagrams.
- Evaluate compatibility, maintenance, licence, security, bundle size and ongoing cost before adding dependencies. Document meaningful choices. Get approval before paid dependencies, new external services, material architectural changes or irreversible actions. Include monthly cost estimates, scaling behavior, alternatives and vendor dependency for proposals with recurring costs.

## Security, rights and privacy

Keep secrets out of source and the client bundle. Validate untrusted input at boundaries. Use least privilege and minimize personal data. Future authenticated resources need server-side authorization at the data layer. Request informed permission before using a microphone or retaining audio. Skip real-user data collection during the foundation milestone.

Use original or appropriately cleared content under the [content policy](docs/CONTENT_POLICY.md). Record rights and provenance for fonts, imagery and music. Keep unreleased pages and catalogue placeholders out of search indexes.

## Verification and delivery

1. Use a focused `feature/*`, `fix/*`, `refactor/*` or `docs/*` branch. Verify the configured Git identity before local commits. Use focused Conventional Commits. Keep publishing, pushing and merging into main subject to explicit authorization.
2. Exercise the changed user flow. Use Vitest for deterministic logic and Playwright for browser behavior. Run frozen installation, formatting checks, ESLint, TypeScript, unit tests, a production build and relevant end-to-end tests. Use the commands in the [README](README.md).
3. Check rendered narrow and desktop layouts, keyboard operation, theme persistence, semantics, content provenance and security impact. Document measurements with their conditions. Distinguish checks that passed from checks that could not run.
4. Update the changelog and applicable docs. The milestone is done when the reviewed functionality works locally, checks pass, dependencies reproduce, docs match the code, and any unresolved limits are disclosed.

For milestone reports include the executive summary, completion status, functionality, changed files, technology versions, decisions, alternatives, dependency licences, commands, test and build/lint results, accessibility, security, performance measurements, debt, costs, Git branch and commits, local run instructions and recommended next milestone.
