# Shiva Foundation — Global Group Platform

Official full-stack corporate platform for **Shiva Foundation**, uniting four core divisions under a dark-luxury digital experience:

1. **Software & Web Engineering** — Enterprise web applications, SaaS platforms, and custom digital systems.
2. **Real Estate & Advisory** — Residential, commercial, and strategic land investments.
3. **NGO & Social Welfare** — Digital Shiksha drives, youth skill aid, and community welfare.
4. **School & Youth Seminars** — Live campus workshops on AI, coding careers, entrepreneurship, and financial literacy.

---

## Features

- **Bilingual Experience (`EN` / `हिं`):** Instant English and Hindi language switching.
- **Interactive Division & Portfolio Showcase:** Filterable Software & Real Estate projects with case-study modal.
- **Smart Lead-Filtered Backend (`/api/inquiries`):** Routes inquiries by division (`tech`, `realestate`, `ngo`, `seminar`) with unique reference IDs.
- **Admin Lead Portal (`/admin`):** Passkey-protected dashboard to filter and update inquiry statuses (`new`, `reviewed`, `scheduled`, `closed`).

---

## Tech Stack

- **Framework:** Next.js (App Router) + TypeScript
- **Styling:** Tailwind CSS (Dark-Luxury Obsidian & Champagne Gold theme)
- **Backend:** Next.js Route Handlers (`/api/inquiries`, `/api/health`)

---

## Local Development

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open `http://localhost:3000` for the main site and `http://localhost:3000/admin` for the Admin Lead Portal.
