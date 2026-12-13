"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useAccount } from "@/features/auth/use-account";
import { rpc, publicationState, type Listing } from "./store";
import styles from "./Studio.module.css";
export function Studio({ children }: { children?: React.ReactNode }) {
  const subject = useAccount();
  return (
    <section className={styles.studio}>
      {subject === undefined ? (
        <p role="status">Loading account…</p>
      ) : !subject ? (
        <>
          <h1>Song Studio</h1>
          <Link href="/auth/login/">Log in to Song Studio</Link>
        </>
      ) : (
        <Authorized key={subject}>{children}</Authorized>
      )}
    </section>
  );
}
function Authorized({ children }: { children?: React.ReactNode }) {
  const [admin, setAdmin] = useState<boolean>();
  const [error, setError] = useState("");
  useEffect(() => {
    let active = true;
    rpc<boolean>("studio_is_admin")
      .then((v) => {
        if (active) setAdmin(v);
      })
      .catch(() => {
        if (active) setError("Unable to verify administrator access.");
      });
    return () => {
      active = false;
    };
  }, []);
  if (error || admin !== true)
    return (
      <p role="status">
        {error ||
          (admin === false
            ? "Administrator access required."
            : "Checking access…")}
      </p>
    );
  return children ?? <Dashboard />;
}
function Dashboard() {
  const [rows, setRows] = useState<Listing[]>();
  const [error, setError] = useState("");
  const [query, setQuery] = useState(""),
    [status, setStatus] = useState(""),
    [language, setLanguage] = useState(""),
    [artist, setArtist] = useState("");
  const [page, setPage] = useState(0);
  useEffect(() => {
    let active = true;
    const timer = setTimeout(() => {
      rpc<Listing[]>("studio_list", {
        q: query,
        state: status,
        lang: language,
        credit: artist,
        page_num: page,
      })
        .then((result) => {
          if (active) {
            setRows(result);
            setError("");
          }
        })
        .catch((e) => {
          if (active) setError(e.message);
        });
    }, 120);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [query, status, language, artist, page]);
  const filters = [
    {
      name: "Status",
      value: status,
      set: setStatus,
      options: ["Draft", "Published", "Unpublished changes", "Archived"],
    },
    {
      name: "Language",
      value: language,
      set: setLanguage,
      options: ["English", "Malayalam"],
    },
  ];
  const visible = rows?.slice(0, 24);
  return (
    <>
      <header>
        <h1>Song Studio</h1>
        <Link href="/studio/edit/">Create song</Link>
      </header>
      <h2>Guitar arrangements</h2>
      <div className={styles.fields}>
        <label>
          Search catalogue
          <input
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(0);
            }}
          />
        </label>
        <label>
          Artist
          <input
            value={artist}
            onChange={(e) => {
              setArtist(e.target.value);
              setPage(0);
            }}
          />
        </label>
        {filters.map((f) => (
          <label key={f.name}>
            {f.name}
            <select
              value={f.value}
              onChange={(e) => {
                f.set(e.target.value);
                setPage(0);
              }}
            >
              <option value="">All</option>
              {f.options.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
        ))}
      </div>
      {error ? (
        <p role="alert">{error}</p>
      ) : !visible ? (
        <p role="status">Loading catalogue…</p>
      ) : visible.length === 0 ? (
        <p>No arrangements match.</p>
      ) : (
        <ul className={styles.list}>
          {visible.map((r) => (
            <li key={r.id}>
              <div>
                <strong>{r.title || "Untitled arrangement"}</strong>
                <p>
                  {r.artist} · {r.language} · {publicationState(r)}
                </p>
                <small>Edited {new Date(r.modified).toLocaleString()}</small>
              </div>
              <nav aria-label={"Manage " + r.title}>
                <Link href={"/studio/edit/?id=" + r.id}>
                  Edit &amp; preview
                </Link>
                <Link href={"/studio/edit/?copy=" + r.id}>Duplicate</Link>
              </nav>
            </li>
          ))}
        </ul>
      )}
      {page > 0 && (
        <button onClick={() => setPage(page - 1)}>Previous page</button>
      )}
      {rows && rows.length > 24 && (
        <button onClick={() => setPage(page + 1)}>Next page</button>
      )}
    </>
  );
}
