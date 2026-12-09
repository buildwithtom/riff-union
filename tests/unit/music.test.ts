import { describe, expect, it } from "vitest";
import {
  parseChord,
  transposeChord,
  type ChordQuality,
} from "../../src/core/music/chords";
import {
  guitarVoicing,
  guitarVoicings,
  soundingNotes,
} from "../../src/core/instruments/guitar";
import { getSong, SONGS } from "../../src/data/songs";

const TUNING = [40, 45, 50, 55, 59, 64]; // MIDI pitches, E2 to E4
const INTERVALS: Record<ChordQuality, number[]> = {
  "": [0, 4, 7],
  m: [0, 3, 7],
  maj7: [0, 4, 7, 11],
  m7: [0, 3, 7, 10],
  sus4: [0, 5, 7],
  add9: [0, 2, 4, 7],
};

// One finger can hold a partial barre across equal or higher frets. An
// open, muted or lower-fretted string splits that barre into separate grips.
function frettingFingers(form: readonly number[]) {
  let count = 0;
  for (const fret of new Set(form.filter((f) => f > 0))) {
    let held = false;
    for (const position of form) {
      if (position < fret) held = false;
      if (position === fret && !held) {
        count++;
        held = true;
      }
    }
  }
  return count;
}

describe("harmonic notation", () => {
  it("preserves chord quality while spelling roots in the destination major key", () => {
    expect(transposeChord("Em7", -2, "G")).toBe("Dm7");
    expect(transposeChord("Dsus4", 1, "G")).toBe("Ebsus4");
    expect(transposeChord("Cadd9", -1, "G")).toBe("Badd9");
    expect(transposeChord("F#", -1, "G")).toBe("E#");
    expect(transposeChord("B", 2)).toBe("Db");
    expect(transposeChord("Dbmaj7", -24, "Db")).toBe("Dbmaj7");
    expect(parseChord("Cb")).toEqual({ pitchClass: 11, quality: "" });
    expect(parseChord("B#")).toEqual({ pitchClass: 0, quality: "" });
    expect(parseChord("Ebm7")).toEqual(parseChord("D#m7"));
  });

  it("rejects unsupported notation and non-musical shifts explicitly", () => {
    for (const symbol of ["", "H", "A13", "G/B", "Bm7b5", "A##", "Am#"]) {
      expect(() => parseChord(symbol)).toThrow("Unsupported chord");
    }
    for (const shift of [0.5, NaN, Infinity])
      expect(() => transposeChord("C", shift)).toThrow();
    for (const shift of [0, 1, 12])
      expect(() => transposeChord("D", shift, "Am")).toThrow();
  });
});

describe("playable guitar arrangements", () => {
  it("uses the intended open shapes for the original study and a compact F triad", () => {
    expect(guitarVoicing("Gmaj7")).toEqual([3, 2, 0, 0, 0, 2]);
    expect(guitarVoicing("Dsus4")).toEqual([-1, -1, 0, 2, 3, 3]);
    expect(guitarVoicing("F")).toEqual([-1, -1, 3, 2, 1, 1]);
  });

  for (const quality of Object.keys(INTERVALS)) {
    it(`sounds the full ${quality || "major"} chord with a root bass in every key`, () => {
      for (let target = 0; target < 12; target++) {
        const symbol = transposeChord("C" + quality, target);
        const forms = guitarVoicings(symbol);
        expect(new Set(forms.map((form) => form.join(","))).size).toBe(
          forms.length,
        );
        expect(forms.length).toBeGreaterThanOrEqual(2);
        for (const voicing of forms) {
          const pitches = voicing.flatMap((fret, string) =>
            fret < 0 ? [] : [fret + TUNING[string]!],
          );
          expect(soundingNotes(voicing)).toEqual(pitches);
          const intervals = [
            ...new Set(pitches.map((p) => (p - target) % 12)),
          ].sort((a, b) => a - b);
          expect(intervals, symbol).toEqual(
            INTERVALS[parseChord(symbol).quality],
          );
          expect(Math.min(...pitches) % 12, symbol).toBe(target);
          const fretted = voicing.filter((f) => f > 0);
          expect(
            Math.max(...fretted) - Math.min(...fretted),
            symbol,
          ).toBeLessThanOrEqual(4);
          expect(frettingFingers(voicing), symbol).toBeLessThanOrEqual(4);
          expect(voicing.length).toBe(6);
          expect(
            voicing.every((f) => Number.isInteger(f) && f >= -1 && f <= 15),
          ).toBe(true);
        }
      }
    });
  }

  it("preserves chord identity and finds a diagram for every lyric change at every offset", () => {
    for (const song of SONGS) {
      expect(getSong(song.slug)).toBe(song);
      for (const { lines } of song.sections) {
        for (const { chord, lyric } of lines.flat()) {
          expect(lyric.trim()).not.toBe("");
          const source = parseChord(chord);
          for (let offset = -12; offset <= 12; offset++) {
            const name = transposeChord(chord, offset, song.key);
            expect(parseChord(name)).toEqual({
              pitchClass: (source.pitchClass + offset + 12) % 12,
              quality: source.quality,
            });
            expect(guitarVoicing(name)).toHaveLength(6);
          }
        }
      }
    }
    expect(getSong("unknown")).toBeUndefined();
  });
});
