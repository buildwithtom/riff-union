export interface SongSegment {
  readonly chord: string;
  readonly lyric: string;
}

export interface Song {
  readonly slug: string;
  readonly title: string;
  readonly transliteration?: string;
  readonly aliases: readonly string[];
  readonly language: "English" | "Malayalam";
  readonly artist: string;
  readonly key: string;
  readonly bpm: number;
  readonly meter: "4/4" | "3/4" | "2/4" | "6/8" | "12/8";
  readonly attribution?: string;
  readonly capo?: number;
  readonly composer?: string;
  /** Difficulty of the original guitar arrangement. */
  readonly difficulty: "Beginner" | "Intermediate" | "Advanced";
  readonly description: string;
  readonly sections: readonly {
    readonly title: string;
    readonly lines: readonly (readonly SongSegment[])[];
  }[];
}

export const SONGS: readonly Song[] = [
  {
    slug: "after-the-rain",
    title: "After the Rain",
    aliases: [],
    language: "English",
    artist: "Riff Union",
    key: "G",
    bpm: 76,
    meter: "4/4",
    difficulty: "Intermediate",
    description:
      "Let the open strings ring. Split the last bar between Dsus4 and D.",
    sections: [
      {
        title: "Verse",
        lines: [
          [
            { chord: "Gmaj7", lyric: "Tin roofs tick in half time," },
            { chord: "Em7", lyric: "puddles hold the sky." },
          ],
          [
            { chord: "Cadd9", lyric: "One small boat of folded news goes" },
            { chord: "Dsus4", lyric: "sailing" },
            { chord: "D", lyric: "by." },
          ],
          [
            { chord: "Gmaj7", lyric: "Lift the latch and lean out," },
            { chord: "Em7", lyric: "hear the gutters hum." },
          ],
          [
            { chord: "Cadd9", lyric: "Underneath the empty pail a" },
            { chord: "Dsus4", lyric: "little" },
            { chord: "D", lyric: "drum." },
          ],
        ],
      },
      {
        title: "Chorus",
        lines: [
          [
            { chord: "Gmaj7", lyric: "After the rain, the lane sings," },
            { chord: "Em7", lyric: "every stone a key." },
          ],
          [
            { chord: "Cadd9", lyric: "Tap another tune against the" },
            { chord: "Dsus4", lyric: "mango" },
            { chord: "D", lyric: "tree." },
          ],
        ],
      },
    ],
  },
  {
    slug: "kadalkkaattu",
    title: "കടൽക്കാറ്റ്",
    transliteration: "Kadalkkaattu",
    aliases: [
      "Kadalkaattu",
      "Kadal Kaatu",
      "Kadal Kaattu",
      "Kadalkattu",
      "Sea Breeze",
    ],
    language: "Malayalam",
    artist: "Riff Union",
    key: "D",
    bpm: 84,
    meter: "4/4",
    difficulty: "Beginner",
    description:
      "Strum once on each beat and let the high strings ring through each change.",
    sections: [
      {
        title: "Verse",
        lines: [
          [
            { chord: "D", lyric: "ഉപ്പുകാറ്റിൽ" },
            { chord: "G", lyric: "ഉണരും തീരം" },
          ],
          [
            { chord: "A", lyric: "വല വിരിക്കും" },
            { chord: "D", lyric: "നേരം വന്നു" },
          ],
          [
            { chord: "D", lyric: "വള്ളപ്പാടിൽ" },
            { chord: "G", lyric: "വെള്ളിച്ചായം" },
          ],
          [
            { chord: "A", lyric: "അല വരച്ച" },
            { chord: "D", lyric: "വരികൾ മാഞ്ഞു" },
          ],
        ],
      },
      {
        title: "Chorus",
        lines: [
          [
            { chord: "G", lyric: "കടൽക്കാറ്റേ," },
            { chord: "D", lyric: "കൂടെ വാ" },
          ],
          [
            { chord: "A", lyric: "ഈ വഴിയേ" },
            { chord: "D", lyric: "പാടി വാ" },
          ],
        ],
      },
    ],
  },
  {
    slug: "porch-light",
    title: "Porch Light",
    aliases: [],
    language: "English",
    artist: "Riff Union",
    key: "C",
    bpm: 90,
    meter: "3/4",
    difficulty: "Beginner",
    description:
      "Count a gentle three to each bar. Pick the bass on one and brush the higher strings on two and three.",
    sections: [
      {
        title: "Verse",
        lines: [
          [
            { chord: "C", lyric: "Paint flakes off the" },
            { chord: "Am", lyric: "blue front door." },
          ],
          [
            { chord: "F", lyric: "Dust draws little" },
            { chord: "G", lyric: "maps on the floor." },
          ],
          [
            { chord: "C", lyric: "Keys in a saucer," },
            { chord: "Am", lyric: "shoes in a row," },
          ],
          [
            { chord: "F", lyric: "someone left a" },
            { chord: "G", lyric: "lamp down low." },
          ],
        ],
      },
      {
        title: "Refrain",
        lines: [
          [
            { chord: "F", lyric: "Leave that porch light" },
            { chord: "C", lyric: "warm and small." },
          ],
          [
            { chord: "G", lyric: "Its little square is" },
            { chord: "C", lyric: "home, that's all." },
          ],
        ],
      },
    ],
  },
];

export function getSong(slug: string): Song | undefined {
  return SONGS.find((song) => song.slug === slug);
}
