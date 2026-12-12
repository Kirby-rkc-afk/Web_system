import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { checkRateLimit } from "@/lib/rate-limit";
import { isValidEmail } from "@/lib/validators";
import { sendEmail, isEmailConfigured } from "@/lib/email";
import { passwordResetEmail } from "@/lib/email-templates";
import crypto from "node:crypto";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const email = String(body?.email ?? "").trim().toLowerCase();

    const ip =
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
    const rate = await checkRateLimit(`password_reset:${ip}:${email}`);
    if (!rate.allowed) {
      return NextResponse.json(
        { error: "Too many requests. Please wait and try again." },
        {
          status: 429,
          headers: { "Retry-After": String(rate.retryAfterSeconds) },
        }
      );
    }

    if (!isValidEmail(email)) {
      return NextResponse.json(
        { error: "Enter a valid email address." },
        { status: 422 }
      );
    }

    const user = await db.user.findUnique({ where: { email } });
    // Always return success to prevent email enumeration
    if (!user || user.status !== "Active") {
      return NextResponse.json({ ok: true });
    }

    // Create password recovery request
    const token = crypto.randomBytes(32).toString("hex");
    const tokenHash = crypto.createHash("sha256").update(token).digest("hex");
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

    await db.passwordRecoveryRequest.create({
      data: {
        id: `REC-${Date.now()}-${crypto.randomBytes(4).toString("hex")}`,
        userId: user.id,
        status: "Pending",
        requestedAt: new Date(),
        expiresAt,
        tokenHash,
      },
    });

    // Send reset email
    if (isEmailConfigured()) {
      const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
      const resetUrl = `${appUrl}/reset-password?token=${token}&email=${encodeURIComponent(email)}`;

      const emailHtml = passwordResetEmail({
        name: user.name,
        resetUrl,
        expiresHours: 24,
      });

      sendEmail({
        to: user.email,
        subject: `Reset Your BAG'Oliya Password`,
        html: emailHtml,
      }).catch((err) => console.error("[Email] Password reset failed:", err));
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Password reset request error:", error);
    return NextResponse.json(
      { error: "Could not process request." },
      { status: 500 }
    );
  }
}