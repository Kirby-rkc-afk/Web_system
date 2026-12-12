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
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [passwordStrength, setPasswordStrength] = useState(0);

  const calculateStrength = (pwd: string) => {
    let strength = 0;
    if (pwd.length >= 8) strength++;
    if (/[A-Z]/.test(pwd)) strength++;
    if (/[a-z]/.test(pwd)) strength++;
    if (/[0-9]/.test(pwd)) strength++;
    if (/[^A-Za-z0-9]/.test(pwd)) strength++;
    return Math.min(strength, 4);
  };

  const switchMode = (newMode: "login" | "register" | "forgot") => {
    setMode(newMode);
    setError("");
    setSuccess(false);
    setShowPassword(false);
  };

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
        if (!res.ok) { setError(data.error ?? "Could not send reset link."); return; }
        setSuccess(true);
        return;
      }

      if (mode === "register") {
        if (password !== confirmPassword) { setError("Passwords do not match."); setSubmitting(false); return; }
        if (password.length < 8) { setError("Password must be at least 8 characters."); setSubmitting(false); return; }
      }

      const endpoint = mode === "login" ? "/api/auth/login" : "/api/auth/register";
      const payload = mode === "login" ? { email, password } : { name, email, password };
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error ?? "Authentication failed."); return; }
      router.push("/cart");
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
        <div style={{ display: "flex", gap: 8, marginBottom: 20 }}>
          <button type="button" className={mode === "login" ? "button button-primary" : "button button-outline"} onClick={() => switchMode("login")} style={{ flex: 1 }}>Sign In</button>
          <button type="button" className={mode === "register" ? "button button-primary" : "button button-outline"} onClick={() => switchMode("register")} style={{ flex: 1 }}>Create Account</button>
        </div>

        <h1 style={{ margin: "0 0 8px", fontSize: "1.7rem" }}>
          {mode === "login" ? "Welcome back" : mode === "register" ? "Join BAG'Oliya" : "Reset Password"}
        </h1>

        {mode === "forgot" && !success && (
          <p style={{ color: "var(--muted)", marginBottom: 24, fontSize: "0.95rem" }}>
            Enter your email and we&apos;ll send you a link to reset your password.
          </p>
        )}

        {success && mode === "forgot" && (
          <div style={{ padding: "16px", borderRadius: 10, background: "var(--positive-surface)", color: "var(--positive-ink)", marginBottom: 20, fontSize: "0.95rem" }}>
            ✅ If that email exists, a reset link has been sent. Check your inbox (and spam folder).
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: "grid", gap: 16 }}>
          {mode === "register" && (
            <div className="form-field">
              <label htmlFor="name" style={{ display: "block", fontSize: 11, fontWeight: 500, marginBottom: 7 }}>Full Name</label>
              <input id="name" className="input" required value={name} onChange={(e) => setName(e.target.value)} placeholder="Maria Santos" autoComplete="name" />
            </div>
          )}

          <div className="form-field">
            <label htmlFor="email" style={{ display: "block", fontSize: 11, fontWeight: 500, marginBottom: 7 }}>Email</label>
            <input id="email" type="email" className="input" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="maria@example.com" autoComplete={mode === "forgot" ? "email" : undefined} />
          </div>

          {mode !== "forgot" && (
            <div className="form-field">
              <label htmlFor="password" style={{ display: "block", fontSize: 11, fontWeight: 500, marginBottom: 7 }}>
                Password {mode === "register" && <span style={{ fontWeight: 400, color: "var(--muted)", fontSize: 10 }}>(min. 8 characters)</span>}
              </label>
              <div style={{ position: "relative" }}>
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  className="input"
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => { setPassword(e.target.value); setPasswordStrength(calculateStrength(e.target.value)); }}
                  placeholder="At least 8 characters"
                  autoComplete={mode === "login" ? "current-password" : "new-password"}
                  style={{ paddingRight: 44 }}
                />
                <button type="button" onClick={() => setShowPassword(!showPassword)} style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", background: "none", border: 0, color: "var(--muted)", cursor: "pointer", padding: 0, fontSize: 14 }}>
                  {showPassword ? "🙈" : "👁️"}
                </button>
              </div>
              {mode === "register" && (
                <>
                  <div style={{ height: 4, background: "var(--line)", borderRadius: 2, marginTop: 8, overflow: "hidden" }}>
                    <div style={{ width: `${(passwordStrength / 4) * 100}%`, height: "100%", background: passwordStrength <= 1 ? "var(--error)" : passwordStrength <= 2 ? "var(--pending-ink)" : passwordStrength <= 3 ? "var(--gold)" : "var(--green)", transition: "width 0.2s ease" }} />
                  </div>
                  <p style={{ fontSize: 10, color: "var(--muted)", marginTop: 4 }}>
                    {passwordStrength === 0 ? "Very weak" : passwordStrength === 1 ? "Weak" : passwordStrength === 2 ? "Fair" : passwordStrength === 3 ? "Good" : "Strong"}
                  </p>
                </>
              )}
            </div>
          )}

          {mode === "register" && (
            <div className="form-field">
              <label htmlFor="confirmPassword" style={{ display: "block", fontSize: 11, fontWeight: 500, marginBottom: 7 }}>Confirm Password</label>
              <input id="confirmPassword" type={showPassword ? "text" : "password"} className="input" required minLength={8} value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} placeholder="Repeat new password" autoComplete="new-password" />
              {confirmPassword && password !== confirmPassword && <p className="field-error">Passwords do not match</p>}
            </div>
          )}

          {error && (
            <div style={{ padding: "12px", borderRadius: 8, background: "var(--negative-surface)", color: "var(--negative-ink)", fontSize: "0.9rem" }}>
              {error}
            </div>
          )}

          <button type="submit" className="button button-primary" disabled={submitting || success} style={{ marginTop: 8, padding: "14px 28px", fontSize: "12px" }}>
            {submitting ? "Please wait..." : mode === "login" ? "Sign In" : mode === "register" ? "Create Account" : success ? "Email Sent" : "Send Reset Link"}
          </button>
        </form>

        {mode === "login" && (
          <p style={{ marginTop: 16, fontSize: "0.9rem", textAlign: "center" }}>
            <button type="button" onClick={() => switchMode("forgot")} style={{ background: "none", border: "none", color: "var(--primary)", cursor: "pointer", font: "inherit", textDecoration: "underline" }}>
              Forgot password?
            </button>
          </p>
        )}

        {mode === "forgot" && (
          <p style={{ marginTop: 16, fontSize: "0.9rem", textAlign: "center" }}>
            <button type="button" onClick={() => switchMode("login")} style={{ background: "none", border: "none", color: "var(--primary)", cursor: "pointer", font: "inherit", textDecoration: "underline" }}>
              Back to Sign In
            </button>
          </p>
        )}

        {mode !== "forgot" && (
          <p style={{ marginTop: 20, fontSize: "0.9rem", textAlign: "center", color: "var(--muted)" }}>
            {mode === "login" ? "Don&apos;t have an account? " : "Already have an account? "}
            <button type="button" onClick={() => switchMode(mode === "login" ? "register" : "login")} style={{ background: "none", border: "none", color: "var(--primary)", cursor: "pointer", font: "inherit", fontWeight: 600 }}>
              {mode === "login" ? "Sign Up" : "Sign In"}
            </button>
          </p>
        )}
      </div>
    </div>
  );
}

function calculateStrength(pwd: string) {
  let strength = 0;
  if (pwd.length >= 8) strength++;
  if (/[A-Z]/.test(pwd)) strength++;
  if (/[a-z]/.test(pwd)) strength++;
  if (/[0-9]/.test(pwd)) strength++;
  if (/[^A-Za-z0-9]/.test(pwd)) strength++;
  return Math.min(strength, 4);
}