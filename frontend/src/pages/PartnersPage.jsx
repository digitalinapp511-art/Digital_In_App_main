import { useState } from "react";
import axios from "axios";
import { ArrowRight, Calculator, Check, CheckCircle2, Copy, Handshake, Link2, Send } from "lucide-react";
import API from "../api/api";

const TIERS = [
  { name: "Referral Partner", pct: "10%", who: "Freelancers, consultants & past clients", earn: "₹1,800 – ₹9,500 per deal" },
  { name: "Regional Agency Partner", pct: "15%", who: "CA firms, marketing agencies & POS resellers", earn: "₹15,000+ / month recurring" },
  { name: "Enterprise Reseller", pct: "20%", who: "Noida NCR & Uttarakhand IT channel partners", earn: "Custom white-label margins" },
];

export default function PartnersPage() {
  const [staff, setStaff] = useState(10);
  const [hoursSaved, setHoursSaved] = useState(2);
  const [hourlyRate, setHourlyRate] = useState(250);
  const [refCode, setRefCode] = useState("");
  const [copiedRef, setCopiedRef] = useState(false);
  const cleanCode = refCode.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, "").slice(0, 24);
  const refUrl = cleanCode ? `https://digitalinapp.in/?ref=${cleanCode}` : "https://digitalinapp.in/?ref=YOURNAME";

  const monthlySaved = staff * hoursSaved * hourlyRate * 24;
  const yearlySaved = monthlySaved * 12;

  const [form, setForm] = useState({ name: "", phone: "", email: "", city: "", profile: "Freelancer / Consultant" });
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  const submitPartner = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.phone.trim()) return;
    setBusy(true);
    try {
      await axios.post(`${API}/send-mail`, {
        name: form.name.trim(),
        phone: form.phone.trim(),
        email: form.email.trim() || "partner@digitalinapp.in",
        company: form.profile,
        service: "Partner / Reseller Program",
        source: "Partner Program (/partners)",
        details: `City: ${form.city}\nProfile: ${form.profile}`,
      });
      setDone(true);
    } catch {
      alert("Could not submit right now. WhatsApp +91 74190 64919.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#FAFAFA] text-slate-900">
      <section className="border-b border-white/10 bg-[#09090B] py-16 text-white">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <span className="type-label inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-500/10 px-3 py-1 text-emerald-300">
            <Handshake size={13} /> Partner &amp; Reseller Program
          </span>
          <h1 className="type-display mt-4 text-white">
            Grow with Digital In App — <span className="text-emerald-400">earn up to 20%.</span>
          </h1>
          <p className="type-lead mt-4 max-w-2xl text-slate-300">
            Refer restaurants for DineX POS, startups for Websites/Flutter Apps, or enterprises for Custom ERP &amp; AI Automation across Noida NCR &amp; Uttarakhand.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl space-y-12 px-4 py-14 sm:px-6 lg:px-8">
        {/* COMMISSION TIERS */}
        <div className="grid gap-5 md:grid-cols-3">
          {TIERS.map((t) => (
            <div key={t.name} className="card-micro rounded-2xl border border-slate-200 bg-white p-6">
              <p className="font-display text-4xl font-extrabold text-indigo-600">{t.pct}</p>
              <h2 className="mt-2 font-display text-lg font-bold text-slate-950">{t.name}</h2>
              <p className="mt-1 text-xs text-slate-500">{t.who}</p>
              <p className="mt-4 rounded-xl bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-800">{t.earn}</p>
            </div>
          ))}
        </div>

        {/* AI & AUTOMATION ROI CALCULATOR */}
        <div className="grid gap-8 rounded-3xl border border-slate-800 bg-[#09090B] p-8 text-white lg:grid-cols-2">
          <div>
            <span className="type-label inline-flex items-center gap-1.5 text-cyan-300">
              <Calculator size={13} /> Interactive AI &amp; ERP ROI Calculator
            </span>
            <h2 className="type-h2 mt-2 text-white">See what automation saves every month.</h2>
            <div className="mt-6 space-y-5 text-sm">
              <div>
                <div className="mb-1 flex justify-between"><span>Team / Staff Size</span><strong>{staff} people</strong></div>
                <input type="range" min="1" max="100" value={staff} onChange={(e) => setStaff(Number(e.target.value))} className="w-full accent-indigo-500" />
              </div>
              <div>
                <div className="mb-1 flex justify-between"><span>Hours Saved / Person / Day</span><strong>{hoursSaved} hrs</strong></div>
                <input type="range" min="0.5" max="4" step="0.5" value={hoursSaved} onChange={(e) => setHoursSaved(Number(e.target.value))} className="w-full accent-cyan-400" />
              </div>
              <div>
                <div className="mb-1 flex justify-between"><span>Avg. Staff Cost / Hour</span><strong>₹{hourlyRate}/hr</strong></div>
                <input type="range" min="100" max="1500" step="50" value={hourlyRate} onChange={(e) => setHourlyRate(Number(e.target.value))} className="w-full accent-emerald-400" />
              </div>
            </div>
          </div>
          <div className="flex flex-col justify-center rounded-2xl border border-white/10 bg-white/[0.05] p-7 text-center">
            <p className="type-label text-indigo-300">Estimated Monthly Savings</p>
            <p className="mt-2 font-display text-4xl font-extrabold text-emerald-400">
              ₹{Math.round(monthlySaved).toLocaleString("en-IN")}
            </p>
            <p className="mt-2 text-sm text-slate-300">
              Yearly Impact: <strong className="text-white">₹{Math.round(yearlySaved).toLocaleString("en-IN")}</strong> saved in manual effort
            </p>
            <a href="#apply" className="btn-micro mx-auto mt-6 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-xs font-extrabold text-slate-950">
              Pitch This to Clients <ArrowRight size={14} />
            </a>
          </div>
        </div>

        {/* PERSONAL REFERRAL LINK GENERATOR */}
        <div className="rounded-3xl border border-indigo-200 bg-indigo-50/70 p-7">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
            <div>
              <p className="inline-flex items-center gap-1.5 font-mono-tech text-[11px] font-bold uppercase tracking-wider text-indigo-700">
                <Link2 size={14} /> Instant Referral Link Generator
              </p>
              <h2 className="mt-1 font-display text-xl font-bold text-slate-950">
                Create your trackable link — auto-attributed on every lead
              </h2>
            </div>
            <input
              placeholder="Enter your name/code (e.g. RAHUL27)"
              value={refCode}
              onChange={(e) => setRefCode(e.target.value)}
              className="h-11 w-full rounded-xl border border-indigo-200 bg-white px-3.5 text-sm font-semibold outline-none focus:border-indigo-500 md:w-72"
            />
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <code className="flex-1 truncate rounded-xl border border-indigo-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-800">
              {refUrl}
            </code>
            <button
              type="button"
              onClick={() => {
                navigator.clipboard?.writeText(refUrl).catch(() => {});
                setCopiedRef(true);
                setTimeout(() => setCopiedRef(false), 2000);
              }}
              className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-slate-950 px-4 text-xs font-bold text-white hover:bg-indigo-600"
            >
              {copiedRef ? <Check size={14} /> : <Copy size={14} />} {copiedRef ? "Copied!" : "Copy Link"}
            </button>
          </div>
        </div>

        {/* JOIN FORM */}
        <div id="apply" className="mx-auto max-w-2xl rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
          {done ? (
            <div className="py-6 text-center">
              <CheckCircle2 size={36} className="mx-auto text-emerald-600" />
              <h3 className="mt-3 font-display text-xl font-bold text-slate-950">Application Received!</h3>
              <p className="mt-1 text-sm text-slate-600">Our Partnerships Lead will call/WhatsApp you with your referral kit within 24 hours.</p>
            </div>
          ) : (
            <form onSubmit={submitPartner} className="space-y-4">
              <h2 className="type-h3 text-slate-950">Apply to Become a Partner</h2>
              <div className="grid gap-3 sm:grid-cols-2">
                <input required placeholder="Full Name *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="h-11 rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm outline-none focus:border-indigo-500" />
                <input required type="tel" placeholder="Phone / WhatsApp *" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="h-11 rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm outline-none focus:border-indigo-500" />
                <input type="email" placeholder="Email (optional)" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="h-11 rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm outline-none focus:border-indigo-500" />
                <input placeholder="City (e.g. Noida / Dehradun)" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} className="h-11 rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm outline-none focus:border-indigo-500" />
              </div>
              <select value={form.profile} onChange={(e) => setForm({ ...form, profile: e.target.value })} className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm">
                <option>Freelancer / Consultant</option>
                <option>Marketing / Web Agency</option>
                <option>CA / Accounting Firm</option>
                <option>Restaurant / POS Reseller</option>
              </select>
              <button type="submit" disabled={busy} className="btn-micro inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-slate-950 text-sm font-bold text-white hover:bg-indigo-600 disabled:opacity-50">
                <Send size={15} /> {busy ? "Submitting..." : "Join Partner Program →"}
              </button>
            </form>
          )}
        </div>
      </section>
    </main>
  );
}
