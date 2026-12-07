import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { describe, expect, it } from "vitest";
import {
  parseThemePreference,
  resolveTheme,
  THEME_STORAGE_KEY,
} from "../../src/lib/theme";

const bootstrap = readFileSync(
  new URL("../../public/theme-init.js", import.meta.url),
  "utf8",
);

function runBootstrap(
  value: string | null,
  prefersDark: boolean,
  storageDenied = false,
) {
  const dataset: Record<string, string> = {};
  runInNewContext(bootstrap, {
    document: { documentElement: { dataset } },
    localStorage: {
      getItem(key: string) {
        if (key !== THEME_STORAGE_KEY) throw new Error("Unknown key");
        if (storageDenied) throw new Error("Storage is unavailable");
        return value;
      },
    },
    matchMedia: () => ({ matches: prefersDark }),
  });
  return dataset;
}

describe("edition before first paint and after hydration", () => {
  it.each([
    [null, true, "union-press", "union-press"],
    ["obsolete", true, "union-press", "union-press"],
    ["union-press", true, "union-press", "union-press"],
    ["dark-performance", false, "dark-performance", "dark-performance"],
    ["system", true, "system", "dark-performance"],
    ["system", false, "system", "union-press"],
  ] as const)(
    "restores %s with dark preference %s",
    (stored, prefersDark, preference, resolved) => {
      expect(runBootstrap(stored, prefersDark)).toEqual({
        themePreference: preference,
        theme: resolved,
      });
      expect(parseThemePreference(stored)).toBe(preference);
      expect(resolveTheme(preference, prefersDark)).toBe(resolved);
    },
  );

  it("uses Union Press if persistent storage is denied", () => {
    expect(runBootstrap(null, true, true)).toEqual({
      themePreference: "union-press",
      theme: "union-press",
    });
  });
});
