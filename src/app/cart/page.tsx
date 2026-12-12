"use client";

import { useEffect, useState, useRef } from "react";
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

const PAYMENT_METHODS = [
  { value: "Cash on Delivery", label: "Cash on Delivery (COD)" },
  { value: "gcash", label: "GCash" },
  { value: "card", label: "Credit / Debit Card" },
  { value: "grab_pay", label: "GrabPay" },
  { value: "paymaya", label: "Maya (PayMaya)" },
  { value: "billease", label: "BillEase (Installments)" },
  { value: "online_banking", label: "Online Banking" },
] as const;

type PaymentMethodValue = typeof PAYMENT_METHODS[number]["value"];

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
  const [payment, setPayment] = useState<PaymentMethodValue>("Cash on Delivery");
  const [error, setError] = useState("");
  const [placing, setPlacing] = useState(false);
  const [paymongoLoading, setPaymongoLoading] = useState(false);
  const paymongoScriptLoaded = useRef(false);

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

  // Load PayMongo.js script
  useEffect(() => {
    if (paymongoScriptLoaded.current) return;
    const script = document.createElement("script");
    script.src = "https://js.paymongo.com/v1";
    script.async = true;
    script.onload = () => { paymongoScriptLoaded.current = true; };
    script.onerror = () => { console.error("Failed to load PayMongo.js"); };
    document.head.appendChild(script);
    return () => { document.head.removeChild(script); };
  }, []);

  const productMap = new Map(products.map((p) => [p.id, p]));
  const cartProducts = cart.map((c) => productMap.get(c.id)).filter((p): p is Product => Boolean(p));
  const { allowed: allowedTiers, blockedReasons } = computeAllowedDeliveryTiers(cartProducts);
  const effectiveTier = allowedTiers.includes(deliveryTier) ? deliveryTier : (allowedTiers[0] ?? "PICKUP");
  const total = cart.reduce((sum, line) => {
    const p = productMap.get(line.id);
    if (!p) return sum;
    return sum + Number(p.salePrice ?? p.price) * line.quantity;
  }, 0);

  const isOnlinePayment = payment !== "Cash on Delivery";

  async function createOrder(extraBody: Record<string, unknown> = {}) {
    const res = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        items: cart.map((c) => ({ productId: c.id, quantity: c.quantity })),
        deliveryTier: effectiveTier,
        payment,
        shipping: { phone, address, city, province, postalCode },
        ...extraBody,
      }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error ?? "Checkout failed.");
    return data;
  }

  async function createPaymentIntent(orderId: string) {
    const res = await fetch("/api/payments/intent", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderId, paymentMethod: payment }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error ?? "Could not create payment.");
    return data;
  }

  async function handleOnlinePayment() {
    if (!paymongoScriptLoaded.current || !(window as any).PayMongo) {
      setError("Payment system loading... please wait a moment and try again.");
      return;
    }

    setError("");
    setPaymongoLoading(true);

    try {
      // 1. Create order first
      const orderData = await createOrder();
      const orderId = orderData.order.id;

      // 2. Create payment intent
      const intentData = await createPaymentIntent(orderId);
      const { paymentIntentId, clientKey } = intentData;

      // 3. Open PayMongo checkout
      const PayMongo = (window as any).PayMongo;
      const checkout = PayMongo.checkout({
        paymentIntentId,
        clientKey,
        onSuccess: async () => {
          // Payment succeeded - webhook will handle order updates
          // Poll for order status or redirect
          router.push(`/orders?paid=1&order=${orderId}`);
          router.refresh();
        },
        onFailure: (err: any) => {
          console.error("PayMongo checkout error:", err);
          setError("Payment failed or cancelled. Please try again.");
        },
        onCancel: () => {
          setError("Payment cancelled. Your order is still pending (COD).");
        },
      });

      checkout.open();
    } catch (err) {
      console.error("Online payment error:", err);
      setError(err instanceof Error ? err.message : "Payment setup failed.");
    } finally {
      setPaymongoLoading(false);
    }
  }

  async function placeOrder(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (isOnlinePayment) {
      await handleOnlinePayment();
      return;
    }

    setPlacing(true);
    try {
      const data = await createOrder();
      router.push("/orders");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Network error during checkout.");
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

            <div style={{ marginTop: 8 }}>
              <label style={{ display: "block", fontSize: "0.9rem", marginBottom: 8, fontWeight: 500 }}>
                Payment Method
              </label>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 8 }}>
                {PAYMENT_METHODS.map((method) => (
                  <button
                    key={method.value}
                    type="button"
                    className={`btn ${payment === method.value ? "btn-primary" : "btn-outline"}`}
                    style={{ padding: "10px 12px", fontSize: "0.85rem", textAlign: "left" }}
                    onClick={() => setPayment(method.value)}
                    disabled={placing || paymongoLoading}
                  >
                    {method.label}
                  </button>
                ))}
              </div>
              {isOnlinePayment && (
                <p style={{ margin: "8px 0 0", fontSize: "0.8rem", color: "var(--muted)" }}>
                  Secure payment via PayMongo. You&apos;ll be redirected to complete payment.
                </p>
              )}
            </div>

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

            <button type="submit" className="btn btn-primary" disabled={placing || paymongoLoading} style={{ marginTop: 8 }}>
              {paymongoLoading
                ? "Opening Payment..."
                : placing
                  ? "Placing Order..."
                  : isOnlinePayment
                    ? "Pay Now"
                    : "Confirm Order"}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}