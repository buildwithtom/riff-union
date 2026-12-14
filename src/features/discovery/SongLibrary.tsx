"use client";

import { PopularSongs } from "./PopularSongs";
import Link from "next/link";
import { useState, useEffect } from "react";
import { type LanguageFilter, type SongSummary } from "./search";
import styles from "./SongLibrary.module.css";

const LANGUAGES = ["All languages", "English", "Malayalam"] as const;

export function SongLibrary({
  initial,
}: {
  initial: { songs: SongSummary[]; more: boolean };
}) {
  const [query, setQuery] = useState("");
  const [language, setLanguage] = useState<LanguageFilter>("All languages");
  const [page, setPage] = useState(0);
  const [result, setResult] = useState(initial);
  const [status, setStatus] = useState("");
  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setStatus("Searching…");
      try {
        const params = new URLSearchParams({
          q: query,
          lang: language === "All languages" ? "" : language,
          page: String(page),
        });
        const response = await fetch("/api/catalogue/?" + params, {
          signal: controller.signal,
        });
        if (!response.ok) throw Error();
        const data = await response.json();
        if (!controller.signal.aborted) {
          setResult(data);
          setStatus("");
        }
      } catch {
        if (!controller.signal.aborted) {
          setResult({ songs: [], more: false });
          setStatus("Unable to load songs.");
        }
      }
    }, 160);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, language, page]);
  const matches = result.songs;
  return (
    <>
      <search aria-label="Song discovery" className={styles.searchArea}>
        <label className={styles.searchField}>
          <svg
            aria-hidden="true"
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
          >
            <circle cx="10.5" cy="10.5" r="6.5" />
            <path d="m15.5 15.5 5 5" strokeLinecap="round" />
          </svg>
          <input
            type="search"
            aria-label="Search songs and artists"
            placeholder="Search songs and artists"
            autoComplete="off"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setPage(0);
            }}
          />
        </label>
        <div
          className={styles.filters}
          role="group"
          aria-label="Filter by language"
        >
          {LANGUAGES.map((option) => (
            <button
              type="button"
              aria-pressed={language === option}
              key={option}
              onClick={() => {
                setLanguage(option);
                setPage(0);
              }}
            >
              {option}
            </button>
          ))}
        </div>
      </search>
      {!query.trim() && page === 0 && <PopularSongs language={language} />}
      <section
        aria-labelledby="arrangements-heading"
        className={styles.results}
      >
        <header className={styles.resultsHeader}>
          <h2 id="arrangements-heading">Guitar arrangements</h2>
          <p role="status">
            {status ||
              matches.length + " " + (matches.length === 1 ? "song" : "songs")}
          </p>
        </header>
        {matches.length > 0 ? (
          <ul className={styles.songs} aria-label="Songs">
            {matches.map((song) => (
              <li key={song.slug}>
                <Link
                  href={`/songs/${song.slug}/`}
                  aria-describedby={`artist-${song.slug} key-${song.slug} details-${song.slug}`}
                  className={styles.song}
                >
                  <span className={styles.key} id={`key-${song.slug}`}>
                    <span className={styles.metaLabel}>Key</span>
                    <span className={styles.tonic}>{song.key}</span>
                  </span>
                  <span className={styles.identity}>
                    <span
                      className={styles.title}
                      lang={song.language === "Malayalam" ? "ml" : "en"}
                    >
                      {song.title}
                    </span>
                    <span className={styles.artist} id={`artist-${song.slug}`}>
                      {song.transliteration && <>{song.transliteration} · </>}
                      {song.artist}
                    </span>
                  </span>
                  <span className={styles.metadata} id={`details-${song.slug}`}>
                    <span className={styles.language}>{song.language}</span>
                    <span className={styles.level}>{song.difficulty}</span>
                  </span>
                  <svg
                    aria-hidden="true"
                    className={styles.arrow}
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M5 12h14m-6-6 6 6-6 6" />
                  </svg>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <div className={styles.empty}>
            <p>No songs match your search.</p>
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setLanguage("All languages");
              }}
            >
              Reset filters
            </button>
          </div>
        )}
        {page > 0 && (
          <button onClick={() => setPage(page - 1)}>Previous page</button>
        )}
        {result.more && (
          <button onClick={() => setPage(page + 1)}>Next page</button>
        )}
      </section>
    </>
  );
}
