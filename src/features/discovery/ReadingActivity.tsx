"use client";

import { useEffect } from "react";
import { authConfigured, getClient } from "@/features/auth/client";

function browserId() {
  const key = "riff-union.reading";
  const saved = localStorage.getItem(key);
  if (saved) {
    const [id, expires] = saved.split(":");
    if (id && Number(expires) > Date.now()) return id;
  }
  const id = crypto.randomUUID();
  localStorage.setItem(key, id + ":" + (Date.now() + 86400000));
  return id;
}

export function ReadingActivity({ slug }: { slug: string }) {
  useEffect(() => {
    if (
      !authConfigured ||
      navigator.doNotTrack === "1" ||
      ("globalPrivacyControl" in navigator && navigator.globalPrivacyControl)
    )
      return;
    let stopped = false;
    let timer: number | undefined;
    let remaining = 30000;
    let started = 0;
    let opened = false;
    async function track() {
      const client = await getClient();
      if (stopped || document.hidden) return;
      const browser_id = browserId();
      async function record(reading: boolean) {
        const { error } = await client.rpc("record_song_read", {
          song_slug: slug,
          browser_id,
          reading,
        });
        if (error) throw error;
      }
      await record(false);
      function resume() {
        if (stopped || document.hidden || timer !== undefined) return;
        started = performance.now();
        timer = window.setTimeout(() => {
          if (!stopped && !document.hidden) void record(true).catch(() => {});
        }, remaining + 250);
      }
      if (stopped) return;
      opened = true;
      resumeReading = resume;
      resume();
    }
    let resumeReading = () => {};
    let pending = false;
    function visibility() {
      if (document.hidden) {
        if (timer !== undefined) {
          clearTimeout(timer);
          timer = undefined;
          remaining = Math.max(0, remaining - performance.now() + started);
        }
      } else if (opened) resumeReading();
      else if (!pending) {
        pending = true;
        void track()
          .catch(() => {})
          .finally(() => {
            pending = false;
          });
      }
    }
    document.addEventListener("visibilitychange", visibility);
    visibility();
    return () => {
      stopped = true;
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", visibility);
    };
  }, [slug]);
  return null;
}
