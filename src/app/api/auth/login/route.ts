import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import {
  setSessionCookie,
  verifyPassword,
} from "@/lib/auth";
import { checkRateLimit, resetRateLimit } from "@/lib/rate-limit";
import { isValidEmail } from "@/lib/validators";

const DUMMY_HASH =
  "$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const email = String(body?.email ?? "").trim().toLowerCase();
    const password = String(body?.password ?? "");

    const ip =
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
    const rateKey = `login:${ip}:${email}`;
    const rate = await checkRateLimit(rateKey);
    if (!rate.allowed) {
      return NextResponse.json(
        { error: "Too many login attempts. Please wait and try again." },
        {
          status: 429,
          headers: { "Retry-After": String(rate.retryAfterSeconds) },
        }
      );
    }

    if (
      !isValidEmail(email) ||
      password.length < 8 ||
      password.length > 72 ||
      password.includes("\0")
    ) {
      await verifyPassword(password || "invalid", DUMMY_HASH);
      return NextResponse.json(
        { error: "Email or password is incorrect." },
        { status: 401 }
      );
    }

    const user = await db.user.findUnique({ where: { email } });
    const valid = await verifyPassword(
      password,
      user?.passwordHash ?? DUMMY_HASH
    );

    if (!user || !valid) {
      return NextResponse.json(
        { error: "Email or password is incorrect." },
        { status: 401 }
      );
    }

    if (user.status !== "Active") {
      return NextResponse.json(
        { error: "This account is disabled. Please contact the administrator." },
        { status: 403 }
      );
    }

    await resetRateLimit(rateKey);
    await setSessionCookie({
      userId: Number(user.id),
      role: user.role,
      fingerprint: user.passwordHash.slice(0, 16),
    });

    await db.activityLog.create({
      data: {
        id: `LOG-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        actorUserId: user.id,
        actorName: user.name,
        action: "LOGIN",
        details: "Signed in.",
        loggedAt: new Date(),
        payload: {},
      },
    });

    return NextResponse.json({
      user: {
        id: Number(user.id),
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json({ error: "Sign in failed." }, { status: 500 });
  }
}
