import { useEffect, useEffectEvent, useRef, useState } from "react";
import { guitarVoicings, soundingNotes } from "@/core/instruments/guitar";
import { strum } from "@/core/audio/chord-preview";
import { describeVoicing, GuitarDiagram } from "./GuitarDiagram";
import { useChordPosition } from "./use-chord-position";
import styles from "./Reader.module.css";

export function ChordDialog({
  chord,
  anchor,
  pinned,
  onClose,
}: {
  chord: string;
  anchor: HTMLButtonElement;
  pinned: boolean;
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
  useChordPosition(anchor, dialog);
  useEffect(() => silence, []);
  useEffect(() => {
    if (pinned) {
      dialog.current?.removeAttribute("data-closing");
      dialog.current?.querySelector("button")?.focus({ preventScroll: true });
    }
  }, [pinned]);

  function move(direction: number) {
    silence();
    setError("");
    setIndex((i) => Math.min(forms.length - 1, Math.max(0, i + direction)));
  }
  async function dismiss(restoreFocus: boolean) {
    const element = dialog.current;
    if (!element?.open || element.hasAttribute("data-closing")) return;
    silence();
    element.setAttribute("data-closing", "");
    if (restoreFocus && element.contains(document.activeElement))
      anchor.focus({ preventScroll: true });
    await Promise.allSettled(
      element.getAnimations().map((effect) => effect.finished),
    );
    if (element.isConnected && element.hasAttribute("data-closing")) onClose();
  }
  const requestDismiss = useEffectEvent(dismiss);
  useEffect(() => {
    let leaveTimer: number | undefined;
    function isInside(target: EventTarget | null) {
      return (
        target instanceof Node &&
        (anchor.contains(target) || dialog.current?.contains(target))
      );
    }
    function outside(event: Event) {
      if (!isInside(event.target)) void requestDismiss(false);
    }
    function escape(event: KeyboardEvent) {
      if (event.key === "Escape") void requestDismiss(true);
    }
    function trackHover(event: PointerEvent) {
      window.clearTimeout(leaveTimer);
      if (
        !isInside(event.relatedTarget) &&
        !dialog.current?.contains(document.activeElement)
      ) {
        leaveTimer = window.setTimeout(() => void requestDismiss(false), 260);
      }
    }
    function cancelLeave() {
      window.clearTimeout(leaveTimer);
    }
    const panel = dialog.current!;
    const hoverTargets: HTMLElement[] = [anchor, panel];
    if (!pinned) {
      for (const element of hoverTargets) {
        element.addEventListener("pointerleave", trackHover);
        element.addEventListener("pointerenter", cancelLeave);
      }
    }
    const visibility = new IntersectionObserver(([entry]) => {
      if (entry && !entry.isIntersecting) void requestDismiss(false);
    });
    visibility.observe(anchor);
    document.addEventListener("pointerdown", outside, true);
    document.addEventListener("focusin", outside);
    document.addEventListener("keydown", escape);
    return () => {
      cancelLeave();
      visibility.disconnect();
      for (const element of hoverTargets) {
        element.removeEventListener("pointerleave", trackHover);
        element.removeEventListener("pointerenter", cancelLeave);
      }
      document.removeEventListener("pointerdown", outside, true);
      document.removeEventListener("focusin", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [anchor, pinned]);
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
    <div className={styles.popoverViewport}>
      <dialog
        open
        id="chord-popover"
        ref={dialog}
        className={styles.dialog}
        aria-labelledby="chord-title"
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
            e.preventDefault();
            move(e.key === "ArrowLeft" ? -1 : 1);
          }
        }}
      >
        <div className={styles.dialogHeading}>
          <h2 id="chord-title">{chord}</h2>
          <button
            className={styles.iconButton}
            aria-label="Close chord diagram"
            onClick={() => void dismiss(true)}
          >
            <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true">
              <path d="m5 5 18 18M23 5 5 23" strokeWidth="1.5" />
            </svg>
          </button>
        </div>
        <div className={styles.forms}>
          <button
            className={styles.iconButton}
            aria-label="Previous shape"
            disabled={index === 0}
            onClick={() => move(-1)}
          >
            <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
              <path d="m13 4-6 6 6 6" />
            </svg>
          </button>
          <GuitarDiagram chord={chord} strings={form} />
          <button
            className={styles.iconButton}
            aria-label="Next shape"
            disabled={index === forms.length - 1}
            onClick={() => move(1)}
          >
            <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
              <path d="m7 4 6 6-6 6" />
            </svg>
          </button>
        </div>
        <div className={styles.shapeCount} role="status">
          Shape {index + 1} of {forms.length}
          <span className={styles.srOnly}>. {describeVoicing(form)}</span>
        </div>
        <button className={styles.playChord} onClick={play}>
          <span aria-hidden="true">▷ </span>Play chord
        </button>
        {error && <p role="alert">{error}</p>}
      </dialog>
    </div>
  );
}
