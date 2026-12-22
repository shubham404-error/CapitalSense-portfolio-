"use client";
import { useEffect, useState } from "react";
import {
  supabase,
  supabasePublicUrl,
  supabasePublicKey,
} from "../lib/supabase";
import type { User } from "@supabase/supabase-js";
function GoogleMark() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M21.6 12.23c0-.71-.06-1.39-.18-2.05H12v3.88h5.38a4.6 4.6 0 0 1-2 3.02v2.51h3.24c1.89-1.74 2.98-4.31 2.98-7.36Z"
      />
      <path
        fill="#34A853"
        d="M12 22c2.7 0 4.96-.9 6.62-2.41l-3.24-2.51c-.9.6-2.05.97-3.38.97-2.61 0-4.82-1.76-5.61-4.12H3.05v2.59A10 10 0 0 0 12 22Z"
      />
      <path
        fill="#FBBC05"
        d="M6.39 13.93a6 6 0 0 1 0-3.86V7.48H3.05a10 10 0 0 0 0 9.04l3.34-2.59Z"
      />
      <path
        fill="#EA4335"
        d="M12 5.95c1.47 0 2.79.51 3.83 1.51l2.87-2.87A9.6 9.6 0 0 0 12 2a10 10 0 0 0-8.95 5.48l3.34 2.59C7.18 7.71 9.39 5.95 12 5.95Z"
      />
    </svg>
  );
}
export default function Account({
  user,
  notify,
}: {
  user: User | null;
  notify: (message: string) => void;
}) {
  const [email, setEmail] = useState(""),
    [sent, setSent] = useState(false),
    [busy, setBusy] = useState(false),
    [google, setGoogle] = useState<boolean | null>(null);
  useEffect(() => {
    if (!supabase || user) return;
    const controller = new AbortController();
    fetch(supabasePublicUrl + "/auth/v1/settings", {
      headers: { apikey: supabasePublicKey! },
      signal: controller.signal,
    })
      .then(async (r) => {
        if (!r.ok) throw Error("Settings unavailable");
        const settings = await r.json();
        if (!controller.signal.aborted)
          setGoogle(settings.external?.google === true);
      })
      .catch(() => {
        if (!controller.signal.aborted) setGoogle(false);
      });
    return () => controller.abort();
  }, [user?.id]);
  const redirectTo = () =>
    window.location.origin + (process.env.NEXT_PUBLIC_BASE_PATH || "") + "/";
  async function signIn(e: React.FormEvent) {
    e.preventDefault();
    if (!supabase) return;
    setBusy(true);
    try {
      const { error } = await supabase.auth.signInWithOtp({
        email: email.trim(),
        options: { emailRedirectTo: redirectTo() },
      });
      if (error) throw error;
      setSent(true);
    } catch (e) {
      notify(e instanceof Error ? e.message : "Sign-in failed. Please retry.");
    } finally {
      setBusy(false);
    }
  }
  async function signInGoogle() {
    if (!supabase || !google || busy) return;
    setBusy(true);
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: redirectTo(),
          queryParams: { prompt: "select_account" },
        },
      });
      if (error) throw error;
    } catch (e) {
      notify(
        e instanceof Error
          ? e.message
          : "Could not open Google sign-in. Please retry.",
      );
      setBusy(false);
    }
  }
  return (
    <>
      <span className="eyebrow">ONE ACCOUNT · EVERY CAPITALSENSE APP</span>
      <h2>{user ? "Your CapitalSense account is connected." : "Sign in once. Keep moving."}</h2>
      {!supabase ? (
        <>
          <p>
            Account registration opens once the Supabase project is connected.
            You can still explore Stride and complete the vibe check.
          </p>
          <div className="info">
            The project URL and publishable key must be configured for this
            deployment. No account has been created.
          </div>
        </>
      ) : user ? (
        <>
          <p>
            Signed in as {user.email}. The same private identity now works
            across the CapitalSense ecosystem.
          </p>
          <button
            className="secondary wide"
            onClick={async () => {
              setBusy(true);
              const { error } = await supabase!.auth.signOut({ scope: "local" });
              setBusy(false);
              notify(error ? error.message : "Signed out of CapitalSense.");
            }}
            disabled={busy}
          >
            Sign out of CapitalSense
          </button>
        </>
      ) : sent ? (
        <>
          <p>
            Check your inbox for a secure sign-in link. Open it to finish
            signing in on this site.
          </p>
          <p>
            Delivery can take a few minutes. Check spam too. A requested email
            does not mean sign-in has completed.
          </p>
          <button className="secondary wide" onClick={() => setSent(false)}>
            Use another email or resend
          </button>
        </>
      ) : (
        <form onSubmit={signIn}>
          <p>
            Continue with Google to use the same account in Stride, BhavCheck
            and every connected CapitalSense product.
          </p>
          <button
            type="button"
            className="google-signin wide"
            disabled={busy || google !== true}
            onClick={() => void signInGoogle()}
          >
            <GoogleMark />
            {busy ? "Please wait…" : "Continue with Google"}
          </button>
          <small className="google-status">
            {google === null
              ? "Checking available sign-in options…"
              : !google
                ? "Google sign-in isn’t available yet. You can use email below."
                : "You’ll choose your Google account on the next screen."}
          </small>
          <div className="auth-divider">
            <span>or use email</span>
          </div>
          <label className="field">
            Email address
            <input
              required
              type="email"
              autoComplete="email"
              maxLength={254}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
            />
          </label>
          <button disabled={busy} className="primary wide">
            {busy ? "Please wait…" : "Email me a sign-in link"}
          </button>
          <p className="auth-note">
            Your email is used for authentication. Signing in does not complete
            investment KYC or open a mutual fund account.
          </p>
        </form>
      )}
    </>
  );
}
