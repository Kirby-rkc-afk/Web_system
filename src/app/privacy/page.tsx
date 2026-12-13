import Link from "next/link";

export default function PrivacyPage() {
  return (
    <div className="container" style={{ padding: "56px 20px" }}>
      <div style={{ maxWidth: 800, margin: "0 auto" }}>
        <p className="eyebrow">Privacy Policy</p>
        <h1 style={{ fontSize: "clamp(32px, 4vw, 48px)", marginBottom: 16 }}>
          Your Privacy Matters
        </h1>
        <p className="hero-description" style={{ marginBottom: 48 }}>
          Last updated: December 2026. We collect only what we need, protect it carefully, and never sell it.
        </p>

        <div style={{ display: "flex", flexDirection: "column", gap: 32 }}>
          {[
            {
              title: "What We Collect",
              content: "Account info (name, email, password hash), shipping/billing addresses, order history, payment tokens (via PayMongo — we never see full card numbers), wishlist, and analytics (page views, referrer, device type via Vercel Analytics)."
            },
            {
              title: "How We Use It",
              content: "To fulfill orders, send order updates (email/SMS), process payments, improve the site, prevent fraud, and comply with law. Marketing emails only with your consent (opt-in at checkout or account settings)."
            },
            {
              title: "Sharing",
              content: "We share with: payment processors (PayMongo), shipping partners (for delivery), email provider (Resend), and when legally required. We do not sell data to third parties."
            },
            {
              title: "Your Rights",
              content: "Access, correct, or delete your data. Opt out of marketing. Request data portability. Contact privacy@bagoliya.com. We respond within 30 days."
            },
            {
              title: "Cookies",
              content: "Essential cookies for auth, cart, and security. Analytics cookies (Vercel) with consent. No advertising cookies. Manage via browser settings."
            },
            {
              title: "Security",
              content: "Passwords hashed with bcrypt. JWT in HttpOnly Secure SameSite=Strict cookies. HTTPS everywhere. PayMongo handles PCI compliance. Regular security reviews."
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