import { useEffect, useRef, useState } from "react";
import { guitarVoicings, soundingNotes } from "@/core/instruments/guitar";
import { strum } from "@/core/audio/chord-preview";
import { describeVoicing, GuitarDiagram } from "./GuitarDiagram";
import styles from "./Reader.module.css";

export function ChordDialog({
  chord,
  onClose,
}: {
  chord: string;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const audio = useRef<AudioContext | null>(null);
  const [index, setIndex] = useState(0);
  const [error, setError] = useState("");
  const forms = guitarVoicings(chord);
  const form = forms[index]!;
  function silence() {
    const current = audio.current;
    audio.current = null;
    if (current && current.state !== "closed") void current.close();
  }
  useEffect(() => {
    dialog.current?.showModal();
    return silence;
  }, []);
  function move(direction: number) {
    silence();
    setError("");
    setIndex((i) => Math.min(forms.length - 1, Math.max(0, i + direction)));
  }
  async function play() {
    silence();
    setError("");
    let current: AudioContext | undefined;
    try {
      current = new AudioContext();
      audio.current = current;
      await current.resume();
      if (audio.current === current) strum(current, soundingNotes(form));
    } catch {
      if (!current || audio.current === current)
        setError("Sound is unavailable. Check your browser’s audio settings.");
    }
  }
  return (
    <dialog
      ref={dialog}
      className={styles.dialog}
      aria-labelledby="chord-title"
      onClose={onClose}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
          e.preventDefault();
          move(e.key === "ArrowLeft" ? -1 : 1);
        }
      }}
      onClick={(e) => {
        if (e.target !== e.currentTarget) return;
        const rect = e.currentTarget.getBoundingClientRect();
        if (
          e.clientX < rect.left ||
          e.clientX > rect.right ||
          e.clientY < rect.top ||
          e.clientY > rect.bottom
        )
          e.currentTarget.close();
      }}
    >
      <div className={styles.dialogHeading}>
        <h2 id="chord-title">{chord} guitar chord</h2>
        <button
          className={styles.iconButton}
          aria-label="Close chord diagram"
          onClick={() => dialog.current?.close()}
        >
          ×
        </button>
      </div>
      <GuitarDiagram chord={chord} strings={form} />
      <div className={styles.forms}>
        <button
          className={styles.iconButton}
          aria-label="Previous shape"
          disabled={index === 0}
          onClick={() => move(-1)}
        >
          ‹
        </button>
        <span role="status">
          Shape {index + 1} of {forms.length}
          <span className={styles.srOnly}>. {describeVoicing(form)}</span>
        </span>
        <button
          className={styles.iconButton}
          aria-label="Next shape"
          disabled={index === forms.length - 1}
          onClick={() => move(1)}
        >
          ›
        </button>
      </div>
      <button className={styles.playChord} onClick={play}>
        <span aria-hidden="true">▷ </span>Play chord
      </button>
      {error && <p role="alert">{error}</p>}
    </dialog>
  );
}
