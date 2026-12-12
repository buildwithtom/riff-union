import { PGlite } from "@electric-sql/pglite";
import { readFile } from "node:fs/promises";
import { afterAll, beforeAll, expect, it } from "vitest";

// Actual PostgreSQL engine. The Auth schema and validated JWT subject normally
// supplied by Supabase/PostgREST are fixtures in this isolated database.
const db = new PGlite();
const alice = "10000000-0000-4000-8000-000000000001";
const bob = "10000000-0000-4000-8000-000000000002";
beforeAll(async () => {
  await db.exec(`create schema auth;
 create table auth.users(id uuid primary key);
 create role anon; create role authenticated;
 create function auth.uid() returns uuid language sql stable as
 $$ select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;
 grant usage on schema auth to authenticated;
 insert into auth.users values ('${alice}'),('${bob}');`);
  await db.exec(
    await readFile(
      new URL(
        "../../supabase/migrations/20261209113935_private_profiles.sql",
        import.meta.url,
      ),
      "utf8",
    ),
  );
}, 20000);
afterAll(() => db.close());

it("enforces owner-only profile access on select, insert and update", async () => {
  await db.exec("set role authenticated");
  await db.query("select set_config('request.jwt.claim.sub',$1,false)", [
    alice,
  ]);
  await db.query("insert into public.profiles values ($1,'Alice')", [alice]);
  await expect(
    db.query("insert into public.profiles values ($1,'Other')", [bob]),
  ).rejects.toThrow();
  await expect(
    db.query("update public.profiles set user_id=$1", [bob]),
  ).rejects.toThrow();
  await db.query("select set_config('request.jwt.claim.sub',$1,false)", [bob]);
  expect((await db.query("select * from public.profiles")).rows).toEqual([]);
  expect(
    (
      await db.query(
        "update public.profiles set display_name='Other' returning user_id",
      )
    ).rows,
  ).toEqual([]);
  await db.query("insert into public.profiles values ($1,'Bob')", [bob]);
  await db.query(
    "update public.profiles set display_name='Bobby' where user_id=$1",
    [bob],
  );
  expect(
    (await db.query("select display_name from public.profiles")).rows,
  ).toEqual([{ display_name: "Bobby" }]);
  await expect(db.query("delete from public.profiles")).rejects.toThrow();
  await db.exec("reset role; set role anon");
  await expect(db.query("select * from public.profiles")).rejects.toThrow();
  await expect(
    db.query("insert into public.profiles values ($1,'Guest')", [bob]),
  ).rejects.toThrow();
});
