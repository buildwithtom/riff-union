# Architecture decisions

The product owner subsequently approved a searchable catalogue and guitar reader. The original static study and internal showcase have been superseded by three authored songs, a focused transposition model and standard-tuning guitar diagrams. The table below records the initial foundation decisions.

| Decision                                       | Alternatives considered                                                | Reason and cost                                                                                                                                                                                                        |
| ---------------------------------------------- | ---------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| One App Router application with static export  | Server-render every request, client-only SPA, separate module services | Build-time HTML gives readers and crawlers a complete page and keeps runtime hosting simple. New published material requires another build. Request-time personalization will require a deliberate runtime transition. |
| Run CI on Node 24 LTS and pin pnpm             | Current-only Node releases and floating tooling                        | A supported runtime line and committed lockfile give reviewers a common installation target. Review patches and lockfile changes together. [Node release schedule](https://nodejs.org/en/about/previous-releases)      |
| CSS Modules and semantic custom properties     | CSS-in-JS, a third-party design system                                 | Scoped component rules and shared tokens keep rebranding inexpensive. Engineers must maintain the token contract and test both appearances.                                                                            |
| Local, pre-paint theme selection               | Request-time theme cookies or a post-hydration switch                  | A static export can honor a returning user's selection before content paints. Storage can be unavailable and a user's choice can then last only for the current page session.                                          |
| Two local webfont subsets and OS UI/mono fonts | A remote font service, system-only display type, a full font suite     | The display face establishes the brand and Malayalam coverage is predictable. Two font assets add transfer cost on pages that use them and require licence notices.                                                    |
| Fixed original music exercise                  | Recognizable commercial songs or an early theory engine                | A small practice sheet lets musicians evaluate readability with minimal legal and technical overhead. Interactive transposition and verified voicings need domain tests in later milestones.                           |
| Release-gated metadata                         | Index every build or hardcode a speculative domain                     | Local builds stay out of indexes. An approved public origin enables correct canonical URLs. The showcase remains an internal reference even if the export is hosted.                                                   |

## Mobile layout contract

Start at 320 CSS pixels and expand when content has sufficient room. A base stack with minimum-width enhancements lets the same HTML support touch, external keyboards, short landscape sessions and wide workspaces. Device-specific pages would duplicate navigation and practice content. Fluid type, safe-area gutters and dynamic viewport height support a range of hardware within one shell. Playwright profiles make checks repeatable in CI. Real iOS and Android hardware remains part of release validation.

## Revisit triggers

### Compiler and lint compatibility

TypeScript 6.0.3 falls inside the supported range of typescript-eslint 8.74.0. The registry's newer TypeScript 7 release falls outside it. ESLint 10 runs the official Next.js Core Web Vitals plugin, React Hooks rules, JavaScript recommended rules and typescript-eslint directly. This keeps development on a supported ESLint release while the React and JSX accessibility plugins bundled by the full Next preset still declare ESLint 9 peer ranges. The browser suite checks the rendered interface with axe. Recheck package peer ranges during toolchain upgrades. [Next.js ESLint configuration](https://nextjs.org/docs/app/api-reference/config/eslint) · [typescript-eslint dependency versions](https://typescript-eslint.io/users/dependency-versions/)

### Hosting costs

Reconsider static export when authenticated server reads or rapidly changing publication state become necessary. Measure new dependencies on the routes that need them. Bring licensing, recurring costs, expected growth and vendor dependency to review before adopting a hosted service. The foundation has no provisioned cloud resources or paid APIs. Local development uses existing hardware. CI usage and eventual hosting or domains depend on the owner's plan and traffic.

## Authentication foundation

Retain the static export. The public library and chord sheets remain build-time HTML. The browser submits credentials to Supabase Auth over HTTPS. Supabase verifies identities and refreshes sessions. PostgreSQL enforces private profile access on every Data API request using the authenticated subject. Account HTML contains a public shell with no embedded user records.

A server-enabled Next.js deployment could keep session credentials in HttpOnly cookies with a backend handling every private operation. That would introduce a request-time host, CSRF controls and per-user cache isolation. This milestone has no privileged application operations. The browser approach keeps static hosting viable but gives trusted origin scripts access to the session, making script provenance and XSS prevention essential. Revisit a server backend before adding privileged workflows.

Use a publishable key, the official JavaScript SDK, fixed same-origin return routes and PKCE for Google. Email confirmation and recovery use single-use verification hashes. The public catalogue stays in source control. [Supabase sessions](https://supabase.com/docs/guides/auth/sessions) · [PostgreSQL authorization](https://supabase.com/docs/guides/database/postgres/row-level-security)

## Database-backed song publication

Use the existing Next.js runtime in Node server mode. Render current public song HTML, metadata and a paginated discovery query on request. Unpublishing or expiring permission takes effect on the next request. Static generation with rebuild hooks adds publication latency and a deployment dependency. A browser-only shell loses initial song HTML and social metadata. A Node process or compatible serverless deployment adds hosting and database reads. No hosting change is applied by this branch. Use a public key for anonymous server reads and the existing user's session for Studio writes.

Store immutable revisions and rights evidence in a private schema. PostgreSQL serializes changes per arrangement, checks the editor's expected generation and atomically changes the public revision pointer and audit history. Publish a separate, explicit projection of approved fields. Song identity is independent of an instrument arrangement's stable slug. Credit identities can be shared across revisions. A duplicate is another guitar arrangement of the same work.
