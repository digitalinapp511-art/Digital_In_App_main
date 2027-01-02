import { useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { ArrowRight, CheckCircle2, Phone, ShieldCheck, Sparkles } from "lucide-react";
import { FaWhatsapp } from "react-icons/fa";
import API from "../api/api";
import logoImg from "../assets/logo.png";
import { fireMarketingEvent, formatAttributionLine } from "../utils/attribution";

const LANDINGS = {
  "dinex-pos": {
    badge: "DineX Restaurant POS · From ₹999/month",
    accent: "text-emerald-400",
    btn: "bg-emerald-500 hover:bg-emerald-400 text-slate-950",
    headline: "Billing, Live KOT & Built-in Inventory — Even Without Wi-Fi.",
    sub: "Built for cafes, dhabas, cloud kitchens & restaurants in Dehradun, Mussoorie, Rishikesh, Haridwar & Noida NCR. Works with Bluetooth 58/80mm printers, Razorpay/Paytm/UPI & GST reports.",
    priceTag: "Starter ₹999/mo · Pro ₹2,499/mo · Zero Hidden Add-Ons",
    points: [
      "Offline-first auto-sync when hill-station or mall Wi-Fi drops",
      "Built-in recipe inventory, wastage & low-stock alerts",
      "Unified dine-in tables, live KOT display & delivery orders",
      "Direct 9 AM–9 PM IST WhatsApp & phone engineering support",
    ],
    ctaDemo: { label: "Try Free Live Sandbox", to: "/dinex-demo" },
    serviceName: "DineX POS Free Trial & Demo",
    waMsg: "Hi Digital In App, I want a free DineX POS live demo for my restaurant/cafe.",
  },
  "website-dehradun": {
    badge: "Web Design & SEO · Dehradun & Uttarakhand",
    accent: "text-indigo-300",
    btn: "bg-indigo-600 hover:bg-indigo-500 text-white",
    headline: "Get a Fast, Google-Ranking Business Website in 10–14 Days.",
    sub: "Mobile-first React websites with WhatsApp leads, Admin CMS, Technical SEO, and AI Search (ChatGPT/Gemini) optimization — transparent INR GST invoicing.",
    priceTag: "Business Sites from ₹18,000 · E-Commerce from ₹45,000",
    points: [
      "100% source code ownership & zero monthly vendor lock-in",
      "Mobile-first speed, Core Web Vitals & Schema Markup included",
      "Google Business Profile (Maps) & Local Dehradun SEO setup",
      "MSME Registered · GSTIN: 05AAZFD3563E1Z8 · Local Patel Nagar office",
    ],
    ctaDemo: { label: "Check Free SEO Score", to: "/tools" },
    serviceName: "Website Development Dehradun (Ad Lead)",
    waMsg: "Hi Digital In App, I want a quote for a business website in Dehradun.",
  },
  "flutter-app": {
    badge: "Flutter App Engineering · Android & iOS",
    accent: "text-cyan-300",
    btn: "bg-cyan-400 hover:bg-cyan-300 text-slate-950",
    headline: "Launch Your Android & iOS App From One Fast Codebase.",
    sub: "Senior Flutter engineers delivering startup MVPs, e-commerce apps, booking platforms & AI super-apps — proven with Divine Bhakti AI (60+ screens, PayU/Razorpay).",
    priceTag: "Startup MVPs from ₹65,000 · 4–6 Week Sprints",
    points: [
      "Single Dart codebase cuts dev & QA cost up to 40%",
      "Razorpay, PayU, UPI, Apple & Google In-App Purchases (IAP)",
      "Admin web panel, push notifications & offline SQLite sync",
      "100% Git repo, database & Play/App Store ownership transfer",
    ],
    ctaDemo: { label: "Flutter vs React Native Quiz", to: "/flutter-vs-react-native" },
    serviceName: "Flutter App Development (Ad Lead)",
    waMsg: "Hi Digital In App, I want to discuss a Flutter Android/iOS app.",
  },
  "noida-it": {
    badge: "Enterprise IT, ERP & AI · Noida & Delhi NCR",
    accent: "text-violet-300",
    btn: "bg-white hover:bg-indigo-100 text-slate-950",
    headline: "Senior Web, App, Custom ERP & AI Teams — Without Agency Bloat.",
    sub: "Partnering with startups & SMEs across Noida, Greater Noida, Gurugram & Delhi NCR for high-speed engineering, AI workflow automation & SEO/GEO growth.",
    priceTag: "Web ₹18k+ · Flutter ₹65k+ · Custom ERP/SaaS ₹95k+",
    points: [
      "Own your custom ERP/HRMS — stop paying compounding per-seat SaaS fees",
      "AI automation integrated with existing ERP (n8n, RAG, DIVA AI)",
      "Milestone GST billing: 40% kickoff / 30% demo / 30% launch",
      "30–90 days complimentary post-launch bug-fix warranty",
    ],
    ctaDemo: { label: "Instant Project Estimator", to: "/calculator" },
    serviceName: "Noida NCR IT / ERP / AI (Ad Lead)",
    waMsg: "Hi Digital In App, I need a software/ERP/AI consultation for our Noida NCR business.",
  },
  "dinex-pos-hindi": {
    badge: "DineX Restaurant POS · Sirf ₹999/mahine se",
    accent: "text-emerald-400",
    btn: "bg-emerald-500 hover:bg-emerald-400 text-slate-950",
    headline: "Wi-Fi Band Ho Tab Bhi Billing Chalti Rahe — Live KOT + Inventory Ke Saath.",
    sub: "Dehradun, Haridwar, Mussoorie, Rishikesh aur Noida ke cafes, restaurants aur dhabas ke liye fast GST billing app. Bluetooth 58/80mm printer aur Razorpay/Paytm/UPI sab ready.",
    priceTag: "Starter ₹999/mo · Pro ₹2,499/mo · Koi Hidden Charge Nahi",
    points: [
      "Internet jaane par bhi bill & KOT print band nahi hota (auto-sync)",
      "Built-in inventory & wastage tracking — food cost leakage roko",
      "Dine-in tables, takeaway aur delivery orders ek hi screen par",
      "Subah 9 se raat 9 baje tak direct WhatsApp & phone support",
    ],
    ctaDemo: { label: "Bina Login Live Demo Dekho", to: "/dinex-demo" },
    serviceName: "DineX POS Hindi Ad Lead",
    waMsg: "Namaste! Mujhe apne restaurant/cafe ke liye DineX POS ka free demo chahiye.",
  },
};

export default function AdLandingPage({ slug }) {
  const data = LANDINGS[slug] || LANDINGS["dinex-pos"];
  const [form, setForm] = useState({ name: "", phone: "", business: "", budget: "" });
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || form.phone.replace(/\D/g, "").length < 10) return;
    setBusy(true);
    try {
      await axios.post(`${API}/send-mail`, {
        name: form.name.trim(),
        phone: form.phone.trim(),
        email: "ad-lead@digitalinapp.in",
        company: form.business.trim(),
        service: data.serviceName,
        source: `Ad Landing (/lp/${slug})`,
        message: `Business: ${form.business || "N/A"}\nBudget/Note: ${form.budget || "N/A"}\n${formatAttributionLine()}`,
      });
      fireMarketingEvent("lead_submit", { source: `lp_${slug}`, service: data.serviceName });
      setDone(true);
    } catch {
      alert("Could not send right now. Call/WhatsApp +91 74190 64919.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#09090B] text-white">
      {/* Minimal Distraction-Free Header */}
      <header className="border-b border-white/10 bg-[#09090B]/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link to="/" className="flex items-center gap-2.5">
            <img src={logoImg} alt="Digital In App" width={34} height={34} className="h-8 w-8 rounded-lg bg-white object-contain p-0.5" />
            <span className="font-display text-base font-extrabold">
              Digital<span className="text-indigo-400">In</span>App
            </span>
          </Link>
          <div className="flex items-center gap-2">
            <a
              href="tel:+917419064919"
              onClick={() => fireMarketingEvent("phone_click", { source: `lp_${slug}` })}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 px-3 py-1.5 text-xs font-bold text-white hover:bg-white/10"
            >
              <Phone size={13} /> +91 74190 64919
            </a>
            <a
              href={`https://wa.me/917419064919?text=${encodeURIComponent(data.waMsg)}`}
              target="_blank"
              rel="noreferrer"
              onClick={() => fireMarketingEvent("whatsapp_click", { source: `lp_${slug}` })}
              className="hidden items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-500 sm:inline-flex"
            >
              <FaWhatsapp size={14} /> WhatsApp
            </a>
          </div>
        </div>
      </header>

      <main className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[1.15fr_0.85fr] lg:py-20">
        <div>
          <span className={`inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.06] px-3 py-1 font-mono-tech text-[11px] font-semibold uppercase tracking-wider ${data.accent}`}>
            <Sparkles size={12} /> {data.badge}
          </span>
          <h1 className="type-display mt-5 text-white">{data.headline}</h1>
          <p className="type-lead mt-4 max-w-xl text-slate-300">{data.sub}</p>

          <p className="mt-5 inline-flex rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2 font-mono-tech text-xs font-semibold text-amber-200">
            {data.priceTag}
          </p>

          <ul className="mt-6 space-y-3 text-sm text-slate-200">
            {data.points.map((pt) => (
              <li key={pt} className="flex items-start gap-2.5">
                <CheckCircle2 size={17} className="mt-0.5 shrink-0 text-emerald-400" />
                <span>{pt}</span>
              </li>
            ))}
          </ul>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link to={data.ctaDemo.to} className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/[0.06] px-5 py-3 text-sm font-bold text-white hover:bg-white/[0.12]">
              {data.ctaDemo.label} <ArrowRight size={15} />
            </Link>
            <span className="inline-flex items-center gap-1.5 text-xs text-slate-400">
              <ShieldCheck size={14} className="text-indigo-400" /> 150+ Projects · 120+ Clients
            </span>
          </div>
        </div>

        {/* High-Conversion Short Lead Form */}
        <div className="rounded-3xl border border-white/15 bg-white p-7 text-slate-900 shadow-2xl">
          {done ? (
            <div className="py-8 text-center">
              <CheckCircle2 size={42} className="mx-auto text-emerald-600" />
              <h2 className="mt-3 font-display text-2xl font-extrabold text-slate-950">
                Callback Booked!
              </h2>
              <p className="mt-2 text-sm text-slate-600">
                Our specialist will call or WhatsApp you shortly (9 AM–9 PM IST).
              </p>
              <a
                href={`https://wa.me/917419064919?text=${encodeURIComponent(data.waMsg)}`}
                target="_blank"
                rel="noreferrer"
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white hover:bg-emerald-500"
              >
                <FaWhatsapp size={16} /> Fast-Track on WhatsApp
              </a>
            </div>
          ) : (
            <form onSubmit={submit} className="space-y-3.5">
              <h2 className="font-display text-2xl font-extrabold text-slate-950">
                Get Free Demo &amp; Exact Quote
              </h2>
              <p className="text-xs text-slate-500">
                Takes 20 seconds — direct response from our Dehradun engineering team.
              </p>
              <input
                required
                placeholder="Your Full Name *"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm outline-none focus:border-indigo-500"
              />
              <input
                required
                type="tel"
                placeholder="WhatsApp / Mobile Number *"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm outline-none focus:border-indigo-500"
              />
              <input
                placeholder="Business / Cafe / Startup Name"
                value={form.business}
                onChange={(e) => setForm({ ...form, business: e.target.value })}
                className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm outline-none focus:border-indigo-500"
              />
              <input
                placeholder="City or Approx. Requirement (optional)"
                value={form.budget}
                onChange={(e) => setForm({ ...form, budget: e.target.value })}
                className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm outline-none focus:border-indigo-500"
              />
              <button
                type="submit"
                disabled={busy}
                className={`btn-micro h-12 w-full rounded-xl text-sm font-extrabold shadow-lg transition disabled:opacity-50 ${data.btn}`}
              >
                {busy ? "Submitting..." : "Request Free Callback →"}
              </button>
              <p className="text-center text-[11px] text-slate-400">
                100% private · Zero spam · GSTIN: 05AAZFD3563E1Z8
              </p>
            </form>
          )}
        </div>
      </main>
    </div>
  );
}
