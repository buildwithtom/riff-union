import { parseChord } from "@/core/music/chords";
import type { Song, SongSegment } from "@/data/songs";
import type { Sheet } from "./store";
type Line = readonly SongSegment[];
export type Section = Song["sections"][number];
const segmenter = new Intl.Segmenter("ml", { granularity: "grapheme" });
export function boundaries(text: string) {
  return [...Array.from(segmenter.segment(text), (g) => g.index), text.length];
}
export function anchors(line: Line) {
  let index = 0;
  return line.flatMap(({ chord, lyric }) => {
    const position = index;
    index += lyric.length;
    return chord ? [{ position, chord }] : [];
  });
}
export function compose(
  text: string,
  marks: ReturnType<typeof anchors>,
): SongSegment[] {
  const points = new Set(boundaries(text));
  let last = 0,
    chord = "";
  const result: SongSegment[] = [];
  for (const mark of marks) {
    parseChord(mark.chord);
    if (!points.has(mark.position) || mark.position < last)
      throw Error("Place the chord between complete characters.");
    if (mark.position > last || chord)
      result.push({ chord, lyric: text.slice(last, mark.position) });
    last = mark.position;
    chord = mark.chord;
  }
  if (chord || last < text.length)
    result.push({ chord, lyric: text.slice(last) });
  return result;
}
export const lyric = (line: Line) => line.map((s) => s.lyric).join("");
export const sectionText = (s: Section) => s.lines.map(lyric).join("\n");
export function replaceLyrics(section: Section, next: string): Section {
  const before = sectionText(section);
  let start = 0,
    end = 0;
  while (
    start < Math.min(before.length, next.length) &&
    before[start] === next[start]
  )
    start++;
  while (
    end < Math.min(before.length, next.length) - start &&
    before[before.length - 1 - end] === next[next.length - 1 - end]
  )
    end++;
  const rows = next.split("\n");
  const marks = rows.map(() => [] as ReturnType<typeof anchors>);
  const offsets = [0];
  for (const row of rows) offsets.push(offsets.at(-1)! + row.length + 1);
  let base = 0;
  for (const line of section.lines) {
    for (const a of anchors(line)) {
      const old = base + a.position;
      const pos =
        old <= start
          ? old
          : old >= before.length - end
            ? old + next.length - before.length
            : start;
      const row = offsets.findIndex((n, i) => i > 0 && n > pos) - 1;
      if (row >= 0) {
        const position =
          boundaries(rows[row]!).findLast((n) => n <= pos - offsets[row]!) ?? 0;
        marks[row]!.push({ ...a, position });
      }
    }
    base += lyric(line).length + 1;
  }
  return { ...section, lines: rows.map((row, i) => compose(row, marks[i]!)) };
}
const meta = {
  title: "title",
  artist: "artist",
  composer: "composer",
  key: "key",
  tempo: "bpm",
  time: "meter",
  capo: "capo",
  language: "language",
  transliteration: "transliteration",
  difficulty: "difficulty",
  notes: "description",
} as const;
const sectionNames = [
  "verse",
  "chorus",
  "intro",
  "pre_chorus",
  "bridge",
  "interlude",
  "outro",
];
const escaped = (s: string) =>
  s.replace(
    /[\\[\]{}\n\r]/g,
    (c) => "\\" + (c === "\n" ? "n" : c === "\r" ? "r" : c),
  );
