import { NextRequest, NextResponse } from "next/server";
import { buildCorsHeaders } from "@/lib/http";

export async function OPTIONS(req: NextRequest) {
  return new NextResponse(null, {
    status: 204,
    headers: buildCorsHeaders(req.headers.get("origin"), undefined, "GET, OPTIONS"),
  });
}

export async function GET(req: NextRequest) {
  return NextResponse.json(
    {
      ok: true,
      service: "shiva-foundation-api",
      timestamp: new Date().toISOString(),
    },
    {
      headers: buildCorsHeaders(
        req.headers.get("origin"),
        undefined,
        "GET, OPTIONS"
      ),
    }
  );
}
