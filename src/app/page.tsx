"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";

type Lang = "en" | "hi";
type VentureKey = "tech" | "realestate" | "ngo" | "seminars";
type Division = "tech" | "realestate" | "ngo" | "seminar";
type ShowcaseFilter = "all" | "tech" | "realestate";

interface ShowcaseItem {
  id: string;
  category: "tech" | "realestate";
  tag: string;
  title: string;
  summary: string;
  stack: string;
  outcome: string;
}

const I18N: Record<Lang, Record<string, string>> = {
  en: {
    nav_ventures: "Ventures",
    nav_showcase: "Projects",
    nav_seminars: "Seminars",
    nav_ngo: "NGO",
    nav_trust: "Voices",
    nav_contact: "Contact",
    nav_cta: "Invite / Inquire",
    hero_eyebrow: "Multinational Enterprise & Social Impact Group",
    hero_title:
      "Building Digital Futures, Landmark Spaces & Empowered Youth.",
    hero_sub:
      "Shiva Foundation unites enterprise software engineering, strategic real estate development, grassroots NGO initiatives, and interactive school seminars under one global vision.",
    hero_btn_1: "Explore Our Work",
    hero_btn_2: "Invite for School Seminar",
    ventures_eyebrow: "Core Verticals",
    ventures_title: "Four Pillars. One Standard of Excellence.",
    ventures_sub:
      "Select a division below to inspect our capabilities, recent milestones, and how you can partner with Shiva Foundation.",
    showcase_eyebrow: "Featured Work",
    showcase_title: "Selected Software & Real Estate Portfolio",
    sem_eyebrow: "Seminars & Youth Outreach",
    sem_title:
      "Inspiring the Next Generation in Classrooms & Auditoriums.",
    sem_sub:
      "Beyond boardrooms and codebases, Shiva Foundation actively visits schools and colleges to conduct high-energy seminars—bridging the gap between classroom theory and real-world technology, entrepreneurship, and financial literacy.",
    ngo_eyebrow: "Social Welfare Arm",
    ngo_title: "Shiva Foundation NGO Initiatives",
  },
  hi: {
    nav_ventures: "शाखाएँ",
    nav_showcase: "प्रोजेक्ट्स",
    nav_seminars: "सेमिनार",
    nav_ngo: "एनजीओ",
    nav_trust: "रिव्यू",
    nav_contact: "संपर्क",
    nav_cta: "इनवाइट / पूछताछ",
    hero_eyebrow: "मल्टीनेशनल एंटरप्राइज और सोशल इम्पैक्ट ग्रुप",
    hero_title:
      "टेक्नोलॉजी, आधुनिक रियल एस्टेट और सशक्त युवा भविष्य का निर्माण।",
    hero_sub:
      "Shiva Foundation सॉफ्टवेयर और वेबसाइट इंजीनियरिंग, रियल एस्टेट डेवलपमेंट, NGO समाज सेवा और स्कूल सेमिनार्स को एक ग्लोबल विज़न के नीचे जोड़ता है।",
    hero_btn_1: "हमारे प्रोजेक्ट्स देखें",
    hero_btn_2: "स्कूल सेमिनार के लिए बुलाएँ",
    ventures_eyebrow: "मुख्य शाखाएँ",
    ventures_title: "चार मज़बूत स्तंभ। एक ही विश्वसनीय पहचान।",
    ventures_sub:
      "हमारी सेवाओं और पार्टनरशिप के विकल्प देखने के लिए नीचे किसी भी सेक्शन को चुनें।",
    showcase_eyebrow: "प्रमुख कार्य",
    showcase_title: "सॉफ्टवेयर और रियल एस्टेट पोर्टफोलियो",
    sem_eyebrow: "स्कूल सेमिनार और यूथ आउटरीच",
    sem_title: "स्कूलों और कॉलेजों में नई पीढ़ी को सही दिशा।",
    sem_sub:
      "ऑफिस और कोडिंग से आगे बढ़कर, Shiva Foundation स्कूलों और कॉलेजों में जाकर AI, करियर, एंटरप्रेन्योरशिप और फाइनेंशियल लिटरेसी पर लाइव सेमिनार कंडक्ट करता है।",
    ngo_eyebrow: "समाज सेवा",
    ngo_title: "Shiva Foundation NGO पहल",
  },
};

const VENTURES: Record<
  VentureKey,
  {
    badge: string;
    title: string;
    desc: string;
    points: string[];
    ctaText: string;
    inquiryKey: Division;
    metricLabel: string;
    metricVal: string;
  }
