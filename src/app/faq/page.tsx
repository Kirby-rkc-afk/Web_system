import Link from "next/link";

export default function FAQPage() {
  const faqs = [
    {
      q: "What materials are your bags made from?",
      a: "Our bags are handwoven from natural Philippine fibers: abaca (Manila hemp), rattan, pandan, buri palm, and solihiya. Each material is sustainably harvested and processed by artisan communities."
    },
    {
      q: "How long does shipping take?",
      a: "Metro Manila: 2–3 business days. Provincial: 3–7 business days. International: 7–21 business days. Delivery times may vary for handmade-to-order items."
    },
    {
      q: "Can I return or exchange my bag?",
      a: "Yes. Unused items in original condition can be returned within 14 days of delivery. Custom/personalized orders are non-returnable. See our Returns & Exchanges page for details."
    },
    {
      q: "How do I care for my handwoven bag?",
      a: "Keep dry. Spot clean with damp cloth. Avoid prolonged sun exposure. Store in dust bag when not in use. Natural fibers may develop a beautiful patina over time."
    },
    {
      q: "Do you ship internationally?",
      a: "Yes, we ship worldwide. International shipping rates and customs duties are calculated at checkout. Delivery times vary by destination."
    },
    {
      q: "How are artisans compensated?",
      a: "Artisans receive 90% of the sale price. BAG'Oliya takes a 10% platform fee covering payment processing, logistics, and platform maintenance. This ensures fair wages and sustainable livelihoods."
    }
  ];

  return (
    <div className="container" style={{ padding: "56px 20px" }}>
      <div style={{ maxWidth: 800, margin: "0 auto" }}>
        <p className="eyebrow">Frequently Asked Questions</p>
        <h1 style={{ fontSize: "clamp(32px, 4vw, 48px)", marginBottom: 16 }}>
          We&apos;re Here to Help
        </h1>
        <p className="hero-description" style={{ marginBottom: 48 }}>
          Can&apos;t find your answer? <Link href="/contact" style={{ color: "var(--accent)", textDecoration: "underline" }}>Contact us</Link> — we&apos;d love to hear from you.
        </p>

        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {faqs.map((faq, i) => (
            <details key={i} className="card" style={{ padding: "24px 28px" }}>
              <summary style={{ cursor: "pointer", fontWeight: 550, fontSize: "16px", listStyle: "none", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                {faq.q}
                <svg className="icon" viewBox="0 0 24 24" aria-hidden="true" style={{ transition: "transform .2s" }}>
                  <line x1="12" y1="5" x2="12" y2="19" stroke="currentColor" strokeWidth="1.5" />
                  <line x1="5" y1="12" x2="19" y2="12" stroke="currentColor" strokeWidth="1.5" />
                </svg>
              </summary>
              <p style={{ marginTop: 16, color: "var(--muted)", lineHeight: 1.8 }}>{faq.a}</p>
            </details>
          ))}
        </div>
      </div>
    </div>
  );
}