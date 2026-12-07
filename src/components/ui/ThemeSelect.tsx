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
  const onSystemChange = () => applyPreference(currentPreference());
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

export function ThemeSelect() {
  const preference = useSyncExternalStore<ThemePreference | null>(
    subscribe,
    currentPreference,
    initialPreference,
  );
  return (
    <label className={styles.theme}>
      <svg
        className={styles.themeIcon}
        aria-hidden="true"
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
      >
        <circle cx="12" cy="12" r="8.25" />
        <path
          d="M12 3.75a8.25 8.25 0 0 1 0 16.5Z"
          fill="currentColor"
          stroke="none"
        />
      </svg>
      <span className={styles.compactLabel} aria-hidden="true">
        Theme
      </span>
      <select
        aria-label="Theme"
        disabled={preference === null}
        value={preference ?? "union-press"}
        onChange={(event) =>
          choosePreference(parseThemePreference(event.target.value))
        }
      >
        <option value="union-press">Union Press</option>
        <option value="dark-performance">Dark Performance</option>
        <option value="system">System</option>
      </select>
      <svg
        className={styles.chevron}
        aria-hidden="true"
        width="12"
        height="12"
        viewBox="0 0 12 12"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
      >
        <path d="m2 4 4 4 4-4" />
      </svg>
    </label>
  );
}
