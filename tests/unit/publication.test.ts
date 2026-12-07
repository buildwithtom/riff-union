import { expect, it } from "vitest";
import { publicationOrigin } from "../../src/lib/publication";

it("requires a release build and an explicit origin before enabling indexing", () => {
  expect(publicationOrigin(undefined, "production")).toBeUndefined();
  expect(
    publicationOrigin("https://music.example", "development"),
  ).toBeUndefined();
  expect(publicationOrigin("https://music.example/", "production")).toBe(
    "https://music.example",
  );
});

it.each([
  "http://music.example",
  "https://music.example/stage",
  "https://u:p@music.example",
  "https://music.example/?test=1",
  "invalid",
])("rejects the unsafe release origin %s", (value) => {
  expect(() => publicationOrigin(value, "production")).toThrow();
});
