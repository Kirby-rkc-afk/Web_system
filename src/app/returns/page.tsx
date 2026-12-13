import Link from "next/link";

export default function ReturnsPage() {
  return (
    <div className="container" style={{ padding: "56px 20px" }}>
      <div style={{ maxWidth: 800, margin: "0 auto" }}>
        <p className="eyebrow">Returns &amp; Exchanges</p>
        <h1 style={{ fontSize: "clamp(32px, 4vw, 48px)", marginBottom: 16 }}>
          We Want You to Love Your Bag
        </h1>
        <p className="hero-description" style={{ marginBottom: 48 }}>
          If something isn&apos;t right, we&apos;ll make it right. Here&apos;s how it works.
        </p>

        <div className="card" style={{ padding: 32, marginBottom: 32 }}>
          <h2 style={{ marginBottom: 24 }}>14-Day Return Window</h2>
          <ul style={{ color: "var(--muted)", lineHeight: 2, paddingLeft: 20 }}>
            <li>Unused, undamaged items in original packaging</li>
            <li>Tags attached, dust bag included</li>
            <li>Proof of purchase required (order confirmation email)</li>
            <li>Refund to original payment method within 5–10 business days</li>
          </ul>
        </div>

        <div className="card" style={{ padding: 32, marginBottom: 32, background: "var(--negative-surface)", border: "1px solid var(--error)" }}>
          <h2 style={{ marginBottom: 16, color: "var(--error)" }}>Non-Returnable Items</h2>
          <ul style={{ color: "var(--error)", lineHeight: 2, paddingLeft: 20 }}>
            <li>Personalized/custom orders (monograms, custom colors)</li>
            <li>Sale/clearance items marked "Final Sale"</li>
            <li>Gift cards</li>
            <li>Items with signs of wear, stains, or damage</li>
          </ul>
        </div>

        <div className="card" style={{ padding: 32, marginBottom: 32 }}>
          <h2 style={{ marginBottom: 24 }}>How to Start a Return</h2>
          <ol style={{ color: "var(--muted)", lineHeight: 2, paddingLeft: 20 }}>
            <li>Email <a href="mailto:returns@bagoliya.com" style={{ color: "var(--accent)" }}>returns@bagoliya.com</a> with order number and reason</li>
            <li>Receive return authorization and shipping label</li>
            <li>Pack securely with all original materials</li>
            <li>Drop off at authorized courier location</li>
            <li>Refund processed once we receive and inspect</li>
          </ol>
        </div>

        <div className="card" style={{ padding: 32 }}>
          <h2 style={{ marginBottom: 16 }}>Exchanges</h2>
          <p style={{ color: "var(--muted)", marginBottom: 16 }}>
            For size/color exchanges, place a new order and return the original. We&apos;ll refund the returned item once received.
          </p>
          <p style={{ color: "var(--muted)", fontSize: "13px" }}>
            Exchange shipping fees may apply. Contact us for assistance.
          </p>
        </div>
      </div>
    </div>
  );
}