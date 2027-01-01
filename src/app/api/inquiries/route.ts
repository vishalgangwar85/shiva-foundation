import { NextRequest, NextResponse } from "next/server";
import { buildCorsHeaders, verifyAdminKey } from "@/lib/http";
import {
  createInquiry,
  isValidDivision,
  isValidStatus,
  listInquiries,
  updateInquiryStatus,
  validateCreateInquiryInput,
} from "@/lib/inquiries";

function getHeaders(req: NextRequest) {
  return buildCorsHeaders(req.headers.get("origin"));
}

function checkAuth(req: NextRequest): NextResponse | null {
  const status = verifyAdminKey(req.headers.get("x-admin-key"));
  if (status === "unconfigured") {
    return NextResponse.json(
      { error: "Admin access is not configured on the server." },
      { status: 503, headers: getHeaders(req) }
    );
  }
  if (status === "invalid") {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401, headers: getHeaders(req) }
    );
  }
  return null;
}

export async function OPTIONS(req: NextRequest) {
  return new NextResponse(null, { status: 204, headers: getHeaders(req) });
}

export async function GET(req: NextRequest) {
  const authError = checkAuth(req);
  if (authError) return authError;

  const division = req.nextUrl.searchParams.get("division") || "all";
  if (division !== "all" && !isValidDivision(division)) {
    return NextResponse.json(
      { error: "Invalid division filter." },
      { status: 400, headers: getHeaders(req) }
    );
  }

  try {
    const inquiries = await listInquiries(division);
    return NextResponse.json({ inquiries }, { headers: getHeaders(req) });
  } catch {
    return NextResponse.json(
      { error: "Failed to load inquiries." },
      { status: 500, headers: getHeaders(req) }
    );
  }
}

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400, headers: getHeaders(req) }
    );
  }

  const validation = validateCreateInquiryInput(body);
  if (!validation.ok) {
    return NextResponse.json(
      { error: validation.error },
      { status: 400, headers: getHeaders(req) }
    );
  }

  try {
    const inquiry = await createInquiry(validation.data);
    return NextResponse.json(
      { inquiry },
      { status: 201, headers: getHeaders(req) }
    );
  } catch {
    return NextResponse.json(
      { error: "Failed to save inquiry." },
      { status: 500, headers: getHeaders(req) }
    );
  }
}

export async function PATCH(req: NextRequest) {
  const authError = checkAuth(req);
  if (authError) return authError;

  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400, headers: getHeaders(req) }
    );
  }

  const id = typeof body?.id === "string" ? body.id.trim() : "";
  const status = body?.status;

  if (!id || !isValidStatus(status)) {
    return NextResponse.json(
      { error: "Invalid inquiry ID or status." },
      { status: 400, headers: getHeaders(req) }
    );
  }

  try {
    const updated = await updateInquiryStatus(id, status);
    if (!updated) {
      return NextResponse.json(
        { error: "Inquiry not found." },
        { status: 404, headers: getHeaders(req) }
      );
    }
    return NextResponse.json({ inquiry: updated }, { headers: getHeaders(req) });
  } catch {
    return NextResponse.json(
      { error: "Failed to update inquiry." },
      { status: 500, headers: getHeaders(req) }
    );
  }
}
