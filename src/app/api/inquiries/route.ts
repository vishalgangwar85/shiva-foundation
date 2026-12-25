import { NextRequest, NextResponse } from "next/server";
import {
  createInquiry,
  listInquiries,
  updateInquiryStatus,
  type Division,
  type InquiryStatus,
} from "@/lib/inquiries";

const VALID_DIVISIONS: Division[] = ["tech", "realestate", "ngo", "seminar"];
const VALID_STATUSES: InquiryStatus[] = [
  "new",
  "reviewed",
  "scheduled",
  "closed",
];

function corsHeaders() {
  const origin = process.env.ALLOWED_ORIGIN || "*";
  return {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Methods": "GET, POST, PATCH, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, x-admin-key",
  };
}

function isAuthorized(req: NextRequest): boolean {
  const expected = process.env.ADMIN_KEY || "shiva-admin-2026";
  const provided = req.headers.get("x-admin-key") || "";
  return provided === expected;
}

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: corsHeaders() });
}

export async function GET(req: NextRequest) {
  if (!isAuthorized(req)) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401, headers: corsHeaders() }
    );
  }
  const division = req.nextUrl.searchParams.get("division") || "all";
  const inquiries = await listInquiries(division);
  return NextResponse.json({ inquiries }, { headers: corsHeaders() });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const division = body?.division as Division;
    const name = typeof body?.name === "string" ? body.name.trim() : "";
    const contact = typeof body?.contact === "string" ? body.contact.trim() : "";
    const details = typeof body?.details === "string" ? body.details.trim() : "";

    if (!VALID_DIVISIONS.includes(division)) {
      return NextResponse.json(
        { error: "Invalid division selected." },
        { status: 400, headers: corsHeaders() }
      );
    }
    if (name.length < 2 || contact.length < 3 || details.length < 5) {
      return NextResponse.json(
        { error: "Please fill in your name, contact, and inquiry details." },
        { status: 400, headers: corsHeaders() }
      );
    }

    const inquiry = await createInquiry({ division, name, contact, details });
    return NextResponse.json({ inquiry }, { status: 201, headers: corsHeaders() });
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400, headers: corsHeaders() }
    );
  }
}

export async function PATCH(req: NextRequest) {
  if (!isAuthorized(req)) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401, headers: corsHeaders() }
    );
  }
  try {
    const body = await req.json();
    const id = typeof body?.id === "string" ? body.id : "";
    const status = body?.status as InquiryStatus;

    if (!id || !VALID_STATUSES.includes(status)) {
      return NextResponse.json(
        { error: "Invalid inquiry ID or status." },
        { status: 400, headers: corsHeaders() }
      );
    }

    const updated = await updateInquiryStatus(id, status);
    if (!updated) {
      return NextResponse.json(
        { error: "Inquiry not found." },
        { status: 404, headers: corsHeaders() }
      );
    }
    return NextResponse.json({ inquiry: updated }, { headers: corsHeaders() });
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400, headers: corsHeaders() }
    );
  }
}
