"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

interface Product {
  id: number;
  name: string;
  price: string | number;
  salePrice: string | number | null;
  stock: number;
  category?: { name: string };
  creator?: { shopName: string; name: string };
  payload?: { imagePosition?: string; description?: string; badge?: string };
}

interface Category {
  id: number;
  name: string;
}

export default function CatalogPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [sort, setSort] = useState("newest");
  const [priceMin, setPriceMin] = useState("");
  const [priceMax, setPriceMax] = useState("");
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    Promise.all([
      fetch("/api/products").then((r) => r.json()),
      fetch("/api/categories").then((r) => r.json()).catch(() => ({ categories: [] })),
    ]).then(([prodData, catData]) => {
      setProducts(prodData.products ?? []);
      setCategories(catData.categories ?? []);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  const filtered = products.filter((p) => {
    const matchesCat = category === "All" || p.category?.name === category;
    const q = query.trim().toLowerCase();
    const matchesQuery = !q || p.name.toLowerCase().includes(q) || (p.creator?.shopName ?? "").toLowerCase().includes(q);
    const pPrice = Number(p.salePrice ?? p.price);
    const matchesPriceMin = priceMin === "" || pPrice >= Number(priceMin);
    const matchesPriceMax = priceMax === "" || pPrice <= Number(priceMax);
    return matchesCat && matchesQuery && matchesPriceMin && matchesPriceMax;
  });

  const sorted = [...filtered].sort((a, b) => {
    const aPrice = Number(a.salePrice ?? a.price);
    const bPrice = Number(b.salePrice ?? b.price);
    switch (sort) {
      case "price-asc": return aPrice - bPrice;
      case "price-desc": return bPrice - aPrice;
      case "popular": return b.stock - a.stock;
      default: return Number(b.id) - Number(a.id);
    }
  });

  const activeFilters = [];
  if (category !== "All") activeFilters.push(category);
  if (priceMin) activeFilters.push(`Min: ₱${Number(priceMin).toLocaleString()}`);
  if (priceMax) activeFilters.push(`Max: ₱${Number(priceMax).toLocaleString()}`);

  return (
    <div>
      <section className="collection" style={{ paddingTop: 0 }}>
        <div className="section-heading">
          <h2>Artisan <span className="heading-dot" aria-hidden="true">·</span> Catalog</h2>
          <p>Browse handwoven bags directly from regional Filipino studios</p>
        </div>

        <div className="catalog-toolbar">
          <div className="category-tabs" role="tablist" aria-label="Product categories">
            <button role="tab" aria-selected={category === "All"} className={category === "All" ? "active" : ""} onClick={() => setCategory("All")}>All</button>
            {categories.map((c) => (
              <button key={c.id} role="tab" aria-selected={category === c.name} className={category === c.name ? "active" : ""} onClick={() => setCategory(c.name)}>{c.name}</button>
            ))}
          </div>
          <div className="sort-control">
            <svg className="icon" viewBox="0 0 24 24" aria-hidden="true"><line x1="3" y1="6" x2="21" y2="6" stroke="currentColor" strokeWidth="1.5" /><line x1="3" y1="12" x2="21" y2="12" stroke="currentColor" strokeWidth="1.5" /><line x1="3" y1="18" x2="21" y2="18" stroke="currentColor" strokeWidth="1.5" /></svg>
            <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort products">
              <option value="newest">Newest First</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="popular">Most Popular</option>
            </select>
          </div>
        </div>

        {activeFilters.length > 0 && (
          <div className="active-filters" role="status" aria-live="polite">
            {activeFilters.map((f, i) => (
              <button key={i} className="filter-chip" onClick={() => {
                if (f.startsWith("Min")) setPriceMin("");
                else if (f.startsWith("Max")) setPriceMax("");
                else setCategory("All");
              }}>
                {f} <svg className="icon" viewBox="0 0 24 24" style={{ width: 12, height: 12 }} aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18" stroke="currentColor" strokeWidth="1.5" /><line x1="6" y1="6" x2="18" y2="18" stroke="currentColor" strokeWidth="1.5" /></svg>
              </button>
            ))}
          </div>
        )}

        <div className="results-meta">
          <span>{sorted.length} product{sorted.length !== 1 ? "s" : ""} found</span>
          <button className="text-button" onClick={() => { setCategory("All"); setPriceMin(""); setPriceMax(""); setQuery(""); }}>Clear all</button>
        </div>

        <div className="catalog-layout">
          <aside className="catalog-sidebar" aria-label="Filters">
            <details open>
              <summary>
                Filters
                <svg className="icon" viewBox="0 0 24 24" aria-hidden="true"><polyline points="6 9 12 15 18 9" stroke="currentColor" strokeWidth="1.5" fill="none" /></svg>
              </summary>
              <div className="filter-content" style={{ padding: "18px", display: "grid", gap: "16px" }}>

                <div className="filter-field">
                  <label htmlFor="price-min">Price Range</label>
                  <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                    <input
                      id="price-min"
                      type="number"
                      placeholder="Min"
                      value={priceMin}
                      onChange={(e) => setPriceMin(e.target.value)}
                      className="input"
                      style={{ width: "100%" }}
                      min="0"
                      step="100"
                    />
                    <span>–</span>
                    <input
                      id="price-max"
                      type="number"
                      placeholder="Max"
                      value={priceMax}
                      onChange={(e) => setPriceMax(e.target.value)}
                      className="input"
                      style={{ width: "100%" }}
                      min="0"
                      step="100"
                    />
                  </div>
                </div>

                <div className="filter-field">
                  <label htmlFor="material">Material</label>
                  <select id="material" className="input" style={{ width: "100%" }}>
                    <option value="">All Materials</option>
                    <option value="Abaca">Abaca</option>
                    <option value="Rattan">Rattan</option>
                    <option value="Pandan">Pandan</option>
                    <option value="Buri">Buri</option>
                    <option value="Canvas">Canvas</option>
                    <option value="Solihiya">Solihiya</option>
                  </select>
                </div>

                <div className="filter-field">
                  <label htmlFor="color">Color</label>
                  <select id="color" className="input" style={{ width: "100%" }}>
                    <option value="">All Colors</option>
                    <option value="Natural">Natural</option>
                    <option value="Brown">Brown</option>
                    <option value="Black">Black</option>
                    <option value="Beige">Beige</option>
                    <option value="White">White</option>
                  </select>
                </div>

                <div className="sidebar-note">
                  <svg className="icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="1.5" fill="none" /><path d="M12 16v-4M12 8h.01" stroke="currentColor" strokeWidth="1.5" /></svg>
                  <p><strong>Tip:</strong> Use the price range to find bags within your budget. All prices include VAT.</p>
                </div>
              </div>
            </details>
          </aside>

          <div>
            {loading ? (
              <div className="product-grid" role="list" aria-busy="true">
                {[...Array(6)].map((_, i) => (
                  <article key={i} className="product-card" role="listitem">
                    <div className="skeleton skeleton-card" aria-hidden="true" />
                    <div className="skeleton skeleton-text" style={{ width: "60%" }} aria-hidden="true" />
                    <div className="skeleton skeleton-text" style={{ width: "40%" }} aria-hidden="true" />
                    <div className="skeleton skeleton-text" style={{ width: "30%" }} aria-hidden="true" />
                  </article>
                ))}
              </div>
            ) : sorted.length === 0 ? (
              <div className="empty-state">
                <svg className="icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="8" stroke="currentColor" strokeWidth="1.5" fill="none" /><path d="M21 21l-4.35-4.35" stroke="currentColor" strokeWidth="1.5" /></svg>
                <h3>No products match your filters</h3>
                <p>Try adjusting your search or filter criteria.</p>
                <button className="button button-outline" onClick={() => { setCategory("All"); setPriceMin(""); setPriceMax(""); setQuery(""); }}>Clear Filters</button>
              </div>
            ) : (
              <div className="product-grid" role="list">
                {sorted.map((p) => {
                  const payload = (p.payload ?? {}) as Record<string, unknown>;
                  const badge = typeof payload.badge === "string" ? payload.badge : "";
                  const imgPos = typeof payload.imagePosition === "string" ? payload.imagePosition : "0% 0%";
                  const salePrice = Number(p.salePrice ?? p.price);
                  const originalPrice = Number(p.price);
                  const isOnSale = p.salePrice && Number(p.salePrice) < Number(p.price);

                  return (
                    <article key={p.id} className="product-card" role="listitem">
                      <div className="product-image" style={{ background: "var(--surface-alt)" }}>
                        <Link href={`/product/${p.id}`}>
                          <img
                            src="/assets/images/catalog-bags.webp"
                            alt={p.name}
                            style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: imgPos }}
                          />
                        </Link>
                        {badge && <span className="product-badge sale-badge">{badge}</span>}
                        <button className="save-button" aria-label={`Save ${p.name}`} aria-pressed="false">
                          <svg className="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" stroke="currentColor" strokeWidth="1.5" fill="none" /></svg>
                        </button>
                        <button className="quick-add" aria-label={`Quick add ${p.name}`}>
                          <svg className="icon" viewBox="0 0 24 24" aria-hidden="true"><line x1="12" y1="5" x2="12" y2="19" stroke="currentColor" strokeWidth="1.5" /><line x1="5" y1="12" x2="19" y2="12" stroke="currentColor" strokeWidth="1.5" /></svg>
                        </button>
                      </div>
                      <p className="product-category">{p.category?.name ?? "Uncategorized"}</p>
                      <h3 className="product-name"><Link href={`/product/${p.id}`}>{p.name}</Link></h3>
                      <p className="product-maker">{p.creator?.shopName ?? "Unknown Maker"}</p>
                      <div className="product-price">
                        ₱{salePrice.toLocaleString("en-PH")}
                        {isOnSale && <small>₱{originalPrice.toLocaleString("en-PH")}</small>}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}

            <div className="collection-end">
              <span aria-hidden="true"></span>
              <p>End of collection</p>
              <span aria-hidden="true"></span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}