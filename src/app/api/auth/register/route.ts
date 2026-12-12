import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { hashPassword, setSessionCookie } from "@/lib/auth";
import { checkRateLimit } from "@/lib/rate-limit";
import { isValidEmail } from "@/lib/validators";
import { sendEmail, isEmailConfigured } from "@/lib/email";
import { welcomeEmail } from "@/lib/email-templates";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const name = String(body?.name ?? "").trim();
    const email = String(body?.email ?? "").trim().toLowerCase();
    const password = String(body?.password ?? "");

    const ip =
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
    const rate = await checkRateLimit(`register:${ip}:${email}`);
    if (!rate.allowed) {
      return NextResponse.json(
        { error: "Too many registration attempts. Please try again later." },
        {
          status: 429,
          headers: { "Retry-After": String(rate.retryAfterSeconds) },
        }
      );
    }

    if (name.length < 2 || name.length > 100) {
      return NextResponse.json(
        { error: "Enter a full name in 2–100 characters." },
        { status: 422 }
      );
    }
    if (!isValidEmail(email)) {
      return NextResponse.json(
        { error: "Enter a valid email address." },
        { status: 422 }
      );
    }
    if (password.length < 8 || password.length > 72 || password.includes("\0")) {
      return NextResponse.json(
        { error: "Password must be 8–72 characters." },
        { status: 422 }
      );
    }

    const existing = await db.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json(
        { error: "This email address is already in use." },
        { status: 409 }
      );
    }

    const passwordHash = await hashPassword(password);
    const user = await db.user.create({
      data: {
        name,
        email,
        phone: "",
        passwordHash,
        role: "Customer",
        status: "Active",
        payload: { address: "", city: "", province: "", postalCode: "" },
      },
    });

    await db.activityLog.create({
      data: {
        id: `LOG-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        actorUserId: user.id,
        actorName: user.name,
        action: "CUSTOMER_REGISTERED",
        details: "Created a Customer account.",
        loggedAt: new Date(),
        payload: {},
      },
    });

    await setSessionCookie({
      userId: Number(user.id),
      role: user.role,
      fingerprint: user.passwordHash.slice(0, 16),
    });

    // Send welcome email asynchronously
    if (isEmailConfigured()) {
      const emailHtml = welcomeEmail({ name: user.name });
      sendEmail({
        to: user.email,
        subject: `Welcome to ${"BAG'Oliya"}!`,
        html: emailHtml,
      }).catch((err) => console.error("[Email] Welcome email failed:", err));
    }

    return NextResponse.json(
      {
        user: {
          id: Number(user.id),
          name: user.name,
          email: user.email,
          role: user.role,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Registration error:", error);
    return NextResponse.json(
      { error: "Could not create account." },
      { status: 500 }
    );
  }
}
