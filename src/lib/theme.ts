export const THEME_STORAGE_KEY = "riff-union.theme";
export const DARK_QUERY = "(prefers-color-scheme: dark)";
export type ThemePreference = "union-press" | "dark-performance" | "system";

export function parseThemePreference(
  value: string | null | undefined,
): ThemePreference {
  return value === "system" || value === "dark-performance"
    ? value
    : "union-press";
}

export function resolveTheme(
  preference: ThemePreference,
  prefersDark: boolean,
) {
  if (preference !== "system") return preference;
  return prefersDark ? "dark-performance" : "union-press";
}
