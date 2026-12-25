import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    ok: true,
    service: "shiva-foundation-api",
    timestamp: new Date().toISOString(),
  });
}
