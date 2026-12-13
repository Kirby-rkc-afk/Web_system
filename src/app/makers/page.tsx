import Link from "next/link";

export default function MakersPage() {
  return (
    <div className="container" style={{ padding: "56px 20px" }}>
      <div className="page-header" style={{ marginBottom: 48 }}>
        <p className="eyebrow">Artisan Studios</p>
        <h1 style={{ fontSize: "clamp(32px, 4vw, 48px)", marginBottom: 16 }}>
          Meet Our Makers
        </h1>
        <p className="hero-description" style={{ maxWidth: 600 }}>
          Every bag tells a story. Our artisan studios across the Philippines
          preserve generations of weaving knowledge while creating sustainable
          livelihoods for their communities.
        </p>
      </div>

      <div className="card" style={{ padding: 40, textAlign: "center" }}>
        <p style={{ color: "var(--muted)", marginBottom: 24 }}>
          Artisan studio directory coming soon.
        </p>
        <Link href="/catalog" className="button button-primary">
          Browse All Bags
        </Link>
      </div>
    </div>
  );
}