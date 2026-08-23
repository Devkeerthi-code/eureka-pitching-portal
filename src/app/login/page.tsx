"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { SiteHeader } from "@/components/SiteHeader";

const CALLBACK_ERROR_MESSAGES: Record<string, string> = {
  missing_code: "That login link looks incomplete. Please request a new one.",
  invalid_link: "That login link is invalid or has expired. Please request a new one.",
  not_registered:
    "We couldn't find a registered team for this email. Please check the address or contact an organiser."
};

export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <LoginForm />
    </Suspense>
  );
}

function LoginForm() {
  const searchParams = useSearchParams();
  const callbackError = searchParams.get("error");

  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(
    callbackError ? CALLBACK_ERROR_MESSAGES[callbackError] ?? "Something went wrong. Please try again." : null
  );

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("sending");
    setErrorMessage(null);

    const supabase = createClient();
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? window.location.origin;

    const { error } = await supabase.auth.signInWithOtp({
      email: email.trim().toLowerCase(),
      options: {
        // CRITICAL: only pre-registered team leaders (imported via CSV, which
        // creates their auth user ahead of time) may sign in. Without this,
        // Supabase silently creates a new account for ANY email typed here —
        // burning through email-send quota and violating the "registered
        // team-leader emails only" rule in AGENTS.md.
        shouldCreateUser: false,
        emailRedirectTo: `${siteUrl}/auth/callback`
      }
    });

    if (error) {
      setStatus("error");
      const message = error.message.toLowerCase();
      if (message.includes("rate limit")) {
        setErrorMessage("Too many login emails have been sent recently. Please wait a few minutes and try again.");
      } else if (message.includes("signups not allowed") || message.includes("not found")) {
        setErrorMessage(
          "We couldn't find a registered team for this email. Please check the address or contact an organiser."
        );
      } else {
        setErrorMessage("Something went wrong sending the login link. Please try again.");
      }
      return;
    }

    setStatus("sent");
  }

  return (
    <>
      <SiteHeader />
      <main className="container" style={{ maxWidth: 420 }}>
        <h1 className="page-title">Participant Login</h1>
        <p className="state-message" style={{ padding: 0, marginBottom: 20 }}>
          Enter your registered team leader email. A login link will be sent to your email.
        </p>

        {status === "sent" ? (
          <div className="success-box">
            Check <strong>{email}</strong> for a login link. You can close this page.
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            {errorMessage && <div className="error-box">{errorMessage}</div>}
            <div className="field">
              <label htmlFor="email">Email</label>
              <input
                id="email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
              />
            </div>
            <button type="submit" className="btn btn-primary btn-block" disabled={status === "sending"}>
              {status === "sending" ? "Sending…" : "Send Login Link"}
            </button>
          </form>
        )}

        <p className="footer-note">
          Only registered team leader emails can sign in. No password is required.
        </p>
      </main>
    </>
  );
}
