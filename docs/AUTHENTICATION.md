# Authentication foundation

The library and chord sheets are public server-rendered pages. Email registration, verification, login, logout, Google OAuth, recovery, and an authenticated profile use Supabase. The account page reads the verified email from Auth and lets its owner save a private display name. No personal data is embedded in the account shell. [Architecture decision](DECISIONS.md#authentication-foundation)

## Configure a project

1. Choose a Supabase project you own and a canonical HTTPS application origin. Use a separate development project or the local stack for testing. In Authentication → URL Configuration set **Site URL** to the application origin without a trailing slash. Allowlist the exact application URLs ending in `/auth/verify/`, `/auth/recover/`, and `/auth/callback/`. Keep development origins out of the production allowlist.
2. In Authentication → Sign In / Providers enable email/password signup and **Confirm email**. Set the minimum password length to 12; configure appropriate session lifetimes and email request limits. Paste the checked-in confirmation and recovery HTML into the matching email templates. These templates build a fixed URL from the Site URL and pass a single-use token hash in the fragment. The page removes it from browser history and waits for the user to confirm or submit a password. [Confirmation template](../supabase/templates/confirmation.html) · [Recovery template](../supabase/templates/recovery.html) · [Supabase password auth](https://supabase.com/docs/guides/auth/passwords)
3. Configure production SMTP with your sender address, SMTP host, port, username and password in Supabase. Verify the sending domain with the mail provider, disable link rewriting/tracking on auth mail, and test delivery to an external mailbox. Supabase's default sender is restricted to project-team addresses and currently allows two messages per hour. [SMTP restrictions](https://supabase.com/docs/guides/auth/auth-smtp)
4. Review the migration and apply it to the chosen project only with owner authorization. The SQL Editor can execute the checked-in transaction. Ensure the Data API exposes the public schema. The migration explicitly revokes default table privileges, enables RLS and grants authenticated users select, insert and update under owner-only policies. The UUID primary key references Auth users with cascading deletion. Saving a name lazily creates the row. [Migration](../supabase/migrations/20261209113935_private_profiles.sql)
5. In Google Cloud configure the OAuth consent screen, audience/test users and a **Web application** OAuth client. Add the application origin under **Authorized JavaScript origins**. Under **Authorized redirect URIs**, enter the Supabase provider callback shown in the dashboard, normally `https://<project-ref>.supabase.co/auth/v1/callback`. Enable Google in Supabase and enter its client ID and client secret there. Supabase returns the user to the app's `/auth/callback/`. The app exchanges the code using the initiating browser's PKCE verifier. [Google setup](https://supabase.com/docs/guides/auth/social-sign-in/auth-google) · [PKCE](https://supabase.com/docs/guides/auth/sessions/pkce-flow)
6. Copy `.env.example` to `.env.local`. Set `SUPABASE_URL` to the project origin and `SUPABASE_PUBLISHABLE_KEY` to its `sb_publishable_` key. Set `RIFF_GOOGLE_AUTH_ENABLED=true` after configuring Google. Restart the dev server or rebuild the export when these values change. The build validates the key prefix and permits plain HTTP only for loopback. Keep database credentials, service-role keys, SMTP credentials and the Google secret outside the app.

## Session and authorization boundaries

The maintained Supabase JS client persists and refreshes browser sessions. The header observes session changes for navigation. Auth verifies the identity for account reads and password changes, and Postgres enforces the JWT subject for reads and writes, including reassignment attempts. Authorization uses no editable profile metadata. Logout revokes the current session's refresh credentials; issued access tokens can remain valid until their expiry. Redirect destinations are fixed. Callback pages use a no-referrer policy. Trust scripts on the application origin carefully because browser sessions are accessible to JavaScript. [Supabase sessions](https://supabase.com/docs/guides/auth/sessions) · [Row-level security](https://supabase.com/docs/guides/database/postgres/row-level-security)

## Reproduce verification

Run the regular formatting, lint, type, unit, browser and build commands in the README. The default `pnpm test` includes a PostgreSQL policy integration test using PGlite, the real migration and fixture Auth roles/subjects. The browser matrix checks mobile layouts, both themes, validation, public discovery and the reader. Missing configuration leaves public routes usable and disables credential submission.

For a real email and isolation test, start a fresh disposable Supabase CLI stack with Docker and the checked-in `supabase/config.toml` using `supabase start`. Use `supabase status` to find its publishable key. The default local settings use the app at `http://localhost:3000`, the API at `http://127.0.0.1:54321` and Mailpit at `http://127.0.0.1:54324`. Put the API URL and publishable key in `.env.local`, run `pnpm dev`, then in a second terminal run:

```sh
node --env-file=.env.local tests/live/auth.mjs
```

The live test requires local Chromium (`pnpm exec playwright install chromium`). It creates two disposable users, reads email through Mailpit, confirms links in a real browser, checks independent user JWTs against PostgREST, rotates a password and rejects the old password. It accepts only loopback service URLs. Override `RIFF_TEST_SITE` and `RIFF_TEST_MAIL` for alternate local ports and configure matching Site URL and redirect settings.

## Verification and operating limits

Formatting, lint, strict TypeScript, all 32 unit/database checks and the production build passed. The configured export passed 83 browser cases across seven profiles; six touch profiles omit the desktop hover case. The unconfigured export also passed the account checks at 320 px and on desktop. The hosted run on the preceding commit matched both the application alert and the Next.js route announcer. The corrected assertions wait for the registration heading and select alerts within the active page. [Hosted run](https://github.com/buildwithtom/riff-union/actions/runs/48329654745)

Real local verification used Supabase Auth 2.199.0, PostgreSQL 19, PostgREST 16.7 and Mailpit 1.34.1. Tests passed for signup, rejection before verification, confirmation, login, session refresh, logout, profile persistence, cross-account isolation, recovery and password replacement. The provider-disabled Google response was exercised. A successful Google consent round trip, hosted email delivery and production settings require the owner's configured project.

The new production dependency is the MIT-licensed `@supabase/supabase-js@2.120.0`, compatible with the pinned Node 24 runtime. PGlite 0.6.2 is Apache-2.0 and test-only. Local verification incurred no recurring service charges. Supabase lists a free tier and Pro starting at USD 25/month; SMTP, compute and usage charges depend on the chosen providers and volume. [Supabase pricing](https://supabase.com/pricing)

### Mobile screenshots

| Screen                | Union Press                             | Dark Performance                      |
| --------------------- | --------------------------------------- | ------------------------------------- |
| Login                 | [Light](review/auth/login-light.png)    | [Dark](review/auth/login-dark.png)    |
| Registration          | [Light](review/auth/register-light.png) | [Dark](review/auth/register-dark.png) |
| Email verification    | [Light](review/auth/verify-light.png)   | [Dark](review/auth/verify-dark.png)   |
| Forgot password       | [Light](review/auth/forgot-light.png)   | [Dark](review/auth/forgot-dark.png)   |
| Reset password        | [Light](review/auth/recover-light.png)  | [Dark](review/auth/recover-dark.png)  |
| Authenticated profile | [Light](review/auth/profile-light.png)  | [Dark](review/auth/profile-dark.png)  |
