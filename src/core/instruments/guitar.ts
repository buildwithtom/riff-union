import { parseChord, type ChordQuality } from "../music/chords";

/** Standard tuning, from low E to high E. -1 means mute and 0 means open. */
type Voicing = readonly [number, number, number, number, number, number];
const OPEN_VOICINGS: Readonly<Record<string, Voicing | undefined>> = {
  C: [-1, 3, 2, 0, 1, 0],
  D: [-1, -1, 0, 2, 3, 2],
  E: [0, 2, 2, 1, 0, 0],
  G: [3, 2, 0, 0, 0, 3],
  A: [-1, 0, 2, 2, 2, 0],
  Am: [-1, 0, 2, 2, 1, 0],
  Em: [0, 2, 2, 0, 0, 0],
  Dm: [-1, -1, 0, 2, 3, 1],
  F: [-1, -1, 3, 2, 1, 1],
  Gmaj7: [3, 2, 0, 0, 0, 2],
  Em7: [0, 2, 2, 0, 3, 0],
  Cadd9: [-1, 3, 2, 0, 3, 3],
  Dsus4: [-1, -1, 0, 2, 3, 3],
  Bm: [-1, 2, 4, 4, 3, 2],
};

// These moveable grips each have their root on either E or A. Shifting every
// sounding string preserves the intervals and the fingering, including the barre.
const MOVEABLE: Record<ChordQuality, { e: Voicing; a: Voicing }> = {
  "": { e: [0, 2, 2, 1, 0, 0], a: [-1, 0, 2, 2, 2, 0] },
  m: { e: [0, 2, 2, 0, 0, 0], a: [-1, 0, 2, 2, 1, 0] },
  maj7: { e: [0, -1, 1, 1, 0, -1], a: [-1, 0, 2, 1, 2, 0] },
  m7: { e: [0, 2, 0, 0, 0, 0], a: [-1, 0, 2, 0, 1, 0] },
  sus4: { e: [0, 2, 2, 2, 0, 0], a: [-1, 0, 2, 2, 3, 0] },
  add9: { e: [0, 2, 4, 1, -1, -1], a: [-1, 0, 2, 4, 2, -1] },
};

export function guitarVoicing(symbol: string): readonly number[] {
  const { pitchClass, quality } = parseChord(symbol);
  const openShape = OPEN_VOICINGS[symbol];
  if (openShape) return openShape;
  const eFret = (pitchClass - 4 + 12) % 12;
  const aFret = (pitchClass - 9 + 12) % 12;
  const shape = eFret < aFret ? MOVEABLE[quality].e : MOVEABLE[quality].a;
  const shift = Math.min(eFret, aFret);
  return shape.map((fret) => (fret < 0 ? fret : fret + shift));
}
