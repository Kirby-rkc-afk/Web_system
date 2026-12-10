import { NextRequest, NextResponse } from "next/server";
import { db, serializeJson } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

export async function POST(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const actor = await getCurrentUser();
  if (!actor) {
    return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  }

  try {
    const { id: orderId } = await params;

    const cancelled = await db.$transaction(async (tx) => {
      await tx.$queryRaw`SELECT revision FROM app_revision WHERE id = 1 FOR UPDATE`;

      const order = await tx.order.findUnique({
        where: { id: orderId },
        include: { items: true },
      });
      if (!order) throw new Error("NOT_FOUND");
      if (order.customerId !== actor.id && actor.role !== "Admin") {
        throw new Error("FORBIDDEN");
      }
      if (order.status !== "Pending") {
        throw new Error("NOT_CANCELLABLE");
      }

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

      const updatedOrder = await tx.order.update({
        where: { id: order.id },
        data: { status: "Cancelled" },
        include: { items: { orderBy: { position: "asc" } } },
      });

      await tx.appRevision.update({
        where: { id: 1 },
        data: { revision: { increment: 1 } },
      });

      await tx.activityLog.create({
        data: {
          id: `LOG-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          actorUserId: actor.id,
          actorName: actor.name,
          action: "ORDER_CANCELLED",
          details: `Cancelled order ${order.id} and restored inventory.`,
          loggedAt: new Date(),
          payload: { orderId: order.id },
        },
      });

      return updatedOrder;
    });

    return NextResponse.json(serializeJson({ order: cancelled }));
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === "NOT_FOUND") {
        return NextResponse.json({ error: "Order not found." }, { status: 404 });
      }
      if (error.message === "FORBIDDEN") {
        return NextResponse.json({ error: "Forbidden." }, { status: 403 });
      }
      if (error.message === "NOT_CANCELLABLE") {
        return NextResponse.json(
          { error: "Only Pending orders can be cancelled." },
          { status: 409 }
        );
      }
    }
    console.error("Order cancel error:", error);
    return NextResponse.json(
      { error: "Could not cancel order." },
      { status: 500 }
    );
  }
}
