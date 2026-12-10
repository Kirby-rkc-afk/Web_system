"use client";

import { useEffect, useState } from "react";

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

export default function CatalogPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetch("/api/products")
      .then((r) => r.json())
      .then((data) => setProducts(data.products ?? []))
      .catch(() => setMessage("Could not load catalog."))
      .finally(() => setLoading(false));
  }, []);

  const categories = [
    "All",
    ...Array.from(
      new Set(products.map((p) => p.category?.name).filter(Boolean) as string[])
    ),
  ];

  const filtered = products.filter((p) => {
    const matchesCat = category === "All" || p.category?.name === category;
    const q = query.trim().toLowerCase();
    const matchesQuery =
      !q ||
      p.name.toLowerCase().includes(q) ||
      (p.creator?.shopName ?? "").toLowerCase().includes(q);
    return matchesCat && matchesQuery;
  });

  async function addToBag(productId: number) {
    setMessage("");
    const stateRes = await fetch("/api/state");
    const stateData = await stateRes.json();
    if (!stateData.actor) {
      setMessage("Please sign in first to save items to your bag.");
      return;
    }
    const existing: { id: number; quantity: number }[] =
      stateData.lists?.cart ?? [];
    const nextCart = existing.some((i) => i.id === productId)
      ? existing.map((i) =>
          i.id === productId ? { ...i, quantity: i.quantity + 1 } : i
        )
      : [...existing, { id: productId, quantity: 1 }];

    const res = await fetch("/api/lists", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        cart: nextCart,
        savedIds: stateData.lists?.savedIds ?? [],
      }),
    });
    setMessage(res.ok ? "Added to your bag!" : "Could not update bag.");
  }

  return (
    <div className="container" style={{ padding: "40px 20px" }}>
      <h1 style={{ fontSize: "2.1rem", marginBottom: 8 }}>Artisan Catalog</h1>
      <p style={{ color: "var(--muted)", marginBottom: 24 }}>
        Browse handwoven bags directly from regional Filipino studios.
      </p>

      <div
        style={{
          display: "flex",
          gap: 12,
          flexWrap: "wrap",
          marginBottom: 24,
          alignItems: "center",
        }}
      >
        <input
          className="input"
          style={{ maxWidth: 320 }}
          placeholder="Search bags or studios..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {categories.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCategory(c)}
              className={category === c ? "btn btn-primary" : "btn btn-outline"}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {message && (
        <div
          className="card"
          style={{
            padding: "12px 16px",
            marginBottom: 20,
            background: "var(--surface-alt)",
          }}
        >
          {message}
        </div>
      )}

      {loading ? (
        <p style={{ color: "var(--muted)" }}>Loading catalog...</p>
      ) : (
        <div className="grid-products">
          {filtered.map((p) => (
            <article key={p.id} className="card">
              <div style={{ height: 210, overflow: "hidden", background: "var(--surface-alt)" }}>
                <img
                  src="/assets/images/catalog-bags.webp"
                  alt={p.name}
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    objectPosition: p.payload?.imagePosition ?? "0% 0%",
                  }}
                />
              </div>
              <div style={{ padding: 18 }}>
                <small style={{ color: "var(--muted)" }}>
                  {p.category?.name} · {p.creator?.shopName}
                </small>
                <h3 style={{ margin: "6px 0 8px" }}>{p.name}</h3>
                <p style={{ fontSize: "0.88rem", color: "var(--muted)", margin: "0 0 14px" }}>
                  {p.payload?.description}
                </p>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <strong>
                    ₱{Number(p.salePrice ?? p.price).toLocaleString("en-PH")}
                  </strong>
                  <button
                    type="button"
                    className="btn btn-primary"
                    disabled={p.stock <= 0}
                    onClick={() => addToBag(p.id)}
                  >
                    {p.stock > 0 ? "Add to Bag" : "Sold Out"}
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
