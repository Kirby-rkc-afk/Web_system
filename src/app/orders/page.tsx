"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

interface OrderItem {
  id: string;
  name: string;
  quantity: number;
  unitPrice: string | number;
  status: string;
}

interface Order {
  id: string;
  status: string;
  total: string | number;
  payment: string;
  orderDate: string;
  items: OrderItem[];
}

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [signedIn, setSignedIn] = useState(true);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState("");

  async function loadOrders() {
    setLoading(true);
    const res = await fetch("/api/state");
    const data = await res.json();
    if (!data.actor) {
      setSignedIn(false);
    } else {
      setSignedIn(true);
      setOrders(data.orders ?? []);
    }
    setLoading(false);
  }

  useEffect(() => {
    loadOrders();
  }, []);

  async function cancelOrder(orderId: string) {
    setNotice("");
    const res = await fetch(`/api/orders/${orderId}/cancel`, {
      method: "POST",
    });
    const data = await res.json();
    if (res.ok) {
      setNotice(`Order ${orderId} cancelled and stock restored.`);
      await loadOrders();
    } else {
      setNotice(data.error ?? "Could not cancel order.");
    }
  }

  if (loading) {
    return (
      <div className="container" style={{ padding: "40px 20px" }}>
        Loading orders...
      </div>
    );
  }

  if (!signedIn) {
    return (
      <div className="container" style={{ padding: "56px 20px", textAlign: "center" }}>
        <h1>Sign in to view your orders</h1>
        <Link href="/login" className="btn btn-primary">
          Go to Sign In
        </Link>
      </div>
    );
  }

  return (
    <div className="container" style={{ padding: "40px 20px" }}>
      <h1 style={{ fontSize: "2rem", marginBottom: 18 }}>My Orders</h1>
      {notice && (
        <div
          className="card"
          style={{ padding: 14, marginBottom: 18, background: "var(--surface-alt)" }}
        >
          {notice}
        </div>
      )}
      {orders.length === 0 ? (
        <div className="card" style={{ padding: 28, color: "var(--muted)" }}>
          No orders yet. Visit the <Link href="/catalog">Catalog</Link> to shop.
        </div>
      ) : (
        <div style={{ display: "grid", gap: 18 }}>
          {orders.map((order) => (
            <div key={order.id} className="card" style={{ padding: 20 }}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: 12,
                  marginBottom: 12,
                }}
              >
                <div>
                  <strong>{order.id}</strong>{" "}
                  <span className="badge">{order.status}</span>
                </div>
                <div>
                  <strong>₱{Number(order.total).toLocaleString("en-PH")}</strong>
                </div>
              </div>
              <ul style={{ margin: "0 0 12px", paddingLeft: 18, color: "var(--muted)" }}>
                {order.items.map((item) => (
                  <li key={item.id}>
                    {item.name} × {item.quantity} — ₱
                    {Number(item.unitPrice).toLocaleString("en-PH")} ({item.status})
                  </li>
                ))}
              </ul>
              {order.status === "Pending" && (
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => cancelOrder(order.id)}
                >
                  Cancel Order
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
