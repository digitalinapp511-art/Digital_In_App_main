import { memo } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Bot,
  Globe,
  Smartphone,
  UtensilsCrossed,
  CheckCircle2,
} from "lucide-react";

const PILLARS = [
  {
    icon: UtensilsCrossed,
    badge: "Restaurant POS Software",
    title: "Built-in inventory, UPI gateways & dine-in/delivery POS",
    desc: "DineX POS is engineered for small-to-medium Indian restaurants, cafes, and cloud kitchens that need dependable billing without downtime or surprise add-on fees.",
    points: [
      "Built-in inventory, recipe stock deduction & low-stock alerts",
      "Ready for Indian payment gateways: Razorpay, Paytm, PayU & UPI QR",
      "Unified dine-in tables, live KOT & Swiggy/Zomato-style delivery workflows",
      "Offline-first auto-sync, GST invoices & 9 AM–9 PM IST human support",
    ],
    links: [
      { label: "Try Live Demo", to: "/dinex-demo" },
      { label: "DineX vs Traditional POS", to: "/dinex-vs-petpooja" },
    ],
    accent: "text-emerald-700 bg-emerald-50 border-emerald-200",
  },
  {
    icon: Smartphone,
    badge: "Flutter App Development",
    title: "Budget-friendly startup MVPs & e-commerce Flutter apps",
    desc: "Ship Android and iOS together from one maintainable codebase. Ideal for startups on a tight budget, D2C e-commerce brands, and consumer super-apps.",
    points: [
      "Fast sprint delivery with automated QA & real-device testing",
      "E-commerce Flutter apps: catalogs, cart, Razorpay/PayU/UPI & IAPs",
      "Offline SQLite/Firebase sync, push alerts & connected admin panels",
      "100% source code ownership & milestone-based GST invoicing",
    ],
    links: [
      { label: "Flutter App Services", to: "/flutter-app-development-india" },
      { label: "Estimate App Cost", to: "/calculator" },
    ],
    accent: "text-indigo-700 bg-indigo-50 border-indigo-200",
  },
  {
    icon: Globe,
    badge: "Website & E-Commerce",
    title: "Custom SMB sites, affordable e-commerce & corporate redesign",
    desc: "Mobile-first, Core Web Vitals-optimized websites built to convert local and national traffic — whether launching new or modernizing a legacy corporate site.",
    points: [
      "Custom small-business websites starting at ₹18,000 (10–14 days)",
      "Affordable e-commerce packages (Shopify, WooCommerce & custom React)",
      "Corporate website redesign with zero-downtime SEO & redirect migration",
      "Responsive UX, Technical SEO, schema markup & AI Search (GEO) setup",
    ],
    links: [
      { label: "Web & E-Commerce", to: "/ecommerce" },
      { label: "Free SEO Checker", to: "/tools" },
    ],
    accent: "text-cyan-700 bg-cyan-50 border-cyan-200",
  },
  {
    icon: Bot,
    badge: "AI Automation & ERP",
    title: "AI workflows integrated with existing ERP for measurable ROI",
    desc: "Practical AI automation for Indian SMBs, finance teams, and manufacturing firms — connecting LLMs, n8n/Make, and DIVA AI directly into your live ERP and CRM.",
    points: [
      "ERP + AI integrations: lead routing, auto-follow-ups & executive reports",
      "Finance ROI: GST invoice parsing, reconciliation & payment reminders",
      "Manufacturing ROI: inventory forecasting, QC alerts & vendor workflows",
      "Dedicated onboarding and ongoing engineering support in IST hours",
    ],
    links: [
      { label: "Explore DIVA AI", to: "/diva-ai" },
      { label: "Custom ERP vs SaaS", to: "/custom-erp-vs-saas" },
    ],
    accent: "text-violet-700 bg-violet-50 border-violet-200",
  },
];

const FLUTTER_VS_RN = [
  {
    factor: "Rendering & UI Consistency",
    flutter: "Impeller engine renders identical 60–120fps pixel-accurate UI on Android & iOS",
    rn: "Native UI bridge; slight OS styling differences need per-platform polish",
  },
  {
    factor: "Best Fit for Startups",
    flutter: "Fastest MVP delivery for custom UI, POS apps, animations & super-apps",
    rn: "Great when your existing team already writes heavy TypeScript/React web code",
  },
  {
    factor: "E-Commerce & Hardware",
    flutter: "Strong Bluetooth thermal printer, offline SQLite, Razorpay & IAP plugins",
    rn: "Mature Expo ecosystem and wide JavaScript/npm package availability",
  },
  {
    factor: "Maintenance Cost",
    flutter: "Single Dart codebase cuts ongoing QA & release regression overhead",
    rn: "Shared web logic possible, but native upgrades occasionally need patching",
  },
];

