import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET() {
  try {
    await db.$queryRaw`SELECT 1`;
    return NextResponse.json(
      { ready: true, runtime: "vercel-nextjs", database: "postgresql" },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    console.error("Healthcheck failed:", error);
    return NextResponse.json(
      { ready: false, error: "Database unavailable" },
      { status: 503, headers: { "Cache-Control": "no-store" } }
    );
  }
}
