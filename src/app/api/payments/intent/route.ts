import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";

const PAYMONGO_SECRET_KEY = process.env.PAYMONGO_SECRET_KEY;
const PAYMONGO_BASE_URL = "https://api.paymongo.com/v1";

async function paymongoRequest(endpoint: string, body: unknown) {
  if (!PAYMONGO_SECRET_KEY) {
    throw new Error("PAYMONGO_SECRET_KEY not configured");
  }

  const auth = Buffer.from(`${PAYMONGO_SECRET_KEY}:`).toString("base64");
  const res = await fetch(`${PAYMONGO_BASE_URL}${endpoint}`, {
    method: "POST",
    headers: {
      "Authorization": `Basic ${auth}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });

  const data = await res.json();
  if (!res.ok) {
    const msg = data.errors?.[0]?.detail ?? "PayMongo request failed";
    throw new Error(msg);
  }
  return data;
}

export async function POST(req: NextRequest) {
  const actor = await getCurrentUser();
  if (!actor) {
    return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  }

  try {
    const body = await req.json();
    const orderId = String(body?.orderId ?? "").trim();
    const paymentMethod = String(body?.paymentMethod ?? "gcash"); // gcash, card, grab_pay, etc.

    if (!orderId) {
      return NextResponse.json({ error: "Order ID required." }, { status: 422 });
    }

    const order = await db.order.findUnique({
      where: { id: orderId },
      include: { items: true },
    });

    if (!order) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }
    if (order.customerId !== actor.id) {
      return NextResponse.json({ error: "Forbidden." }, { status: 403 });
    }
    if (order.status !== "Pending") {
      return NextResponse.json({ error: "Order not payable." }, { status: 409 });
    }

    // Check if payment already exists and is pending/processing
    const existingPayment = await db.payment.findFirst({
      where: { orderId: order.id, status: { in: ["PENDING", "PROCESSING"] } },
    });
    if (existingPayment) {
      // Return existing payment intent if still valid
      return NextResponse.json({
        paymentIntentId: existingPayment.providerRef,
        clientKey: existingPayment.providerRef, // PayMongo uses payment_intent id as client key for some methods
      });
    }

    const amountInCentavos = Math.round(Number(order.total) * 100);
    const description = `Order ${order.id} - BAG'Oliya`;

    // Build payment method config
    let paymentMethodConfig: Record<string, unknown> = {};
    const allowedMethods: string[] = [];

    switch (paymentMethod) {
      case "gcash":
        paymentMethodConfig = { type: "gcash" };
        allowedMethods.push("gcash");
        break;
      case "card":
        paymentMethodConfig = { type: "card" };
        allowedMethods.push("card");
        break;
      case "grab_pay":
        paymentMethodConfig = { type: "grab_pay" };
        allowedMethods.push("grab_pay");
        break;
      case "paymaya": // Maya (PayMaya)
        paymentMethodConfig = { type: "paymaya" };
        allowedMethods.push("paymaya");
        break;
      case "billease":
        paymentMethodConfig = { type: "billease" };
        allowedMethods.push("billease");
        break;
      case "online_banking":
        paymentMethodConfig = { type: "online_banking" };
        allowedMethods.push("online_banking");
        break;
      default:
        // Default: allow all methods (PayMongo hosted checkout)
        allowedMethods.push("gcash", "card", "grab_pay", "paymaya", "billease", "online_banking");
    }

    const paymentIntentData = {
      data: {
        attributes: {
          amount: amountInCentavos,
          currency: "PHP",
          payment_method_allowed: allowedMethods,
          payment_method_options: paymentMethodConfig,
          description,
          metadata: {
            order_id: order.id,
            customer_id: String(actor.id),
          },
        },
      },
    };

    const result = await paymongoRequest("/payment_intents", paymentIntentData);
    const paymentIntent = result.data;

    // Store payment record
    const payment = await db.payment.create({
      data: {
        id: `PAY-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        orderId: order.id,
        provider: "paymongo",
        providerRef: paymentIntent.id,
        amount: Number(order.total),
        status: "PENDING",
        escrowStatus: "HELD",
        createdAt: new Date(),
      },
    });

    // Update order payment field to track online payment
    await db.order.update({
      where: { id: order.id },
      data: { payment: paymentMethod.charAt(0).toUpperCase() + paymentMethod.slice(1) },
    });

    return NextResponse.json({
      paymentIntentId: paymentIntent.id,
      clientKey: paymentIntent.attributes.client_key, // For PayMongo.js
      amount: amountInCentavos,
      currency: "PHP",
    });
  } catch (error) {
    console.error("Payment intent error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Could not create payment intent." },
      { status: 500 }
    );
  }
}