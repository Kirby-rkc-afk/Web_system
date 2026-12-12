import { NextRequest, NextResponse } from "next/server";
import { db, serializeJson } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { isValidPhPhone, isValidPhPostal } from "@/lib/validators";
import {
  computeAllowedDeliveryTiers,
  isValidDeliveryTier,
  type PerishableItemLike,
} from "@/lib/modules/perishability";
import { sendEmail, isEmailConfigured } from "@/lib/email";
import {
  orderConfirmationEmail,
  sellerNewOrderEmail,
} from "@/lib/email-templates";
import { DELIVERY_TIER_LABELS } from "@/lib/modules/perishability";

export async function POST(req: NextRequest) {
  const actor = await getCurrentUser();
  if (!actor) {
    return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  }

  try {
    const body = await req.json();
    const items = Array.isArray(body?.items) ? body.items : [];
    const payment = String(body?.payment ?? "Cash on Delivery").trim();
    const deliveryTier = body?.deliveryTier ?? "COURIER";
    const shipping = body?.shipping ?? {};

    if (!isValidDeliveryTier(deliveryTier)) {
      return NextResponse.json(
        { error: "Invalid delivery tier." },
        { status: 422 }
      );
    }

    if (items.length === 0) {
      return NextResponse.json(
        { error: "Your bag is empty." },
        { status: 422 }
      );
    }

    const address = String(shipping?.address ?? "").trim();
    const city = String(shipping?.city ?? "").trim();
    const province = String(shipping?.province ?? "").trim();
    const postalCode = String(shipping?.postalCode ?? "").trim();
    const phone = String(shipping?.phone ?? actor.phone ?? "").trim();

    if (!isValidPhPhone(phone)) {
      return NextResponse.json(
        { error: "Enter a valid Philippine mobile number." },
        { status: 422 }
      );
    }

    if (
      deliveryTier !== "PICKUP" &&
      (address.length < 10 ||
        city.length < 2 ||
        province.length < 2 ||
        !isValidPhPostal(postalCode))
    ) {
      return NextResponse.json(
        {
          error:
            "Enter a complete Philippine delivery address, 4-digit postal code, and valid mobile number.",
        },
        { status: 422 }
      );
    }

    const createdOrder = await db.$transaction(async (tx) => {
      // Pessimistic row lock on global revision counter (zero-negative-stock guarantee)
      await tx.$queryRaw`SELECT revision FROM app_revision WHERE id = 1 FOR UPDATE`;

      let total = 0;
      const loadedProducts: PerishableItemLike[] = [];
      const resolvedItems: {
        productId: bigint;
        sellerId: string;
        name: string;
        quantity: number;
        unitPrice: number;
      }[] = [];

      for (const line of items) {
        const productId = BigInt(Number(line?.productId ?? line?.id ?? 0));
        const quantity = Number(line?.quantity ?? 0);
        if (!Number.isInteger(quantity) || quantity < 1) {
          throw new Error("INVALID_QTY");
        }

        const product = await tx.product.findUnique({
          where: { id: productId },
        });
        if (!product || !product.active || product.hidden || product.removed) {
          throw new Error("PRODUCT_UNAVAILABLE");
        }
        if (product.stock < quantity) {
          throw new Error(`OUT_OF_STOCK:${product.name}`);
        }

        loadedProducts.push(product);

        // Authoritative server-side price
        const unitPrice = Number(product.salePrice ?? product.price);
        total += unitPrice * quantity;

        await tx.product.update({
          where: { id: product.id },
          data: { stock: { decrement: quantity } },
        });

        resolvedItems.push({
          productId: product.id,
          sellerId: product.sellerId,
          name: product.name,
          quantity,
          unitPrice,
        });
      }

      const { allowed, blockedReasons } = computeAllowedDeliveryTiers(loadedProducts);
      if (!allowed.includes(deliveryTier)) {
        throw new Error(
          `TIER_NOT_ALLOWED:${blockedReasons[deliveryTier] ?? "Selected delivery tier is not allowed for these items."}`
        );
      }

      const year = new Date().getFullYear();
      const orderId = `BO-${year}-${Date.now().toString().slice(-6)}`;
      const now = new Date();

      const order = await tx.order.create({
        data: {
          id: orderId,
          customerId: actor.id,
          status: "Pending",
          deliveryTier,
          orderDate: now,
          createdAt: now,
          payment,
          total,
          payload: {
            customerName: actor.name,
            phone,
            address,
            city,
            province,
            postalCode,
          },
          items: {
            create: resolvedItems.map((item, idx) => ({
              id: `${orderId}-ITEM-${idx + 1}`,
              productId: item.productId,
              sellerId: item.sellerId,
              name: item.name,
              quantity: item.quantity,
              unitPrice: item.unitPrice,
              status: "Pending",
              position: idx,
              payload: {},
            })),
          },
        },
        include: { items: true },
      });

      // Clear customer cart & increment revision
      await tx.cartItem.deleteMany({ where: { userId: actor.id } });
      await tx.appRevision.update({
        where: { id: 1 },
        data: { revision: { increment: 1 } },
      });
      await tx.activityLog.create({
        data: {
          id: `LOG-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          actorUserId: actor.id,
          actorName: actor.name,
          action: "ORDER_CREATED",
          details: `Placed order ${orderId} totaling PHP ${total.toFixed(2)}.`,
          loggedAt: now,
          payload: { orderId },
        },
      });

      return order;
    });

    // Send emails asynchronously (don't block response)
    if (isEmailConfigured()) {
      const customerEmailHtml = orderConfirmationEmail({
        orderId: createdOrder.id,
        customerName: actor.name,
        items: createdOrder.items.map((i) => ({
          name: i.name,
          qty: i.quantity,
          price: Number(i.unitPrice),
        })),
        total: Number(createdOrder.total),
        deliveryTier: createdOrder.deliveryTier,
        deliveryLabel: DELIVERY_TIER_LABELS[createdOrder.deliveryTier as keyof typeof DELIVERY_TIER_LABELS] || createdOrder.deliveryTier,
      });

      sendEmail({
        to: actor.email,
        subject: `Order Confirmed — ${createdOrder.id}`,
        html: customerEmailHtml,
      }).catch((err) => console.error("[Email] Order confirmation failed:", err));

      // Group items by seller and send seller notifications
      const sellerMap = new Map<string, { name: string; shopName: string; items: typeof createdOrder.items }>();
      for (const item of createdOrder.items) {
        const existing = sellerMap.get(item.sellerId);
        if (existing) {
          existing.items.push(item);
        } else {
          // Fetch seller info
          const seller = await db.creator.findUnique({ where: { sellerId: item.sellerId } });
          sellerMap.set(item.sellerId, {
            name: seller?.name || "Artisan",
            shopName: seller?.shopName || "Studio",
            items: [item],
          });
        }
      }

      for (const [sellerId, data] of sellerMap) {
        const sellerUser = await db.user.findFirst({
          where: { creator: { sellerId } },
          select: { email: true },
        });
        if (sellerUser?.email) {
          const sellerEmailHtml = sellerNewOrderEmail({
            sellerName: data.name,
            shopName: data.shopName,
            orderId: createdOrder.id,
            items: data.items.map((i) => ({
              name: i.name,
              qty: i.quantity,
              price: Number(i.unitPrice),
            })),
            total: Number(createdOrder.total),
            deliveryTier: createdOrder.deliveryTier,
            deliveryLabel: DELIVERY_TIER_LABELS[createdOrder.deliveryTier as keyof typeof DELIVERY_TIER_LABELS] || createdOrder.deliveryTier,
          });

          sendEmail({
            to: sellerUser.email,
            subject: `New Order for ${data.shopName} — ${createdOrder.id}`,
            html: sellerEmailHtml,
          }).catch((err) => console.error("[Email] Seller notification failed:", err));
        }
      }
    }

    return NextResponse.json(serializeJson({ order: createdOrder }), {
      status: 201,
    });
  } catch (error) {
    if (error instanceof Error) {
      if (error.message.startsWith("OUT_OF_STOCK:")) {
        return NextResponse.json(
          { error: `Sorry, ${error.message.split(":")[1]} does not have enough stock.` },
          { status: 409 }
        );
      }
      if (error.message === "PRODUCT_UNAVAILABLE") {
        return NextResponse.json(
          { error: "One of the selected bags is no longer available." },
          { status: 409 }
        );
      }
      if (error.message.startsWith("TIER_NOT_ALLOWED:")) {
        return NextResponse.json(
          { error: error.message.slice("TIER_NOT_ALLOWED:".length) },
          { status: 422 }
        );
      }
      if (error.message === "INVALID_QTY") {
        return NextResponse.json(
          { error: "Order quantities must be positive whole numbers." },
          { status: 422 }
        );
      }
    }
    console.error("Order create error:", error);
    return NextResponse.json(
      { error: "Could not place order." },
      { status: 500 }
    );
  }
}
