import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

export async function POST(req: NextRequest) {
  const actor = await getCurrentUser();
  if (!actor) {
    return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  }

  try {
    const body = await req.json().catch(() => ({}));
    const id = body?.id ? String(body.id) : null;

    await db.userNotification.updateMany({
      where: {
        userId: actor.id,
        readAt: null,
        ...(id ? { id } : {}),
      },
      data: { readAt: new Date() },
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Notifications read error:", error);
    return NextResponse.json(
      { error: "Could not mark notifications as read." },
      { status: 500 }
    );
  }
}
