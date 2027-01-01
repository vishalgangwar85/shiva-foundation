"use client";

import { useState } from "react";
import Link from "next/link";

type Division = "all" | "tech" | "realestate" | "ngo" | "seminar";
type InquiryStatus = "new" | "reviewed" | "scheduled" | "closed";

interface Inquiry {
  id: string;
  division: "tech" | "realestate" | "ngo" | "seminar";
  name: string;
  contact: string;
  details: string;
  status: InquiryStatus;
  createdAt: string;
}

export default function AdminPortalPage() {
  const [adminKey, setAdminKey] = useState("");
  const [authenticated, setAuthenticated] = useState(false);
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [filter, setFilter] = useState<Division>("all");
  const [loading, setLoading] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [error, setError] = useState("");

  const apiBase = process.env.NEXT_PUBLIC_API_URL || "";

  async function loadInquiries(div: Division = filter) {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(
        `${apiBase}/api/inquiries?division=${encodeURIComponent(div)}`,
        {
          headers: { "x-admin-key": adminKey },
        }
      );
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Invalid admin passkey.");
        setAuthenticated(false);
      } else {
        setInquiries(data.inquiries || []);
        setAuthenticated(true);
      }
    } catch {
      setError("Failed to connect to backend API.");
    } finally {
      setLoading(false);
    }
  }

  async function updateStatus(id: string, status: InquiryStatus) {
    setUpdatingId(id);
    setError("");
    try {
      const res = await fetch(`${apiBase}/api/inquiries`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          "x-admin-key": adminKey,
        },
        body: JSON.stringify({ id, status }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Failed to update inquiry status.");
        return;
      }
      setInquiries((prev) =>
        prev.map((item) => (item.id === id ? { ...item, status } : item))
      );
    } catch {
      setError("Network error while updating inquiry status.");
    } finally {
      setUpdatingId(null);
    }
  }

  function handleSignOut() {
    setAuthenticated(false);
    setAdminKey("");
    setInquiries([]);
    setFilter("all");
    setError("");
  }

  return (
    <div className="min-h-screen bg-[#080b10] text-[#f3f4f6]">
      <header className="border-b border-white/10 bg-[#080b10]/90">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-md border border-[#d4af37]/50 bg-[#0f141d] flex items-center justify-center">
              <span className="font-display text-xs font-bold text-[#d4af37]">
                SF
              </span>
            </div>
            <span className="text-sm font-semibold uppercase tracking-wider text-white">
              Shiva Foundation • Admin Portal
            </span>
          </div>
          <div className="flex items-center gap-4">
            {authenticated && (
              <button
                type="button"
                onClick={handleSignOut}
                className="text-xs font-semibold uppercase tracking-wider text-[#9ca3af] hover:text-white"
              >
                Sign Out
              </button>
            )}
            <Link
              href="/"
              className="text-xs font-semibold uppercase tracking-wider text-[#d4af37] hover:text-[#e6c96c]"
            >
              &larr; Back to Website
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
        {!authenticated ? (
          <div className="max-w-md mx-auto luxury-card rounded-xl p-6 sm:p-8 mt-10">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#d4af37] mb-2">
              Restricted Access
            </p>
            <h1 className="font-display text-2xl text-white mb-3">
              Admin Lead Desk
            </h1>
            <p className="text-xs text-[#9ca3af] mb-5">
              Enter your Admin Passkey to view Software, Real Estate, NGO, and
              School Seminar inquiries.
            </p>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                loadInquiries("all");
              }}
              className="space-y-4"
            >
              <div>
                <label htmlFor="admin-passkey" className="sr-only">
                  Admin Passkey
                </label>
                <input
                  id="admin-passkey"
                  type="password"
                  value={adminKey}
                  onChange={(e) => setAdminKey(e.target.value)}
                  placeholder="Admin Passkey"
                  required
                  className="w-full px-3.5 py-2.5 rounded-md bg-[#080b10] border border-white/10 text-sm text-white focus:outline-none focus:border-[#d4af37]"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 rounded-md text-xs font-semibold uppercase tracking-wider gold-btn"
              >
                {loading ? "Verifying..." : "Unlock Portal"}
              </button>
            </form>
            {error && (
              <p role="alert" className="mt-4 text-xs text-red-400">
                {error}
              </p>
            )}
          </div>
        ) : (
          <div className="space-y-6">
            {error && (
              <div
                role="alert"
                className="rounded-lg border border-red-500/40 bg-red-950/30 px-4 py-3 text-xs text-red-300"
              >
                {error}
              </div>
            )}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h1 className="font-display text-2xl sm:text-3xl text-white">
                  Incoming Inquiries ({inquiries.length})
                </h1>
                <p className="text-xs text-[#9ca3af] mt-1">
                  Manage leads across Software, Real Estate, NGO, and School
                  Seminars.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {(
                  [
                    ["all", "All"],
                    ["tech", "Tech"],
                    ["realestate", "Real Estate"],
                    ["ngo", "NGO"],
                    ["seminar", "Seminars"],
                  ] as [Division, string][]
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => {
                      setFilter(key);
                      loadInquiries(key);
                    }}
                    className={`px-3 py-1.5 rounded-md border border-white/10 text-xs font-semibold uppercase tracking-wider ${
                      filter === key ? "tab-active" : "text-[#9ca3af]"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {inquiries.length === 0 ? (
              <div className="luxury-card rounded-xl p-10 text-center text-sm text-[#9ca3af]">
                No inquiries found for this filter yet. Submit one from the main
                website to see it here!
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4">
                {inquiries.map((item) => (
                  <div
                    key={item.id}
                    className="luxury-card rounded-xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
                  >
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2 text-[11px] uppercase tracking-wider">
                        <span className="text-[#d4af37] font-semibold">
                          {item.division}
                        </span>
                        <span className="text-gray-500">•</span>
                        <span className="text-gray-400 font-mono">
                          {item.id}
                        </span>
                        <span className="text-gray-500">•</span>
                        <span className="text-gray-400">
                          {new Date(item.createdAt).toLocaleString()}
                        </span>
                      </div>
                      <div className="text-sm font-semibold text-white">
                        {item.name}{" "}
                        <span className="text-xs font-normal text-[#9ca3af]">
                          ({item.contact})
                        </span>
                      </div>
                      <p className="text-xs text-gray-300 leading-relaxed">
                        {item.details}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <select
                        aria-label={`Status for inquiry ${item.id}`}
                        disabled={updatingId === item.id}
                        value={item.status}
                        onChange={(e) =>
                          updateStatus(item.id, e.target.value as InquiryStatus)
                        }
                        className="px-3 py-1.5 rounded-md bg-[#080b10] border border-white/15 text-xs text-white focus:outline-none focus:border-[#d4af37] disabled:opacity-50"
                      >
                        <option value="new">New</option>
                        <option value="reviewed">Reviewed</option>
                        <option value="scheduled">Scheduled</option>
                        <option value="closed">Closed</option>
                      </select>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
