"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import "./login.css";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithOtp({
        email,
        options: { emailRedirectTo: `${window.location.origin}/auth/callback?next=/dashboard` },
      });
      setMessage(error ? error.message : "Check your email for a secure sign-in link.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Unable to start sign-in.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="login-shell">
      <Link className="login-brand" href="/"><span>G</span> GEMVERSITY</Link>
      <section className="login-panel">
        <p className="login-eyebrow">YOUR PROFESSIONAL JOURNEY</p>
        <h1>Welcome<br /><em>back.</em></h1>
        <p className="login-intro">Sign in to continue learning and building your place in the gems and jewellery industry.</p>
        <form onSubmit={submit}>
          <label htmlFor="email">Email address</label>
          <input id="email" type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" />
          <button type="submit" disabled={busy}>{busy ? "Sending link…" : "Send secure sign-in link"}</button>
        </form>
        {message && <p className="login-message" role="status">{message}</p>}
        <p className="login-foot">Passwordless sign-in. No password to remember.</p>
      </section>
    </main>
  );
}
