"use client";
import { useState, useRef } from "react";
import {
  anchors,
  boundaries,
  compose,
  lyric,
  sectionText,
  replaceLyrics,
  type Section,
} from "./arrangement";
import styles from "./Studio.module.css";
const names = [
  "Intro",
  "Verse",
  "Pre-chorus",
  "Chorus",
  "Bridge",
  "Interlude",
  "Outro",
];
const symbols = [
  "C",
  "C#",
  "Db",
  "D",
  "D#",
  "Eb",
  "E",
  "F",
  "F#",
  "Gb",
  "G",
  "G#",
  "Ab",
  "A",
  "A#",
  "Bb",
  "B",
].flatMap((k) => ["", "m", "m7", "maj7", "sus4", "add9"].map((q) => k + q));
export function Lyrics({
  sections,
  onChange,
}: {
  sections: readonly Section[];
  onChange: (s: readonly Section[]) => void;
}) {
  return (
    <>
      <datalist id="section-names">
        {names.map((n) => (
          <option key={n}>{n}</option>
        ))}
      </datalist>
      <datalist id="chord-names">
        {symbols.map((n) => (
          <option key={n}>{n}</option>
        ))}
      </datalist>
      {sections.map((s, i) => (
        <section key={i} className={styles.panel}>
          <label>
            Section {i + 1}
            <input
              list="section-names"
              value={s.title}
              onChange={(e) =>
                onChange(
                  sections.map((v, j) =>
                    j === i ? { ...v, title: e.target.value } : v,
                  ),
                )
              }
            />
          </label>
          <LineEditor
            section={s}
            change={(v) =>
              onChange(sections.map((old, j) => (i === j ? v : old)))
            }
          />
          <div className={styles.tools}>
            {[-1, 1].map((d) => (
              <button
                key={d}
                disabled={!sections[i + d]}
                onClick={() => {
                  const a = [...sections];
                  [a[i], a[i + d]] = [a[i + d]!, a[i]!];
                  onChange(a);
                }}
              >
                Move {d < 0 ? "up" : "down"}
              </button>
            ))}
            <button
              onClick={() => onChange(sections.filter((_, j) => j !== i))}
            >
              Remove section
            </button>
          </div>
        </section>
      ))}
      <button
        onClick={() => onChange([...sections, { title: "Verse", lines: [[]] }])}
      >
        Add section
      </button>
    </>
  );
}
function LineEditor({
  section,
  change,
}: {
  section: Section;
  change: (s: Section) => void;
}) {
  const [symbol, setSymbol] = useState("G"),
    [error, setError] = useState("");
  const caret = useRef(0);
  const text = sectionText(section);
  function place() {
    try {
      const prefix = text.slice(0, caret.current).split("\n"),
        i = prefix.length - 1;
      const line = section.lines[i] ?? [],
        plain = lyric(line),
        position =
          boundaries(plain).findLast((n) => n <= prefix.at(-1)!.length) ?? 0;
      const marks = [...anchors(line), { chord: symbol.trim(), position }].sort(
        (a, b) => a.position - b.position,
      );
      const lines = [...section.lines];
      lines[i] = compose(plain, marks);
      change({ ...section, lines });
      setError("");
    } catch (e) {
      setError((e as Error).message);
    }
  }
  return (
    <>
      <label>
        Lyrics
        <textarea
          aria-label="Lyrics"
          onBlur={(e) => {
            caret.current = e.currentTarget.selectionStart;
          }}
          rows={4}
          value={text}
          onSelect={(e) => {
            caret.current = e.currentTarget.selectionStart;
          }}
          onChange={(e) => change(replaceLyrics(section, e.target.value))}
        />
      </label>
      <div className={styles.tools}>
        <label>
          Chord at lyric cursor
          <input
            list="chord-names"
            value={symbol}
            onChange={(e) => setSymbol(e.target.value)}
          />
        </label>
        <button onClick={place}>Place chord</button>
      </div>
      {section.lines.map(
        (line, i) =>
          anchors(line).length > 0 && (
            <div className={styles.tools} key={i}>
              <small>Line {i + 1}</small>
              {anchors(line).map((a, j) => (
                <button
                  key={j}
                  aria-label={
                    "Remove " +
                    a.chord +
                    " from line " +
                    (i + 1) +
                    " at character " +
                    (boundaries(lyric(line)).indexOf(a.position) + 1)
                  }
                  onClick={() =>
                    change({
                      ...section,
                      lines: section.lines.map((l, k) =>
                        k === i
                          ? compose(
                              lyric(l),
                              anchors(l).filter((_, n) => n !== j),
                            )
                          : l,
                      ),
                    })
                  }
                >
                  {a.chord} ×
                </button>
              ))}
            </div>
          ),
      )}
      {error && <p role="alert">{error}</p>}
    </>
  );
}
