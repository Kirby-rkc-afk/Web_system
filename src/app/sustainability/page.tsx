import Link from "next/link";

export default function SustainabilityPage() {
  return (
    <div className="container" style={{ padding: "56px 20px" }}>
      <div style={{ maxWidth: 800, margin: "0 auto" }}>
        <p className="eyebrow">Sustainability</p>
        <h1 style={{ fontSize: "clamp(32px, 4vw, 48px)", marginBottom: 16 }}>
          Woven with Care for the Planet
        </h1>
        <p className="hero-description" style={{ marginBottom: 48 }}>
          Sustainability isn&apos;t a feature — it&apos;s the foundation of everything we make. From fiber to finish, we honor the earth and the hands that shape it.
        </p>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 24, marginBottom: 48 }}>
          {[
            { title: "Natural Fibers", desc: "Abaca, rattan, pandan, buri — all renewable, biodegradable, grown without pesticides." },
            { title: "Zero Waste Weaving", desc: "Offcuts become smaller accessories. Scraps return to soil as compost." },
            { title: "Slow Production", desc: "Made to order or in small batches. No overproduction, no landfill waste." },
            { title: "Plastic-Free Packaging", desc: "Recycled paper mailers, compostable bags, reusable dust bags." },
          ].map(item => (
            <div key={item.title} className="card" style={{ padding: 28 }}>
              <h3 style={{ marginBottom: 12 }}>{item.title}</h3>
              <p style={{ color: "var(--muted)", lineHeight: 1.7 }}>{item.desc}</p>
            </div>
          ))}
        </div>

        <div className="card" style={{ padding: 32 }}>
          <h2 style={{ marginBottom: 16 }}>Our Commitment</h2>
          <ul style={{ color: "var(--muted)", lineHeight: 2, paddingLeft: 20 }}>
            <li>Carbon-neutral shipping by 2026</li>
            <li>1% of revenue to mangrove reforestation in partner communities</li>
            <li>Transparent supply chain — know your maker, know your impact</li>
            <li>Repair program launching 2026 — extend the life of your bag</li>
          </ul>
        </div>
      </div>
    </div>
  );
}