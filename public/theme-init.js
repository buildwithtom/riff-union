/* Executed before body paint. Keep the storage key and resolver in sync with lib/theme.ts. */
(() => {
  let preference;
  try {
    preference = localStorage.getItem("riff-union.theme");
  } catch {
    // Privacy settings can deny storage access. The default edition still renders.
  }
  if (preference !== "system" && preference !== "dark-performance")
    preference = "union-press";
  const root = document.documentElement;
  root.dataset.themePreference = preference;
  root.dataset.theme =
    preference === "system"
      ? matchMedia("(prefers-color-scheme: dark)").matches
        ? "dark-performance"
        : "union-press"
      : preference;
})();
