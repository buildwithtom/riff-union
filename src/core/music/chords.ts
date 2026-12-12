/** Concert-pitch harmony for the qualities used by the original guitar sheets. */
export type ChordQuality = "" | "m" | "maj7" | "m7" | "sus4" | "add9";
export type Chord = Readonly<{ pitchClass: number; quality: ChordQuality }>;

const NATURAL_PITCH: Record<string, number> = {
  C: 0,
  D: 2,
  E: 4,
  F: 5,
  G: 7,
  A: 9,
  B: 11,
};
const SHARPS = [
  "C",
  "C#",
  "D",
  "D#",
  "E",
  "F",
  "F#",
  "G",
  "G#",
  "A",
  "A#",
  "B",
];
const FLATS = ["C", "Db", "D", "Eb", "E", "F", "Gb", "G", "Ab", "A", "Bb", "B"];
// Each pitch class maps to one readable major key. The six-sharp signature uses F#.
const MAJOR_KEYS = [
  "C",
  "Db",
  "D",
  "Eb",
  "E",
  "F",
  "F#",
  "G",
  "Ab",
  "A",
  "Bb",
  "B",
];
const FLAT_KEYS = new Set(["F", "Bb", "Eb", "Ab", "Db", "Gb", "Cb"]);
const QUALITY: ReadonlySet<string> = new Set<ChordQuality>([
  "",
  "m",
  "maj7",
  "m7",
  "sus4",
  "add9",
]);

function isQuality(value: string): value is ChordQuality {
  return QUALITY.has(value);
}

function moduloOctave(value: number) {
  return ((value % 12) + 12) % 12;
}

export function parseChord(symbol: string): Chord {
  const match = /^([A-G])([#b]?)(.*)$/.exec(symbol);
  const [, letter = "", accidental = "", quality = ""] = match ?? [];
  const natural = NATURAL_PITCH[letter];
  if (natural === undefined || !isQuality(quality))
    throw new Error(`Unsupported chord: ${symbol}`);
  const adjustment = accidental === "#" ? 1 : accidental === "b" ? -1 : 0;
  return { pitchClass: moduloOctave(natural + adjustment), quality };
}

export function transposeChord(
  symbol: string,
  semitones: number,
  originalKey?: string,
): string {
  if (!Number.isSafeInteger(semitones))
    throw new Error("Transposition requires whole semitones.");
  const chord = parseChord(symbol);
  const shift = moduloOctave(semitones);
  const key = originalKey === undefined ? undefined : parseChord(originalKey);
  if (key && key.quality !== "")
    throw new Error("A major tonic is required for key spelling.");
  if (shift === 0) return symbol;
  const pitch = moduloOctave(chord.pitchClass + shift);
  // Every spelling table has twelve entries and all indices here are reduced modulo twelve.
  if (!key) return MAJOR_KEYS[pitch]! + chord.quality;

  const destination = MAJOR_KEYS[moduloOctave(key.pitchClass + shift)]!;
  if (destination === "F#" && pitch === 5) return "E#" + chord.quality;
  return (FLAT_KEYS.has(destination) ? FLATS : SHARPS)[pitch]! + chord.quality;
}
