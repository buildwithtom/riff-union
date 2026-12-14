# Song Studio operations

## Local setup

Use the pinned Node and pnpm versions. Start a disposable Supabase CLI project with Docker running, then run `supabase start` and `supabase db reset --local` **only in a disposable local project**. Reset recreates its database. The migrations create profiles and the private catalogue. The seed imports the three original arrangements at their existing URLs. Set the local project URL and publishable key in `.env.local` using `.env.example`, restart Next, register and verify an email. The hosted setup for mail and Google is in [Authentication](AUTHENTICATION.md).

From a trusted database-owner connection, verify the intended person's email and confirmed Auth UUID through the Supabase dashboard. Substitute that UUID in the following statement. To revoke, remove only that subject's row. Keep the studio schema outside the exposed PostgREST schemas. Never grant role-table access to client roles.

```sql
insert into studio.roles(user_id, role)
select id, 'admin' from auth.users
where id = '<verified-uuid>'::uuid and email_confirmed_at is not null
on conflict (user_id) do nothing;
```

Open **Profile → Open Song Studio**. Create a song or duplicate an arrangement to give the same work another guitar sheet. Choose its stable public URL before the first save. Place the lyric cursor, type or choose a chord and select **Place chord**. A line's chord buttons remove individual cues. Empty lyrics accept instrumental chords. Mobile has an editor/preview switch. Wide screens display the reader alongside the editor.

Autosave appends private revisions after a pause. The Save draft button and Command/Ctrl+S also write a revision. A generation conflict requires reopening the latest draft. Copy unsaved ChordPro before reloading. Recover a previous revision into a new draft and explicitly publish it to replace the public version. Archive withdraws the arrangement. Restore returns it to draft. Database owners can inspect `studio.events` and version authors/timestamps for an audit.

## Rights and publication

Record the source, rights holder, documentary reference, attribution and any restrictions per revision. The private reference can identify a document in owner-managed secure storage. Publish accepts verified original, licensed or public-domain status and worldwide clearance. A territorial restriction, missing evidence or expired licence blocks publication. Expired published versions drop out of public reads. Only attribution accompanies the public arrangement. Administrators remain responsible for actually verifying evidence.

## ChordPro subset

Use title, artist, composer, key, capo, tempo, time, language, transliteration, difficulty, notes and repeated alias directives. Use `{start_of_verse}` and `{end_of_verse}` or matching intro, chorus, pre_chorus, bridge, interlude and outro pairs. Named sections export as `{section: Name}` followed by `{end_of_section}`. Blank lines inside sections are preserved. For example:

```text
{title: Evening Sky}
{key: G}
{start_of_verse}
[G]Underneath the evening [D]sky

[Em][C]
{end_of_verse}
```

Supported symbols use A–G, an optional sharp or flat, and major, m, m7, maj7, sus4 or add9. Escape literal brackets, braces and backslashes with a backslash. Import reports the line for unsupported syntax. Copy the source to export, or paste and select Apply import. Rights, identifiers, ownership and revision history stay outside exports.

## Hosting and capacity

Run `pnpm build` then `pnpm exec next start` on a Node-compatible host. Configure the same public Supabase connection at build and runtime. Set the approved HTTPS origin only for a public release. The application reads published revisions on request. Keep intermediary caches from caching withdrawn song responses. Review the migration, seed rights and recoverable database backup before authorizing a production rollout.

Local incremental service cost is $0. An existing compatible Node host with spare capacity can have zero incremental fixed hosting cost. A new host adds its compute, bandwidth and database request charges. Size the plan from measured traffic and owner approval. No new software dependency or paid resource is required. The public search returns 24 summaries plus a continuation indicator. Substring matching scans published metadata. Profile against a representative catalogue before adding a trigram index, a search service or sitemap sharding.

## Repeat the checks

Run the validation commands in the README. PostgreSQL policy tests use disposable PGlite roles. For real browser integration, start the configured site and local Supabase stack, assign a verified disposable administrator as above, then run `node tests/live/studio.mjs` with `RIFF_TEST_SITE`, `RIFF_TEST_ADMIN_EMAIL` and `RIFF_TEST_ADMIN_PASSWORD` in the local process environment. Set `RIFF_SCREENSHOT_DIR` to capture both themes. The script writes test arrangements only on a loopback site. The existing email integration test also needs local Mailpit. Use a fresh project for a clean catalogue.
