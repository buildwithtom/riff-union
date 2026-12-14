import { PGlite } from "@electric-sql/pglite";
import { readFile } from "node:fs/promises";
import { expect, it } from "vitest";

it("ranks only active published works, deduplicates visitors and limits reading credit", async () => {
  const db = new PGlite();
  try {
    await db.exec(`create role anon; create role authenticated; create schema auth;
 create table auth.users(id uuid primary key);
 create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;`);
    for (const file of [
      "migrations/20261213165421_song_studio.sql",
      "migrations/20261214000100_popular_songs.sql",
      "seed.sql",
    ])
      await db.exec(await readFile("supabase/" + file, "utf8"));
    const list = async (period = "week", lang = "") =>
      (
        await db.query<{ slug: string; movement: number | null }>(
          "select r->>'slug' slug,(r->>'movement')::int movement from popular_songs($1,$2) r",
          [period, lang],
        )
      ).rows;
    const visit = (slug: string, reading = false, visitor = 1) =>
      db.query("select record_song_read($1,$2,$3)", [
        slug,
        "00000000-0000-4000-8000-" + String(visitor).padStart(12, "0"),
        reading,
      ]);
    const total = async () =>
      Number(
        (
          await db.query<{ n: string }>(
            "select sum(points) n from studio.song_points",
          )
        ).rows[0]?.n,
      );
    await db.exec("set role anon");
    expect(await list()).toEqual([]);
    await expect(
      db.query("select * from studio.read_receipts"),
    ).rejects.toThrow();
    await visit("missing");
    await visit("porch-light", true);
    await visit("porch-light");
    await visit("porch-light");
    await visit("porch-light", true);
    await db.exec("reset role");
    expect(await total()).toBe(1);
    await db.exec(
      "update studio.read_receipts set opened=now()-interval '40 seconds';set role anon",
    );
    await visit("porch-light", true);
    await visit("porch-light", true);
    await visit("kadalkkaattu");
    expect(await list()).toEqual([
      { slug: "porch-light", movement: null },
      { slug: "kadalkkaattu", movement: null },
    ]);
    expect(await list("week", "Malayalam")).toEqual([
      { slug: "kadalkkaattu", movement: null },
    ]);
    await db.exec("reset role");
    expect(await total()).toBe(4);
    await db.exec(`update studio.song_points set hour_start=hour_start-interval '2 days';
 set role authenticated; set request.jwt.claim.sub='10000000-0000-4000-8000-000000000001'`);
    await visit("kadalkkaattu", false, 2);
    await visit("kadalkkaattu", false, 3);
    await db.exec("reset role");
    expect(await total()).toBe(5);
    expect(await list("today")).toEqual([
      { slug: "kadalkkaattu", movement: null },
    ]);
    expect((await list("week")).length).toBe(2);
    await db.exec(
      "update studio.song_points set hour_start=hour_start-interval '6 days' where hour_start<now()-interval '1 day'",
    );
    expect(await list("week")).toEqual([{ slug: "kadalkkaattu", movement: 1 }]);
    expect((await list("all"))[0]?.slug).toBe("porch-light");
    await db.exec(
      "update studio.arrangements set published=null where slug='porch-light'",
    );
    expect((await list("all")).map((r) => r.slug)).toEqual(["kadalkkaattu"]);
  } finally {
    await db.close();
  }
}, 30000);
