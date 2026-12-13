import { NextRequest, NextResponse } from "next/server";
import { sendEmail } from "@/lib/email";
import { renderContactFormEmail } from "@/lib/email-templates";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { name, email, subject, message } = body;

    if (!name || !email || !subject || !message) {
      return NextResponse.json({ error: "All fields are required" }, { status: 400 });
    }

    const emailHtml = renderContactFormEmail({ name, email, subject, message });

    await sendEmail({
      to: "support@bagoliya.com",
      subject: `[Contact Form] ${subject}`,
      html: emailHtml,
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Contact form error:", error);
    return NextResponse.json({ error: "Failed to send message" }, { status: 500 });
  }
}