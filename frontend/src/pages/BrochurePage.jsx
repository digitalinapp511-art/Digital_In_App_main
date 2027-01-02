import { useState } from "react";
import { Check, Copy, Mail, MapPin, Phone, Printer, ShieldCheck } from "lucide-react";
import logoImg from "../assets/logo.png";

const SERVICES = [
  ["Business & Corporate Websites", "₹18,000+", "10–14 days", "React, Vite, Mobile-first, Technical & AI SEO (GEO), Admin CMS"],
  ["E-Commerce & Custom Web Apps", "₹45,000+", "3–5 weeks", "Razorpay/PayU/UPI checkout, GST invoices, inventory & orders"],
  ["Flutter Mobile Apps (Android & iOS)", "₹65,000+", "4–8 weeks", "Single codebase, offline sync, push alerts, Apple/Google IAP"],
  ["Custom ERP / HRMS / School ERP", "₹95,000+", "6–10 weeks", "10-dept RBAC, attendance, payroll, GST billing, client portal"],
  ["AI Automation & RAG Assistants", "Custom Quote", "2–4 weeks", "n8n/Make + ERP integration, invoice parsing, WhatsApp/voice bots"],
  ["SEO + AI Search (GEO) Retainer", "₹15,000/mo", "Ongoing", "Local GBP, Technical SEO, weekly blogs, ChatGPT/Gemini readiness"],
];

const PRODUCTS = [
  {
    name: "DineX Restaurant POS SaaS",
    price: "₹999 – ₹4,999 / month",
    desc: "Offline-first billing, built-in recipe inventory, live KOT kitchen display, Bluetooth 58/80mm printing, Razorpay/Paytm/UPI QR & GST reports.",
    url: "digitalinapp.in/dinex-demo",
  },
  {
    name: "Divine Bhakti AI Super-App",
    price: "Custom Build Reference",
    desc: "60+ Flutter screens with 13+ AI devotional tools (Gita Guru, AI Pandit Ji, Voice Naam Jaap, Daily Panchang) & PayU/Razorpay subscriptions.",
    url: "digitalinapp.in/divine-bhakti",
  },
  {
    name: "DIVA AI Studio",
    price: "Free to Try Online",
    desc: "13-mode Digital Intelligent Virtual Assistant — deep research citations, live HTML builder, Vision, Voice & native WebRTC live expert calls.",
    url: "digitalinapp.in/ai",
  },
];

