import { Link } from "react-router-dom";
import { ArrowRight, CheckCircle2, UtensilsCrossed } from "lucide-react";

const SYSTEMS = [
  {
    name: "DineX POS (Digital In App)",
    bestFor: "Cafes, SMB restaurants, hill stations & custom chains",
    price: "₹999 – ₹4,999 / mo",
    inventory: "Built-in + recipe alerts",
    offline: "Yes — full offline queue",
    payments: "Razorpay, Paytm, PayU & UPI QR",
    support: "Direct IST team (9 AM–9 PM)",
    highlight: true,
  },
  {
    name: "Petpooja",
    bestFor: "Large aggregator-heavy restaurant chains",
    price: "Annual license + add-ons",
    inventory: "Available (add-on tiers)",
    offline: "Desktop sync available",
    payments: "Multiple Indian gateways",
    support: "24×7 ticket/call center",
  },
  {
    name: "Restroworks (Posist)",
    bestFor: "Enterprise QSR & multi-country brands",
    price: "Custom enterprise quote",
    inventory: "Enterprise module",
    offline: "Cloud-first / hybrid",
    payments: "Enterprise integrations",
    support: "Dedicated enterprise SLA",
  },
  {
    name: "SlickPOS",
    bestFor: "Quick-service cafes & small bakeries",
    price: "Subscription tiers",
    inventory: "Basic stock tracking",
    offline: "Limited browser cache",
    payments: "UPI / standard cards",
    support: "Email / chat support",
  },
  {
    name: "Zoho POS",
    bestFor: "Existing Zoho Books / Inventory users",
    price: "Per-outlet plans",
    inventory: "Strong (retail + F&B)",
    offline: "Hybrid mode",
    payments: "Zoho / Indian gateways",
    support: "Standard SaaS support",
  },
];

const MUST_HAVES = [
  "Built-in inventory & recipe deduction so food cost leakage stops automatically",
  "Dine-in table billing + live KOT kitchen display + delivery order tracking in one screen",
  "Native Indian payment gateway compatibility (Razorpay, Paytm, PayU & dynamic UPI QR)",
  "Offline-first auto-sync so billing keeps running when hill-station or mall Wi-Fi drops",
  "58mm / 80mm Bluetooth thermal printer support without expensive proprietary hardware",
  "GST-compliant invoicing (CGST/SGST) and reliable human support during peak dinner hours",
];

export default function BestRestaurantPos() {
  return (
    <main className="min-h-screen bg-[#FAFAFA] text-slate-900">
      <section className="border-b border-white/10 bg-[#09090B] py-16 text-white">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <span className="type-label inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-500/10 px-3 py-1 text-emerald-300">
            <UtensilsCrossed size={12} /> 2027 Buyer Guide · India
          </span>
          <h1 className="type-display mt-4 text-white">
            Best Restaurant POS Software in India (2027 Comparison)
          </h1>
          <p className="type-lead mt-4 max-w-3xl text-slate-300">
            Comparing DineX POS, Petpooja, Restroworks, SlickPOS, and Zoho POS on
            built-in inventory, offline billing reliability, Indian payment gateways
            (Razorpay/Paytm/UPI), dine-in + delivery workflows, pricing, and support.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              to="/dinex-demo"
              className="btn-micro inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-bold text-slate-950 hover:bg-emerald-400"
            >
              Try DineX POS Live Demo <ArrowRight size={15} />
            </Link>
            <Link
              to="/dinex-vs-petpooja"
              className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.06] px-5 py-3 text-sm font-bold text-white hover:bg-white/[0.12]"
            >
              DineX vs Traditional POS
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl space-y-12 px-4 py-14 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] text-left text-sm">
              <thead className="bg-slate-950 text-xs uppercase tracking-wider text-slate-300">
                <tr>
                  <th className="px-4 py-4">POS Platform</th>
                  <th className="px-4 py-4">Best For</th>
                  <th className="px-4 py-4">Pricing Model</th>
                  <th className="px-4 py-4">Built-in Inventory</th>
                  <th className="px-4 py-4">Offline Sync</th>
                  <th className="px-4 py-4">Payments</th>
                  <th className="px-4 py-4">Support</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {SYSTEMS.map((s) => (
                  <tr
                    key={s.name}
                    className={s.highlight ? "bg-emerald-50/70" : "hover:bg-slate-50"}
                  >
                    <td className="px-4 py-4 font-bold text-slate-950">
                      {s.name}
                      {s.highlight && (
                        <span className="ml-2 inline-block rounded-full bg-emerald-600 px-2 py-0.5 font-mono-tech text-[10px] font-bold text-white">
                          Best SMB Value
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-4 text-slate-700">{s.bestFor}</td>
                    <td className="px-4 py-4 font-semibold text-slate-900">{s.price}</td>
                    <td className="px-4 py-4 text-slate-700">{s.inventory}</td>
                    <td className="px-4 py-4 text-slate-700">{s.offline}</td>
                    <td className="px-4 py-4 text-slate-700">{s.payments}</td>
                    <td className="px-4 py-4 text-slate-700">{s.support}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="border-t border-slate-100 bg-slate-50 px-5 py-3 text-xs text-slate-500">
            Note: Third-party vendor pricing and module packaging change periodically — confirm exact quotes directly with each provider.
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-7">
            <h2 className="font-display text-xl font-bold text-slate-950">
              6 Essential Features for Dine-In &amp; Delivery
            </h2>
            <ul className="mt-5 space-y-3 text-sm text-slate-700">
              {MUST_HAVES.map((m) => (
                <li key={m} className="flex items-start gap-2.5">
                  <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-emerald-600" />
                  <span>{m}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-col justify-between rounded-2xl bg-[#09090B] p-7 text-white">
            <div>
              <p className="font-mono-tech text-[10px] font-semibold uppercase tracking-wider text-emerald-400">
                Built by Digital In App
              </p>
              <h2 className="mt-2 font-display text-2xl font-extrabold">
                Why Cafes &amp; Restaurants Pick DineX POS
              </h2>
              <p className="mt-3 text-sm leading-6 text-slate-300">
                Unlike bloated legacy systems that charge separately for KOT, Bluetooth
                printing, and offline mode, DineX POS packs core billing, inventory,
                GST reports, and direct engineer support into transparent monthly plans
                starting at ₹999/month.
              </p>
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                to="/dinex-demo"
                className="btn-micro inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-bold text-slate-950 hover:bg-emerald-400"
              >
                Launch Free Sandbox <ArrowRight size={15} />
              </Link>
              <Link
                to="/tools"
                className="inline-flex items-center gap-2 rounded-xl border border-white/15 px-5 py-3 text-sm font-bold text-white hover:bg-white/10"
              >
                Food Cost Calculator
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
