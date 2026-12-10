import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

export async function POST(req: NextRequest) {
  const actor = await getCurrentUser();
  if (!actor) {
    return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  }

  try {
    const body = await req.json();
    const cart = Array.isArray(body?.cart) ? body.cart : [];
    const savedIds = Array.isArray(body?.savedIds) ? body.savedIds : [];

    if (cart.length > 100) {
      return NextResponse.json(
        { error: "Your bag can contain up to 100 different products." },
        { status: 422 }
      );
    }
    if (savedIds.length > 200) {
      return NextResponse.json(
        { error: "Your wishlist can contain up to 200 products." },
        { status: 422 }
      );
    }

    await db.$transaction(async (tx) => {
      await tx.cartItem.deleteMany({ where: { userId: actor.id } });
      await tx.wishlistItem.deleteMany({ where: { userId: actor.id } });

      for (let i = 0; i < cart.length; i++) {
        const line = cart[i];
        const qty = Number(line?.quantity ?? 0);
        const prodId = Number(line?.id ?? 0);
        if (!Number.isInteger(qty) || qty < 1 || !Number.isInteger(prodId) || prodId < 1) {
          throw new Error("INVALID_CART_ITEM");
        }
        await tx.cartItem.create({
          data: {
            userId: actor.id,
            productId: BigInt(prodId),
            quantity: qty,
            position: i,
          },
        });
      }

      const uniqueSaved: number[] = Array.from(
        new Set(
          savedIds
            .map((id: unknown) => Number(id))
            .filter((id: number) => Number.isInteger(id) && id > 0)
        )
      );
      for (let i = 0; i < uniqueSaved.length; i++) {
        await tx.wishlistItem.create({
          data: {
            userId: actor.id,
            productId: BigInt(uniqueSaved[i]),
            position: i,
          },
        });
      }
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    if (error instanceof Error && error.message === "INVALID_CART_ITEM") {
      return NextResponse.json(
        { error: "Choose a valid bag item and quantity." },
        { status: 422 }
      );
    }
    console.error("Save lists error:", error);
    return NextResponse.json(
      { error: "Could not save bag and wishlist." },
      { status: 500 }
    );
  }
}