export default function BrochurePage() {
  const [copied, setCopied] = useState(false);

  const copyUrl = () => {
    navigator.clipboard?.writeText("https://digitalinapp.in/brochure").catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <main className="min-h-screen bg-slate-100 py-10 print:bg-white print:py-0">
      {/* Toolbar hidden on Print/PDF */}
      <div className="mx-auto mb-6 flex max-w-4xl flex-wrap items-center justify-between gap-3 px-4 print:hidden">
        <div>
          <h1 className="font-display text-lg font-extrabold text-slate-950">
            Company Profile &amp; Brochure (PDF Ready)
          </h1>
          <p className="text-xs text-slate-500">
            Click &ldquo;Download / Print PDF&rdquo; and choose &ldquo;Save as PDF&rdquo; for a crisp A4 sales brochure.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={copyUrl}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-800 hover:bg-slate-50"
          >
            {copied ? <Check size={14} className="text-emerald-600" /> : <Copy size={14} />}
            {copied ? "Link Copied!" : "Copy Share Link"}
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-5 py-2 text-xs font-bold text-white shadow hover:bg-indigo-500"
          >
            <Printer size={14} /> Download / Print PDF
          </button>
        </div>
      </div>

      {/* A4 Brochure Sheet */}
      <article className="mx-auto max-w-4xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl print:max-w-none print:rounded-none print:border-0 print:shadow-none">
        {/* Cover Header */}
        <header className="bg-[#09090B] px-8 py-10 text-white print:px-8 print:py-8">
          <div className="flex flex-wrap items-center justify-between gap-6">
            <div className="flex items-center gap-3.5">
              <img
                src={logoImg}
                alt="Digital In App"
                width={56}
                height={56}
                className="h-14 w-14 rounded-2xl bg-white p-1 object-contain"
              />
              <div>
                <p className="font-mono-tech text-[10px] font-semibold uppercase tracking-[0.18em] text-indigo-300">
                  MSME Registered · GSTIN: 05AAZFD3563E1Z8
                </p>
                <p className="font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
                  Digital In App Pvt. Ltd.
                </p>
                <p className="text-xs text-slate-400">
                  Websites · Flutter Apps · Restaurant POS SaaS · Custom ERP &amp; AI Automation
                </p>
              </div>
            </div>
            <div className="text-left text-xs text-slate-300 sm:text-right">
              <p className="font-bold text-white">150+ Projects Delivered</p>
              <p>120+ Clients Served · 3 Flagship Products</p>
              <p className="mt-1 font-mono-tech text-[11px] text-cyan-300">digitalinapp.in</p>
            </div>
          </div>
        </header>

        <div className="space-y-8 p-8 print:space-y-6 print:p-7">
          {/* Who We Are */}
          <section>
            <h2 className="font-display text-base font-extrabold uppercase tracking-wider text-indigo-700">
              About Digital In App
            </h2>
            <p className="mt-2 text-sm leading-6 text-slate-700">
              Headquartered in Patel Nagar, Dehradun and serving startups, restaurants, schools, hotels,
              and enterprises across <strong>Haridwar, Mussoorie, Rishikesh, Noida, Delhi NCR &amp; India</strong>,
              Digital In App Pvt. Ltd. designs and ships production software alongside our own SaaS &amp; AI platforms.
            </p>
          </section>

          {/* Services & Starting Prices */}
          <section>
            <h2 className="font-display text-base font-extrabold uppercase tracking-wider text-indigo-700">
              Engineering Services &amp; Starting Prices (INR, excl. GST)
            </h2>
            <div className="mt-3 overflow-hidden rounded-xl border border-slate-200">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="bg-slate-950 text-[11px] uppercase tracking-wider text-slate-200">
                  <tr>
                    <th className="px-4 py-2.5">Service</th>
                    <th className="px-4 py-2.5">Starts At</th>
                    <th className="px-4 py-2.5">Timeline</th>
                    <th className="px-4 py-2.5">Key Deliverables</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {SERVICES.map(([name, price, time, desc]) => (
                    <tr key={name}>
                      <td className="px-4 py-2.5 font-bold text-slate-950">{name}</td>
                      <td className="px-4 py-2.5 font-semibold text-indigo-700 whitespace-nowrap">{price}</td>
                      <td className="px-4 py-2.5 text-slate-600 whitespace-nowrap">{time}</td>
                      <td className="px-4 py-2.5 text-slate-600">{desc}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Flagship Products */}
          <section>
            <h2 className="font-display text-base font-extrabold uppercase tracking-wider text-indigo-700">
              Flagship In-House Products
            </h2>
            <div className="mt-3 grid gap-3 sm:grid-cols-3">
              {PRODUCTS.map((p) => (
                <div key={p.name} className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <h3 className="font-display text-sm font-extrabold text-slate-950">{p.name}</h3>
                  <p className="mt-0.5 font-mono-tech text-[10px] font-semibold text-emerald-700">{p.price}</p>
                  <p className="mt-2 text-xs leading-5 text-slate-600">{p.desc}</p>
                  <p className="mt-2 font-mono-tech text-[10px] font-bold text-indigo-700">{p.url}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Guarantees */}
          <section className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4">
            <h2 className="flex items-center gap-1.5 font-display text-sm font-extrabold text-emerald-950">
              <ShieldCheck size={16} className="text-emerald-700" /> Client Guarantees &amp; Terms
            </h2>
            <div className="mt-2 grid gap-2 text-xs text-emerald-900 sm:grid-cols-3">
              <p><strong>100% Ownership:</strong> Source code, Git repo, DB &amp; Play/App Store accounts.</p>
              <p><strong>Fair Milestones:</strong> 40% kickoff / 30% staging demo / 30% launch (GST invoice).</p>
              <p><strong>Post-Launch Care:</strong> 30–90 days bug-fix warranty + 9 AM–9 PM IST support.</p>
            </div>
          </section>

          {/* Contact Footer */}
          <footer className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-5 text-xs text-slate-700">
            <div className="space-y-1">
              <p className="flex items-center gap-1.5 font-semibold text-slate-950">
                <MapPin size={13} className="text-indigo-600" />
                3rd Floor, Ashoka Apartment, THDC Colony, Patel Nagar, Dehradun, UK 248001
              </p>
              <p className="text-[11px] text-slate-500">
                Founder &amp; CEO: Vikrant Bhawani · Co-Founder &amp; COO: Ankit Kumar
              </p>
            </div>
            <div className="space-y-1 text-left sm:text-right">
              <p className="flex items-center gap-1.5 font-bold text-slate-950 sm:justify-end">
                <Phone size={13} className="text-emerald-600" /> +91 74190 64919 / +91 74568 04919
              </p>
              <p className="flex items-center gap-1.5 font-semibold text-indigo-700 sm:justify-end">
                <Mail size={13} /> digitalinapp511@gmail.com
              </p>
            </div>
          </footer>
        </div>
      </article>
    </main>
  );
}
