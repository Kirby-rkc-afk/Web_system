"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";

function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token");
  const email = searchParams.get("email");

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [validToken, setValidToken] = useState(true);

  useEffect(() => {
    if (!token || !email) {
      setError("Invalid or missing reset link.");
      setValidToken(false);
    }
  }, [token, email]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!token || !email) {
      setError("Invalid reset link.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/password/reset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, token, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Could not reset password.");
        return;
      }
      setSuccess(true);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (!validToken) {
    return (
      <div className="container" style={{ padding: "56px 20px", maxWidth: 460, textAlign: "center" }}>
        <div className="card" style={{ padding: 28 }}>
          <h1 style={{ margin: "0 0 16px", fontSize: "1.7rem" }}>Invalid Reset Link</h1>
          <p style={{ color: "var(--muted)", marginBottom: 24 }}>
            This password reset link is invalid or has expired.
          </p>
          <Link href="/login" className="btn btn-primary">
            Request New Link
          </Link>
        </div>
      </div>
    );
  }

  if (success) {
    return (
      <div className="container" style={{ padding: "56px 20px", maxWidth: 460, textAlign: "center" }}>
        <div className="card" style={{ padding: 28 }}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>✅</div>
          <h1 style={{ margin: "0 0 16px", fontSize: "1.7rem" }}>Password Reset!</h1>
          <p style={{ color: "var(--muted)", marginBottom: 24 }}>
            Your password has been updated. You can now sign in with your new password.
          </p>
          <Link href="/login" className="btn btn-primary">
            Sign In
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container" style={{ padding: "56px 20px", maxWidth: 460 }}>
      <div className="card" style={{ padding: 28 }}>
        <h1 style={{ margin: "0 0 8px", fontSize: "1.7rem" }}>Reset Password</h1>
        <p style={{ color: "var(--muted)", marginBottom: 24 }}>
          Enter your new password below. It must be at least 8 characters.
        </p>

        <form onSubmit={handleSubmit} style={{ display: "grid", gap: 14 }}>
          <label>
            <div style={{ marginBottom: 6, fontSize: "0.9rem" }}>New Password</div>
            <input
              className="input"
              type="password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 8 characters"
              autoComplete="new-password"
            />
          </label>

          <label>
            <div style={{ marginBottom: 6, fontSize: "0.9rem" }}>Confirm Password</div>
            <input
              className="input"
              type="password"
              required
              minLength={8}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Repeat new password"
              autoComplete="new-password"
            />
          </label>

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

          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? "Resetting..." : "Reset Password"}
          </button>
        </form>

        <p style={{ marginTop: 20, fontSize: "0.9rem", color: "var(--muted)", textAlign: "center" }}>
          <Link href="/login">Back to Sign In</Link>
        </p>
      </div>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<div className="container" style={{ padding: "56px 20px" }}>Loading...</div>}>
      <ResetPasswordForm />
    </Suspense>
  );
}