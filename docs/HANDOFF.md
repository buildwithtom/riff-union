# Milestone 04 engineering handoff

## Delivered for review

On `feature/song-studio`, an administrator can open **Profile → Open Song Studio**, create or duplicate a guitar arrangement, edit sections and Unicode lyrics, position chord cues, import/export ChordPro, preview, save and publish. A private edit leaves the public revision intact. Unpublish or archive withdraws the URL. Restore and revision recovery preserve history.

The database foundation is in `d7cb074`, request-time discovery in `4af9913`, dashboard in `dcbe6a9`, authoring in `6695be0`, and pagination, device fixes and live validation in `6a575da`. The existing login and song reader remain the entry points. No new dependency is needed.

## Architecture and security

See [decisions](DECISIONS.md#database-backed-song-publication) for rendering and data ownership, and [operations](SONG_STUDIO.md) for deployment, first-admin assignment, rights review, cost and ChordPro syntax. The private schema holds work identities, guitar arrangements, credited artists/composers, immutable versions, rights, administrative roles and publication events. The public projection exposes the approved revision. Limited browser roles cannot write tables directly. Database functions check admin membership and the expected generation. No protected content is placed into the server-rendered Studio shell.

## Verification

- Frozen offline installation, Prettier, ESLint, Next route type generation, TypeScript and production builds passed with the pinned toolchain. The normal build used Turbopack. The separately configured live production server used webpack.
- Vitest passed 38 tests across 8 files. Disposable database tests exercised admin and ordinary users, private records, revision integrity, conflicting saves, duplicate identity, expired and restricted rights. Parser tests covered blank lines, chord-only lines, unsupported input and Malayalam graphemes.
- Playwright passed 97 tests across seven browser profiles. Six desktop-pointer hover cases skipped on touch profiles by design. Covered public discovery, both themes, existing reader and auth screens, and signed-out Studio entry.
- Real loopback GoTrue, PostgreSQL 19.0, PostgREST and Mailpit verified email confirmation, registration, reset, login, logout, profile persistence and cross-user isolation. A verified test administrator exercised visual placement, undo/redo, ChordPro, save/reopen, publish/search, initial server-rendered song HTML, transposition, chord dialog, autoscroll, private editing, withdrawal, archive/restore, revision recovery and duplication on desktop Chromium and iPhone-profile WebKit. No provider mock was used in these runs.
- [Eight review screenshots](review/studio/README.md) document both themes at 320 px and desktop width. No physical phone or hosted Google consent flow was tested. The repository CLI configuration targets PostgreSQL 17, so repeat the migration on the target major version in staging. Large-catalogue throughput and production hosting cost require real deployment assumptions.

## Pending owner decisions

Select or approve the Node-compatible host and acceptable operating budget. Confirm production Supabase configuration, SMTP and OAuth setup, backup and restore procedures, the first administrator's verified UUID and release rights for the originals. Migrations, seed, deployment and merge require separate authorization. There are no known release-blocking defects from the local checks. Search currently scans published metadata, and an individual sitemap is appropriate only below the protocol limit. Follow up with index/query profiling and sitemap sharding as volume grows.

## Recommended next action

Review the branch and exercise one publish–revise–withdraw cycle in owner-approved staging. Verify both themes on physical iOS and Android devices before release. Keep additional instruments and community submissions for a separately approved milestone.