function unescape(s: string) {
  if (/\\(?![nr\\[\]{}])/.test(s)) throw Error("Unsupported metadata escape.");
  return s.replace(/\\(.)/g, (_, c) =>
    c === "n" ? "\n" : c === "r" ? "\r" : c,
  );
}
export function exportChordPro(sheet: Sheet) {
  const lines = Object.entries(meta).map(
    ([k, v]) => "{" + k + ": " + escaped(String(sheet[v])) + "}",
  );
  for (const alias of sheet.aliases)
    lines.push("{alias: " + escaped(alias) + "}");
  for (const section of sheet.sections) {
    lines.push("{section: " + escaped(section.title) + "}");
    for (const line of section.lines)
      lines.push(
        line
          .map((s) => (s.chord ? "[" + s.chord + "]" : "") + escaped(s.lyric))
          .join(""),
      );
    lines.push("{end_of_section}");
  }
  return lines.join("\n");
}
function parseLine(raw: string) {
  const marks: ReturnType<typeof anchors> = [];
  let text = "";
  for (let i = 0; i < raw.length; i++) {
    const c = raw[i]!;
    if (c === "[") {
      const end = raw.indexOf("]", i + 1);
      if (end < 0) throw Error("Missing closing chord bracket.");
      const chord = raw.slice(i + 1, end);
      parseChord(chord);
      marks.push({ chord, position: text.length });
      i = end;
    } else if (c === "\\") {
      const literal = raw[++i];
      if (!literal || !"\\[]{}".includes(literal))
        throw Error("Invalid lyric escape.");
      text += literal;
    } else if ("]{}".includes(c))
      throw Error("Escape literal brackets and braces.");
    else text += c;
  }
  return compose(text, marks);
}
export function importChordPro(input: string, base: Sheet): Sheet {
  if (input.length > 250000)
    throw Error("ChordPro exceeds 250,000 characters.");
  const sections: { title: string; lines: SongSegment[][] }[] = [];
  const sheet = { ...base, aliases: [] as string[], sections };
  let active: (typeof sections)[number] | undefined,
    closing = "";
  const seen = new Set<string>();
  let row = 0;
  try {
    for (const raw of input.replace(/\r\n?/g, "\n").split("\n")) {
      row++;
      if (raw.startsWith("{")) {
        const m = /^\{([a-z_]+)(?:: ?((?:\\.|[^{}\\])*))?\}$/.exec(raw);
        if (!m) throw Error("Malformed directive.");
        const name = m[1]!,
          value = unescape(m[2] ?? "");
        if (
          name === "section" ||
          (name.startsWith("start_of_") && sectionNames.includes(name.slice(9)))
        ) {
          if (active) throw Error("Close the previous section first.");
          const standard = name.slice(9).replaceAll("_", "-");
          active = {
            title:
              value || standard.charAt(0).toUpperCase() + standard.slice(1),
            lines: [],
          };
          sections.push(active);
          closing =
            name === "section"
              ? "end_of_section"
              : name.replace("start", "end");
        } else if (name.startsWith("end_of_")) {
          if (!active || name !== closing || m[2] !== undefined)
            throw Error("Unexpected section ending.");
          active = undefined;
        } else if (name === "alias" && !active) sheet.aliases.push(value);
        else if (Object.hasOwn(meta, name) && !active) {
          if (seen.has(name)) throw Error("Duplicate metadata.");
          seen.add(name);
          const field = meta[name as keyof typeof meta];
          if (
            (field === "key" && !/^[A-G][#b]?$/.test(value)) ||
            (field === "meter" &&
              !["2/4", "3/4", "4/4", "6/8", "12/8"].includes(value)) ||
            (field === "difficulty" &&
              !["Beginner", "Intermediate", "Advanced"].includes(value)) ||
            (field === "language" && !["English", "Malayalam"].includes(value))
          )
            throw Error("Invalid " + name + ".");
          if (field === "bpm" || field === "capo") {
            const n = Number(value);
            if (
              !/^\d+$/.test(value) ||
              n < (field === "bpm" ? 20 : 0) ||
              n > (field === "bpm" ? 400 : 12)
            )
              throw Error("Invalid " + name + ".");
            sheet[field] = n;
          } else Object.assign(sheet, { [field]: value });
        } else throw Error("Unsupported directive: " + name);
      } else if (active) active.lines.push(parseLine(raw));
      else if (raw.trim()) throw Error("Place lyrics inside a section.");
    }
    if (active) throw Error("Missing " + closing + ".");
    if (!sections.length) throw Error("Include at least one section.");
    return sheet;
  } catch (e) {
    throw Error(
      "Line " +
        row +
        ": " +
        (e instanceof Error ? e.message : "Invalid input."),
      { cause: e },
    );
  }
}
