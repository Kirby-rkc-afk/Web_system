import { NextResponse } from "next/server";
import { db, serializeJson } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  try {
    const actor = await getCurrentUser();
    const isAdmin = actor?.role === "Admin";
    const isSeller = actor?.role === "Seller";

    const [revisionRow, categories, creators, products, reviews] =
      await Promise.all([
        db.appRevision.findUnique({ where: { id: 1 } }),
        db.category.findMany({ orderBy: { id: "asc" } }),
        db.creator.findMany({
          where: isAdmin ? undefined : { active: true, hidden: false },
          orderBy: { id: "asc" },
        }),
        db.product.findMany({
          where: isAdmin
            ? { removed: false }
            : isSeller && actor?.creator
              ? {
                  removed: false,
                  OR: [
                    { active: true, hidden: false },
                    { sellerId: actor.creator.sellerId },
                  ],
                }
              : { active: true, hidden: false, removed: false },
          orderBy: { id: "asc" },
          include: {
            category: true,
            creator: true,
            variants: { where: { active: true }, orderBy: { id: "asc" } },
          },
        }),
        db.review.findMany({
          where: isAdmin ? undefined : { moderation: { is: null } },
          orderBy: { createdAt: "desc" },
        }),
      ]);

    let orders: unknown[] = [];
    let cart: { id: number; quantity: number }[] = [];
    let savedIds: number[] = [];
    let notifications: unknown[] = [];

    if (actor) {
      const [cartRows, wishRows, notifRows, orderRows] = await Promise.all([
        db.cartItem.findMany({
          where: { userId: actor.id },
          orderBy: { position: "asc" },
        }),
        db.wishlistItem.findMany({
          where: { userId: actor.id },
          orderBy: { position: "asc" },
        }),
        db.userNotification.findMany({
          where: { userId: actor.id },
          orderBy: { createdAt: "desc" },
          take: 30,
        }),
        db.order.findMany({
          where: isAdmin
            ? undefined
            : isSeller && actor.creator
              ? {
                  OR: [
                    { customerId: actor.id },
                    { items: { some: { sellerId: actor.creator.sellerId } } },
                  ],
                }
              : { customerId: actor.id },
          include: { items: { orderBy: { position: "asc" } } },
          orderBy: { createdAt: "desc" },
        }),
      ]);

      cart = cartRows.map((c) => ({
        id: Number(c.productId),
        quantity: c.quantity,
      }));
      savedIds = wishRows.map((w) => Number(w.productId));
      notifications = notifRows;
      orders = orderRows;
    }

    const safeActor = actor
      ? {
          id: Number(actor.id),
          name: actor.name,
          email: actor.email,
          phone: actor.phone,
          role: actor.role,
          status: actor.status,
          sellerId: actor.creator?.sellerId ?? null,
          profile: actor.payload,
        }
      : null;

    return NextResponse.json(
      serializeJson({
        revision: Number(revisionRow?.revision ?? 0),
        actor: safeActor,
        categories,
        creators,
        products,
        reviews,
        orders,
        lists: { cart, savedIds },
        notifications,
      }),
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    console.error("Failed to load marketplace state:", error);
    return NextResponse.json(
      { error: "Failed to load marketplace state." },
      { status: 500 }
    );
  }
}
