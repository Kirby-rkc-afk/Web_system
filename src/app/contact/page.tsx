"use client";

import { useState } from "react";

export default function ContactPage() {
  const [formData, setFormData] = useState({ name: "", email: "", subject: "", message: "" });
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("submitting");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      if (res.ok) {
        setStatus("success");
        setFormData({ name: "", email: "", subject: "", message: "" });
      } else {
        setStatus("error");
      }
    } catch {
      setStatus("error");
    }
  };

  return (
    <div className="container" style={{ padding: "56px 20px" }}>
      <div style={{ maxWidth: 700, margin: "0 auto" }}>
        <p className="eyebrow">Contact Us</p>
        <h1 style={{ fontSize: "clamp(32px, 4vw, 48px)", marginBottom: 16 }}>
          Let&apos;s Talk
        </h1>
        <p className="hero-description" style={{ marginBottom: 48 }}>
          Questions, feedback, or just want to say hello? We&apos;d love to hear from you.
        </p>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 48 }}>
          <div>
            <h3 style={{ marginBottom: 24 }}>Other Ways to Reach Us</h3>
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              {[
                { label: "Email", value: "hello@bagoliya.com", href: "mailto:hello@bagoliya.com" },
                { label: "Customer Support", value: "support@bagoliya.com", href: "mailto:support@bagoliya.com" },
                { label: "Partnerships", value: "partners@bagoliya.com", href: "mailto:partners@bagoliya.com" },
                { label: "Press Inquiries", value: "press@bagoliya.com", href: "mailto:press@bagoliya.com" },
              ].map(item => (
                <a key={item.label} href={item.href} style={{ display: "flex", justifyContent: "space-between", padding: "12px 0", borderBottom: "1px solid var(--line)", color: "inherit" }}>
                  <span>{item.label}</span>
                  <span style={{ color: "var(--muted)" }}>{item.value}</span>
                </a>
              ))}
            </div>
          </div>

          <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div>
              <label htmlFor="name" style={{ display: "block", marginBottom: 6, fontSize: "12px", fontWeight: 550 }}>Name</label>
              <input id="name" type="text" required value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} className="field" style={{ width: "100%" }} />
            </div>
            <div>
              <label htmlFor="email" style={{ display: "block", marginBottom: 6, fontSize: "12px", fontWeight: 550 }}>Email</label>
              <input id="email" type="email" required value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })} className="field" style={{ width: "100%" }} />
            </div>
            <div>
              <label htmlFor="subject" style={{ display: "block", marginBottom: 6, fontSize: "12px", fontWeight: 550 }}>Subject</label>
              <select id="subject" required value={formData.subject} onChange={e => setFormData({ ...formData, subject: e.target.value })} className="field" style={{ width: "100%" }}>
                <option value="">Select a topic</option>
                <option value="general">General Inquiry</option>
                <option value="order">Order Support</option>
                <option value="returns">Returns/Exchanges</option>
                <option value="partnership">Partnership/Wholesale</option>
                <option value="press">Press/Media</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div>
              <label htmlFor="message" style={{ display: "block", marginBottom: 6, fontSize: "12px", fontWeight: 550 }}>Message</label>
              <textarea id="message" required rows={5} value={formData.message} onChange={e => setFormData({ ...formData, message: e.target.value })} className="field" style={{ width: "100%", resize: "vertical" }} />
            </div>
            <button type="submit" className="button button-primary" disabled={status === "submitting"} style={{ width: "fit-content" }}>
              {status === "submitting" ? "Sending..." : "Send Message"}
            </button>
            {status === "success" && <p style={{ color: "var(--green)" }}>Message sent! We&apos;ll reply within 1–2 business days.</p>}
            {status === "error" && <p style={{ color: "var(--error)" }}>Something went wrong. Please try again or email us directly.</p>}
          </form>
        </div>
      </div>
    </div>
  );
}