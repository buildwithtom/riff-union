import { describe, expect, it } from "vitest";
import { SONGS } from "../../src/data/songs";
import {
  filterSongs,
  summarizeSong,
} from "../../src/features/discovery/search";

const songs = SONGS.map(summarizeSong);
describe("song discovery", () => {
  it.each(["കടൽക്കാറ്റ്", "Kadal Kaattu", "sea breeze", "  KADAL  Kaatu   "])(
    "finds the Malayalam title from %s",
    (query) => {
      expect(
        filterSongs(songs, query, "All languages").map((song) => song.slug),
      ).toEqual(["kadalkkaattu"]);
    },
  );
  it("combines title or artist terms with language", () => {
    expect(
      filterSongs(songs, "union   rain", "English").map((song) => song.slug),
    ).toEqual(["after-the-rain"]);
    expect(filterSongs(songs, "rain", "Malayalam")).toEqual([]);
  });
  it("retains catalogue order when all terms are blank", () => {
    expect(filterSongs(songs, "  ", "All languages")).toEqual(songs);
  });
});
