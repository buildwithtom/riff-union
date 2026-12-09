"use client";
import { useEffect, useState } from "react";
import { authConfigured, getClient } from "./client";

// The session subject drives navigation only. Auth and Postgres authorize data operations.
export function useAccount() {
  const [subject, setSubject] = useState<string | null | undefined>(undefined);
  useEffect(() => {
    let active = true;
    let unsubscribe: (() => void) | undefined;
    if (authConfigured) {
      void getClient()
        .then((client) => {
          if (!active) return;
          const { data } = client.auth.onAuthStateChange((_event, session) => {
            if (active) setSubject(session?.user.id ?? null);
          });
          unsubscribe = () => data.subscription.unsubscribe();
        })
        .catch(() => {
          if (active) setSubject(null);
        });
    }
    return () => {
      active = false;
      unsubscribe?.();
    };
  }, []);
  return authConfigured ? subject : null;
}
