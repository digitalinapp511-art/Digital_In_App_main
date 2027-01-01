import { Link } from "react-router-dom";
import { ArrowRight, BarChart3, CheckCircle2, Clock, Sparkles, TrendingUp } from "lucide-react";

const CASE_STUDIES = [
  {
    id: "dinex-pos",
    badge: "Restaurant SaaS · Multi-Outlet",
    title: "DineX POS — Offline-First Restaurant Billing & Live KOT Platform",
    client: "Dehradun, Mussoorie & Rishikesh Cafes / Restaurants",
    problem:
      "Hill-station restaurants and busy cafes suffered lost orders during Wi-Fi drops, slow paper KOTs, mismatched GST billing, and zero real-time owner visibility.",
    solution:
      "Built an offline-first multi-outlet POS SaaS with React/Flutter, Bluetooth thermal printing, live kitchen display (KOT), inventory deduction, GST reports, and cloud auto-sync.",
    metrics: [
      { value: "99.9%", label: "Billing Uptime (Offline Sync)" },
      { value: "3×", label: "Faster Table Turnaround" },
      { value: "₹999/mo", label: "Accessible SaaS Pricing" },
    ],
    stack: ["Flutter", "React", "Node.js", "MongoDB", "Bluetooth Print", "GST Engine"],
    link: "/dinex-pos",
    cta: "Explore DineX POS",
    accent: "from-amber-950/90 to-slate-950",
  },
  {
    id: "divine-bhakti",
    badge: "Mobile Super-App · AI & Audio",
    title: "Divine Bhakti AI — 60+ Screen Devotional & Daily Spiritual Companion",
    client: "Flagship Consumer Mobile Product (Pan-India)",
    problem:
      "Devotees needed a single clean, ad-respectful app combining daily Panchang, guided Jaap counters, aarti/bhajan audio, and AI devotional Q&A without cluttered UI.",
    solution:
      "Engineered a silky 60fps cross-platform Flutter app with 60+ screens, real-time Firebase sync, audio streaming, streak tracking, and multilingual AI devotional guidance.",
    metrics: [
      { value: "60+", label: "Production Screens" },
      { value: "60 fps", label: "Smooth Flutter UI" },
      { value: "Android + iOS", label: "Single Codebase" },
    ],
    stack: ["Flutter", "Firebase Auth", "Firestore", "AI Audio", "Push Alerts"],
    link: "/divine-bhakti",
    cta: "Explore Divine Bhakti",
    accent: "from-indigo-950/90 to-slate-950",
  },
  {
    id: "diva-ai-erp",
    badge: "Enterprise AI + 10-Dept ERP",
    title: "Digital In App OS — AI Studio, 20-Module HRMS, ERP & Live Call Desk",
    client: "Internal Production Platform & Enterprise SaaS Blueprint",
    problem:
      "Growing IT & service agencies juggle separate tools for websites, leads CRM, HR payroll, support tickets, SEO audits, AI content, and client calling.",
    solution:
      "Unified everything under one role-isolated platform: 13-mode DIVA AI Studio (Vision, Voice & Sales-gated Website Builder), native WebRTC Live Call Desk, 10-dept ERP, 20-module HRMS, Client Portal, and Weekly Competitor SEO Automation.",
    metrics: [
      { value: "10 Depts", label: "Unified Role-Based ERP" },
      { value: "13 Modes", label: "DIVA-1 Pro AI Workspace" },
      { value: "Zero", label: "Per-Seat SaaS Lock-In" },
    ],
    stack: ["React + Vite", "Node.js", "Express", "MongoDB", "WebRTC", "DIVA-1 AI"],
    link: "/diva-ai",
    cta: "Try DIVA AI Studio",
    accent: "from-emerald-950/90 to-slate-950",
  },
];