const HomeSeoContent = memo(() => {
  return (
    <section
      id="buyer-guide"
      className="border-t border-slate-200/80 bg-white py-20 md:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-3xl">
            <p className="type-label text-indigo-600">
              Buyer Guide &amp; Comparisons
            </p>
            <h2 className="type-h2 mt-3 text-slate-950">
              Software built for Indian SMBs, startups &amp; enterprises
            </h2>
            <p className="type-lead mt-4 text-slate-600">
              Whether you are evaluating restaurant POS systems with built-in
              inventory, comparing Flutter vs React Native for a mobile MVP,
              planning a corporate website redesign, or connecting AI automation
              to your existing ERP — here is how Digital In App delivers across
              Dehradun, Haridwar, Mussoorie, Rishikesh, Noida NCR, and all of
              India.
            </p>
          </div>
          <Link
            to="/case-studies"
            className="btn-micro inline-flex shrink-0 items-center gap-2 rounded-lg bg-slate-950 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-600"
          >
            View Case Studies
            <ArrowRight size={15} />
          </Link>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-2">
          {PILLARS.map((item) => {
            const Icon = item.icon;
            return (
              <article
                key={item.badge}
                className="card-micro flex flex-col justify-between rounded-2xl border border-slate-200 bg-[#FAFAFA] p-7"
              >
                <div>
                  <div className="flex items-center gap-3">
                    <span
                      className={`inline-flex h-10 w-10 items-center justify-center rounded-xl border ${item.accent}`}
                    >
                      <Icon size={19} />
                    </span>
                    <span className="font-mono-tech text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500">
                      {item.badge}
                    </span>
                  </div>

                  <h3 className="type-h3 mt-5 text-slate-950">{item.title}</h3>
                  <p className="mt-2.5 text-sm leading-6 text-slate-600">
                    {item.desc}
                  </p>

                  <ul className="mt-5 space-y-2 border-t border-slate-200/80 pt-5">
                    {item.points.map((pt) => (
                      <li
                        key={pt}
                        className="flex items-start gap-2.5 text-sm text-slate-700"
                      >
                        <CheckCircle2
                          size={15}
                          className="mt-0.5 shrink-0 text-indigo-600"
                        />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6 flex flex-wrap gap-3 border-t border-slate-200/80 pt-4">
                  {item.links.map((lnk) => (
                    <Link
                      key={lnk.to}
                      to={lnk.to}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 transition hover:text-indigo-800"
                    >
                      {lnk.label}
                      <ArrowRight size={13} />
                    </Link>
                  ))}
                </div>
              </article>
            );
          })}
        </div>

        {/* Concise Comparative Table for High-Volume Cross-Platform Prompt */}
        <div className="mt-12 overflow-hidden rounded-2xl border border-slate-200 bg-[#FAFAFA]">
          <div className="flex flex-col justify-between gap-2 border-b border-slate-200 bg-white px-6 py-5 sm:flex-row sm:items-center">
            <div>
              <p className="font-mono-tech text-[10px] font-semibold uppercase tracking-[0.16em] text-indigo-600">
                Quick Comparison
              </p>
              <h3 className="font-display text-lg font-bold text-slate-950">
                Flutter vs React Native for Cross-Platform Mobile Apps
              </h3>
            </div>
            <Link
              to="/mobile-app-development"
              className="inline-flex items-center gap-1 text-xs font-bold text-slate-700 transition hover:text-indigo-600"
            >
              Hire Expert Developers <ArrowRight size={13} />
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-100/70 text-xs uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-6 py-3 font-semibold">Criteria</th>
                  <th className="px-6 py-3 font-semibold text-indigo-700">
                    Flutter (Recommended for Most MVPs)
                  </th>
                  <th className="px-6 py-3 font-semibold">React Native</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white text-slate-700">
                {FLUTTER_VS_RN.map((row) => (
                  <tr key={row.factor}>
                    <td className="px-6 py-3.5 font-semibold text-slate-950">
                      {row.factor}
                    </td>
                    <td className="px-6 py-3.5">{row.flutter}</td>
                    <td className="px-6 py-3.5 text-slate-600">{row.rn}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
});

export default HomeSeoContent;
