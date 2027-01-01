import { test, describe } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

import { buildCorsHeaders, verifyAdminKey } from "../src/lib/http.ts";
import {
  LIMITS,
  createInquiry,
  generateInquiryId,
  isValidDivision,
  isValidStatus,
  listInquiries,
  updateInquiryStatus,
  validateCreateInquiryInput,
} from "../src/lib/inquiries.ts";

describe("verifyAdminKey", () => {
  test("fails closed when ADMIN_KEY is missing or blank", () => {
    assert.equal(verifyAdminKey("anything", undefined), "unconfigured");
    assert.equal(verifyAdminKey("anything", ""), "unconfigured");
    assert.equal(verifyAdminKey("anything", "   "), "unconfigured");
  });

  test("rejects old hardcoded fallback and invalid keys", () => {
    assert.equal(verifyAdminKey("shiva-admin-2026", "super-secret"), "invalid");
    assert.equal(verifyAdminKey("", "super-secret"), "invalid");
    assert.equal(verifyAdminKey(null, "super-secret"), "invalid");
  });

  test("accepts exact matching key", () => {
    assert.equal(verifyAdminKey("super-secret", "super-secret"), "ok");
  });
});

describe("buildCorsHeaders", () => {
  test("defaults to same-origin when ALLOWED_ORIGIN is unset", () => {
    const headers = buildCorsHeaders("https://evil.example", "");
    assert.equal(headers["Access-Control-Allow-Origin"], undefined);
    assert.equal(headers.Vary, "Origin");
  });

  test("allows wildcard only when explicitly configured", () => {
    const headers = buildCorsHeaders("https://any.example", "*");
    assert.equal(headers["Access-Control-Allow-Origin"], "*");
  });

  test("enforces comma-separated allowlist", () => {
    const allowlist = "https://one.example, https://two.example";
    assert.equal(
      buildCorsHeaders("https://two.example", allowlist)["Access-Control-Allow-Origin"],
      "https://two.example"
    );
    assert.equal(
      buildCorsHeaders("https://evil.example", allowlist)["Access-Control-Allow-Origin"],
      undefined
    );
  });
});

describe("inquiry validation", () => {
  test("validates divisions and statuses", () => {
    assert.equal(isValidDivision("tech"), true);
    assert.equal(isValidDivision("realestate"), true);
    assert.equal(isValidDivision("invalid"), false);
    assert.equal(isValidStatus("scheduled"), true);
    assert.equal(isValidStatus("unknown"), false);
  });

  test("validates inquiry payload bounds and trims fields", () => {
    const ok = validateCreateInquiryInput({
      division: "tech",
      name: "  Vishal  ",
      contact: "  vishal@example.com  ",
      details: "  Need a web platform.  ",
    });
    assert.equal(ok.ok, true);
    if (ok.ok) {
      assert.equal(ok.data.name, "Vishal");
      assert.equal(ok.data.contact, "vishal@example.com");
      assert.equal(ok.data.details, "Need a web platform.");
    }

    assert.equal(
      validateCreateInquiryInput({
        division: "tech",
        name: "A",
        contact: "123",
        details: "Hello world",
      }).ok,
      false
    );

    assert.equal(
      validateCreateInquiryInput({
        division: "tech",
        name: "Vishal",
        contact: "test@example.com",
        details: "x".repeat(LIMITS.detailsMax + 1),
      }).ok,
      false
    );
  });
});

describe("inquiry store", () => {
  test("supports atomic create, concurrent writes, list filter, and status update", async () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "shiva-test-"));
    const dataFile = path.join(tmpDir, "inquiries.json");
    const prev = process.env.INQUIRIES_DATA_FILE;
    process.env.INQUIRIES_DATA_FILE = dataFile;

    try {
      const id1 = generateInquiryId();
      const id2 = generateInquiryId();
      assert.match(id1, /^SF-[A-Z0-9]+-[A-F0-9]{8}$/);
      assert.notEqual(id1, id2);

      // Run 5 concurrent creates to verify the write lock prevents lost updates
      const created = await Promise.all(
        [0, 1, 2, 3, 4].map((i) =>
          createInquiry({
            division: i % 2 === 0 ? "tech" : "ngo",
            name: `User ${i}`,
            contact: `user${i}@example.com`,
            details: `Inquiry details number ${i}`,
          })
        )
      );

      const all = await listInquiries("all");
      assert.equal(all.length, 5);

      const techOnly = await listInquiries("tech");
      assert.equal(techOnly.length, 3);

      const updated = await updateInquiryStatus(created[0].id, "reviewed");
      assert.ok(updated);
      assert.equal(updated.status, "reviewed");

      const missing = await updateInquiryStatus("SF-NONEXISTENT", "closed");
      assert.equal(missing, null);
    } finally {
      if (prev === undefined) {
        delete process.env.INQUIRIES_DATA_FILE;
      } else {
        process.env.INQUIRIES_DATA_FILE = prev;
      }
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  test("throws on corrupt store file instead of silently wiping data", async () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "shiva-corrupt-"));
    const dataFile = path.join(tmpDir, "inquiries.json");
    fs.writeFileSync(dataFile, "{not valid json", "utf8");
    const prev = process.env.INQUIRIES_DATA_FILE;
    process.env.INQUIRIES_DATA_FILE = dataFile;

    try {
      await assert.rejects(() => listInquiries("all"));
    } finally {
      if (prev === undefined) {
        delete process.env.INQUIRIES_DATA_FILE;
      } else {
        process.env.INQUIRIES_DATA_FILE = prev;
      }
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });
});
