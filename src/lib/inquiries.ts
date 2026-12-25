import { promises as fs } from "fs";
import path from "path";

export type Division = "tech" | "realestate" | "ngo" | "seminar";
export type InquiryStatus = "new" | "reviewed" | "scheduled" | "closed";

export interface Inquiry {
  id: string;
  division: Division;
  name: string;
  contact: string;
  details: string;
  status: InquiryStatus;
  createdAt: string;
}

const DATA_DIR = path.join(process.cwd(), "data");
const DATA_FILE = path.join(DATA_DIR, "inquiries.json");

async function ensureStore(): Promise<Inquiry[]> {
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    const raw = await fs.readFile(DATA_FILE, "utf8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function saveStore(items: Inquiry[]): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(DATA_FILE, JSON.stringify(items, null, 2), "utf8");
}

export async function listInquiries(division?: string): Promise<Inquiry[]> {
  const items = await ensureStore();
  const filtered =
    division && division !== "all"
      ? items.filter((item) => item.division === division)
      : items;
  return filtered.sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export async function createInquiry(input: {
  division: Division;
  name: string;
  contact: string;
  details: string;
}): Promise<Inquiry> {
  const items = await ensureStore();
  const inquiry: Inquiry = {
    id: `SF-${Date.now().toString(36).toUpperCase()}-${Math.random()
      .toString(36)
      .slice(2, 6)
      .toUpperCase()}`,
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
}

export async function updateInquiryStatus(
  id: string,
  status: InquiryStatus
): Promise<Inquiry | null> {
  const items = await ensureStore();
  const idx = items.findIndex((item) => item.id === id);
  if (idx === -1) return null;
  items[idx] = { ...items[idx], status };
  await saveStore(items);
  return items[idx];
}
