"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { LanguageFilter, SongSummary } from "./search";
import styles from "./SongLibrary.module.css";

const periods = { today: "Today", week: "This week", all: "All time" };
type Period = keyof typeof periods;
type Ranked = Pick<
  SongSummary,
  "title" | "artist" | "key" | "slug" | "language"
> & { movement: number | null };

function Movement({ value }: { value: number | null }) {
  const direction =
    value === null
      ? "New entry"
      : value === 0
        ? "Unchanged"
        : value > 0
          ? "Up"
          : "Down";
  return (
    <span role="img" aria-label={direction} className={styles.movement}>
      {value === null ? "New" : value === 0 ? "–" : value > 0 ? "↑" : "↓"}
    </span>
  );
}

export function PopularSongs({ language }: { language: LanguageFilter }) {
  const [period, setPeriod] = useState<Period>("week");
  const [result, setResult] = useState<{
    key: string;
    songs: Ranked[] | null;
  }>();
  const key = new URLSearchParams({
    period,
    lang: language === "All languages" ? "" : language,
  }).toString();
  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      const res = await fetch("/api/popular/?" + key, {
        signal: controller.signal,
      });
      if (!res.ok) throw Error();
      const songs = await res.json();
      if (!controller.signal.aborted) setResult({ key, songs });
    }
    void load().catch(() => {
      if (!controller.signal.aborted) setResult({ key, songs: null });
    });
    return () => controller.abort();
  }, [key]);
  const songs = result?.key === key ? result.songs : undefined;
  return (
    <section aria-labelledby="popular-heading" className={styles.results}>
      <div className={styles.chartHeader}>
        <h2 id="popular-heading">Popular songs</h2>
        <div
          className={styles.periods}
          role="group"
          aria-label="Ranking period"
        >
          {(Object.keys(periods) as Period[]).map((p) => (
            <button
              key={p}
              aria-pressed={period === p}
              onClick={() => setPeriod(p)}
            >
              {periods[p]}
            </button>
          ))}
        </div>
      </div>
      {songs?.length ? (
        <ol className={styles.songs} aria-label="Popular songs">
          {songs.map((song, index) => (
            <li key={song.slug}>
              <Link
                className={styles.ranked}
                href={"/songs/" + song.slug + "/"}
                prefetch={false}
              >
                <span className={styles.rank}>
                  {String(index + 1).padStart(2, "0")}
                </span>
                <Movement value={song.movement} />
                <span className={styles.identity}>
                  <span
                    className={styles.title}
                    lang={song.language === "Malayalam" ? "ml" : "en"}
                  >
                    {song.title}
                  </span>
                  <span className={styles.artist}>{song.artist}</span>
                </span>
                <span className={styles.chartLanguage}>{song.language}</span>
                <span className={styles.tonic}>
                  <span className={styles.metaLabel}>Key </span>
                  {song.key}
                </span>
              </Link>
            </li>
          ))}
        </ol>
      ) : (
        <p className={styles.quiet} role="status">
          {songs === undefined
            ? "Loading rankings…"
            : songs === null
              ? "Rankings are temporarily unavailable."
              : "No song activity for this selection yet."}
        </p>
      )}
    </section>
  );
}
