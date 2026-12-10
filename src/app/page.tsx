import Link from "next/link";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  let products: {
    id: bigint;
    name: string;
    price: unknown;
    salePrice: unknown;
    stock: number;
    payload: unknown;
    creator: { shopName: string; name: string };
    category: { name: string };
  }[] = [];
  let makers: {
    id: bigint;
    name: string;
    shopName: string;
    payload: unknown;
  }[] = [];

  try {
    [products, makers] = await Promise.all([
      db.product.findMany({
        where: { active: true, hidden: false, removed: false },
        include: { creator: true, category: true },
        orderBy: { id: "asc" },
        take: 6,
      }),
      db.creator.findMany({
        where: { active: true, hidden: false },
        orderBy: { id: "asc" },
        take: 4,
      }),
    ]);
  } catch {
    // Renders cleanly even before DATABASE_URL is connected
  }

  return (
    <div>
      <section
        style={{
          background: "var(--surface-alt)",
          borderBottom: "1px solid var(--line)",
          padding: "56px 0",
        }}
      >
        <div
          className="container"
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
            gap: 36,
            alignItems: "center",
          }}
        >
          <div>
            <span className="badge">Handwoven in the Philippines</span>
            <h1 style={{ fontSize: "clamp(2rem, 4vw, 3.1rem)", margin: "14px 0" }}>
              Woven heritage, carried every day.
            </h1>
            <p style={{ color: "var(--muted)", fontSize: "1.05rem", marginBottom: 24 }}>
              Each BAG&apos;Oliya piece is crafted in small batches by regional
              artisans using natural abaca, rattan, and pandan fibers.
            </p>
            <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
              <Link href="/catalog" className="btn btn-primary">
                Explore Catalog
              </Link>
              <Link href="/login" className="btn btn-outline">
                Sign in / Join
              </Link>
            </div>
          </div>

          <div className="card">
            <img
              src="/assets/images/hero-bags.webp"
              alt="Handwoven Filipino bags"
              style={{ width: "100%", height: 340, objectFit: "cover", display: "block" }}
            />
          </div>
        </div>
      </section>

      <section className="container" style={{ padding: "56px 20px 24px" }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "baseline",
            marginBottom: 24,
          }}
        >
          <h2 style={{ fontSize: "1.8rem", margin: 0 }}>Featured Craft</h2>
          <Link href="/catalog" style={{ color: "var(--primary)", fontWeight: 500 }}>
            View all →
          </Link>
        </div>

        {products.length === 0 ? (
          <div className="card" style={{ padding: 28, textAlign: "center", color: "var(--muted)" }}>
            Connect `DATABASE_URL` and run `npm run db:push && npm run db:seed` to load live products.
          </div>
        ) : (
          <div className="grid-products">
            {products.map((p) => {
              const payload = (p.payload ?? {}) as Record<string, unknown>;
              const badge = typeof payload.badge === "string" ? payload.badge : "";
              const imgPos =
                typeof payload.imagePosition === "string"
                  ? payload.imagePosition
                  : "0% 0%";
              return (
                <article key={String(p.id)} className="card">
                  <div style={{ position: "relative", height: 220, overflow: "hidden", background: "var(--surface-alt)" }}>
                    <img
                      src="/assets/images/catalog-bags.webp"
                      alt={p.name}
                      style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                        objectPosition: imgPos,
                      }}
                    />
                    {badge ? (
                      <span
                        className="badge"
                        style={{ position: "absolute", top: 12, left: 12 }}
                      >
                        {badge}
                      </span>
                    ) : null}
                  </div>
                  <div style={{ padding: 18 }}>
                    <small style={{ color: "var(--muted)" }}>
                      {p.category.name} · {p.creator.shopName}
                    </small>
                    <h3 style={{ margin: "6px 0 10px", fontSize: "1.15rem" }}>
                      {p.name}
                    </h3>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <strong>
                        ₱{Number(p.salePrice ?? p.price).toLocaleString("en-PH")}
                      </strong>
                      <span style={{ fontSize: "0.85rem", color: "var(--muted)" }}>
                        {p.stock > 0 ? `${p.stock} in stock` : "Sold out"}
                      </span>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {makers.length > 0 && (
        <section className="container" style={{ padding: "32px 20px" }}>
          <h2 style={{ fontSize: "1.8rem", marginBottom: 20 }}>Regional Artisan Studios</h2>
          <div className="grid-products">
            {makers.map((m) => {
              const payload = (m.payload ?? {}) as Record<string, unknown>;
              const location =
                typeof payload.location === "string" ? payload.location : "Philippines";
              return (
                <div key={String(m.id)} className="card" style={{ padding: 20, background: "var(--surface-alt)" }}>
                  <span className="badge">{location}</span>
                  <h3 style={{ margin: "10px 0 4px" }}>{m.shopName}</h3>
                  <p style={{ margin: 0, color: "var(--muted)", fontSize: "0.92rem" }}>
                    {m.name}
                  </p>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
