import type { Song } from "@/data/songs";

export type SongSummary = Pick<
  Song,
  | "slug"
  | "title"
  | "artist"
  | "language"
  | "difficulty"
  | "key"
  | "aliases"
  | "transliteration"
>;
export type LanguageFilter = "All languages" | Song["language"];

// Keep the full chord sheets on their own pages.
export function summarizeSong({
  slug,
  title,
  artist,
  language,
  difficulty,
  key,
  aliases,
  transliteration,
}: Song): SongSummary {
  return {
    slug,
    title,
    artist,
    language,
    difficulty,
    key,
    aliases,
    transliteration,
  };
}

function normalize(value: string) {
  return value.normalize("NFKC").toLowerCase().trim();
}

export function filterSongs(
  songs: readonly SongSummary[],
  query: string,
  language: LanguageFilter,
) {
  const terms = normalize(query).split(/\s+/).filter(Boolean);
  return songs.filter((song) => {
    if (language !== "All languages" && song.language !== language)
      return false;
    const keywords = normalize(
      [song.title, song.artist, song.transliteration, ...song.aliases].join(
        " ",
      ),
    );
    return terms.every((term) => keywords.includes(term));
  });
}
