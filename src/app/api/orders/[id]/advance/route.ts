import { NextRequest, NextResponse } from "next/server";
import { db, serializeJson } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { deriveParentOrderStatus, ORDER_TRANSITIONS } from "@/lib/validators";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const actor = await getCurrentUser();
  if (!actor || (actor.role !== "Seller" && actor.role !== "Admin")) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  try {
    const { id: orderId } = await params;
    const body = await req.json();
    const itemId = String(body?.itemId ?? "");
    const nextStatus = String(body?.status ?? "");

    const updated = await db.$transaction(async (tx) => {
      await tx.$queryRaw`SELECT revision FROM app_revision WHERE id = 1 FOR UPDATE`;

      const order = await tx.order.findUnique({
        where: { id: orderId },
        include: { items: true },
      });
      if (!order) throw new Error("NOT_FOUND");

      const item = order.items.find((i) => i.id === itemId);
      if (!item) throw new Error("NOT_FOUND");

      if (
        actor.role === "Seller" &&
        actor.creator?.sellerId !== item.sellerId
      ) {
        throw new Error("FORBIDDEN_OWNERSHIP");
      }

      const allowed = ORDER_TRANSITIONS[item.status] ?? [];
      if (!allowed.includes(nextStatus)) {
        throw new Error("INVALID_TRANSITION");
      }

      await tx.orderItem.update({
        where: { id: item.id },
        data: { status: nextStatus },
      });

      const nextItemStatuses = order.items.map((i) =>
        i.id === item.id ? nextStatus : i.status
      );
      const derivedStatus = deriveParentOrderStatus(nextItemStatuses);

      const updatedOrder = await tx.order.update({
        where: { id: order.id },
        data: { status: derivedStatus },
        include: { items: { orderBy: { position: "asc" } } },
      });

      if (["Packed", "Shipped", "Delivered", "Cancelled"].includes(nextStatus)) {
        await tx.userNotification.upsert({
          where: {
            orderId_itemId_status: {
              orderId: order.id,
              itemId: item.id,
              status: nextStatus,
            },
          },
          update: {},
          create: {
            id: `NOTIF-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            userId: order.customerId,
            orderId: order.id,
            itemId: item.id,
            status: nextStatus,
            title: `${item.name} is ${nextStatus}`,
            message: `Order ${order.id}: ${item.name} was updated to ${nextStatus}.`,
            createdAt: new Date(),
          },
        });
      }

      await tx.appRevision.update({
        where: { id: 1 },
        data: { revision: { increment: 1 } },
      });

      return updatedOrder;
    });

    return NextResponse.json(serializeJson({ order: updated }));
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === "NOT_FOUND") {
        return NextResponse.json({ error: "Order item not found." }, { status: 404 });
      }
      if (error.message === "FORBIDDEN_OWNERSHIP") {
        return NextResponse.json(
          { error: "You can only update your own studio's items." },
          { status: 403 }
        );
      }
      if (error.message === "INVALID_TRANSITION") {
        return NextResponse.json(
          { error: "Invalid fulfillment status transition." },
          { status: 409 }
        );
      }
    }
    console.error("Order advance error:", error);
    return NextResponse.json(
      { error: "Could not update order status." },
      { status: 500 }
    );
  }
}
