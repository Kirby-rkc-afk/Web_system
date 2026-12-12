import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { hashPassword } from "@/lib/auth";
import { checkRateLimit } from "@/lib/rate-limit";
import { isValidEmail } from "@/lib/validators";
import { sendEmail, isEmailConfigured } from "@/lib/email";
import { passwordChangedEmail } from "@/lib/email-templates";
import crypto from "node:crypto";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const email = String(body?.email ?? "").trim().toLowerCase();
    const token = String(body?.token ?? "").trim();
    const password = String(body?.password ?? "");

    const ip =
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
    const rate = await checkRateLimit(`password_reset_confirm:${ip}:${email}`);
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

    if (password.length < 8 || password.length > 72 || password.includes("\0")) {
      return NextResponse.json(
        { error: "Password must be 8–72 characters." },
        { status: 422 }
      );
    }

    if (!token || token.length !== 64) {
      return NextResponse.json(
        { error: "Invalid or expired reset link." },
        { status: 400 }
      );
    }

    const tokenHash = crypto.createHash("sha256").update(token).digest("hex");

    const recovery = await db.passwordRecoveryRequest.findUnique({
      where: { tokenHash },
      include: { user: true },
    });

    if (!recovery || recovery.user.email.toLowerCase() !== email) {
      return NextResponse.json(
        { error: "Invalid or expired reset link." },
        { status: 400 }
      );
    }

    if (recovery.status !== "Pending") {
      return NextResponse.json(
        { error: "This reset link has already been used." },
        { status: 400 }
      );
    }

    if (recovery.expiresAt && recovery.expiresAt < new Date()) {
      return NextResponse.json(
        { error: "This reset link has expired." },
        { status: 400 }
      );
    }

    const passwordHash = await hashPassword(password);

    await db.$transaction(async (tx) => {
      await tx.user.update({
        where: { id: recovery.userId },
        data: { passwordHash },
      });

      await tx.passwordRecoveryRequest.update({
        where: { id: recovery.id },
        data: {
          status: "Used",
          usedAt: new Date(),
        },
      });

      await tx.activityLog.create({
        data: {
          id: `LOG-${Date.now()}-${crypto.randomBytes(4).toString("hex")}`,
          actorUserId: recovery.userId,
          actorName: recovery.user.name,
          action: "PASSWORD_RESET",
          details: "Reset password via email link.",
          loggedAt: new Date(),
          payload: {},
        },
      });
    });

    // Send confirmation email
    if (isEmailConfigured()) {
      const emailHtml = passwordChangedEmail({ name: recovery.user.name });
      sendEmail({
        to: recovery.user.email,
        subject: "Your BAG'Oliya Password Was Changed",
        html: emailHtml,
      }).catch((err) => console.error("[Email] Password changed confirmation failed:", err));
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Password reset confirm error:", error);
    return NextResponse.json(
      { error: "Could not reset password." },
      { status: 500 }
    );
  }
}