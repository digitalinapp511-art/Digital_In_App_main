import { Link } from "react-router-dom";
import { ArrowRight, CheckCircle2, MinusCircle } from "lucide-react";

const COMPARISONS = {
  "dinex-vs-petpooja": {
    eyebrow: "POS Comparison · 2027 Guide",
    title: "DineX POS vs Traditional Cloud POS",
    subtitle:
      "Compare pricing transparency, offline reliability for hill-station Wi-Fi drops, Bluetooth KOT printing, and custom feature flexibility.",
    ourName: "DineX POS (Digital In App)",
    otherName: "Typical Legacy POS",
    rows: [
      ["Starting Monthly Plan", "₹999 / month (all core tools)", "Higher add-on fees per module"],
      ["Offline Billing Auto-Sync", "Built-in queue (great for hills)", "Often limited or add-on"],
      ["58mm/80mm Bluetooth Print", "Included in Pro", "Extra hardware/plugin costs"],
      ["Custom Features & Branding", "Direct engineer customization", "Locked one-size-fits-all"],
      ["Direct WhatsApp / Founder Support", "9 AM–9 PM IST direct team", "Multi-layer ticket queues"],
      ["Data Ownership", "Dedicated outlet backup", "Platform lock-in"],
    ],
    ctaLabel: "Try Live DineX POS Demo",
    ctaLink: "/dinex-demo",
  },
  "custom-erp-vs-saas": {
    eyebrow: "Architecture Guide · Enterprise",
    title: "Custom ERP vs Per-Seat SaaS Subscriptions",
    subtitle:
      "Why growing IT agencies, schools, and SMEs in Noida NCR & Uttarakhand switch from expensive per-user SaaS licenses to owned custom ERPs.",
    ourName: "Custom ERP (Digital In App)",
    otherName: "Per-Seat SaaS Tools",
    rows: [
      ["Cost for 30+ Employees", "One-time build + tiny hosting", "₹30,000–₹90,000+ every month"],
      ["Workflow Match", "100% built for your departments", "Force team into generic flows"],
      ["Database & Code Ownership", "You own your MongoDB/SQL & data", "Vendor owns platform access"],
      ["Client Portal + HR + Payroll + GST", "Unified in 1 login system", "4–6 separate disconnected apps"],
      ["AI Automation & DIVA Copilot", "Built right into your ERP", "Expensive AI add-on tiers"],
      ["Long-Term 3-Year ROI", "Massive cost savings", "Compounding annual price hikes"],
    ],
    ctaLabel: "Estimate Your Custom ERP",
    ctaLink: "/calculator",
  },
};

export default function ComparePage({ slug }) {
  const data = COMPARISONS[slug] || COMPARISONS["dinex-vs-petpooja"];

  return (
    <main className="min-h-screen bg-[#FAFAFA] text-slate-900">
      <section className="border-b border-white/10 bg-[#09090B] py-16 text-white">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <span className="type-label inline-flex rounded-full border border-indigo-400/30 bg-indigo-500/10 px-3 py-1 text-indigo-300">
            {data.eyebrow}
          </span>
          <h1 className="type-display mt-4 text-white">{data.title}</h1>
          <p className="type-lead mt-4 max-w-2xl text-slate-300">{data.subtitle}</p>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[620px] text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-950 text-white">
                <tr>
                  <th className="px-5 py-4 text-xs font-bold uppercase tracking-wider text-slate-300">Feature</th>
                  <th className="px-5 py-4 text-xs font-bold uppercase tracking-wider text-emerald-300">{data.ourName}</th>
                  <th className="px-5 py-4 text-xs font-bold uppercase tracking-wider text-slate-400">{data.otherName}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.rows.map(([feat, ours, other]) => (
                  <tr key={feat} className="hover:bg-slate-50">
                    <td className="px-5 py-4 font-bold text-slate-950">{feat}</td>
                    <td className="px-5 py-4 text-emerald-800">
                      <span className="inline-flex items-center gap-2 font-semibold">
                        <CheckCircle2 size={15} className="shrink-0 text-emerald-600" /> {ours}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-slate-500">
                      <span className="inline-flex items-center gap-2">
                        <MinusCircle size={15} className="shrink-0 text-slate-400" /> {other}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-[#09090B] p-7 text-white">
          <div>
            <h2 className="type-h3 text-white">Ready to see it in action?</h2>
            <p className="mt-1 text-sm text-slate-400">Free consultation for restaurants, startups &amp; enterprises across India.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link to={data.ctaLink} className="btn-micro inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white hover:bg-indigo-500">
              {data.ctaLabel} <ArrowRight size={15} />
            </Link>
            <Link to="/contact" className="inline-flex items-center gap-2 rounded-xl border border-white/15 px-5 py-3 text-sm font-bold text-white hover:bg-white/10">
              Talk to Sales
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
