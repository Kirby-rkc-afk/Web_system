import { NextRequest, NextResponse } from "next/server";
import { db, serializeJson } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

export async function POST(req: NextRequest) {
  const actor = await getCurrentUser();
  if (!actor) {
    return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  }

  try {
    const body = await req.json();
    const productId = BigInt(Number(body?.productId ?? 0));
    const rating = Number(body?.rating ?? 0);
    const comment = String(body?.comment ?? "").trim();

    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return NextResponse.json(
        { error: "Rating must be between 1 and 5." },
        { status: 422 }
      );
    }
    if (comment.length < 3 || comment.length > 1000) {
      return NextResponse.json(
        { error: "Review comment must be 3–1000 characters." },
        { status: 422 }
      );
    }

    // Verified purchase check
    const delivered = await db.orderItem.findFirst({
      where: {
        productId,
        status: "Delivered",
        order: { customerId: actor.id },
      },
    });
    if (!delivered) {
      return NextResponse.json(
        { error: "Only verified delivered purchases can be reviewed." },
        { status: 403 }
      );
    }

    const now = new Date();
    const review = await db.review.upsert({
      where: {
        customerId_productId: {
          customerId: actor.id,
          productId,
        },
      },
      update: { rating, comment, updatedAt: now },
      create: {
        id: `REV-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        productId,
        customerId: actor.id,
        authorName: actor.name,
        rating,
        comment,
        createdAt: now,
        updatedAt: now,
      },
    });

    return NextResponse.json(serializeJson({ review }), { status: 201 });
  } catch (error) {
    console.error("Review error:", error);
    return NextResponse.json(
      { error: "Could not submit review." },
      { status: 500 }
    );
  }
}
