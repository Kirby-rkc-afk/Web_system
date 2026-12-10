"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

interface OrderItem {
  id: string;
  name: string;
  sellerId: string;
  quantity: number;
  status: string;
}

interface Order {
  id: string;
  status: string;
  items: OrderItem[];
}

const NEXT_STATUS: Record<string, string | null> = {
  Pending: "Packed",
  Packed: "Shipped",
  Shipped: "Delivered",
  Delivered: null,
  Cancelled: null,
};

export default function SellerPage() {
  const [sellerId, setSellerId] = useState<string | null>(null);
  const [role, setRole] = useState<string | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState("");

  async function loadStudio() {
    setLoading(true);
    const res = await fetch("/api/state");
    const data = await res.json();
    setRole(data.actor?.role ?? null);
    setSellerId(data.actor?.sellerId ?? null);
    setOrders(data.orders ?? []);
    setLoading(false);
  }

  useEffect(() => {
    loadStudio();
  }, []);

  async function advanceItem(orderId: string, itemId: string, status: string) {
    setNotice("");
    const res = await fetch(`/api/orders/${orderId}/advance`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ itemId, status }),
    });
    const data = await res.json();
    if (res.ok) {
      setNotice(`Updated ${itemId} to ${status}.`);
      await loadStudio();
    } else {
      setNotice(data.error ?? "Update failed.");
    }
  }

  if (loading) {
    return (
      <div className="container" style={{ padding: "40px 20px" }}>
        Loading studio...
      </div>
    );
  }

  if (role !== "Seller" && role !== "Admin") {
    return (
      <div className="container" style={{ padding: "56px 20px", textAlign: "center" }}>
        <h1>Seller Studio</h1>
        <p style={{ color: "var(--muted)" }}>
          Sign in with an approved Seller or Admin account to manage fulfillment.
        </p>
        <Link href="/login" className="btn btn-primary">
          Sign In
        </Link>
      </div>
    );
  }

  return (
    <div className="container" style={{ padding: "40px 20px" }}>
      <h1 style={{ fontSize: "2rem", marginBottom: 8 }}>Artisan Studio Fulfillment</h1>
      <p style={{ color: "var(--muted)", marginBottom: 20 }}>
        Advance your studio&apos;s line items: Pending → Packed → Shipped → Delivered.
      </p>

      {notice && (
        <div className="card" style={{ padding: 14, marginBottom: 18, background: "var(--surface-alt)" }}>
          {notice}
        </div>
      )}

      <div style={{ display: "grid", gap: 16 }}>
        {orders.map((order) => {
          const visibleItems =
            role === "Admin"
              ? order.items
              : order.items.filter((i) => i.sellerId === sellerId);
          if (visibleItems.length === 0) return null;
          return (
            <div key={order.id} className="card" style={{ padding: 20 }}>
              <div style={{ marginBottom: 12 }}>
                <strong>{order.id}</strong>{" "}
                <span className="badge">{order.status}</span>
              </div>
              <div style={{ display: "grid", gap: 10 }}>
                {visibleItems.map((item) => {
                  const next = NEXT_STATUS[item.status];
                  return (
                    <div
                      key={item.id}
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        gap: 12,
                      }}
                    >
                      <span>
                        {item.name} × {item.quantity}{" "}
                        <span className="badge">{item.status}</span>
                      </span>
                      {next && (
                        <button
                          type="button"
                          className="btn btn-primary"
                          onClick={() => advanceItem(order.id, item.id, next)}
                        >
                          Mark as {next}
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
