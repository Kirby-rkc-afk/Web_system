import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import crypto from "node:crypto";

const PAYMONGO_WEBHOOK_SECRET = process.env.PAYMONGO_WEBHOOK_SECRET;

function verifySignature(payload: string, signature: string): boolean {
  if (!PAYMONGO_WEBHOOK_SECRET) {
    console.warn("[PayMongo] Webhook secret not configured — skipping verification");
    return true; // Allow in dev if not set
  }

  const expectedSignature = crypto
    .createHmac("sha256", PAYMONGO_WEBHOOK_SECRET)
    .update(payload)
    .digest("hex");

  return crypto.timingSafeEqual(
    Buffer.from(signature, "hex"),
    Buffer.from(expectedSignature, "hex")
  );
}

export async function POST(req: NextRequest) {
  try {
    const payload = await req.text();
    const signature = req.headers.get("paymongo-signature") ?? "";

    if (!verifySignature(payload, signature)) {
      console.error("[PayMongo] Invalid webhook signature");
      return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
    }

    const event = JSON.parse(payload);
    const eventType = event.data?.attributes?.type;
    const paymentIntent = event.data?.attributes?.data?.attributes;
    const paymentIntentId = paymentIntent?.id;

    console.log(`[PayMongo] Webhook: ${eventType}`, { paymentIntentId });

    if (!paymentIntentId) {
      return NextResponse.json({ received: true });
    }

    // Find our payment record
    const payment = await db.payment.findFirst({
      where: { providerRef: paymentIntentId },
      include: { order: { include: { items: true } } },
    });

    if (!payment) {
      console.warn("[PayMongo] Payment not found for intent:", paymentIntentId);
      return NextResponse.json({ received: true });
    }

    const order = payment.order;

    switch (eventType) {
      case "payment.paid": {
        if (payment.status !== "PENDING" && payment.status !== "PROCESSING") {
          console.log("[PayMongo] Payment already processed:", paymentIntentId);
          return NextResponse.json({ received: true });
        }

        const paidAt = new Date(paymentIntent.paid_at * 1000);
        const fee = paymentIntent.fee ? paymentIntent.fee / 100 : 0;
        const netAmount = (paymentIntent.amount - (paymentIntent.fee ?? 0)) / 100;

        await db.$transaction(async (tx) => {
          // Update payment
          await tx.payment.update({
            where: { id: payment.id },
            data: {
              status: "PAID",
              escrowStatus: "HELD",
              paidAt,
              providerRef: paymentIntentId,
            },
          });

          // Update order status to Processing (seller needs to fulfill)
          await tx.order.update({
            where: { id: order.id },
            data: { status: "Processing" },
          });

          // Update order items to Packed (ready for seller to ship)
          await tx.orderItem.updateMany({
            where: { orderId: order.id },
            data: { status: "Packed" },
          });

          // Create notifications for customer
          for (const item of order.items) {
            await tx.userNotification.upsert({
              where: {
                orderId_itemId_status: {
                  orderId: order.id,
                  itemId: item.id,
                  status: "Packed",
                },
              },
              update: {},
              create: {
                id: `NOTIF-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
                userId: order.customerId,
                orderId: order.id,
                itemId: item.id,
                status: "Packed",
                title: `${item.name} is Packed`,
                message: `Order ${order.id}: ${item.name} was packed and ready for shipment.`,
                createdAt: new Date(),
              },
            });
          }

          // Create notifications for sellers
          const sellerIds = [...new Set(order.items.map((i) => i.sellerId))];
          for (const sellerId of sellerIds) {
            const seller = await tx.creator.findUnique({
              where: { sellerId },
              include: { user: true },
            });
            if (seller?.user) {
              for (const item of order.items.filter((i) => i.sellerId === sellerId)) {
                await tx.userNotification.upsert({
                  where: {
                    orderId_itemId_status: {
                      orderId: order.id,
                      itemId: item.id,
                      status: "Packed",
                    },
                  },
                  update: {},
                  create: {
                    id: `NOTIF-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
                    userId: seller.user.id,
                    orderId: order.id,
                    itemId: item.id,
                    status: "Packed",
                    title: `New Order: ${item.name}`,
                    message: `Order ${order.id}: ${item.name} (${item.quantity}x) paid and ready to fulfill.`,
                    createdAt: new Date(),
                  },
                });
              }
            }
          }

          // Activity log
          await tx.activityLog.create({
            data: {
              id: `LOG-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
              actorUserId: order.customerId,
              actorName: (await tx.user.findUnique({ where: { id: order.customerId } }))?.name ?? "Customer",
              action: "PAYMENT_RECEIVED",
              details: `Online payment received for order ${order.id} (₱${netAmount.toFixed(2)} net).`,
              loggedAt: new Date(),
              payload: { paymentIntentId, fee, netAmount },
            },
          });

          // Increment revision for real-time updates
          await tx.appRevision.update({
            where: { id: 1 },
            data: { revision: { increment: 1 } },
          });
        });

        console.log("[PayMongo] Payment processed:", paymentIntentId);
        break;
      }

      case "payment.failed": {
        const failureCode = paymentIntent.failure_code;
        const failureMessage = paymentIntent.failure_message;

        await db.$transaction(async (tx) => {
          await tx.payment.update({
            where: { id: payment.id },
            data: {
              status: "FAILED",
              escrowStatus: "RELEASED", // No funds held
            },
          });

          // Restore stock
          for (const item of order.items) {
            await tx.product.update({
              where: { id: item.productId },
              data: { stock: { increment: item.quantity } },
            });
            await tx.orderItem.update({
              where: { id: item.id },
              data: { status: "Cancelled" },
            });
          }

          await tx.order.update({
            where: { id: order.id },
            data: { status: "Cancelled" },
          });

          // Notify customer
          await tx.userNotification.create({
            data: {
              id: `NOTIF-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
              userId: order.customerId,
              orderId: order.id,
              itemId: order.items[0]?.id ?? "",
              status: "Cancelled",
              title: "Payment Failed",
              message: `Order ${order.id}: Payment failed (${failureMessage ?? failureCode ?? "unknown"}). Items restored to cart.`,
              createdAt: new Date(),
            },
          });

          await tx.appRevision.update({
            where: { id: 1 },
            data: { revision: { increment: 1 } },
          });
        });

        console.log("[PayMongo] Payment failed:", paymentIntentId, failureCode);
        break;
      }

      case "payment.expired": {
        await db.$transaction(async (tx) => {
          await tx.payment.update({
            where: { id: payment.id },
            data: { status: "EXPIRED", escrowStatus: "RELEASED" },
          });

          // Restore stock
          for (const item of order.items) {
            await tx.product.update({
              where: { id: item.productId },
              data: { stock: { increment: item.quantity } },
            });
            await tx.orderItem.update({
              where: { id: item.id },
              data: { status: "Cancelled" },
            });
          }

          await tx.order.update({
            where: { id: order.id },
            data: { status: "Cancelled" },
          });

          await tx.appRevision.update({
            where: { id: 1 },
            data: { revision: { increment: 1 } },
          });
        });

        console.log("[PayMongo] Payment expired:", paymentIntentId);
        break;
      }

      default:
        console.log("[PayMongo] Unhandled event type:", eventType);
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("[PayMongo] Webhook error:", error);
    return NextResponse.json({ error: "Webhook handler failed" }, { status: 500 });
  }
}