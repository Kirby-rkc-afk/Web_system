"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  computeAllowedDeliveryTiers,
  DELIVERY_TIER_LABELS,
  type DeliveryTier,
} from "@/lib/modules/perishability";

interface Product {
  id: number;
  name: string;
  price: string | number;
  salePrice: string | number | null;
  perishabilityType?: string | null;
  isShippable?: boolean | null;
  orderCutoffTime?: string | null;
}

interface CartLine {
  id: number;
  quantity: number;
}

export default function CartPage() {
  const router = useRouter();
  const [cart, setCart] = useState<CartLine[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [signedIn, setSignedIn] = useState(true);
  const [loading, setLoading] = useState(true);
  const [phone, setPhone] = useState("09171234567");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [province, setProvince] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [deliveryTier, setDeliveryTier] = useState<DeliveryTier>("COURIER");
  const [payment, setPayment] = useState("Cash on Delivery");
  const [error, setError] = useState("");
  const [placing, setPlacing] = useState(false);

  useEffect(() => {
    fetch("/api/state")
      .then((r) => r.json())
      .then((data) => {
        if (!data.actor) {
          setSignedIn(false);
        } else {
          setCart(data.lists?.cart ?? []);
          setProducts(data.products ?? []);
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const productMap = new Map(products.map((p) => [p.id, p]));
  const cartProducts = cart.map((c) => productMap.get(c.id)).filter((p): p is Product => Boolean(p));
  const { allowed: allowedTiers, blockedReasons } = computeAllowedDeliveryTiers(cartProducts);
  const effectiveTier = allowedTiers.includes(deliveryTier)
    ? deliveryTier
    : (allowedTiers[0] ?? "PICKUP");
  const total = cart.reduce((sum, line) => {
    const p = productMap.get(line.id);
    if (!p) return sum;
    return sum + Number(p.salePrice ?? p.price) * line.quantity;
  }, 0);

  async function placeOrder(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setPlacing(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: cart.map((c) => ({ productId: c.id, quantity: c.quantity })),
          deliveryTier: effectiveTier,
          payment,
          shipping: { phone, address, city, province, postalCode },
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Checkout failed.");
        return;
      }
      router.push("/orders");
    } catch {
      setError("Network error during checkout.");
    } finally {
      setPlacing(false);
    }
  }

  if (loading) {
    return (
      <div className="container" style={{ padding: "40px 20px" }}>
        Loading bag...
      </div>
    );
  }

  if (!signedIn) {
    return (
      <div className="container" style={{ padding: "56px 20px", textAlign: "center" }}>
        <h1>Sign in to view your shopping bag</h1>
        <Link href="/login" className="btn btn-primary">
          Sign In
        </Link>
      </div>
    );
  }

  return (
    <div className="container" style={{ padding: "40px 20px", maxWidth: 820 }}>
      <h1 style={{ fontSize: "2rem", marginBottom: 18 }}>Shopping Bag & Checkout</h1>
      {cart.length === 0 ? (
        <div className="card" style={{ padding: 28, color: "var(--muted)" }}>
          Your bag is empty. <Link href="/catalog">Browse Catalog</Link>
        </div>
      ) : (
        <div style={{ display: "grid", gap: 24 }}>
          <div className="card" style={{ padding: 20 }}>
            <h2 style={{ marginTop: 0 }}>Items</h2>
            {cart.map((line) => {
              const p = productMap.get(line.id);
              return (
                <div
                  key={line.id}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    padding: "8px 0",
                    borderBottom: "1px solid var(--line)",
                  }}
                >
                  <span>
                    {p?.name ?? `Product #${line.id}`} × {line.quantity}
                  </span>
                  <strong>
                    ₱
                    {(
                      Number(p?.salePrice ?? p?.price ?? 0) * line.quantity
                    ).toLocaleString("en-PH")}
                  </strong>
                </div>
              );
            })}
            <div style={{ display: "flex", justifyContent: "space-between", marginTop: 14, fontSize: "1.1rem" }}>
              <strong>Total</strong>
              <strong>₱{total.toLocaleString("en-PH")}</strong>
            </div>
          </div>

          <form onSubmit={placeOrder} className="card" style={{ padding: 24, display: "grid", gap: 12 }}>
            <h2 style={{ margin: "0 0 6px" }}>Delivery Method &amp; Details</h2>
            <select
              className="input"
              value={effectiveTier}
              onChange={(e) => setDeliveryTier(e.target.value as DeliveryTier)}
            >
              {allowedTiers.map((tier) => (
                <option key={tier} value={tier}>
                  {DELIVERY_TIER_LABELS[tier]}
                </option>
              ))}
            </select>
            {Object.values(blockedReasons).map((reason, idx) => (
              <div key={idx} style={{ fontSize: "0.875rem", color: "var(--muted)" }}>
                Note: {reason}
              </div>
            ))}
            <input
              className="input"
              required
              placeholder="Mobile (+639XXXXXXXXX or 09XXXXXXXXX)"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
            {effectiveTier !== "PICKUP" && (
              <>
                <input
                  className="input"
                  required
                  minLength={10}
                  placeholder="Street Address, Barangay"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                />
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 120px", gap: 10 }}>
                  <input
                    className="input"
                    required
                    placeholder="City"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                  />
                  <input
                    className="input"
                    required
                    placeholder="Province"
                    value={province}
                    onChange={(e) => setProvince(e.target.value)}
                  />
                  <input
                    className="input"
                    required
                    pattern="\d{4}"
                    placeholder="Postal (4 digits)"
                    value={postalCode}
                    onChange={(e) => setPostalCode(e.target.value)}
                  />
                </div>
              </>
            )}
            <select
              className="input"
              value={payment}
              onChange={(e) => setPayment(e.target.value)}
            >
              <option value="Cash on Delivery">Cash on Delivery</option>
              <option value="GCash / PayMongo">GCash / PayMongo</option>
            </select>

            {error && (
              <div
                style={{
                  padding: "10px 12px",
                  borderRadius: 10,
                  background: "var(--negative-surface)",
                  color: "var(--negative-ink)",
                }}
              >
                {error}
              </div>
            )}

            <button type="submit" className="btn btn-primary" disabled={placing}>
              {placing ? "Placing Order..." : "Confirm Order"}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
