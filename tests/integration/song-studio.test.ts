import { PGlite } from "@electric-sql/pglite";
import { readFile } from "node:fs/promises";
import { beforeAll, afterAll, it, expect } from "vitest";

const db = new PGlite();
const admin = "10000000-0000-4000-8000-000000000001";
const id = "20000000-0000-4000-8000-000000000002";
beforeAll(async () => {
  await db.exec(`create role anon;create role authenticated;create schema auth;create table auth.users(id uuid primary key);
 create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;
 insert into auth.users values ('${admin}');`);
  for (const path of [
    "supabase/migrations/20261213165421_song_studio.sql",
    "supabase/seed.sql",
    "supabase/seed.sql",
  ])
    await db.exec(await readFile(path, "utf8"));
  await db.query("insert into studio.roles values($1,'admin')", [admin]);
}, 30000);
afterAll(() => db.close());
it("keeps drafts and evidence private, serializes edits and atomically withdraws releases", async () => {
  await db.exec("set role anon");
  expect(
    (await db.query("select slug from public.published_arrangements")).rows,
  ).toHaveLength(3);
  await expect(db.query("select public.studio_list()")).rejects.toThrow();
  await db.exec("reset role; set role authenticated");
  await expect(db.query("select public.studio_list()")).rejects.toThrow();
  await expect(
    db.query("insert into studio.roles values($1,'admin')", [id]),
  ).rejects.toThrow();
  await expect(db.query("select * from studio.versions")).rejects.toThrow();
  await expect(
    db.query("select studio_transition($1,1,'publish')", [id]),
  ).rejects.toThrow();
  await db.query("select set_config('request.jwt.claim.sub',$1,false)", [
    admin,
  ]);
  const original = (
    await db.query<{ sheet: Record<string, unknown> }>(
      "select sheet from published_arrangements limit 1",
    )
  ).rows[0]!.sheet;
  const sheet = { ...original, title: "New original" };
  const rights = {
    status: "Unreviewed",
    holder: "Union",
    source: "Local original",
    reference: "private record",
    expiry: "",
    territory: "Worldwide",
    attribution: "Union",
  };
  const save = (n: number) =>
    db.query("select studio_save($1,$2,'new-original',$3,$4)", [
      id,
      n,
      JSON.stringify(sheet),
      JSON.stringify(rights),
    ]);
  const action = (n: number, op: string) =>
    db.query("select studio_transition($1,$2,$3)", [id, n, op]);
  const visible = () =>
    db.query<{ sheet: typeof sheet }>(
      "select sheet from published_arrangements where slug='new-original'",
    );
  await save(0);
  expect((await visible()).rows).toHaveLength(0);
  await expect(action(1, "publish")).rejects.toThrow(/rights/);
  rights.status = "Original";
  await save(1);
  await action(2, "publish");
  sheet.title = "Private change";
  await save(3);
  const publicSheet = (await visible()).rows[0]!.sheet;
  expect(publicSheet.title).toBe("New original");
  expect(JSON.stringify(publicSheet)).not.toContain("private record");
  await expect(save(3)).rejects.toThrow(/Reload/);
  await action(4, "unpublish");
  expect((await visible()).rows).toHaveLength(0);
  await action(5, "archive");
  await expect(save(6)).rejects.toThrow();
  await action(6, "restore");
  expect(
    (
      await db.query("select studio_read($1,1)->'sheet'->>'title' as title", [
        id,
      ])
    ).rows,
  ).toEqual([{ title: "New original" }]);
});

it("denies every private operation to ordinary authenticated subjects", async () => {
  await db.exec("reset role;set role authenticated");
  await db.query("select set_config('request.jwt.claim.sub',$1,false)", [id]);
  for (const query of [
    "select studio_read($1)",
    "select studio_save($1,0,'trial','{}','{}')",
    "select studio_transition($1,0,'restore')",
  ]) {
    await expect(db.query(query, [id])).rejects.toThrow(
      /Administrator access required/,
    );
  }
  await expect(
    db.query("update studio.roles set role='admin'"),
  ).rejects.toThrow();
  expect((await db.query("select studio_is_admin() as allowed")).rows).toEqual([
    { allowed: false },
  ]);
});

it("rejects expired or restricted publication and keeps a duplicate under the same work", async () => {
  await db.exec("reset role;set role authenticated");
  await db.query("select set_config('request.jwt.claim.sub',$1,false)", [
    admin,
  ]);
  const original = (
    await db.query<{
      id: string;
      song_id: string;
      sheet: Record<string, unknown>;
    }>("select id,song_id,sheet from published_arrangements limit 1")
  ).rows[0]!;
  const copy = "30000000-0000-4000-8000-000000000003";
  const rights = {
    status: "Original",
    source: "Studio test",
    holder: "Riff Union",
    reference: "private",
    attribution: "Riff Union",
    expiry: "2000-01-01",
    territory: "Worldwide",
  };
  const save = (generation: number) =>
    db.query("select studio_save($1,$2,'copy-trial',$3,$4,$5)", [
      copy,
      generation,
      JSON.stringify(original.sheet),
      JSON.stringify(rights),
      original.id,
    ]);
  await save(0);
  await expect(
    db.query("select studio_transition($1,1,'publish')", [copy]),
  ).rejects.toThrow(/rights/);
  rights.expiry = "";
  rights.territory = "Limited";
  await save(1);
  await expect(
    db.query("select studio_transition($1,2,'publish')", [copy]),
  ).rejects.toThrow(/rights/);
  expect(
    (
      await db.query(
        "select x->>'songId' as work from studio_list('copy-trial','Draft','','',0) x",
      )
    ).rows,
  ).toEqual([{ work: original.song_id }]);
});
