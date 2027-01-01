import { timingSafeEqual, createHash } from "node:crypto";

/**
 * Returns CORS headers for API responses.
 * Supports "*" or a comma-separated allowlist in ALLOWED_ORIGIN.
 * When ALLOWED_ORIGIN is unset, defaults to same-origin (no wildcard header).
 */
export function buildCorsHeaders(
  requestOrigin: string | null,
  allowedOriginEnv: string | undefined = process.env.ALLOWED_ORIGIN,
  methods = "GET, POST, PATCH, OPTIONS"
): Record<string, string> {
  const headers: Record<string, string> = {
    "Access-Control-Allow-Methods": methods,
    "Access-Control-Allow-Headers": "Content-Type, x-admin-key",
    Vary: "Origin",
  };

  const configured = (allowedOriginEnv ?? "").trim();
  if (!configured) {
    return headers;
  }

  if (configured === "*") {
    headers["Access-Control-Allow-Origin"] = "*";
    return headers;
  }

  const allowlist = configured
    .split(",")
    .map((entry) => entry.trim())
    .filter(Boolean);

  if (requestOrigin && allowlist.includes(requestOrigin)) {
    headers["Access-Control-Allow-Origin"] = requestOrigin;
  } else if (allowlist.length === 1 && !requestOrigin) {
    headers["Access-Control-Allow-Origin"] = allowlist[0];
  }

  return headers;
}

/**
 * Constant-time admin key verification using SHA-256 digests so comparison
 * does not leak key length or prefix via timing.
 * Always fails closed when expected key is missing or blank.
 */
export function verifyAdminKey(
  provided: string | null | undefined,
  expected: string | undefined = process.env.ADMIN_KEY
): "ok" | "unconfigured" | "invalid" {
  const expectedKey = (expected ?? "").trim();
  if (!expectedKey) {
    return "unconfigured";
  }

  const providedKey = typeof provided === "string" ? provided : "";
  if (!providedKey) {
    return "invalid";
  }

  const a = createHash("sha256").update(providedKey, "utf8").digest();
  const b = createHash("sha256").update(expectedKey, "utf8").digest();
  return timingSafeEqual(a, b) ? "ok" : "invalid";
}
