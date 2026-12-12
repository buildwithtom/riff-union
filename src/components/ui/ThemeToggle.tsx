"use client";

import { useSyncExternalStore } from "react";
import {
  DARK_QUERY,
  parseThemePreference,
  resolveTheme,
  THEME_STORAGE_KEY,
  type ThemePreference,
} from "@/lib/theme";
import styles from "./Controls.module.css";

const THEME_EVENT = "riff-union-theme";
// Server-rendered controls become interactive once React can persist the choice.
const initialPreference = () => null;

function currentPreference() {
  return parseThemePreference(document.documentElement.dataset.themePreference);
}

function applyPreference(preference: ThemePreference) {
  const root = document.documentElement;
  root.dataset.theme = resolveTheme(
    preference,
    window.matchMedia(DARK_QUERY).matches,
  );
  root.dataset.themePreference = preference;
}

function subscribe(onChange: () => void) {
  const media = window.matchMedia(DARK_QUERY);
  const onSystemChange = () => {
    applyPreference(currentPreference());
    onChange();
  };
  const onStorage = (event: StorageEvent) => {
    if (event.key !== null && event.key !== THEME_STORAGE_KEY) return;
    if (event.storageArea !== window.localStorage) return;
    applyPreference(
      parseThemePreference(event.storageArea.getItem(THEME_STORAGE_KEY)),
    );
    onChange();
  };
  media.addEventListener("change", onSystemChange);
  window.addEventListener("storage", onStorage);
  window.addEventListener(THEME_EVENT, onChange);
  // A different tab may have saved a choice after the pre-paint script ran
  // and before React attached the storage listener.
  let preference = currentPreference();
  try {
    preference = parseThemePreference(
      window.localStorage.getItem(THEME_STORAGE_KEY),
    );
  } catch {
    // Browsers with blocked storage keep using the current document preference.
  }
  applyPreference(preference);
  return () => {
    media.removeEventListener("change", onSystemChange);
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(THEME_EVENT, onChange);
  };
}

function choosePreference(preference: ThemePreference) {
  applyPreference(preference);
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, preference);
  } catch {
    // Keep this tab's choice available when persistent storage is blocked or full.
  }
  window.dispatchEvent(new Event(THEME_EVENT));
}

function currentDarkMode() {
  return document.documentElement.dataset.theme === "dark-performance";
}

export function ThemeToggle() {
  const isDark = useSyncExternalStore<boolean | null>(
    subscribe,
    currentDarkMode,
    initialPreference,
  );
  return (
    <button
      className={styles.theme}
      type="button"
      aria-label="Dark mode"
      title={isDark ? "Switch to light mode" : "Switch to dark mode"}
      aria-pressed={isDark ?? false}
      disabled={isDark === null}
      onClick={() =>
        choosePreference(isDark ? "union-press" : "dark-performance")
      }
    >
      <svg
        viewBox="0 0 24 24"
        width="21"
        height="21"
        aria-hidden="true"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path
          className={styles.moon}
          d="M20.3 14A8.6 8.6 0 0 1 10 3.7a8.7 8.7 0 1 0 10.3 10.3Z"
        />
        <g className={styles.sun}>
          <circle cx="12" cy="12" r="3.5" />
          <path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M17.6 6.4L19 5" />
        </g>
      </svg>
    </button>
  );
}
