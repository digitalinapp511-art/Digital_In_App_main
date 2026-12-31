import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import {
  Calculator,
  CheckCircle2,
  Clock,
  Globe,
  Layers,
  Megaphone,
  Send,
  ShoppingCart,
  Smartphone,
  UtensilsCrossed,
} from "lucide-react";
import API from "../api/api";

const PROJECT_TYPES = [
  { id: "web", label: "Business Website / Web App", icon: Globe, base: 18000, weeks: 2 },
  { id: "ecommerce", label: "E-Commerce Platform", icon: ShoppingCart, base: 45000, weeks: 4 },
  { id: "app", label: "Flutter Mobile App", icon: Smartphone, base: 65000, weeks: 6 },
  { id: "erp", label: "Custom ERP / SaaS System", icon: Layers, base: 95000, weeks: 8 },
  { id: "pos", label: "DineX Restaurant POS", icon: UtensilsCrossed, base: 12000, weeks: 1 },
  { id: "seo", label: "SEO & AI Growth Retainer", icon: Megaphone, base: 15000, weeks: 4 },
];

const SCALES = [
  { id: "starter", label: "Starter", mult: 1.0, desc: "Core MVP & clean launch" },
  { id: "growth", label: "Growth", mult: 1.55, desc: "Custom UI, APIs & integrations" },
  { id: "enterprise", label: "Enterprise", mult: 2.3, desc: "Multi-role, scale & SLA" },
];

const ADDONS = [
  { id: "admin", label: "Admin CMS / Control Panel", cost: 12000 },
  { id: "payments", label: "Razorpay / UPI Payments", cost: 8000 },
  { id: "ai", label: "AI Chatbot / Automation", cost: 18000 },
  { id: "whatsapp", label: "WhatsApp & Email Alerts", cost: 7000 },
  { id: "seo", label: "Technical SEO + AI Schema", cost: 9000 },
  { id: "cloud", label: "Cloud Hosting & CI/CD Setup", cost: 6000 },
];

const formatInr = (n) => `₹${Math.round(n).toLocaleString("en-IN")}`;

