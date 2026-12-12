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
  creator?: { shopName: string; name: string };
}

interface CartLine {
  id: number;
  quantity: number;
}

const PAYMENT_METHODS = [
  { value: "Cash on Delivery", label: "Cash on Delivery", icon: "💵", desc: "Pay when you receive your order" },
  { value: "GCash", label: "GCash", icon: "📱", desc: "Scan QR or enter number" },
  { value: "Card", label: "Credit / Debit Card", icon: "💳", desc: "Visa, Mastercard, JCB, Amex" },
  { value: "Bank Transfer", label: "Bank Transfer", icon: "🏦", desc: "BPI, BDO, Metrobank, etc." },
] as const;

type PaymentMethodValue = typeof PAYMENT_METHODS[number]["value"];

type Step = 1 | 2 | 3;

export default function CartPage() {
  const router = useRouter();
  const [cart, setCart] = useState<CartLine[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [signedIn, setSignedIn] = useState(true);
  const [loading, setLoading] = useState(true);
  const [step, setStep] = useState<Step>(1);
  const [phone, setPhone] = useState("09171234567");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [province, setProvince] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [deliveryTier, setDeliveryTier] = useState<DeliveryTier>("COURIER");
  const [payment, setPayment] = useState<PaymentMethodValue>("Cash on Delivery");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [orderId, setOrderId] = useState("");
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
  const subtotal = cart.reduce((sum, line) => {
    const p = productMap.get(line.id);
    if (!p) return sum;
    return sum + Number(p.salePrice ?? p.price) * line.quantity;
  }, 0);
  const shippingFee = effectiveTier === "PICKUP" ? 0 : effectiveTier === "LOCAL_RIDER" ? 80 : 150;
  const total = subtotal + shippingFee;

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
      body: JSON.stringify({ orderId, paymentMethod: payment.toLowerCase().replace(/\s+/g, "_") }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error ?? "Could not create payment.");
    return data;
  }

  async function handleOnlinePayment(newOrderId: string) {
    if (!paymongoScriptLoaded.current || !(window as any).PayMongo) {
      setError("Payment system loading... please wait a moment and try again.");
      return;
    }

    setPaymongoLoading(true);
    try {
      const intentData = await createPaymentIntent(newOrderId);
      const { paymentIntentId, clientKey } = intentData;

      const PayMongo = (window as any).PayMongo;
      const checkout = PayMongo.checkout({
        paymentIntentId,
        clientKey,
        onSuccess: () => {
          router.push(`/orders?paid=1&order=${newOrderId}`);
          router.refresh();
        },
        onFailure: (err: any) => {
          console.error("PayMongo checkout error:", err);
          setError("Payment failed or cancelled. Please try again.");
          setPaymongoLoading(false);
        },
        onCancel: () => {
          setError("Payment cancelled. Your order is still pending (COD).");
          setPaymongoLoading(false);
        },
      });
      checkout.open();
    } catch (err) {
      console.error("Online payment error:", err);
      setError(err instanceof Error ? err.message : "Payment setup failed.");
      setPaymongoLoading(false);
    }
  }

  async function goToStep2() {
    if (cart.length === 0) return;
    setError("");
    setStep(2);
  }

  async function goToStep3() {
    setError("");

    if (effectiveTier !== "PICKUP") {
      if (!address || !city || !province || !postalCode) {
        setError("Please complete the delivery address.");
        return;
      }
      if (!isValidPhPostal(postalCode)) {
        setError("Enter a valid 4-digit Philippine postal code.");
        return;
      }
    }
    if (!isValidPhPhone(phone)) {
      setError("Enter a valid Philippine mobile number.");
      return;
    }

    setPlacing(true);
    try {
      const data = await createOrder();
      const newOrderId = data.order.id;
      setOrderId(newOrderId);

      if (isOnlinePayment) {
        await handleOnlinePayment(newOrderId);
      } else {
        setStep(3);
        setSuccess(true);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Network error during checkout.");
    } finally {
      setPlacing(false);
    }
  }

  function goBack(stepNum: Step) {
    setStep(stepNum);
    setError("");
  }

  function normalizePhone(phone: string): string {
    return phone.replace(/[\s()-]/g, "").trim();
  }

  function isValidPhPhone(phone: string): boolean {
    const PH_MOBILE_REGEX = /^(?:0|\+?63)9\d{9}$/;
    return PH_MOBILE_REGEX.test(normalizePhone(phone));
  }

  function isValidPhPostal(postalCode: string): boolean {
    return /^\d{4}$/.test(postalCode.trim());
  }

  if (loading) {
    return (
      <div className="container" style={{ padding: "40px 20px" }}>
        <div className="skeleton skeleton-text" style={{ width: "30%", marginBottom: "16px" }} />
        <div className="skeleton skeleton-card" />
      </div>
    );
  }

  if (!signedIn) {
    return (
      <div className="container" style={{ padding: "56px 20px", textAlign: "center" }}>
        <h1>Sign in to view your shopping bag</h1>
        <Link href="/login" className="button button-primary">Sign In</Link>
      </div>
    );
  }

  if (success && orderId) {
    return (
      <div className="container" style={{ padding: "40px 20px", maxWidth: 600 }}>
        <div className="card" style={{ padding: 40, textAlign: "center" }}>
          <div style={{ fontSize: 64, marginBottom: 16 }}>✅</div>
          <h1 style={{ margin: "0 0 16px", fontSize: "2rem" }}>Order Confirmed!</h1>
          <p style={{ color: "var(--muted)", marginBottom: 24 }}>Your order <strong>{orderId}</strong> has been placed successfully.</p>
          <p style={{ color: "var(--muted)", marginBottom: 32 }}>You&apos;ll receive a confirmation email shortly. Track your order in <Link href="/orders">My Orders</Link>.</p>
          <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
            <Link href="/orders" className="button button-primary">View Orders</Link>
            <Link href="/catalog" className="button button-outline">Continue Shopping</Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container" style={{ padding: "40px 20px", maxWidth: 820 }}>
      {/* Progress Steps */}
      <div className="shopping-steps" style={{ marginBottom: 32 }} role="navigation" aria-label="Checkout progress">
        <div className={`shopping-steps ${step >= 1 ? "is-complete" : ""} ${step === 1 ? "is-current" : ""}`} style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, flex: 1 }}>
            <span style={{ width: 32, height: 32, borderRadius: "50%", background: step >= 1 ? "var(--primary)" : "var(--line)", color: step >= 1 ? "var(--on-primary)" : "var(--muted)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 600 }}>
              {step >= 1 ? (step === 1 ? 1 : "✓") : 1}
            </span>
            <span style={{ fontSize: 12, fontWeight: 500, color: step >= 1 ? "var(--ink)" : "var(--muted)" }}>01 Your Bag</span>
          </div>
          <span style={{ flex: 1, height: 2, background: step >= 2 ? "var(--primary)" : "var(--line)", margin: "0 16px" }} />
          <div style={{ display: "flex", alignItems: "center", gap: 8, flex: 1, justifyContent: "flex-end" }}>
            <span style={{ fontSize: 12, fontWeight: 500, color: step >= 2 ? "var(--ink)" : "var(--muted)" }}>02 Delivery &amp; Payment</span>
            <span style={{ width: 32, height: 32, borderRadius: "50%", background: step >= 2 ? "var(--primary)" : "var(--line)", color: step >= 2 ? "var(--on-primary)" : "var(--muted)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 600 }}>
              {step >= 2 ? (step === 2 ? 2 : "✓") : 2}
            </span>
          </div>
          <span style={{ flex: 1, height: 2, background: step >= 3 ? "var(--primary)" : "var(--line)", margin: "0 16px" }} />
          <div style={{ display: "flex", alignItems: "center", gap: 8, flex: 1 }}>
            <span style={{ width: 32, height: 32, borderRadius: "50%", background: step >= 3 ? "var(--primary)" : "var(--line)", color: step >= 3 ? "var(--on-primary)" : "var(--muted)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 600 }}>
              {step >= 3 ? "✓" : 3}
            </span>
            <span style={{ fontSize: 12, fontWeight: 500, color: step >= 3 ? "var(--ink)" : "var(--muted)" }}>03 Confirmed</span>
          </div>
        </div>
      </div>

      {cart.length === 0 ? (
        <div className="card" style={{ padding: 40, textAlign: "center" }}>
          <svg className="icon" viewBox="0 0 24 24" style={{ margin: "0 auto 16px", color: "var(--muted)" }} aria-hidden="true"><circle cx="9" cy="21" r="1" stroke="currentColor" strokeWidth="1.5" fill="none" /><circle cx="20" cy="21" r="1" stroke="currentColor" strokeWidth="1.5" fill="none" /><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" stroke="currentColor" strokeWidth="1.5" /></svg>
          <h2 style={{ margin: "0 0 8px" }}>Your bag is empty</h2>
          <p style={{ color: "var(--muted)", marginBottom: 24 }}>Looks like you haven&apos;t added any bags yet.</p>
          <Link href="/catalog" className="button button-primary">Browse Catalog</Link>
        </div>
      ) : (
        <>
          {/* Step 1: Your Bag */}
          {step === 1 && (
            <div className="card" style={{ padding: 24 }}>
              <h2 style={{ margin: "0 0 24px", fontSize: "1.5rem" }}>Your Bag</h2>
              <div className="cart-items">
                {cart.map((line) => {
                  const p = productMap.get(line.id);
                  const lineTotal = Number(p?.salePrice ?? p?.price ?? 0) * line.quantity;
                  return (
                    <div key={line.id} className="cart-item" style={{ display: "flex", gap: 16, paddingBottom: 20, borderBottom: "1px solid var(--line)" }}>
                      <img src="/assets/images/catalog-bags.webp" alt={p?.name ?? ""} className="cart-item-image" style={{ width: 85, height: 104, objectFit: "cover", borderRadius: 5, flexShrink: 0 }} />
                      <div className="cart-item-info" style={{ flex: 1, minWidth: 0 }}>
                        <h3 className="cart-item-title" style={{ margin: "0 0 5px", fontSize: 18 }}>{p?.name ?? `Product #${line.id}`}</h3>
                        <p className="cart-item-price" style={{ margin: "5px 0 12px", fontSize: 12, color: "var(--muted)" }}>{p?.creator?.shopName ?? "Unknown Maker"}</p>
                        <div className="quantity-control" style={{ display: "inline-flex", alignItems: "center", border: "1px solid #cfbeaa", borderRadius: 4, overflow: "hidden", height: 34 }}>
                          <button type="button" onClick={() => setCart(cart.map(c => c.id === line.id ? { ...c, quantity: Math.max(1, c.quantity - 1) } : c))} style={{ background: "transparent", border: 0, width: 33, height: 33, fontSize: 18, lineHeight: 1 }}>−</button>
                          <span style={{ minWidth: 30, textAlign: "center", fontSize: 11 }}>{line.quantity}</span>
                          <button type="button" onClick={() => setCart(cart.map(c => c.id === line.id ? { ...c, quantity: c.quantity + 1 } : c))} style={{ background: "transparent", border: 0, width: 33, height: 33, fontSize: 18, lineHeight: 1 }}>+</button>
                        </div>
                        <button type="button" className="cart-remove" onClick={() => setCart(cart.filter(c => c.id !== line.id))} style={{ marginLeft: 13, background: "none", border: 0, fontSize: 10, color: "var(--muted)", textDecoration: "underline" }}>Remove</button>
                      </div>
                      <div style={{ textAlign: "right", minWidth: 100 }}>
                        <p style={{ margin: "0 0 8px", fontWeight: 600, fontSize: 14 }}>₱{lineTotal.toLocaleString("en-PH")}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="cart-summary" style={{ marginTop: 30 }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, marginBottom: 12 }}><span>Subtotal</span><span>₱{subtotal.toLocaleString("en-PH")}</span></div>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, marginBottom: 12 }}><span>Shipping ({DELIVERY_TIER_LABELS[effectiveTier]})</span><span>{shippingFee === 0 ? "Free" : "₱" + shippingFee.toLocaleString("en-PH")}</span></div>
                <div className="cart-total" style={{ display: "flex", justifyContent: "space-between", fontSize: 16, paddingTop: 17, borderTop: "1px solid var(--line)", marginTop: 20 }}><strong>Total</strong><strong>₱{total.toLocaleString("en-PH")}</strong></div>
                <p className="small-note" style={{ textAlign: "center", fontSize: 10, color: "var(--muted)", lineHeight: 1.65 }}>Shipping calculated at checkout. Free shipping on orders ₱2,500+.</p>
              </div>
              <div style={{ marginTop: 24, textAlign: "center" }}>
                <button type="button" className="button button-primary" style={{ width: "100%", maxWidth: 320, padding: "14px 28px", fontSize: "12px" }} onClick={goToStep2}>Proceed to Checkout <svg className="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M12 5l7 7-7 7" stroke="currentColor" strokeWidth="1.5" /></svg></button>
              </div>
            </div>
          )}

          {/* Step 2: Delivery & Payment */}
          {step === 2 && (
            <div className="card" style={{ padding: 24 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
                <h2 style={{ margin: 0, fontSize: "1.5rem" }}>Delivery &amp; Payment</h2>
                <button type="button" className="button button-outline" onClick={() => goBack(1)} style={{ padding: "8px 16px", fontSize: "11px" }}>← Back to Bag</button>
              </div>

              <div style={{ marginBottom: 24 }}>
                <label style={{ display: "block", fontSize: 11, fontWeight: 500, marginBottom: 8 }}>Contact Number</label>
                <input type="tel" className="input" placeholder="Mobile (+639XXXXXXXXX or 09XXXXXXXXX)" value={phone} onChange={(e) => setPhone(e.target.value)} required />
              </div>

              <fieldset style={{ border: 0, margin: "0 0 24px", padding: 0 }}>
                <legend style={{ fontSize: 15, fontWeight: 550, marginBottom: 16 }}>Delivery Method</legend>
                <div style={{ display: "grid", gap: 12 }}>
                  {allowedTiers.map((tier) => (
                    <label key={tier} className="payment-option" style={{ border: `1px solid ${effectiveTier === tier ? "var(--accent)" : "#b69a7d"}`, borderRadius: 5, display: "flex", alignItems: "center", gap: 12, padding: 15, cursor: "pointer", background: effectiveTier === tier ? "var(--surface-alt)" : "transparent" }}>
                      <input type="radio" name="deliveryTier" value={tier} checked={effectiveTier === tier} onChange={() => setDeliveryTier(tier)} style={{ accentColor: "var(--brown)" }} />
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 500, fontSize: 13 }}>{DELIVERY_TIER_LABELS[tier]}</div>
                        <small style={{ color: "var(--muted)" }}>
                          {tier === "PICKUP" ? "Free · Pick up at studio" : tier === "LOCAL_RIDER" ? "₱80 · Tiwi & nearby towns" : "₱150 · Nationwide via J&T/LBC"}
                        </small>
                      </div>
                    </label>
                  ))}
                </div>
                {Object.values(blockedReasons).map((reason, idx) => (
                  <p key={idx} style={{ fontSize: "0.875rem", color: "var(--muted)", marginTop: 8 }}>Note: {reason}</p>
                ))}
              </fieldset>

              {effectiveTier !== "PICKUP" && (
                <fieldset style={{ border: 0, margin: "0 0 24px", padding: 0 }}>
                  <legend style={{ fontSize: 15, fontWeight: 550, marginBottom: 16 }}>Delivery Address</legend>
                  <div className="form-grid">
                    <div className="form-field"><label htmlFor="address">Street Address, Barangay</label><input id="address" type="text" className="input" placeholder="Street, Barangay" value={address} onChange={(e) => setAddress(e.target.value)} required minLength={10} /></div>
                    <div className="form-field"><label htmlFor="city">City / Municipality</label><input id="city" type="text" className="input" placeholder="City" value={city} onChange={(e) => setCity(e.target.value)} required /></div>
                    <div className="form-field"><label htmlFor="province">Province</label><input id="province" type="text" className="input" placeholder="Province" value={province} onChange={(e) => setProvince(e.target.value)} required /></div>
                    <div className="form-field"><label htmlFor="postalCode">Postal Code (4 digits)</label><input id="postalCode" type="text" className="input" placeholder="4500" value={postalCode} onChange={(e) => setPostalCode(e.target.value)} required pattern="\d{4}" maxLength={4} /></div>
                  </div>
                </fieldset>
              )}

              <fieldset style={{ border: 0, margin: "0 0 24px", padding: 0 }}>
                <legend style={{ fontSize: 15, fontWeight: 550, marginBottom: 16 }}>Payment Method</legend>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 12 }}>
                  {PAYMENT_METHODS.map((method) => (
                    <label key={method.value} className={`payment-option ${payment === method.value ? "checked" : ""}`} style={{ border: `1px solid ${payment === method.value ? "var(--accent)" : "#b69a7d"}`, borderRadius: 5, display: "flex", alignItems: "center", gap: 12, padding: 15, cursor: "pointer", background: payment === method.value ? "var(--surface-alt)" : "transparent", transition: "all 0.15s ease" }}>
                      <input type="radio" name="payment" value={method.value} checked={payment === method.value} onChange={() => setPayment(method.value)} style={{ accentColor: "var(--brown)" }} />
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: 14, fontWeight: 500 }}>{method.icon} {method.label}</div>
                        <small style={{ color: "var(--muted)" }}>{method.desc}</small>
                      </div>
                    </label>
                  ))}
                </div>
              </fieldset>

              {error && <div id="checkout-feedback" style={{ background: "var(--negative-surface)", color: "var(--negative-ink)", padding: 16, borderRadius: 5, marginBottom: 20, fontSize: 12 }}>{error}</div>}

              <div className="dialog-actions" style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 24 }}>
                <button type="button" className="button button-outline" onClick={() => goBack(1)}>← Back</button>
                <button type="button" className="button button-primary" onClick={goToStep3} disabled={placing || paymongoLoading} style={{ padding: "14px 28px", fontSize: "12px" }}>
                  {paymongoLoading ? "Opening Payment..." : placing ? "Placing Order..." : isOnlinePayment ? "Pay Now" : "Place Order"}
                </button>
              </div>
            </div>
          )}

          {/* Step 3: Confirmed */}
          {step === 3 && (
            <div className="card" style={{ padding: 40, textAlign: "center" }}>
              <div style={{ fontSize: 64, marginBottom: 16 }}>✅</div>
              <h1 style={{ margin: "0 0 16px", fontSize: "2rem" }}>Order Confirmed!</h1>
              <p style={{ color: "var(--muted)", marginBottom: 24 }}>Your order <strong>{orderId}</strong> has been placed successfully.</p>
              <p style={{ color: "var(--muted)", marginBottom: 32 }}>You&apos;ll receive a confirmation email shortly. Track your order in <Link href="/orders">My Orders</Link>.</p>
              <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
                <Link href="/orders" className="button button-primary">View Orders</Link>
                <Link href="/catalog" className="button button-outline">Continue Shopping</Link>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}