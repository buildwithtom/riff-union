"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Song } from "@/data/songs";
import { transposeChord } from "@/core/music/chords";
import { describeVoicing, GuitarDiagram } from "./GuitarDiagram";
import { ReaderIcon } from "./ReaderIcon";
import { useAutoscroll } from "./use-autoscroll";
import styles from "./Reader.module.css";

const TRANSPOSE_LIMIT = 6;

export function SongReader({ song }: { song: Song }) {
  const [semitones, setSemitones] = useState(0);
  const [performance, setPerformance] = useState(false);
  const [selectedChord, setSelectedChord] = useState<string>();
  const dialog = useRef<HTMLDialogElement>(null);
  const sheet = useRef<HTMLElement>(null);
  const { scrolling, setScrolling, speed, setSpeed } = useAutoscroll(sheet);
  const titleLanguage = song.language === "Malayalam" ? "ml" : "en";
  const inCurrentKey = (chord: string) =>
    transposeChord(chord, semitones, song.key);
  const currentKey = inCurrentKey(song.key);
  const chords = [
    ...new Set(
      song.sections.flatMap((section) =>
        section.lines.flatMap((line) =>
          line.map((segment) => inCurrentKey(segment.chord)),
        ),
      ),
    ),
  ];

  useEffect(() => {
    if (selectedChord) dialog.current?.showModal();
  }, [selectedChord]);

  function showDiagram(chord: string) {
    setScrolling(false);
    setSelectedChord(chord);
  }

  function togglePerformance() {
    setScrolling(false);
    setPerformance(!performance);
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  return (
    <article
      className={`${styles.reader} ${performance ? styles.performance : ""}`}
    >
      <div className={styles.pageActions}>
        {!performance && (
          <Link href="/" className={styles.back}>
            <ReaderIcon name="back" /> All songs
          </Link>
        )}
        <button
          className={styles.mode}
          aria-pressed={performance}
          onClick={togglePerformance}
        >
          <ReaderIcon name={performance ? "collapse" : "expand"} />
          {performance ? "Exit performance mode" : "Performance mode"}
        </button>
      </div>
      <header className={styles.songHeader}>
        <h1 lang={titleLanguage}>{song.title}</h1>
        <p className={styles.byline}>{song.artist} · Original song</p>
        {!performance && (
          <dl className={styles.facts}>
            <div>
              <dt>Language</dt>
              <dd>{song.language}</dd>
            </div>
            <div>
              <dt>{semitones === 0 ? "Difficulty" : "Original difficulty"}</dt>
              <dd>{song.difficulty}</dd>
            </div>
            <div>
              <dt>Time</dt>
              <dd>{song.meter}</dd>
            </div>
            <div>
              <dt>Tempo</dt>
              <dd>{song.bpm} BPM</dd>
            </div>
          </dl>
        )}
      </header>
      <div
        role="group"
        aria-label="Chord sheet controls"
        className={styles.toolbar}
      >
        <div className={styles.transpose}>
          <span className={styles.controlLabel}>Key</span>
          <div className={styles.stepper}>
            <button
              aria-label="Transpose down a semitone"
              disabled={semitones <= -TRANSPOSE_LIMIT}
              onClick={() =>
                setSemitones((value) => Math.max(-TRANSPOSE_LIMIT, value - 1))
              }
            >
              −
            </button>
            <output aria-label="Current key" className={styles.key}>
              {currentKey}
            </output>
            <button
              aria-label="Transpose up a semitone"
              disabled={semitones >= TRANSPOSE_LIMIT}
              onClick={() =>
                setSemitones((value) => Math.min(TRANSPOSE_LIMIT, value + 1))
              }
            >
              +
            </button>
          </div>
          {semitones !== 0 && (
            <button
              className={styles.reset}
              onClick={() => setSemitones(0)}
              aria-label={`Reset to original key ${song.key}`}
            >
              Reset
            </button>
          )}
        </div>
        <div className={styles.scrollControls}>
          <button
            className={styles.scrollButton}
            aria-pressed={scrolling}
            onClick={() => setScrolling(!scrolling)}
          >
            <ReaderIcon name={scrolling ? "stop" : "down"} />
            {scrolling ? "Stop autoscroll" : "Start autoscroll"}
          </button>
          <label className={styles.speed}>
            <span className={styles.srOnly}>Autoscroll speed</span>
            <select
              value={speed}
              onChange={(event) => setSpeed(Number(event.target.value))}
            >
              <option value={18}>Slow</option>
              <option value={32}>Medium</option>
              <option value={52}>Fast</option>
            </select>
          </label>
        </div>
      </div>
      <div className={styles.workspace}>
        <section
          className={styles.sheet}
          aria-labelledby="sheet-title"
          ref={sheet}
        >
          <h2 className={styles.panelTitle} id="sheet-title">
            Chord sheet
          </h2>
          {!performance && <p className={styles.tuning}>{song.description}</p>}
          {song.sections.map((section) => (
            <section key={section.title} className={styles.verse}>
              <h3>{section.title}</h3>
              {section.lines.map((line, lineIndex) => (
                <div className={styles.line} key={lineIndex}>
                  {line.map(({ chord, lyric }, phraseIndex) => {
                    const name = inCurrentKey(chord);
                    return (
                      <span className={styles.phrase} key={phraseIndex}>
                        <button
                          className={styles.inlineChord}
                          lang="en"
                          aria-haspopup="dialog"
                          aria-label={`Show ${name} guitar chord`}
                          onClick={() => showDiagram(name)}
                        >
                          {name}
                        </button>
                        <span lang={titleLanguage} className={styles.lyric}>
                          {lyric}
                        </span>
                      </span>
                    );
                  })}
                </div>
              ))}
            </section>
          ))}
        </section>
        {!performance && (
          <aside className={styles.voicings} aria-labelledby="voicings-title">
            <h2 className={styles.panelTitle} id="voicings-title">
              Guitar chords
            </h2>
            <p className={styles.tuning}>Standard tuning · E A D G B E</p>
            <div className={styles.chordGrid}>
              {chords.map((chord) => (
                <button
                  className={styles.diagramButton}
                  key={chord}
                  aria-label={`View ${chord} fingering`}
                  aria-haspopup="dialog"
                  onClick={() => showDiagram(chord)}
                >
                  <strong>{chord}</strong>
                  <GuitarDiagram chord={chord} />
                </button>
              ))}
            </div>
          </aside>
        )}
      </div>
      <dialog
        ref={dialog}
        aria-labelledby="chord-title"
        className={styles.dialog}
        onClose={() => setSelectedChord(undefined)}
      >
        {selectedChord && (
          <>
            <h2 id="chord-title">{selectedChord} guitar chord</h2>
            <GuitarDiagram chord={selectedChord} />
            <p className={styles.tuning}>From lowest to highest string</p>
            <p className={styles.voicingText}>
              {describeVoicing(selectedChord)}.
            </p>
            <button
              className={styles.close}
              onClick={() => dialog.current?.close()}
            >
              Close
            </button>
          </>
        )}
      </dialog>
    </article>
  );
}
