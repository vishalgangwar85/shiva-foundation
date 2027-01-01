import { randomBytes } from "node:crypto";
import { promises as fs } from "node:fs";
import path from "node:path";

export type Division = "tech" | "realestate" | "ngo" | "seminar";
export type InquiryStatus = "new" | "reviewed" | "scheduled" | "closed";

export const VALID_DIVISIONS: readonly Division[] = [
  "tech",
  "realestate",
  "ngo",
  "seminar",
];

export const VALID_STATUSES: readonly InquiryStatus[] = [
  "new",
  "reviewed",
  "scheduled",
  "closed",
];

export const LIMITS = {
  nameMin: 2,
  nameMax: 120,
  contactMin: 3,
  contactMax: 160,
  detailsMin: 5,
  detailsMax: 2000,
} as const;

export interface Inquiry {
  id: string;
  division: Division;
  name: string;
  contact: string;
  details: string;
  status: InquiryStatus;
  createdAt: string;
}

export interface CreateInquiryInput {
  division: Division;
  name: string;
  contact: string;
  details: string;
}

export function isValidDivision(value: unknown): value is Division {
  return typeof value === "string" && VALID_DIVISIONS.includes(value as Division);
}

export function isValidStatus(value: unknown): value is InquiryStatus {
  return typeof value === "string" && VALID_STATUSES.includes(value as InquiryStatus);
}

export function validateCreateInquiryInput(
  body: unknown
): { ok: true; data: CreateInquiryInput } | { ok: false; error: string } {
  if (!body || typeof body !== "object") {
    return { ok: false, error: "Invalid request payload." };
  }
  const raw = body as Record<string, unknown>;
  const division = raw.division;
  const name = typeof raw.name === "string" ? raw.name.trim() : "";
  const contact = typeof raw.contact === "string" ? raw.contact.trim() : "";
  const details = typeof raw.details === "string" ? raw.details.trim() : "";

  if (!isValidDivision(division)) {
    return { ok: false, error: "Invalid division selected." };
  }
  if (
    name.length < LIMITS.nameMin ||
    contact.length < LIMITS.contactMin ||
    details.length < LIMITS.detailsMin
  ) {
    return {
      ok: false,
      error: "Please fill in your name, contact, and inquiry details.",
    };
  }
  if (
    name.length > LIMITS.nameMax ||
    contact.length > LIMITS.contactMax ||
    details.length > LIMITS.detailsMax
  ) {
    return {
      ok: false,
      error: "One or more fields exceed the maximum allowed length.",
    };
  }

  return { ok: true, data: { division, name, contact, details } };
}

function getDataFile(): string {
  return (
    process.env.INQUIRIES_DATA_FILE ||
    path.join(process.cwd(), "data", "inquiries.json")
  );
}

// Serialize concurrent read-modify-write cycles within the same process.
let writeQueue: Promise<void> = Promise.resolve();

function withWriteLock<T>(fn: () => Promise<T>): Promise<T> {
  const result = writeQueue.then(fn, fn);
  writeQueue = result.then(
    () => undefined,
    () => undefined
  );
  return result;
}

async function readStore(): Promise<Inquiry[]> {
  const dataFile = getDataFile();
  try {
    const raw = await fs.readFile(/*turbopackIgnore: true*/ dataFile, "utf8");
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      throw new Error("Inquiry store is not a JSON array.");
    }
    return parsed as Inquiry[];
  } catch (err) {
    if ((err as NodeJS.ErrnoException)?.code === "ENOENT") {
      return [];
    }
    throw err;
  }
}

async function saveStore(items: Inquiry[]): Promise<void> {
  const dataFile = getDataFile();
  const dataDir = path.dirname(dataFile);
  await fs.mkdir(dataDir, { recursive: true });
  const tempFile = `${dataFile}.${process.pid}.${randomBytes(4).toString("hex")}.tmp`;
  try {
    await fs.writeFile(tempFile, JSON.stringify(items, null, 2), "utf8");
    await fs.rename(tempFile, dataFile);
  } catch (err) {
    await fs.unlink(tempFile).catch(() => undefined);
    throw err;
  }
}

export function generateInquiryId(): string {
  const ts = Date.now().toString(36).toUpperCase();
  const rand = randomBytes(4).toString("hex").toUpperCase();
  return `SF-${ts}-${rand}`;
}

export async function listInquiries(division?: string): Promise<Inquiry[]> {
  const items = await readStore();
  const filtered =
    division && division !== "all"
      ? items.filter((item) => item.division === division)
      : [...items];
  return filtered.sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export async function createInquiry(
  input: CreateInquiryInput
): Promise<Inquiry> {
  return withWriteLock(async () => {
    const items = await readStore();
    const inquiry: Inquiry = {
      id: generateInquiryId(),
      division: input.division,
      name: input.name.trim(),
      contact: input.contact.trim(),
      details: input.details.trim(),
      status: "new",
      createdAt: new Date().toISOString(),
    };
    items.unshift(inquiry);
    await saveStore(items);
    return inquiry;
  });
}

export async function updateInquiryStatus(
  id: string,
  status: InquiryStatus
): Promise<Inquiry | null> {
  return withWriteLock(async () => {
    const items = await readStore();
    const idx = items.findIndex((item) => item.id === id);
    if (idx === -1) return null;
    items[idx] = { ...items[idx], status };
    await saveStore(items);
    return items[idx];
  });
}
