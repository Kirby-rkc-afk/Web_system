"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "register" | "forgot">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSuccess(false);
    setSubmitting(true);
    try {
      if (mode === "forgot") {
        const res = await fetch("/api/auth/password/request", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email }),
        });
        const data = await res.json();
        if (!res.ok) {
          setError(data.error ?? "Could not send reset link.");
          return;
        }
        setSuccess(true);
        return;
      }

      const endpoint =
        mode === "login" ? "/api/auth/login" : "/api/auth/register";
      const payload =
        mode === "login" ? { email, password } : { name, email, password };
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Authentication failed.");
        return;
      }
      router.push("/catalog");
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="container" style={{ padding: "56px 20px", maxWidth: 460 }}>
      <div className="card" style={{ padding: 28 }}>
        {mode !== "forgot" && (
          <div style={{ display: "flex", gap: 8, marginBottom: 20 }}>
            <button
              type="button"
              className={mode === "login" ? "btn btn-primary" : "btn btn-outline"}
              onClick={() => { setMode("login"); setError(""); setSuccess(false); }}
            >
              Sign In
            </button>
            <button
              type="button"
              className={mode === "register" ? "btn btn-primary" : "btn btn-outline"}
              onClick={() => { setMode("register"); setError(""); setSuccess(false); }}
            >
              Create Account
            </button>
          </div>
        )}

        <h1 style={{ margin: "0 0 16px", fontSize: "1.7rem" }}>
          {mode === "login" ? "Welcome back" : mode === "register" ? "Join BAG'Oliya" : "Reset Password"}
        </h1>

        {mode === "forgot" && !success && (
          <p style={{ color: "var(--muted)", marginBottom: 24, fontSize: "0.95rem" }}>
            Enter your email and we&apos;ll send you a link to reset your password.
          </p>
        )}

        {success && mode === "forgot" && (
          <div
            style={{
              padding: "16px",
              borderRadius: 10,
              background: "var(--positive-surface)",
              color: "var(--positive-ink)",
              marginBottom: 20,
              fontSize: "0.95rem",
            }}
          >
            ✅ If that email exists, a reset link has been sent. Check your inbox (and spam folder).
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: "grid", gap: 14 }}>
          {mode === "register" && (
            <label>
              <div style={{ marginBottom: 6, fontSize: "0.9rem" }}>Full Name</div>
              <input
                className="input"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Maria Santos"
              />
            </label>
          )}

          <label>
            <div style={{ marginBottom: 6, fontSize: "0.9rem" }}>Email</div>
            <input
              className="input"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="maria@example.com"
              autoComplete={mode === "forgot" ? "email" : undefined}
            />
          </label>

          {mode !== "forgot" && (
            <label>
              <div style={{ marginBottom: 6, fontSize: "0.9rem" }}>Password</div>
              <input
                className="input"
                type="password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 8 characters"
                autoComplete={mode === "login" ? "current-password" : "new-password"}
              />
            </label>
          )}

          {error && (
            <div
              style={{
                padding: "10px 12px",
                borderRadius: 10,
                background: "var(--negative-surface)",
                color: "var(--negative-ink)",
                fontSize: "0.9rem",
              }}
            >
              {error}
            </div>
          )}

          <button type="submit" className="btn btn-primary" disabled={submitting || success}>
            {submitting
              ? "Please wait..."
              : mode === "login"
                ? "Sign In"
                : mode === "register"
                  ? "Create Account"
                  : success
                    ? "Email Sent"
                    : "Send Reset Link"}
          </button>
        </form>

        {mode === "login" && (
          <p style={{ marginTop: 16, fontSize: "0.9rem", textAlign: "center" }}>
            <Link href="/login" onClick={(e) => { e.preventDefault(); setMode("forgot"); setError(""); setSuccess(false); }} style={{ color: "var(--primary)" }}>
              Forgot password?
            </Link>
          </p>
        )}

        {mode === "forgot" && (
          <p style={{ marginTop: 16, fontSize: "0.9rem", textAlign: "center" }}>
            <button type="button" onClick={() => { setMode("login"); setError(""); setSuccess(false); }} style={{ background: "none", border: "none", color: "var(--primary)", cursor: "pointer", font: "inherit" }}>
              Back to Sign In
            </button>
          </p>
        )}
      </div>
    </div>
  );
}
