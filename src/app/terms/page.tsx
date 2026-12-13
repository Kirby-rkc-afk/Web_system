import Link from "next/link";

export default function TermsPage() {
  return (
    <div className="container" style={{ padding: "56px 20px" }}>
      <div style={{ maxWidth: 800, margin: "0 auto" }}>
        <p className="eyebrow">Terms of Service</p>
        <h1 style={{ fontSize: "clamp(32px, 4vw, 48px)", marginBottom: 16 }}>
          Terms of Service
        </h1>
        <p className="hero-description" style={{ marginBottom: 48 }}>
          Last updated: December 2026. By using BAG&apos;Oliya, you agree to these terms. Please read them carefully.
        </p>

        <div style={{ display: "flex", flexDirection: "column", gap: 32 }}>
          {[
            {
              title: "1. Acceptance",
              content: "By accessing or using our website, you agree to be bound by these Terms. If you disagree, do not use the site."
            },
            {
              title: "2. Accounts",
              content: "You must be 18+ to create an account. You are responsible for your credentials and all activity under your account. Notify us immediately of unauthorized use."
            },
            {
              title: "3. Orders &amp; Payment",
              content: "Orders are offers to purchase. We accept upon payment confirmation. Prices in PHP. Payment via PayMongo (GCash, cards, GrabPay, Maya, BillEase) or Cash on Delivery. COD available for orders under ₱10,000 within Metro Manila."
            },
            {
              title: "4. Shipping &amp; Risk",
              content: "Shipping times are estimates. Risk transfers to you upon delivery. We&apos;re not liable for carrier delays. International orders may incur customs fees (buyer&apos;s responsibility)."
            },
            {
              title: "5. Returns",
              content: "14-day returns for unused items in original condition. Personalized and final-sale items excluded. See Returns page for full policy."
            },
            {
              title: "6. Seller Terms",
              content: "Artisans receive 90% of sale price. BAG&apos;Oliya takes 10% platform fee. Sellers responsible for accurate listings, timely fulfillment, and compliance with Philippine consumer law."
            },
            {
              title: "7. Intellectual Property",
              content: "All content, designs, photos, and code are BAG&apos;Oliya property or licensed. You may not reproduce without permission. Artisan designs remain their cultural heritage."
            },
            {
              title: "8. Disclaimers",
              content: "Site provided &quot;as is.&quot; No warranties. Natural fibers vary — color, texture, size may differ slightly from photos. Not liable for indirect/consequential damages."
            },
            {
              title: "9. Governing Law",
              content: "Philippine law governs. Disputes resolved in Philippine courts. If any term is unenforceable, the rest remain in effect."
            },
            {
              title: "10. Changes",
              content: "We may update these terms. Material changes notified via email or site banner. Continued use = acceptance."
            },
          ].map(section => (
            <div key={section.title} className="card" style={{ padding: 28 }}>
              <h2 style={{ marginBottom: 12 }}>{section.title}</h2>
              <p style={{ color: "var(--muted)", lineHeight: 1.8 }}>{section.content}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}