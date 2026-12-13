"use client";
import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { getClient } from "./client";
import { useAccount } from "./use-account";
import { authMessage } from "./flows";
import styles from "./Auth.module.css";

export function Account() {
  const subject = useAccount();
  return (
    <section className={styles.page}>
      <h1>Profile</h1>
      {subject === undefined ? (
        <p role="status">Loading account…</p>
      ) : subject ? (
        <Profile key={subject} id={subject} />
      ) : (
        <>
          <p>Log in to open your profile.</p>
          <div className={styles.links}>
            <Link href="/auth/login/">Log in</Link>
          </div>
        </>
      )}
    </section>
  );
}
function Profile({ id }: { id: string }) {
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [admin, setAdmin] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const [attempt, retry] = useState(0);
  useEffect(() => {
    let active = true;
    void (async () => {
      const client = await getClient();
      const { data, error } = await client.auth.getUser();
      if (error || !data.user || data.user.id !== id) throw error;
      void client.rpc("studio_is_admin").then(({ data }) => {
        if (active) setAdmin(data === true);
      });
      const profile = await client
        .from("profiles")
        .select("display_name")
        .eq("user_id", id)
        .maybeSingle();
      if (profile.error) throw profile.error;
      if (active) {
        setEmail(data.user.email ?? "");
        setName(profile.data?.display_name ?? "");
        setLoaded(true);
      }
    })().catch(() => {
      if (active)
        setError("Could not load your profile. Try again or log out.");
    });
    return () => {
      active = false;
    };
  }, [id, attempt]);
  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("");
    setError("");
    const displayName = name.trim();
    if (!displayName || Array.from(displayName).length > 80) {
      setError("Enter a name between 1 and 80 characters.");
      return;
    }
    setBusy(true);
    try {
      const client = await getClient();
      const { error } = await client
        .from("profiles")
        .upsert({ user_id: id, display_name: displayName })
        .select("user_id")
        .single();
      if (error) throw error;
      setName(displayName);
      setStatus("Profile saved.");
    } catch {
      setError("Could not save your profile. Try again.");
    } finally {
      setBusy(false);
    }
  }
  async function logout() {
    setBusy(true);
    setError("");
    try {
      const { auth } = await getClient();
      const { error } = await auth.signOut({ scope: "local" });
      if (error) throw error;
      window.location.replace("/");
    } catch (err) {
      setError(authMessage(err));
      setBusy(false);
    }
  }
  return (
    <>
      {admin && <Link href="/studio/">Open Song Studio</Link>}
      {loaded ? (
        <form method="post" onSubmit={save} className={styles.form}>
          <p className={styles.note}>{email}</p>
          <div className={styles.field}>
            <label htmlFor="display-name">Display name</label>
            <input
              id="display-name"
              autoComplete="nickname"
              maxLength={80}
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <button className={styles.primary} disabled={busy}>
            Save profile
          </button>
        </form>
      ) : (
        !error && <p role="status">Loading profile…</p>
      )}
      {status && (
        <p role="status" className={styles.note}>
          {status}
        </p>
      )}
      {error && (
        <p role="alert" className={styles.error}>
          {error}
        </p>
      )}
      {!loaded && error && (
        <button
          className={styles.secondary}
          onClick={() => {
            setError("");
            retry((n) => n + 1);
          }}
        >
          Try again
        </button>
      )}
      <button className={styles.secondary} disabled={busy} onClick={logout}>
        Log out
      </button>
    </>
  );
}
