import Link from "next/link";

export default function CareersPage() {
  return (
    <div className="container" style={{ padding: "56px 20px" }}>
      <div style={{ maxWidth: 800, margin: "0 auto", textAlign: "center" }}>
        <p className="eyebrow">Careers</p>
        <h1 style={{ fontSize: "clamp(32px, 4vw, 48px)", marginBottom: 16 }}>
          Join the Weave
        </h1>
        <p className="hero-description" style={{ marginBottom: 48, maxWidth: 600, marginLeft: "auto", marginRight: "auto" }}>
          We&apos;re a small team with big ambition. If you believe in fair trade, Filipino craftsmanship, and building things that last — let&apos;s talk.
        </p>

        <div className="card" style={{ padding: 40, marginBottom: 32 }}>
          <h2 style={{ marginBottom: 24 }}>Open Roles</h2>
          <p style={{ color: "var(--muted)", marginBottom: 24 }}>
            No open positions at the moment. Check back soon or send your portfolio to
            <a href="mailto:careers@bagoliya.com" style={{ color: "var(--accent)", textDecoration: "underline", marginLeft: 8 }}>careers@bagoliya.com</a>
          </p>
          <Link href="/contact" className="button button-outline">Get in Touch</Link>
        </div>

        <div className="card" style={{ padding: 32, textAlign: "left" }}>
          <h2 style={{ marginBottom: 16, textAlign: "center" }}>What We Value</h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 24 }}>
            {["Craft First", "Radical Transparency", "Community Over Competition", "Long-Term Thinking", "Joy in the Details"].map(val => (
              <div key={val} style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <svg className="icon" viewBox="0 0 24 24" aria-hidden="true" style={{ color: "var(--green)" }}>
                  <polyline points="20 6 9 17 4 12" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <span>{val}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}