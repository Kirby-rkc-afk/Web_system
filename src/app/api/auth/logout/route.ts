import { NextResponse } from "next/server";
import { clearSessionCookie, getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";

export async function POST() {
  const actor = await getCurrentUser();
  if (actor) {
    await db.activityLog.create({
      data: {
        id: `LOG-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        actorUserId: actor.id,
        actorName: actor.name,
        action: "LOGOUT",
        details: "Signed out.",
        loggedAt: new Date(),
        payload: {},
      },
    });
  }
  await clearSessionCookie();
  return NextResponse.json({ ok: true });
}
