import Link from "next/link";

export default function PressPage() {
  return (
    <div className="container" style={{ padding: "56px 20px" }}>
      <div style={{ maxWidth: 800, margin: "0 auto" }}>
        <p className="eyebrow">Press</p>
        <h1 style={{ fontSize: "clamp(32px, 4vw, 48px)", marginBottom: 16 }}>
          BAG&apos;Oliya in the News
        </h1>
        <p className="hero-description" style={{ marginBottom: 48 }}>
          Stories about our makers, our mission, and the movement to revive Philippine weaving.
        </p>

        <div className="card" style={{ padding: 32, marginBottom: 32 }}>
          <h2 style={{ marginBottom: 24 }}>Press Kit</h2>
          <p style={{ color: "var(--muted)", marginBottom: 24 }}>
            Download our brand assets, founder bios, high-res images, and fact sheet.
          </p>
          <Link href="/press-kit.zip" className="button button-primary">Download Press Kit (ZIP)</Link>
        </div>

        <div className="card" style={{ padding: 32 }}>
          <h2 style={{ marginBottom: 24 }}>Media Contact</h2>
          <p style={{ color: "var(--muted)", marginBottom: 16 }}>
            For interview requests, feature stories, or press inquiries:
          </p>
          <a href="mailto:press@bagoliya.com" style={{ color: "var(--accent)", fontWeight: 550 }}>press@bagoliya.com</a>
          <p style={{ color: "var(--muted)", marginTop: 16, fontSize: "13px" }}>
            Please include your publication, deadline, and angle. We respond within 1–2 business days.
          </p>
        </div>
      </div>
    </div>
  );
}