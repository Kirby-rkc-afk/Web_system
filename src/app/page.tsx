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
      {/* Announcement Bar */}
      <div className="announcement">
        <div className="announcement-note">
          <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" stroke="currentColor" strokeWidth="1.5" fill="none" />
            <path d="M3.29 7H14a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2H5.29" stroke="currentColor" strokeWidth="1.5" />
          </svg>
          <span>Free shipping on orders ₱2,500+ within Metro Manila</span>
        </div>
        <div className="announcement-note">
          <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" stroke="currentColor" strokeWidth="1.5" fill="none" />
          </svg>
          <span>Cash on Delivery · GCash · Card · Bank Transfer</span>
        </div>
      </div>

      {/* Hero Section */}
      <section className="hero">
        <div>
          <p className="eyebrow">
            <span className="eyebrow-line" aria-hidden="true"></span>
            Handwoven in the Philippines
          </p>
          <h1>Woven heritage,<br />carried every day.</h1>
          <p className="hero-description">
            Each BAG'Oliya piece is crafted in small batches by regional artisans using natural abaca, rattan, pandan, buri, and solihiya fibers.
          </p>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
            <Link href="/catalog" className="button button-primary">
              <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" stroke="currentColor" strokeWidth="1.5" fill="none" />
              </svg>
              Explore Catalog
            </Link>
            <Link href="/makers" className="button button-outline">
              Meet the Makers
            </Link>
          </div>
          <p className="hero-secondary">
            <Link href="/our-story">Our story & process <span aria-hidden="true">→</span></Link>
          </p>
          <div className="hero-footnote">
            <span className="little-star" aria-hidden="true">★</span>
            <span>Free shipping on orders ₱2,500+ • 30-day returns • Secure checkout</span>
          </div>
        </div>

        <div className="hero-visual">
          <img
            src="/assets/images/hero-bags.webp"
            alt="Handwoven Filipino bags on display"
            className="hero-image"
          />
          <div className="hero-image-label">
            <span>FEATURED COLLECTION</span>
            <strong>Abaca &amp; Rattan Totes</strong>
          </div>
          <div className="craft-stamp" aria-label="Handcrafted badge">
            <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" stroke="currentColor" strokeWidth="1.5" fill="none" />
            </svg>
            <span>HANDCRAFTED</span>
          </div>
        </div>
      </section>

      {/* Values Strip */}
      <div className="values-strip">
        <div>
          <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" stroke="currentColor" strokeWidth="1.5" fill="none" />
          </svg>
          <div>
            <strong>Authentic Materials</strong>
            <small>Natural fibers sourced locally</small>
          </div>
        </div>
        <div>
          <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 2L2 7l10 5 10-5-10-5z" stroke="currentColor" strokeWidth="1.5" fill="none" />
            <path d="M2 17l10 5 10-5" stroke="currentColor" strokeWidth="1.5" />
            <path d="M2 12l10 5 10-5" stroke="currentColor" strokeWidth="1.5" />
          </svg>
          <div>
            <strong>Fair Trade</strong>
            <small>90% to artisans, 10% platform</small>
          </div>
        </div>
        <div>
          <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M21 12V7H5v5" stroke="currentColor" strokeWidth="1.5" fill="none" />
            <path d="M7 19h10" stroke="currentColor" strokeWidth="1.5" />
            <path d="M9 7v12M15 7v12" stroke="currentColor" strokeWidth="1.5" />
          </svg>
          <div>
            <strong>Secure Delivery</strong>
            <small>Nationwide PH shipping</small>
          </div>
        </div>
      </div>

      {/* Featured Products */}
      <section className="collection">
        <div className="section-heading">
          <h2>Featured <span className="heading-dot" aria-hidden="true">·</span> Craft</h2>
          <p>New arrivals from our artisan studios</p>
        </div>

        <div className="catalog-toolbar">
          <div className="category-tabs" role="tablist" aria-label="Product categories">
            <button role="tab" aria-selected="true" className="active">All</button>
            <button role="tab" aria-selected="false">Casual</button>
            <button role="tab" aria-selected="false">Premium</button>
            <button role="tab" aria-selected="false">Deluxe <span className="deluxe-star" aria-hidden="true">★</span></button>
          </div>
          <div className="sort-control">
            <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
              <line x1="3" y1="6" x2="21" y2="6" stroke="currentColor" strokeWidth="1.5" />
              <line x1="3" y1="12" x2="21" y2="12" stroke="currentColor" strokeWidth="1.5" />
              <line x1="3" y1="18" x2="21" y2="18" stroke="currentColor" strokeWidth="1.5" />
            </svg>
            <select aria-label="Sort products">
              <option value="newest">Newest First</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="popular">Most Popular</option>
            </select>
          </div>
        </div>

        {products.length === 0 ? (
          <div className="empty-state">
            <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" stroke="currentColor" strokeWidth="1.5" fill="none" />
            </svg>
            <h3>No products yet</h3>
            <p>Connect your database and run <code>npm run db:seed</code> to load sample products.</p>
            <Link href="/catalog" className="button button-primary">Browse Catalog</Link>
          </div>
        ) : (
          <div className="product-grid" role="list">
            {products.map((p) => {
              const payload = (p.payload ?? {}) as Record<string, unknown>;
              const badge = typeof payload.badge === "string" ? payload.badge : "";
              const imgPos = typeof payload.imagePosition === "string" ? payload.imagePosition : "0% 0%";
              const salePrice = Number(p.salePrice ?? p.price);
              const originalPrice = Number(p.price);
              const isOnSale = Boolean(p.salePrice && Number(p.salePrice) < Number(p.price));

              return (
                <article key={String(p.id)} className="product-card" role="listitem">
                  <div className="product-image" style={{ background: "var(--surface-alt)" }}>
                    <img
                      src="/assets/images/catalog-bags.webp"
                      alt={p.name}
                      style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: imgPos }}
                    />
                    {badge && (
                      <span className="product-badge sale-badge">{badge}</span>
                    )}
                    <button className="save-button" aria-label={`Save ${p.name}`} aria-pressed="false">
                      <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" stroke="currentColor" strokeWidth="1.5" fill="none" />
                      </svg>
                    </button>
                    <button className="quick-add" aria-label={`Quick add ${p.name}`}>
                      <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
                        <line x1="12" y1="5" x2="12" y2="19" stroke="currentColor" strokeWidth="1.5" />
                        <line x1="5" y1="12" x2="19" y2="12" stroke="currentColor" strokeWidth="1.5" />
                      </svg>
                    </button>
                  </div>
                  <p className="product-category">{p.category.name}</p>
                  <h3 className="product-name">
                    <Link href={`/product/${p.id}`}>{p.name}</Link>
                  </h3>
                  <p className="product-maker">{p.creator.shopName}</p>
                  <div className="product-price">
                    ₱{Number(salePrice).toLocaleString("en-PH")}
                    {isOnSale && (
                      <small>₱{Number(originalPrice).toLocaleString("en-PH")}</small>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}

        <div className="collection-end">
          <span aria-hidden="true"></span>
          <p>End of featured collection</p>
          <span aria-hidden="true"></span>
        </div>

        <div style={{ textAlign: "center", marginTop: 32 }}>
          <Link href="/catalog" className="button button-outline" style={{ fontSize: "12px", padding: "14px 28px" }}>
            View All Products <svg className="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M12 5l7 7-7 7" stroke="currentColor" strokeWidth="1.5" /></svg>
          </Link>
        </div>
      </section>

      {/* Artisan Studios */}
      {makers.length > 0 && (
        <section className="makers-section">
          <div className="section-heading">
            <h2>Regional <span className="heading-dot" aria-hidden="true">·</span> Artisan Studios</h2>
            <p>Meet the makers behind the craft</p>
          </div>
          <div className="maker-grid">
            {makers.map((m) => {
              const payload = (m.payload ?? {}) as Record<string, unknown>;
              const location = typeof payload.location === "string" ? payload.location : "Philippines";
              const initial = m.name.charAt(0);

              return (
                <article key={String(m.id)} className="maker-card">
                  <div className="maker-monogram" aria-label={`${m.shopName} monogram`}>
                    <span>{initial}</span>
                  </div>
                  <p className="eyebrow">{location}</p>
                  <h3>{m.shopName}</h3>
                  <p>{m.name}</p>
                  <Link href={`/maker/${m.id}`}>
                    View Collection <span aria-hidden="true">→</span>
                  </Link>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* Story Section */}
      <section className="story-section">
        <div className="story-visual">
          <img
            src="/assets/images/hero-bags.webp"
            alt="Artisan weaving abaca fibers"
          />
          <p className="story-image-caption">Lina, master weaver from Tiwi, Albay</p>
        </div>
        <div className="story-copy">
          <p className="eyebrow">
            <span className="eyebrow-line" aria-hidden="true"></span>
            Our Story
          </p>
          <h2>Rooted in tradition.<br />Made for your everyday.</h2>
          <p>
            BAG'Oliya was born from a simple belief: the hands that weave our bags
            deserve recognition, fair pay, and a direct connection to the people
            who carry their work.
          </p>
          <p>
            We partner with artisan studios across the Philippines — from the
            abaca weavers of Albay to the rattan craftsmen of Palawan — bringing
            their heritage pieces to you without middlemen.
          </p>
          <Link href="/our-story" className="button button-outline">
            Read Our Story <svg className="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M12 5l7 7-7 7" stroke="currentColor" strokeWidth="1.5" /></svg>
          </Link>
        </div>
      </section>

      {/* Closing Note */}
      <div className="closing-note">
        <span aria-hidden="true">✦</span>
        <p><em>Every bag tells a story.</em> <em>Carry yours with pride.</em></p>
        <Link href="/catalog">
          <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M5 12h14M12 5l7 7-7 7" stroke="currentColor" strokeWidth="1.5" />
          </svg>
          <span>Start Your Story</span>
        </Link>
      </div>
    </div>
  );
}