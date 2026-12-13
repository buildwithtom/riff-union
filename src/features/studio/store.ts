import type { Song } from "@/data/songs";
import { getClient } from "@/features/auth/client";
export type Sheet = Song & {
  composer: string;
  transliteration: string;
  capo: number;
};
export const emptyRights = {
  status: "Unreviewed",
  source: "",
  holder: "",
  reference: "",
  attribution: "",
  expiry: "",
  territory: "Worldwide",
};
export type Draft = {
  id: string;
  generation: number;
  head: number;
  published: number | null;
  archived: boolean;
  sheet: Sheet;
  rights: typeof emptyRights;
};
export type Listing = Pick<
  Draft,
  "id" | "generation" | "head" | "published" | "archived"
> &
  Pick<Sheet, "title" | "artist" | "slug" | "language"> & {
    modified: string;
    songId: string;
  };
export function blank(): Draft {
  const id = crypto.randomUUID();
  return {
    id,
    head: 0,
    generation: 0,
    published: null,
    archived: false,
    rights: { ...emptyRights },
    sheet: {
      slug: "arrangement-" + id,
      title: "",
      artist: "",
      composer: "",
      language: "English",
      transliteration: "",
      aliases: [],
      key: "G",
      capo: 0,
      bpm: 80,
      meter: "4/4",
      difficulty: "Beginner",
      description: "",
      sections: [{ title: "Verse", lines: [[]] }],
    },
  };
}
export async function rpc<T>(
  name: string,
  args?: Record<string, unknown>,
): Promise<T> {
  const { data, error } = await (await getClient()).rpc(name, args);
  if (error) throw Error(error.message);
  return data as T;
}
export function publicationState(
  row: Pick<Draft, "archived" | "published" | "head">,
) {
  return row.archived
    ? "Archived"
    : row.published === null
      ? "Draft"
      : row.published === row.head
        ? "Published"
        : "Unpublished changes";
}