> = {
  tech: {
    badge: "01 / Technology & Digital Engineering",
    title: "Enterprise Software & High-Impact Websites",
    desc: "We architect scalable web applications, custom business software, SaaS platforms, and modern digital experiences engineered for speed, security, and global growth.",
    points: [
      "Custom Web Applications & Corporate Portals",
      "Full-Stack Enterprise Software & Cloud Architecture",
      "UI/UX Design Systems & Performance Optimization",
    ],
    ctaText: "Discuss a Tech Project",
    inquiryKey: "tech",
    metricLabel: "Typical Delivery",
    metricVal: "4–8 Weeks",
  },
  realestate: {
    badge: "02 / Real Estate & Infrastructure",
    title: "Strategic Properties & Landmark Developments",
    desc: "From residential communities to commercial hubs and high-yield land investments, we deliver transparent real estate advisory and end-to-end project execution.",
    points: [
      "Residential & Commercial Property Advisory",
      "High-Growth Real Estate Portfolio Management",
      "Turnkey Project Development & Legal Due Diligence",
    ],
    ctaText: "Book a Property Consultation",
    inquiryKey: "realestate",
    metricLabel: "Client Trust",
    metricVal: "100% Verified",
  },
  ngo: {
    badge: "03 / Social Welfare & NGO",
    title: "Grassroots Impact & Community Upliftment",
    desc: "Our non-profit arm channels corporate strength into real social change—supporting underprivileged education, digital literacy drives, and community welfare programs.",
    points: [
      "Student Scholarships & Learning Resource Drives",
      "Digital Empowerment for Rural & Urban Youth",
      "CSR Partnerships & Transparent Impact Reporting",
    ],
    ctaText: "Partner With Our NGO",
    inquiryKey: "ngo",
    metricLabel: "Mission Focus",
    metricVal: "Zero-Friction Aid",
  },
  seminars: {
    badge: "04 / School Seminars & Mentorship",
    title: "Live Workshops That Transform Student Mindsets",
    desc: "We actively visit schools and campuses to conduct interactive seminars and also participate in leadership summits—equipping students with clarity on AI, careers, and entrepreneurship.",
    points: [
      "On-Campus Seminars for Classes 8–12 & Colleges",
      "Practical Career & Tech Awareness Sessions",
      "Interactive Q&A, Mentorship & Event Participation",
    ],
    ctaText: "Invite to Your School",
    inquiryKey: "seminar",
    metricLabel: "Reach",
    metricVal: "100+ Campuses",
  },
};

const SHOWCASE_ITEMS: ShowcaseItem[] = [
  {
    id: "erp",
    category: "tech",
    tag: "Software & SaaS",
    title: "Enterprise Operations & CRM Suite",
    summary:
      "End-to-end cloud dashboard for multi-branch sales, billing, and automated client reporting.",
    stack: "Next.js • Cloud API • Role-Based Security",
    outcome: "Reduced manual reporting time by 65% for 40+ team members.",
  },
  {
    id: "skyline",
    category: "realestate",
    tag: "Commercial Real Estate",
    title: "Shiva Business Towers Advisory",
    summary:
      "Prime commercial office spaces and retail frontage structured for long-term corporate leases.",
    stack: "Commercial • High-Yield Lease • Verified Title",
    outcome: "94% occupancy achieved within 6 months of launch.",
  },
  {
    id: "edutech",
    category: "tech",
    tag: "Web Platform",
    title: "Campus & Seminar Portal",
    summary:
      "Interactive web platform enabling schools to schedule workshops and download student career guides.",
    stack: "Web App • Automated Scheduling • Analytics",
    outcome: "Streamlined outreach across 100+ partner schools.",
  },
  {
    id: "residency",
    category: "realestate",
    tag: "Residential Luxury",
    title: "The Crown Residences",
    summary:
      "Gated residential community featuring modern architecture, green corridors, and smart-home readiness.",
    stack: "Residential • Smart Living • Clear RERA Docs",
    outcome: "Delivered ahead of schedule with 100% buyer satisfaction.",
  },
  {
    id: "propnexus",
    category: "tech",
    tag: "PropTech Platform",
    title: "Digital Real Estate Marketplace",
    summary:
      "High-speed property discovery web app with interactive filtering, virtual tours, and lead routing.",
    stack: "React • Real-Time Search • Lead Automation",
    outcome: "3x faster inquiry conversion for property consultants.",
  },
  {
    id: "landbank",
    category: "realestate",
    tag: "Strategic Land",
    title: "Growth Corridor Land Investments",
    summary:
      "Curated highway-facing and industrial-corridor land parcels vetted for multi-year appreciation.",
    stack: "Land Advisory • Legal Due Diligence • ROI Focus",
    outcome: "Trusted by 60+ institutional and family-office buyers.",
  },
];

const INQUIRY_META: Record<
  Division,
  { label: string; placeholder: string; note: string }