function CostCalculator() {
  const [typeId, setTypeId] = useState("web");
  const [scaleId, setScaleId] = useState("growth");
  const [addons, setAddons] = useState(["admin", "seo"]);
  const [fastTrack, setFastTrack] = useState(false);

  const [lead, setLead] = useState({ name: "", email: "", phone: "", company: "" });
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  const toggleAddon = (id) =>
    setAddons((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  const estimate = useMemo(() => {
    const type = PROJECT_TYPES.find((t) => t.id === typeId) || PROJECT_TYPES[0];
    const scale = SCALES.find((s) => s.id === scaleId) || SCALES[0];
    const addonTotal = addons.reduce(
      (s, id) => s + (ADDONS.find((a) => a.id === id)?.cost || 0),
      0
    );
    const raw = type.base * scale.mult + addonTotal;
    const adjusted = fastTrack ? raw * 1.25 : raw;
    const min = Math.round(adjusted / 1000) * 1000;
    const max = Math.round((adjusted * 1.22) / 1000) * 1000;
    const baseWeeks = Math.max(1, Math.round(type.weeks * (scale.id === "enterprise" ? 1.6 : scale.id === "growth" ? 1.25 : 1)));
    const weeks = fastTrack ? Math.max(1, Math.ceil(baseWeeks * 0.7)) : baseWeeks;
    return { type, scale, min, max, weeks };
  }, [typeId, scaleId, addons, fastTrack]);

  const sendProposalRequest = async (e) => {
    e.preventDefault();
    setError("");
    if (!API) return setError("Quote service unavailable right now. Please contact us on WhatsApp.");
    setBusy(true);
    try {
      const addonNames = addons.map((id) => ADDONS.find((a) => a.id === id)?.label).filter(Boolean);
      await axios.post(`${API}/send-mail`, {
        name: lead.name.trim(),
        email: lead.email.trim(),
        phone: lead.phone.trim(),
        company: lead.company.trim(),
        service: estimate.type.label,
        budget: `${formatInr(estimate.min)} – ${formatInr(estimate.max)}`,
        source: "Cost Calculator (/calculator)",
        details: `Estimator Scope:\nType: ${estimate.type.label}\nScale: ${estimate.scale.label}\nTimeline: ${fastTrack ? "Fast-Track" : "Standard"} (~${estimate.weeks} weeks)\nAdd-ons: ${addonNames.join(", ") || "None"}`,
      });
      setDone(true);
    } catch (err) {
      setError(err?.response?.data?.message || "Unable to submit request. Try WhatsApp or /contact.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#FAFAFA] text-slate-900">
      <section className="border-b border-white/10 bg-[#09090B] py-14 text-white">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 font-mono-tech text-[11px] uppercase tracking-[0.16em] text-slate-400">
            <Link to="/" className="hover:text-white">Home</Link>
            <span>/</span>
            <span className="text-indigo-300">Cost Estimator</span>
          </div>
          <span className="mt-5 inline-flex items-center gap-2 rounded-full border border-indigo-400/30 bg-indigo-500/10 px-3 py-1 font-mono-tech text-[11px] text-indigo-300">
            <Calculator size={13} /> Instant Budget &amp; Timeline
          </span>
          <h1 className="mt-4 font-display text-4xl font-extrabold tracking-tight sm:text-5xl">
            Estimate your project <span className="text-indigo-400">in 30 seconds.</span>
          </h1>
          <p className="mt-3 max-w-2xl text-base text-slate-300">
            Pick your platform, scope, and features to get a realistic investment range — then lock in an exact proposal from our team.
          </p>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:px-6 lg:grid-cols-[1.3fr_0.7fr] lg:px-8">
        <div className="space-y-8">
          {/* STEP 1 */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="font-display text-lg font-bold text-slate-950">1. What are we building?</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {PROJECT_TYPES.map((t) => {
                const Icon = t.icon;
                const active = typeId === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setTypeId(t.id)}
                    className={`rounded-xl border p-4 text-left transition ${
                      active
                        ? "border-indigo-600 bg-indigo-50 ring-1 ring-indigo-600"
                        : "border-slate-200 bg-slate-50 hover:border-slate-300"
                    }`}
                  >
                    <Icon size={18} className={active ? "text-indigo-600" : "text-slate-600"} />
                    <p className="mt-2.5 text-sm font-bold text-slate-950">{t.label}</p>
                    <p className="mt-0.5 font-mono-tech text-[11px] text-slate-500">From {formatInr(t.base)}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* STEP 2 */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="font-display text-lg font-bold text-slate-950">2. Project Complexity</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              {SCALES.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setScaleId(s.id)}
                  className={`rounded-xl border p-4 text-left transition ${
                    scaleId === s.id
                      ? "border-slate-950 bg-slate-950 text-white"
                      : "border-slate-200 bg-slate-50 text-slate-900 hover:bg-slate-100"
                  }`}
                >
                  <p className="font-display text-sm font-bold">{s.label}</p>
                  <p className={`mt-1 text-xs ${scaleId === s.id ? "text-slate-300" : "text-slate-500"}`}>{s.desc}</p>
                </button>
              ))}
            </div>
          </div>

          {/* STEP 3 */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="font-display text-lg font-bold text-slate-950">3. Optional Features &amp; Speed</h2>
            <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
              {ADDONS.map((a) => {
                const on = addons.includes(a.id);
                return (
                  <label key={a.id} className={`flex cursor-pointer items-center justify-between rounded-xl border px-4 py-3 text-xs transition ${on ? "border-indigo-500 bg-indigo-50/70" : "border-slate-200 bg-slate-50"}`}>
                    <span className="flex items-center gap-2 font-semibold text-slate-900">
                      <input type="checkbox" checked={on} onChange={() => toggleAddon(a.id)} />
                      {a.label}
                    </span>
                    <span className="font-mono-tech text-slate-500">+{formatInr(a.cost)}</span>
                  </label>
                );
              })}
            </div>
            <label className="mt-4 flex cursor-pointer items-center justify-between rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-semibold text-amber-900">
              <span className="flex items-center gap-2">
                <input type="checkbox" checked={fastTrack} onChange={(e) => setFastTrack(e.target.checked)} />
                <Clock size={14} /> Fast-Track Delivery (~30% faster)
              </span>
              <span className="font-mono-tech">+25%</span>
            </label>
          </div>
        </div>

        {/* ESTIMATE CARD */}
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-2xl border border-slate-800 bg-[#09090B] p-6 text-white shadow-xl">
            <p className="font-mono-tech text-[10px] uppercase tracking-[0.18em] text-indigo-400">
              Estimated Investment
            </p>
            <p className="mt-2 font-display text-3xl font-extrabold">
              {formatInr(estimate.min)} – {formatInr(estimate.max)}
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Estimated Timeline: <strong className="text-white">~{estimate.weeks} week{estimate.weeks > 1 ? "s" : ""}</strong> (excl. GST)
            </p>

            {done ? (
              <div className="mt-6 rounded-xl border border-emerald-400/30 bg-emerald-500/10 p-5 text-center">
                <CheckCircle2 size={28} className="mx-auto text-emerald-400" />
                <p className="mt-2 font-display text-base font-bold">Proposal Request Sent!</p>
                <p className="mt-1 text-xs text-slate-300">Our Sales team will reply with an exact PDF quote within 1 business day.</p>
              </div>
            ) : (
              <form onSubmit={sendProposalRequest} className="mt-6 space-y-3 border-t border-white/10 pt-5">
                <p className="text-xs font-semibold text-slate-200">Lock in an Exact Proposal PDF</p>
                {error && <p className="rounded-lg bg-rose-500/20 px-3 py-2 text-[11px] text-rose-200">{error}</p>}
                <input required className="h-10 w-full rounded-lg border border-white/15 bg-white/5 px-3 text-xs text-white outline-none focus:border-indigo-400" placeholder="Your Name *" value={lead.name} onChange={(e) => setLead({ ...lead, name: e.target.value })} />
                <input required type="email" className="h-10 w-full rounded-lg border border-white/15 bg-white/5 px-3 text-xs text-white outline-none focus:border-indigo-400" placeholder="Email Address *" value={lead.email} onChange={(e) => setLead({ ...lead, email: e.target.value })} />
                <input className="h-10 w-full rounded-lg border border-white/15 bg-white/5 px-3 text-xs text-white outline-none focus:border-indigo-400" placeholder="Phone / WhatsApp" value={lead.phone} onChange={(e) => setLead({ ...lead, phone: e.target.value })} />
                <input className="h-10 w-full rounded-lg border border-white/15 bg-white/5 px-3 text-xs text-white outline-none focus:border-indigo-400" placeholder="Company / Brand Name" value={lead.company} onChange={(e) => setLead({ ...lead, company: e.target.value })} />
                <button type="submit" disabled={busy} className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 text-sm font-semibold text-white transition hover:bg-indigo-500 disabled:opacity-60">
                  <Send size={15} /> {busy ? "Sending..." : "Get Exact Proposal →"}
                </button>
              </form>
            )}
          </div>
        </aside>
      </section>
    </main>
  );
}

export default CostCalculator;
