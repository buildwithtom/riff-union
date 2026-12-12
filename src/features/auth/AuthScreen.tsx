"use client";

import Link from "next/link";
import {
  useEffect,
  useRef,
  useSyncExternalStore,
  useState,
  type FormEvent,
} from "react";
import {
  authConfigured,
  getClient,
  googleEnabled,
  unavailable,
} from "./client";
import {
  authMessage,
  callbackUrl,
  emailProof,
  passwordIssue,
  screens,
  validEmail,
  type Screen,
} from "./flows";
import styles from "./Auth.module.css";

const subscribeToHydration = () => () => {};
const browserReady = () => true;
const serverReady = () => false;

export function AuthScreen({ screen }: { screen: Screen }) {
  const hydrated = useSyncExternalStore(
    subscribeToHydration,
    browserReady,
    serverReady,
  );
  const [busy, setBusy] = useState(screen === "callback");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [visible, setVisible] = useState(false);
  const [complete, setComplete] = useState(false);
  const token = useRef<string | null>(null);
  const recoveryUser = useRef<string | null>(null);
  const initialized = useRef(false);
  const locked = useRef(false);
  const isEmail =
    screen === "register" || screen === "login" || screen === "forgot";
  const hasPassword =
    screen === "register" || screen === "login" || screen === "recover";

  useEffect(() => {
    if (initialized.current || isEmail) return;
    initialized.current = true;
    const url = new URL(window.location.href);
    token.current = emailProof(url.hash);
    // Strip single-use credentials before displaying the form or navigating.
    window.history.replaceState(window.history.state, "", url.pathname);
    async function finishLink() {
      if (screen !== "callback") {
        return token.current
          ? ""
          : "This email link is incomplete. Request a new one.";
      }
      const code = url.searchParams.get("code");
      if (
        !code ||
        url.searchParams.has("error") ||
        url.hash.includes("error=")
      ) {
        return "Google sign-in was cancelled or the link is incomplete.";
      }
      if (!authConfigured) return unavailable;
      const client = await getClient();
      const { data, error } = await client.auth.exchangeCodeForSession(code);
      if (error || !data.session) throw error;
      window.location.replace("/account/");
      return "";
    }
    void finishLink()
      .then(setError)
      .catch((err) => setError(authMessage(err)))
      .finally(() => setBusy(false));
  }, [screen, isEmail]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (locked.current) return;
    setError("");
    setMessage("");
    const form = new FormData(event.currentTarget);
    const email = String(form.get("email") ?? "").trim();
    const password = String(form.get("password") ?? "");
    if (isEmail && !validEmail(email)) {
      setError("Enter a valid email address.");
      return;
    }
    if (screen === "register" || screen === "recover") {
      const issue = passwordIssue(password);
      if (issue) {
        setError(issue);
        return;
      }
    }
    if (!authConfigured) {
      setError(unavailable);
      return;
    }
    locked.current = true;
    setBusy(true);
    try {
      const { auth } = await getClient();
      const origin = window.location.origin;
      if (screen === "login") {
        const { data, error } = await auth.signInWithPassword({
          email,
          password,
        });
        if (error || !data.session) throw error;
        window.location.replace("/account/");
      } else if (screen === "register") {
        const { data, error } = await auth.signUp({
          email,
          password,
          options: { emailRedirectTo: callbackUrl(origin, "verify") },
        });
        if (error && error.code !== "user_already_exists") throw error;
        if (data.session) {
          await auth.signOut({ scope: "local" });
          setError(
            "Email verification is not configured. Contact the site owner.",
          );
          return;
        }
        setMessage(
          "Check your inbox for a verification link. If you already have an account, log in.",
        );
        setComplete(true);
      } else if (screen === "forgot") {
        const { error } = await auth.resetPasswordForEmail(email, {
          redirectTo: callbackUrl(origin, "recover"),
        });
        if (error && error.code !== "user_not_found") throw error;
        setMessage(
          "If an account uses that email, a reset link will arrive in its inbox.",
        );
        setComplete(true);
      } else if (screen === "verify" || screen === "recover") {
        if (!recoveryUser.current) {
          if (!token.current) {
            setError("This email link is incomplete. Request a new one.");
            return;
          }
          const { data, error } = await auth.verifyOtp({
            type: screen === "verify" ? "signup" : "recovery",
            token_hash: token.current,
          });
          if (error || !data.user || !data.session) throw error;
          token.current = null;
          if (screen === "verify") {
            window.location.replace("/account/");
            return;
          }
          recoveryUser.current = data.user.id;
        }
        const { data, error: identityError } = await auth.getUser();
        if (identityError || data.user?.id !== recoveryUser.current) {
          setError("Your session changed. Request a new reset link.");
          return;
        }
        const { error } = await auth.updateUser({ password });
        if (error) throw error;
        setMessage("Password updated.");
        setComplete(true);
      }
    } catch (err) {
      setError(authMessage(err));
    } finally {
      locked.current = false;
      setBusy(false);
    }
  }

  async function google() {
    if (locked.current) return;
    locked.current = true;
    setBusy(true);
    setError("");
    try {
      const client = await getClient();
      const settings = await fetch(
        process.env.RIFF_BROWSER_AUTH_URL + "/auth/v1/settings",
        {
          headers: { apikey: process.env.RIFF_BROWSER_PUBLISHABLE_KEY! },
          cache: "no-store",
        },
      );
      if (!settings.ok) throw new Error();
      if ((await settings.json()).external?.google !== true) {
        setError("Google sign-in is unavailable. Use your email to log in.");
        locked.current = false;
        setBusy(false);
        return;
      }
      const { error } = await client.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: callbackUrl(window.location.origin, "callback"),
        },
      });
      if (error) throw error;
    } catch (err) {
      setError(authMessage(err));
      locked.current = false;
      setBusy(false);
    }
  }

  return (
    <section className={styles.page} aria-labelledby="auth-title">
      <h1 id="auth-title">{screens[screen]}</h1>
      {!authConfigured && screen !== "callback" && (
        <p className={styles.note} role="status">
          {unavailable}
        </p>
      )}
      {!complete && screen !== "callback" && (
        <form
          method="post"
          className={styles.form}
          onSubmit={submit}
          aria-busy={busy}
        >
          <fieldset
            aria-labelledby="auth-title"
            className={styles.fields}
            disabled={!hydrated || !authConfigured || busy}
          >
            {isEmail && (
              <div className={styles.field}>
                <label htmlFor="email">Email</label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete={screen === "login" ? "username" : "email"}
                  autoCapitalize="none"
                  spellCheck={false}
                  maxLength={254}
                  required
                />
              </div>
            )}
            {hasPassword && (
              <div className={styles.field}>
                <label htmlFor="password">
                  {screen === "recover" ? "New password" : "Password"}
                </label>
                <div className={styles.password}>
                  <input
                    id="password"
                    name="password"
                    type={visible ? "text" : "password"}
                    autoComplete={
                      screen === "login" ? "current-password" : "new-password"
                    }
                    required
                    aria-describedby={
                      screen !== "login" ? "password-hint" : undefined
                    }
                  />
                  <button
                    type="button"
                    className={styles.toggle}
                    aria-label={visible ? "Hide password" : "Show password"}
                    onClick={() => setVisible(!visible)}
                  >
                    {visible ? "Hide" : "Show"}
                  </button>
                </div>
                {screen !== "login" && (
                  <span className={styles.hint} id="password-hint">
                    Use at least 12 characters.
                  </span>
                )}
              </div>
            )}
            {screen === "verify" && (
              <p>Confirm this email address to open your account.</p>
            )}
            <button className={styles.primary} disabled={busy}>
              {busy
                ? "Please wait…"
                : screen === "forgot"
                  ? "Send reset link"
                  : screens[screen]}
            </button>
          </fieldset>
        </form>
      )}
      {!complete &&
        (screen === "login" || screen === "register") &&
        googleEnabled && (
          <button className={styles.secondary} disabled={busy} onClick={google}>
            Continue with Google
          </button>
        )}
      {screen === "callback" && busy && (
        <p role="status">Completing Google sign-in…</p>
      )}
      {error && (
        <p role="alert" className={styles.error}>
          {error}
        </p>
      )}
      {message && (
        <p role="status" className={styles.note}>
          {message}
        </p>
      )}
      <nav className={styles.links} aria-label="Account options">
        {screen === "login" ? (
          <>
            <Link href="/auth/register/">Create account</Link>
            <Link href="/auth/forgot/">Forgot password?</Link>
          </>
        ) : (
          <Link href="/auth/login/">Back to login</Link>
        )}
        {screen === "recover" &&
          (complete ? (
            <Link href="/account/">Open profile</Link>
          ) : (
            <Link href="/auth/forgot/">Request new link</Link>
          ))}
      </nav>
    </section>
  );
}
