"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

export default function WishlistPage() {
  const [items, setItems] = useState<Array<{id: string, name: string, price: number, image: string}>>([]);

  useEffect(() => {
    const saved = localStorage.getItem("wishlist");
    if (saved) setItems(JSON.parse(saved));
  }, []);

  if (items.length === 0) {
    return (
      <div className="container" style={{ padding: "56px 20px", textAlign: "center" }}>
        <div className="card" style={{ padding: 60, maxWidth: 400, margin: "0 auto" }}>
          <svg className="icon" viewBox="0 0 24 24" aria-hidden="true" style={{ margin: "0 auto 24px", color: "var(--muted)" }}>
            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" stroke="currentColor" strokeWidth="1.5" fill="none" />
          </svg>
          <h2 style={{ marginBottom: 12 }}>Your Wishlist is Empty</h2>
          <p style={{ color: "var(--muted)", marginBottom: 24 }}>
            Save items you love and find them here later.
          </p>
          <Link href="/catalog" className="button button-primary">
            Start Exploring
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container" style={{ padding: "56px 20px" }}>
      <h1 style={{ marginBottom: 32 }}>Wishlist ({items.length})</h1>
      <div className="product-grid" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))", gap: 24 }}>
        {items.map(item => (
          <article key={item.id} className="product-card" style={{ position: "relative" }}>
            <img src={item.image} alt={item.name} style={{ width: "100%", aspectRatio: "1", objectFit: "cover", borderRadius: 8 }} />
            <h3 style={{ marginTop: 12, marginBottom: 4 }}>{item.name}</h3>
            <p style={{ color: "var(--brown)", fontWeight: 550 }}>₱{item.price.toLocaleString("en-PH")}</p>
            <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
              <Link href={`/product/${item.id}`} className="button button-outline" style={{ flex: 1 }}>View</Link>
              <button className="button button-primary" style={{ flex: 1 }} onClick={() => setItems(items.filter(i => i.id !== item.id))}>Remove</button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}