> = {
  tech: {
    label: "Project Requirements (Software / Website)",
    placeholder:
      "Tell us about the software, web platform, or timeline you have in mind...",
    note: "Direct routing to Shiva Foundation Tech Division.",
  },
  realestate: {
    label: "Property Interest / Investment Goal",
    placeholder:
      "Specify location preference, residential/commercial requirement, or investment budget...",
    note: "Direct routing to Shiva Foundation Real Estate Advisory.",
  },
  ngo: {
    label: "NGO Collaboration / CSR / Volunteer Note",
    placeholder:
      "Share how you would like to collaborate, volunteer, or support a community drive...",
    note: "Direct routing to Shiva Foundation Social Impact Team.",
  },
  seminar: {
    label: "School / Institution Name & Preferred Dates",
    placeholder:
      "Share your school/college name, city, student batch size, and preferred seminar topic...",
    note: "Direct routing to Shiva Foundation Seminar & Outreach Desk.",
  },
};

export default function HomePage() {
  const [lang, setLang] = useState<Lang>("en");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeVenture, setActiveVenture] = useState<VentureKey>("tech");
  const [showcaseFilter, setShowcaseFilter] = useState<ShowcaseFilter>("all");
  const [modalItem, setModalItem] = useState<ShowcaseItem | null>(null);

  const [division, setDivision] = useState<Division>("tech");
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [details, setDetails] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [submittedId, setSubmittedId] = useState("");

  const [counts, setCounts] = useState([0, 0, 0, 0]);
  const impactRef = useRef<HTMLElement | null>(null);
  const hasCounted = useRef(false);

  useEffect(() => {
    const el = impactRef.current;
    if (!el) return;
    const targets = [50, 120, 100, 15000];
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting) && !hasCounted.current) {
          hasCounted.current = true;
          const duration = 900;
          const start = performance.now();
          const step = (now: number) => {
            const p = Math.min((now - start) / duration, 1);
            setCounts(targets.map((t) => Math.floor(p * t)));
            if (p < 1) requestAnimationFrame(step);
            else setCounts(targets);
          };
          requestAnimationFrame(step);
        }
      },
      { threshold: 0.25 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const t = I18N[lang];
  const currentVenture = VENTURES[activeVenture];
  const filteredShowcase =
    showcaseFilter === "all"
      ? SHOWCASE_ITEMS
      : SHOWCASE_ITEMS.filter((i) => i.category === showcaseFilter);
  const currentMeta = INQUIRY_META[division];

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setSubmitError("");
    setSubmittedId("");
    try {
      const apiBase = process.env.NEXT_PUBLIC_API_URL || "";
      const res = await fetch(`${apiBase}/api/inquiries`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ division, name, contact, details }),
      });
      const data = await res.json();
      if (!res.ok) {
        setSubmitError(data.error || "Unable to submit request.");
      } else {
        setSubmittedId(data.inquiry?.id || "SUBMITTED");
        setName("");
        setContact("");
        setDetails("");
      }
    } catch {
      setSubmitError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-50 backdrop-blur-md bg-[#080b10]/85 border-b border-white/10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <a href="#top" className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-lg border border-[#d4af37]/50 bg-[#0f141d] flex items-center justify-center shrink-0">
              <span className="font-display text-sm font-bold tracking-wider text-[#d4af37]">
                SF
              </span>
            </div>
            <div className="leading-tight truncate">
              <div className="text-sm font-semibold tracking-wide text-white uppercase">
                Shiva Foundation
              </div>
              <div className="text-[11px] tracking-widest text-[#9ca3af] uppercase">
                Global Group
              </div>
            </div>
          </a>

          <nav className="hidden lg:flex items-center gap-6 text-xs font-medium tracking-wide uppercase text-[#9ca3af]">
            <a href="#ventures" className="hover:text-[#d4af37] transition-colors">
              {t.nav_ventures}
            </a>
            <a href="#showcase" className="hover:text-[#d4af37] transition-colors">
              {t.nav_showcase}
            </a>
            <a href="#seminars" className="hover:text-[#d4af37] transition-colors">
              {t.nav_seminars}
            </a>
            <a href="#ngo" className="hover:text-[#d4af37] transition-colors">
              {t.nav_ngo}
            </a>
            <a
              href="#testimonials"
              className="hover:text-[#d4af37] transition-colors"
            >
              {t.nav_trust}
            </a>
            <a href="#contact" className="hover:text-[#d4af37] transition-colors">
              {t.nav_contact}
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <div className="inline-flex rounded-md border border-white/10 bg-[#0f141d] p-0.5 text-[11px] font-semibold">
              <button
                type="button"
                onClick={() => setLang("en")}
                className={`px-2.5 py-1 rounded transition-colors ${
                  lang === "en"
                    ? "text-[#080b10] bg-[#d4af37]"
                    : "text-[#9ca3af] hover:text-white"
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setLang("hi")}
                className={`px-2.5 py-1 rounded transition-colors ${
                  lang === "hi"
                    ? "text-[#080b10] bg-[#d4af37]"
                    : "text-[#9ca3af] hover:text-white"
                }`}
              >
                हिं
              </button>
            </div>

            <a
              href="#contact"
              onClick={() => setDivision("seminar")}
              className="hidden sm:inline-flex items-center px-4 py-2 rounded-md text-xs font-semibold tracking-wide uppercase gold-btn"
            >
              {t.nav_cta}
            </a>

            <button
              type="button"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label="Toggle Menu"
              className="lg:hidden p-2 rounded-md border border-white/10 text-gray-300 hover:text-white"
            >
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.75}
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M4 6h16M4 12h16M4 18h16"
                />
              </svg>
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="lg:hidden border-t border-white/10 bg-[#0c1017] px-4 py-4 space-y-3 text-xs font-medium uppercase tracking-wider text-gray-300">
            <a
              href="#ventures"
              onClick={() => setMobileOpen(false)}
              className="block py-1 hover:text-[#d4af37]"
            >
              {t.nav_ventures}
            </a>
            <a
              href="#showcase"
              onClick={() => setMobileOpen(false)}
              className="block py-1 hover:text-[#d4af37]"
            >
              {t.nav_showcase}
            </a>
            <a
              href="#seminars"
              onClick={() => setMobileOpen(false)}
              className="block py-1 hover:text-[#d4af37]"
            >
              {t.nav_seminars}
            </a>
            <a
              href="#ngo"
              onClick={() => setMobileOpen(false)}
              className="block py-1 hover:text-[#d4af37]"
            >
              {t.nav_ngo}
            </a>
            <a
              href="#contact"
              onClick={() => setMobileOpen(false)}
              className="block py-1 text-[#d4af37]"
            >
              {t.nav_cta}
            </a>
          </div>
        )}
      </header>

      {/* Hero */}
      <section
        id="top"
        className="relative hero-glow pt-16 pb-20 sm:pt-24 sm:pb-28 border-b border-white/10"
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold tracking-[0.22em] uppercase text-[#d4af37] mb-5">
              {t.hero_eyebrow}
            </p>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-normal tracking-tight text-white leading-[1.12] mb-6">
              {t.hero_title}
            </h1>
            <p className="text-base sm:text-lg text-[#9ca3af] leading-relaxed max-w-2xl mb-9">
              {t.hero_sub}
            </p>
            <div className="flex flex-wrap items-center gap-4">
              <a
                href="#showcase"
                className="px-6 py-3 rounded-md text-xs font-semibold uppercase tracking-wider gold-btn"
              >
                {t.hero_btn_1}
              </a>
              <a
                href="#contact"
                onClick={() => setDivision("seminar")}
                className="px-6 py-3 rounded-md text-xs font-semibold uppercase tracking-wider ghost-btn"
              >
                {t.hero_btn_2}
              </a>
            </div>
          </div>

          <div className="mt-16 pt-8 border-t border-white/10 grid grid-cols-2 lg:grid-cols-4 gap-6">
            <a
              href="#ventures"
              onClick={() => setActiveVenture("tech")}
              className="group block"
            >
              <div className="text-xs uppercase tracking-widest text-[#d4af37] mb-1">
                01 / Technology
              </div>
              <div className="text-sm font-medium text-white group-hover:text-[#e6c96c] transition-colors">
                Software &amp; Web Platforms
              </div>
              <div className="text-xs text-[#9ca3af] mt-1">
                Custom SaaS, enterprise apps &amp; global web systems
              </div>
            </a>
            <a
              href="#ventures"
              onClick={() => setActiveVenture("realestate")}
              className="group block"
            >
              <div className="text-xs uppercase tracking-widest text-[#d4af37] mb-1">
                02 / Infrastructure
              </div>
              <div className="text-sm font-medium text-white group-hover:text-[#e6c96c] transition-colors">
                Real Estate &amp; Advisory
              </div>
              <div className="text-xs text-[#9ca3af] mt-1">
                Commercial, residential &amp; high-growth investments
              </div>
            </a>
            <a
              href="#ventures"
              onClick={() => setActiveVenture("ngo")}
              className="group block"
            >
              <div className="text-xs uppercase tracking-widest text-[#d4af37] mb-1">
                03 / Community
              </div>
              <div className="text-sm font-medium text-white group-hover:text-[#e6c96c] transition-colors">
                NGO &amp; Social Welfare
              </div>
              <div className="text-xs text-[#9ca3af] mt-1">
                Education access, skill drives &amp; civic upliftment
              </div>
            </a>
            <a
              href="#ventures"
              onClick={() => setActiveVenture("seminars")}
              className="group block"
            >
              <div className="text-xs uppercase tracking-widest text-[#d4af37] mb-1">
                04 / Education
              </div>
              <div className="text-sm font-medium text-white group-hover:text-[#e6c96c] transition-colors">
                School &amp; Youth Seminars
              </div>
              <div className="text-xs text-[#9ca3af] mt-1">
                Career roadmaps, AI literacy &amp; leadership talks
              </div>
            </a>
          </div>
        </div>
      </section>

      {/* Core Verticals */}
      <section id="ventures" className="py-20 sm:py-24 border-b border-white/10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div>
              <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[#d4af37] mb-2">
                {t.ventures_eyebrow}
              </p>
              <h2 className="font-display text-3xl sm:text-4xl text-white tracking-tight">
                {t.ventures_title}
              </h2>
            </div>
            <p className="text-sm text-[#9ca3af] max-w-md">{t.ventures_sub}</p>
          </div>

          <div
            className="flex overflow-x-auto whitespace-nowrap gap-2 pb-3 mb-8"
            role="tablist"
          >
            {(
              [
                ["tech", "01. Software & Web"],
                ["realestate", "02. Real Estate"],
                ["ngo", "03. NGO & Social Impact"],
                ["seminars", "04. School Seminars"],
              ] as [VentureKey, string][]
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setActiveVenture(key)}
                className={`px-4 py-2.5 rounded-md border border-white/10 text-xs font-semibold uppercase tracking-wider transition-colors ${
                  activeVenture === key
                    ? "tab-active"
                    : "text-[#9ca3af] hover:text-white"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="luxury-card rounded-xl p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-8 space-y-5">
              <div className="text-xs font-semibold uppercase tracking-[0.2em] text-[#d4af37]">
                {currentVenture.badge}
              </div>
              <h3 className="font-display text-2xl sm:text-3xl text-white">
                {currentVenture.title}
              </h3>
              <p className="text-sm text-[#9ca3af] leading-relaxed">
                {currentVenture.desc}
              </p>
              <ul className="space-y-2.5 pt-1">
                {currentVenture.points.map((p) => (
                  <li
                    key={p}
                    className="flex items-start gap-2.5 text-sm text-gray-200"
                  >
                    <span className="text-[#d4af37] mt-0.5">&#9670;</span>
                    <span>{p}</span>
                  </li>
                ))}
              </ul>
              <div className="pt-2">
                <a
                  href="#contact"
                  onClick={() => setDivision(currentVenture.inquiryKey)}
                  className="inline-flex items-center px-5 py-2.5 rounded-md text-xs font-semibold uppercase tracking-wider gold-btn"
                >
                  {currentVenture.ctaText}
                </a>
              </div>
            </div>
            <div className="lg:col-span-4 bg-[#080b10] border border-white/10 rounded-lg p-6 space-y-4">
              <div className="text-xs uppercase tracking-widest text-[#9ca3af]">
                {currentVenture.metricLabel}
              </div>
              <div className="font-display text-3xl text-[#d4af37]">
                {currentVenture.metricVal}
              </div>
              <div className="h-px bg-white/10" />
              <div className="text-xs text-[#9ca3af] leading-relaxed">
                Backed by Shiva Foundation&apos;s cross-sector leadership,
                ensuring enterprise reliability and social accountability.
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Impact Numbers */}
      <section
        id="impact"
        ref={impactRef}
        className="py-16 sm:py-20 bg-[#0b0f16] border-b border-white/10"
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 text-left">
            {[
              [
                counts[0],
                "Software & Web Systems",
                "Delivered for startups & global enterprises",
              ],
              [
                counts[1],
                "Real Estate Deals",
                "Residential, commercial & land advisory",
              ],
              [
                counts[2],
                "Schools & Campuses",
                "Live seminars & interactive workshops",
              ],
              [
                counts[3],
                "Students Mentored",
                "Across career, tech & life-skills sessions",
              ],
            ].map(([val, label, sub]) => (
              <div key={String(label)} className="border-l border-[#d4af37]/40 pl-5">
                <div className="font-display text-3xl sm:text-4xl text-white tracking-tight">
                  {Number(val).toLocaleString()}+
                </div>
                <div className="text-xs uppercase tracking-widest text-[#d4af37] mt-2">
                  {label}
                </div>
                <p className="text-xs text-[#9ca3af] mt-1">{sub}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Portfolio Showcase */}
      <section id="showcase" className="py-20 sm:py-24 border-b border-white/10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div>
              <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[#d4af37] mb-2">
                {t.showcase_eyebrow}
              </p>
              <h2 className="font-display text-3xl sm:text-4xl text-white tracking-tight">
                {t.showcase_title}
              </h2>
            </div>

            <div className="flex flex-wrap gap-2">
              {(
                [
                  ["all", "All"],
                  ["tech", "Software & Web"],
                  ["realestate", "Real Estate"],
                ] as [ShowcaseFilter, string][]
              ).map(([cat, label]) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setShowcaseFilter(cat)}
                  className={`px-3.5 py-2 rounded-md border border-white/10 text-xs font-semibold uppercase tracking-wider ${
                    showcaseFilter === cat ? "tab-active" : "text-[#9ca3af]"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredShowcase.map((item) => (
              <div
                key={item.id}
                className="luxury-card rounded-xl p-6 flex flex-col justify-between gap-5"
              >
                <div>
                  <div className="text-[11px] font-semibold uppercase tracking-widest text-[#d4af37] mb-2">
                    {item.tag}
                  </div>
                  <h3 className="text-lg font-semibold text-white mb-2">
                    {item.title}
                  </h3>
                  <p className="text-xs text-[#9ca3af] leading-relaxed mb-4">
                    {item.summary}
                  </p>
                  <div className="text-[11px] text-gray-300 border-t border-white/10 pt-3">
                    {item.stack}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setModalItem(item)}
                  className="text-left text-xs font-semibold uppercase tracking-wider text-[#d4af37] hover:text-[#e6c96c]"
                >
                  View Details &rarr;
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* School Seminars */}
      <section
        id="seminars"
        className="py-20 sm:py-24 bg-[#0b0f16] border-b border-white/10"
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-5">
              <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[#d4af37] mb-2">
                {t.sem_eyebrow}
              </p>
              <h2 className="font-display text-3xl sm:text-4xl text-white tracking-tight mb-4">
                {t.sem_title}
              </h2>
              <p className="text-sm text-[#9ca3af] leading-relaxed mb-6">
                {t.sem_sub}
              </p>

              <div className="border-t border-white/10 pt-5 space-y-3 mb-6">
                <div className="text-xs font-semibold uppercase tracking-widest text-[#d4af37]">
                  Recent &amp; Active Formats
                </div>
                <div className="flex items-center justify-between text-xs text-gray-300 border-b border-white/5 pb-2">
                  <span>Senior Secondary Career Summit</span>
                  <span className="text-[#9ca3af]">Classes 10–12</span>
                </div>
                <div className="flex items-center justify-between text-xs text-gray-300 border-b border-white/5 pb-2">
                  <span>AI &amp; Future Coding Bootcamp</span>
                  <span className="text-[#9ca3af]">1-Day Interactive</span>
                </div>
                <div className="flex items-center justify-between text-xs text-gray-300">
                  <span>Guest Speaker &amp; Panelist</span>
                  <span className="text-[#9ca3af]">Colleges &amp; Events</span>
                </div>
              </div>

              <a
                href="#contact"
                onClick={() => setDivision("seminar")}
                className="inline-flex items-center px-5 py-3 rounded-md text-xs font-semibold uppercase tracking-wider gold-btn"
              >
                Invite Us to Your School
              </a>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                [
                  "Topic 01",
                  "AI, Coding & Future Careers",
                  "Practical roadmap for students on software engineering, AI tools, and building digital products early.",
                ],
                [
                  "Topic 02",
                  "Entrepreneurship & Leadership",
                  "How to think like a founder, solve real problems, and build multi-sector businesses with integrity.",
                ],
                [
                  "Topic 03",
                  "Financial & Real Estate Literacy",
                  "Demystifying wealth creation, smart investing, and property fundamentals for young adults.",
                ],
                [
                  "Topic 04",
                  "Social Responsibility & NGO",
                  "Encouraging students to lead community drives, environmental care, and peer mentorship.",
                ],
              ].map(([num, title, desc]) => (
                <div key={num} className="luxury-card rounded-xl p-5">
                  <div className="text-xs font-semibold uppercase tracking-wider text-[#d4af37] mb-2">
                    {num}
                  </div>
                  <h3 className="text-base font-semibold text-white mb-1.5">
                    {title}
                  </h3>
                  <p className="text-xs text-[#9ca3af] leading-relaxed">{desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* NGO Initiatives */}
      <section id="ngo" className="py-20 sm:py-24 border-b border-white/10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div>
              <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[#d4af37] mb-2">
                {t.ngo_eyebrow}
              </p>
              <h2 className="font-display text-3xl sm:text-4xl text-white tracking-tight">
                {t.ngo_title}
              </h2>
            </div>
            <a
              href="#contact"
              onClick={() => setDivision("ngo")}
              className="text-xs font-semibold uppercase tracking-wider text-[#d4af37] hover:text-[#e6c96c]"
            >
              Volunteer or Partner with Us &rarr;
            </a>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              [
                "Initiative 01",
                "Digital Shiksha Drives",
                "Equipping under-resourced schools with computer literacy workshops, study kits, and mentorship access.",
              ],
              [
                "Initiative 02",
                "Youth Skill & Career Aid",
                "Free vocational guidance, resume clinics, and scholarship support for first-generation learners.",
              ],
              [
                "Initiative 03",
                "Community Welfare Camps",
                "On-ground civic support, seasonal relief drives, and collaborative CSR programs with local institutions.",
              ],
            ].map(([tag, title, desc]) => (
              <div key={tag} className="luxury-card rounded-xl p-6 space-y-3">
                <div className="text-xs uppercase tracking-widest text-[#d4af37]">
                  {tag}
                </div>
                <h3 className="text-lg font-semibold text-white">{title}</h3>
                <p className="text-xs text-[#9ca3af] leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section
        id="testimonials"
        className="py-20 sm:py-24 bg-[#0b0f16] border-b border-white/10"
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="mb-10">
            <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[#d4af37] mb-2">
              Voices of Trust
            </p>
            <h2 className="font-display text-3xl sm:text-4xl text-white tracking-tight">
              What Principals, Clients &amp; Investors Say
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              [
                '"The career and AI awareness seminar conducted by Shiva Foundation completely energized our Class 11 and 12 students. Rarely do industry leaders connect with young minds so naturally."',
                "School Principal",
                "Senior Secondary Academy • Seminar Host",
              ],
              [
                '"Their engineering team delivered our custom web platform ahead of schedule with clean architecture and zero downtime. They operate with true multinational discipline."',
                "Enterprise Tech Client",
                "SaaS & Web Platform Partner",
              ],
              [
                '"Transparent paperwork, clear market insight, and zero hidden surprises. Shiva Foundation made our commercial real estate investment seamless from day one."',
                "Commercial Investor",
                "Real Estate Advisory Client",
              ],
            ].map(([quote, author, role]) => (
              <div
                key={author}
                className="luxury-card rounded-xl p-6 flex flex-col justify-between gap-5"
              >
                <p className="text-sm text-gray-300 leading-relaxed">{quote}</p>
                <div className="border-t border-white/10 pt-4">
                  <div className="text-xs font-semibold text-white">{author}</div>
                  <div className="text-[11px] text-[#9ca3af]">{role}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Founder */}
      <section id="founder" className="py-20 sm:py-24 border-b border-white/10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="luxury-card rounded-xl p-7 sm:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-4 flex justify-center lg:justify-start">
              <div className="w-48 h-56 sm:w-56 sm:h-64 rounded-lg border border-[#d4af37]/30 bg-[#080b10] flex flex-col items-center justify-center p-6 text-center">
                <div className="w-16 h-16 rounded-full border border-[#d4af37]/50 flex items-center justify-center mb-4">
                  <span className="font-display text-2xl text-[#d4af37]">
                    SF
                  </span>
                </div>
                <div className="text-sm font-semibold text-white">
                  Vishal Gangwar
                </div>
                <div className="text-xs text-[#9ca3af] mt-1">
                  Founder &amp; Chairman • Shiva Foundation
                </div>
                <div className="mt-4 pt-3 border-t border-white/10 w-full text-[11px] uppercase tracking-widest text-[#d4af37]">
                  Tech • Realty • NGO
                </div>
              </div>
            </div>
            <div className="lg:col-span-8">
              <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[#d4af37] mb-3">
                Founder&apos;s Vision
              </p>
              <blockquote className="font-display text-2xl sm:text-3xl text-white leading-snug mb-5">
                &ldquo;True multinational scale isn&apos;t measured only by the
                software we ship or the buildings we raise—it&apos;s measured by
                the young minds we awaken in every school we visit.&rdquo;
              </blockquote>
              <p className="text-sm text-[#9ca3af] leading-relaxed">
                Whether partnering with global clients on mission-critical
                software, advising families and institutions on high-value real
                estate, or standing on a school auditorium stage, our commitment
                remains unchanged: deliver excellence with purpose.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Contact Form (Backend Connected) */}
      <section id="contact" className="py-20 sm:py-24 bg-[#0b0f16]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-10">
            <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[#d4af37] mb-2">
              Connect With Us
            </p>
            <h2 className="font-display text-3xl sm:text-4xl text-white tracking-tight mb-3">
              Start a Conversation
            </h2>
            <p className="text-sm text-[#9ca3af]">
              Choose the division you want to reach so your request is saved and
              routed directly to the right team.
            </p>
          </div>

          <div className="luxury-card rounded-xl p-6 sm:p-8">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-6">
              {(
                [
                  ["tech", "Software / Web"],
                  ["realestate", "Real Estate"],
                  ["ngo", "NGO / CSR"],
                  ["seminar", "School Seminar"],
                ] as [Division, string][]
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setDivision(key)}
                  className={`px-3 py-2.5 rounded-md border border-white/10 text-xs font-semibold uppercase tracking-wide ${
                    division === key ? "tab-active" : "text-[#9ca3af]"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="fullName"
                    className="block text-xs font-medium text-[#9ca3af] mb-1.5"
                  >
                    Full Name / Principal Name
                  </label>
                  <input
                    id="fullName"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter your name"
                    className="w-full px-3.5 py-2.5 rounded-md bg-[#080b10] border border-white/10 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-[#d4af37]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="orgEmail"
                    className="block text-xs font-medium text-[#9ca3af] mb-1.5"
                  >
                    Email or Phone Number
                  </label>
                  <input
                    id="orgEmail"
                    type="text"
                    required
                    value={contact}
                    onChange={(e) => setContact(e.target.value)}
                    placeholder="name@company.com or +91..."
                    className="w-full px-3.5 py-2.5 rounded-md bg-[#080b10] border border-white/10 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-[#d4af37]"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="details"
                  className="block text-xs font-medium text-[#9ca3af] mb-1.5"
                >
                  {currentMeta.label}
                </label>
                <textarea
                  id="details"
                  rows={3}
                  required
                  value={details}
                  onChange={(e) => setDetails(e.target.value)}
                  placeholder={currentMeta.placeholder}
                  className="w-full px-3.5 py-2.5 rounded-md bg-[#080b10] border border-white/10 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-[#d4af37]"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                <span className="text-xs text-[#9ca3af]">
                  {currentMeta.note}
                </span>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-2.5 rounded-md text-xs font-semibold uppercase tracking-wider gold-btn disabled:opacity-60"
                >
                  {submitting ? "Sending..." : "Send Request"}
                </button>
              </div>
            </form>

            {submitError && (
              <div className="mt-5 p-4 rounded-md border border-red-500/40 bg-red-500/10 text-sm text-red-300">
                {submitError}
              </div>
            )}

            {submittedId && (
              <div className="mt-5 p-4 rounded-md border border-[#d4af37]/40 bg-[#d4af37]/10 text-sm text-[#e6c96c]">
                Thank you! Your inquiry (Ref: <strong>{submittedId}</strong>) has
                been saved and routed to the selected Shiva Foundation division.
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/10 bg-[#06080c] py-10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#9ca3af]">
          <div className="flex items-center gap-2">
            <span className="font-display font-bold text-[#d4af37]">
              SHIVA FOUNDATION
            </span>
            <span>•</span>
            <span>Technology • Real Estate • NGO • Seminars</span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/admin" className="hover:text-[#d4af37] transition-colors">
              Admin Portal
            </Link>
            <span>•</span>
            <span>&copy; 2026 Shiva Foundation Group.</span>
          </div>
        </div>
      </footer>

      {/* Modal */}
      {modalItem && (
        <div className="fixed inset-0 z-50 modal-backdrop flex items-center justify-center p-4">
          <div className="luxury-card rounded-xl max-w-lg w-full p-6 sm:p-7 relative">
            <button
              type="button"
              onClick={() => setModalItem(null)}
              aria-label="Close modal"
              className="absolute top-4 right-4 text-gray-400 hover:text-white text-lg"
            >
              &times;
            </button>
            <div className="text-xs font-semibold uppercase tracking-widest text-[#d4af37] mb-2">
              {modalItem.tag}
            </div>
            <h3 className="font-display text-2xl text-white mb-3">
              {modalItem.title}
            </h3>
            <p className="text-sm text-[#9ca3af] leading-relaxed mb-5">
              {modalItem.summary}
            </p>
            <div className="bg-[#080b10] border border-white/10 rounded-lg p-4 text-xs text-gray-300 space-y-1.5 mb-6">
              <div>
                <span className="text-[#d4af37] font-semibold">
                  Highlights:
                </span>{" "}
                {modalItem.stack}
              </div>
              <div>
                <span className="text-[#d4af37] font-semibold">Impact:</span>{" "}
                {modalItem.outcome}
              </div>
            </div>
            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setModalItem(null)}
                className="px-4 py-2 rounded-md text-xs font-semibold uppercase tracking-wider ghost-btn"
              >
                Close
              </button>
              <a
                href="#contact"
                onClick={() => {
                  setDivision(modalItem.category);
                  setModalItem(null);
                }}
                className="px-5 py-2 rounded-md text-xs font-semibold uppercase tracking-wider gold-btn"
              >
                Inquire Similar
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Quick Inquiry Floating Button */}
      <div className="fixed bottom-5 right-5 z-40">
        <a
          href="#contact"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#0f141d] border border-[#d4af37]/50 text-xs font-semibold text-[#e6c96c] shadow-xl hover:bg-[#151c28] transition-colors"
        >
          <span className="w-2 h-2 rounded-full bg-[#d4af37]" />
          <span>Quick Inquiry</span>
        </a>
      </div>
    </div>
  );
}
