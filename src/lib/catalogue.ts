import { cache } from "react";
import { SONGS, getSong, type Song } from "@/data/songs";
import {
  filterSongs,
  summarizeSong,
  type SongSummary,
  type LanguageFilter,
} from "@/features/discovery/search";
const url = process.env.RIFF_BROWSER_AUTH_URL;
async function request<T>(path: string, body?: object): Promise<T> {
  const response = await fetch(url + "/rest/v1/" + path, {
    cache: "no-store",
    headers: {
      apikey: process.env.RIFF_BROWSER_PUBLISHABLE_KEY!,
      "Content-Type": "application/json",
    },
    method: body ? "POST" : "GET",
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!response.ok)
    throw new Error("The song catalogue is temporarily unavailable.");
  return response.json();
}
function demo() {
  if (process.env.RIFF_PUBLIC_ORIGIN || process.env.SUPABASE_URL)
    throw new Error("Configure the catalogue connection.");
}
export async function catalogue(query = "", language = "", page = 0) {
  let rows: SongSummary[];
  if (url)
    rows = await request("rpc/catalogue_search", {
      q: query,
      lang: language,
      page_num: page,
    });
  else {
    demo();
    rows = filterSongs(
      SONGS.map(summarizeSong),
      query,
      (language || "All languages") as LanguageFilter,
    ).slice(page * 24, page * 24 + 25);
  }
  return { songs: rows.slice(0, 24), more: rows.length > 24 };
}
export const publishedSong = cache(
  async (slug: string): Promise<Song | undefined> => {
    if (!/^[a-z0-9-]{1,120}$/.test(slug)) return;
    if (!url) {
      demo();
      return getSong(slug);
    }
    const rows = await request<{ sheet: Song }[]>(
      "published_arrangements?select=sheet&slug=eq." + slug,
    );
    return rows[0]?.sheet;
  },
);

export function popularSongs(period: string, lang: string) {
  if (!url) return [];
  return request("rpc/popular_songs", { period, lang });
}
