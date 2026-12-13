import Link from "next/link";

export default function AccessibilityPage() {
  return (
    <div className="container" style={{ padding: "56px 20px" }}>
      <div style={{ maxWidth: 800, margin: "0 auto" }}>
        <p className="eyebrow">Accessibility</p>
        <h1 style={{ fontSize: "clamp(32px, 4vw, 48px)", marginBottom: 16 }}>
          Built for Everyone
        </h1>
        <p className="hero-description" style={{ marginBottom: 48 }}>
          We&apos;re committed to making BAG&apos;Oliya usable by as many people as possible. This is an ongoing effort.
        </p>

        <div style={{ display: "flex", flexDirection: "column", gap: 32 }}>
          {[
            {
              title: "Current Features",
              items: [
                "Semantic HTML5 structure (header, main, nav, footer, article, aside)",
                "Skip-to-content link (press Tab on load)",
                "Focus-visible outlines on all interactive elements",
                "ARIA labels on icon buttons and form inputs",
                "Sufficient color contrast (WCAG AA target) in light and dark modes",
                "Responsive text sizing with rem units, respects browser zoom",
                "Keyboard-navigable: Tab, Enter, Space, Escape throughout",
                "Alt text on all content images",
                "Form labels associated with inputs",
                "Error messages announced via aria-live regions",
                "Reduced motion respected (prefers-reduced-motion)",
              ]
            },
            {
              title: "Known Limitations",
              items: [
                "Some product images lack detailed descriptions for screen readers",
                "Mobile bottom nav may be challenging for switch control users",
                "Dark mode toggle persists to localStorage only (no server sync)",
                "Complex filter sidebar on catalog may need simplification",
              ]
            },
            {
              title: "Testing",
              items: [
                "Automated: axe-core in CI (GitHub Actions)",
                "Manual: NVDA (Windows), VoiceOver (macOS/iOS), TalkBack (Android)",
                "Keyboard-only navigation testing on every release",
                "Color contrast verified with tools on each design change",
              ]
            },
            {
              title: "Feedback Welcome",
              items: [
                "Found a barrier? Email accessibility@bagoliya.com",
                "Include: page URL, assistive tech used, what happened, what you expected",
                "We aim to respond within 5 business days and prioritize fixes",
              ]
            },
          ].map(section => (
            <div key={section.title} className="card" style={{ padding: 28 }}>
              <h2 style={{ marginBottom: 16 }}>{section.title}</h2>
              <ul style={{ color: "var(--muted)", lineHeight: 2, paddingLeft: 20 }}>
                {section.items.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="card" style={{ padding: 32, marginTop: 24, background: "var(--positive-surface)", border: "1px solid var(--green)" }}>
          <h2 style={{ marginBottom: 12, color: "var(--green)" }}>Conformance Target</h2>
          <p style={{ color: "var(--muted)" }}>
            WCAG 2.1 Level AA. We test against this standard and document gaps transparently above.
          </p>
        </div>
      </div>
    </div>
  );
}