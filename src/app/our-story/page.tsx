import Link from "next/link";

export default function OurStoryPage() {
  return (
    <div className="container" style={{ padding: "56px 20px" }}>
      <div className="page-header" style={{ marginBottom: 48 }}>
        <p className="eyebrow">Our Story</p>
        <h1 style={{ fontSize: "clamp(32px, 4vw, 48px)", marginBottom: 16 }}>
          Roots &amp; Rhythm
        </h1>
        <p className="hero-description" style={{ maxWidth: 600 }}>
          BAG&apos;Oliya began with a simple belief: the hands that weave our bags
          deserve to be known, valued, and connected directly with the people
          who carry their work.
        </p>
      </div>

      <div className="card" style={{ padding: 40, textAlign: "center" }}>
        <p style={{ color: "var(--muted)", marginBottom: 24 }}>
          Our full story page is being crafted.
        </p>
        <Link href="/catalog" className="button button-primary">
          Explore the Collection
        </Link>
      </div>
    </div>
  );
}