export default function CaseStudies() {
  return (
    <main className="min-h-screen bg-[#FAFAFA] text-slate-900">
      <section className="border-b border-white/10 bg-[#09090B] py-16 text-white">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 font-mono-tech text-[11px] uppercase tracking-[0.16em] text-slate-400">
            <Link to="/" className="hover:text-white">Home</Link>
            <span>/</span>
            <span className="text-indigo-300">Case Studies</span>
          </div>
          <span className="mt-5 inline-flex items-center gap-2 rounded-full border border-indigo-400/30 bg-indigo-500/10 px-3 py-1 font-mono-tech text-[11px] text-indigo-300">
            <TrendingUp size={13} /> Proven Production Systems
          </span>
          <h1 className="mt-4 font-display text-4xl font-extrabold tracking-tight sm:text-5xl">
            Real products shipped, <span className="text-indigo-400">measurable outcomes.</span>
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-7 text-slate-300">
            From offline-first restaurant POS systems in Uttarakhand to 60+ screen AI mobile apps and full 10-department enterprise ERPs — see how we solve real business problems.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl space-y-8 px-4 py-14 sm:px-6 lg:px-8">
        {CASE_STUDIES.map((cs) => (
          <article key={cs.id} className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md">
            <div className={`bg-gradient-to-br ${cs.accent} p-7 text-white sm:p-9`}>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 font-mono-tech text-[10px] font-semibold uppercase tracking-wider text-indigo-200 ring-1 ring-white/15">
                <Sparkles size={11} /> {cs.badge}
              </span>
              <h2 className="mt-3 font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
                {cs.title}
              </h2>
              <p className="mt-1.5 text-sm text-slate-300">{cs.client}</p>
              <div className="mt-6 grid gap-3 sm:grid-cols-3">
                {cs.metrics.map((m) => (
                  <div key={m.label} className="rounded-2xl border border-white/10 bg-white/[0.06] px-4 py-3.5">
                    <p className="font-display text-2xl font-extrabold text-white">{m.value}</p>
                    <p className="mt-0.5 text-xs text-slate-300">{m.label}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid gap-6 p-7 md:grid-cols-2 sm:p-9">
              <div>
                <p className="inline-flex items-center gap-1.5 font-mono-tech text-[11px] font-bold uppercase tracking-wider text-rose-600">
                  <Clock size={12} /> The Challenge
                </p>
                <p className="mt-2 text-sm leading-6 text-slate-600">{cs.problem}</p>
              </div>
              <div>
                <p className="inline-flex items-center gap-1.5 font-mono-tech text-[11px] font-bold uppercase tracking-wider text-emerald-700">
                  <CheckCircle2 size={12} /> Our Engineering Solution
                </p>
                <p className="mt-2 text-sm leading-6 text-slate-600">{cs.solution}</p>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-5 md:col-span-2">
                <div className="flex flex-wrap gap-1.5">
                  {cs.stack.map((tech) => (
                    <span key={tech} className="rounded-lg bg-slate-100 px-2.5 py-1 font-mono-tech text-[11px] font-semibold text-slate-700">
                      {tech}
                    </span>
                  ))}
                </div>
                <div className="flex flex-wrap gap-2">
                  <Link
                    to={cs.link}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-slate-950 px-4 py-2 text-xs font-bold text-white transition hover:bg-indigo-600"
                  >
                    {cs.cta} <ArrowRight size={13} />
                  </Link>
                  <Link
                    to="/calculator"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
                  >
                    <BarChart3 size={13} /> Estimate Similar Build
                  </Link>
                </div>
              </div>
            </div>
          </article>
        ))}

        <div className="rounded-3xl bg-[#09090B] p-8 text-center text-white sm:p-12">
          <h2 className="font-display text-2xl font-extrabold sm:text-3xl">
            Want to build the next success story?
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-sm text-slate-300">
            Serving startups, restaurants, schools &amp; enterprises across Noida NCR, Dehradun, Haridwar, Mussoorie, Rishikesh &amp; globally.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link to="/contact" className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-bold text-white hover:bg-indigo-500">
              Book Strategy Call <ArrowRight size={15} />
            </Link>
            <Link to="/calculator" className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.06] px-6 py-3 text-sm font-bold text-white hover:bg-white/[0.12]">
              Get Instant Estimate
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
