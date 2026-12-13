import Link from "next/link";

export default function ShippingPage() {
  return (
    <div className="container" style={{ padding: "56px 20px" }}>
      <div style={{ maxWidth: 800, margin: "0 auto" }}>
        <p className="eyebrow">Shipping &amp; Delivery</p>
        <h1 style={{ fontSize: "clamp(32px, 4vw, 48px)", marginBottom: 16 }}>
          From Our Hands to Yours
        </h1>
        <p className="hero-description" style={{ marginBottom: 48 }}>
          Every bag is packed with care and shipped with tracking. Delivery times vary by location and item availability.
        </p>

        <div className="card" style={{ padding: 32, marginBottom: 32 }}>
          <h2 style={{ marginBottom: 24 }}>Delivery Options</h2>
          <div style={{ display: "grid", gap: 16 }}>
            {[
              { name: "Store Pickup", price: "Free", time: "Ready in 1–2 days", desc: "Collect from partner locations in Metro Manila" },
              { name: "Local Rider", price: "₱80", time: "Same day / Next day", desc: "Metro Manila only, 9AM–6PM" },
              { name: "Standard Courier", price: "₱150", time: "2–5 business days", desc: "Nationwide, door-to-door" },
              { name: "Express Courier", price: "₱250", time: "1–2 business days", desc: "Nationwide, priority handling" },
            ].map(tier => (
              <div key={tier.name} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "16px 0", borderBottom: "1px solid var(--line)" }}>
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <strong>{tier.name}</strong>
                    <span style={{ color: "var(--brown)", fontSize: "18px", fontWeight: 600 }}>{tier.price}</span>
                  </div>
                  <small style={{ color: "var(--muted)" }}>{tier.time} — {tier.desc}</small>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="card" style={{ padding: 32, marginBottom: 32 }}>
          <h2 style={{ marginBottom: 24 }}>Free Shipping</h2>
          <p style={{ color: "var(--muted)", marginBottom: 16 }}>
            Orders ₱2,500+ qualify for free standard shipping within Metro Manila.
          </p>
          <p style={{ color: "var(--muted)", fontSize: "13px" }}>
            Applied automatically at checkout. Does not apply to express or international shipping.
          </p>
        </div>

        <div className="card" style={{ padding: 32 }}>
          <h2 style={{ marginBottom: 16 }}>International Shipping</h2>
          <p style={{ color: "var(--muted)", marginBottom: 16 }}>
            We ship worldwide via DHL/FedEx. Rates calculated at checkout based on weight and destination.
          </p>
          <ul style={{ color: "var(--muted)", paddingLeft: 20, lineHeight: 2 }}>
            <li>Delivery: 7–21 business days</li>
            <li>Customs duties/taxes are recipient&apos;s responsibility</li>
            <li>Tracking provided for all international orders</li>
          </ul>
        </div>
      </div>
    </div>
  );
}