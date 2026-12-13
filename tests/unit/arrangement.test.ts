import { describe, it, expect } from "vitest";
import { blank } from "@/features/studio/store";
import {
  importChordPro,
  exportChordPro,
  replaceLyrics,
  anchors,
} from "@/features/studio/arrangement";
describe("Studio notation", () => {
  it("preserves metadata, Unicode, chord-only passages, literal brackets and blank lines", () => {
    const base = blank().sheet;
    const sheet = importChordPro(
      "{title: Evening Sky}\n{key: G}\n{start_of_verse}\n[G]Underneath the evening [D]sky\n\n[Em][C]\n[G]മഴ \\[x\\]\n{end_of_verse}",
      base,
    );
    expect(importChordPro(exportChordPro(sheet), base)).toEqual(sheet);
  });
  it("rejects invalid chords, unknown directives, mismatched sections, and split Malayalam clusters", () => {
    for (const text of ["[H]hi", "ക[G]ി", "{tab: bad}", "{end_of_chorus}"])
      expect(() =>
        importChordPro(
          "{start_of_verse}\n" + text + "\n{end_of_verse}",
          blank().sheet,
        ),
      ).toThrow(/Line 2/);
  });
  it("moves anchored suffixes when earlier lyrics change", () => {
    const s = importChordPro(
      "{section: Verse}\n[G]Quiet [D]wind\n{end_of_section}",
      blank().sheet,
    ).sections[0]!;
    const next = replaceLyrics(s, "Quiet blue wind");
    expect(anchors(next.lines[0]!)[1]?.position).toBe(6);
    expect(replaceLyrics(s, "The quiet wind").lines[0]?.at(-1)?.lyric).toBe(
      "wind",
    );
  });
});
