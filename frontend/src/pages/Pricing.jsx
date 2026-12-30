import { Link } from "react-router-dom";
import { ArrowRight, CheckCircle2 } from "lucide-react";

const webPlans = [
  {
    name: "Landing Page",
    price: "$60",
    period: "/ project",
    desc: "High-converting single-page site for ad campaigns or launches.",
    features: ["Responsive layout", "Lead capture form", "Speed & basic SEO"],
  },
  {
    name: "Business Website",
    price: "$180",
    period: "/ year",
    desc: "Dynamic multi-page website with CMS for growing brands.",
    features: ["5–8 custom pages", "CMS admin panel", "On-page SEO setup"],
    popular: true,
  },
  {
    name: "Custom Web App",
    price: "$600",
    period: "/ year",
    desc: "Full-stack dashboards, APIs, databases, and client portals.",
    features: ["React + Node.js stack", "Role-based auth", "Database & APIs"],
  },
];

const appPlans = [
  {
    name: "Basic Android App",
    price: "$300",
    period: "/ year",
    desc: "Clean 4–5 screen mobile app for business presence.",
    features: ["Modern Android UI", "Static content screens", "Play Store guidance"],
  },
  {
    name: "Cross-Platform App",
    price: "$1,100",
    period: "/ year",
    desc: "Android + iOS app built in Flutter or React Native.",
    features: ["Single codebase", "API & admin sync", "Push notifications"],
    popular: true,
  },
  {
    name: "Custom Enterprise App",
    price: "$1,800",
    period: "/ year",
    desc: "Tailor-made apps with dashboards, payments, and AI workflows.",
    features: ["Custom architecture", "Payment gateways", "Priority SLA support"],
  },
];

const growthPlans = [
  {
    name: "SEO Package",
    price: "$210",
    period: "one-time",
    desc: "On-page + off-page technical optimization for search visibility.",
  },
  {
    name: "Social Media Mgmt",
    price: "$120",
    period: "/ month",
    desc: "12–15 posts with captions, creatives, and scheduling.",
  },
  {
    name: "Full Digital Growth",
    price: "$240",
    period: "/ month",
    desc: "SEO + Social Media + Paid Ads management + Content.",
  },
  {
    name: "App / Web Maintenance",
    price: "$25",
    period: "/ month",
    desc: "Updates, monitoring, fixes, and ongoing reliability checks.",
  },
];

function PlanGrid({ title, subtitle, plans }) {
  return (
    <div className="mt-16">
      <div className="max-w-xl">
        <h2 className="font-display text-2xl font-extrabold tracking-tight text-slate-950 md:text-3xl">
          {title}
        </h2>
        <p className="mt-2 text-sm text-slate-600">{subtitle}</p>
      </div>

      <div className="mt-8 grid gap-6 md:grid-cols-3">
        {plans.map((plan) => (
          <div
            key={plan.name}
            className={`flex flex-col justify-between rounded-2xl border p-7 transition ${
              plan.popular
                ? "border-slate-950 bg-[#09090B] text-white shadow-xl shadow-slate-900/15"
                : "border-slate-200 bg-white text-slate-950"
            }`}
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-lg font-bold">{plan.name}</h3>
                {plan.popular && (
                  <span className="rounded-full bg-indigo-600 px-2.5 py-0.5 font-mono-tech text-[10px] font-medium uppercase tracking-wider text-white">
                    Popular
                  </span>
                )}
              </div>

              <div className="mt-5 flex items-baseline gap-1.5">
                <span className="font-display text-4xl font-extrabold tracking-tight">
                  {plan.price}
                </span>
                <span
                  className={`text-xs font-medium ${
                    plan.popular ? "text-slate-400" : "text-slate-500"
                  }`}
                >
                  {plan.period}
                </span>
              </div>

              <p
                className={`mt-3 text-sm leading-6 ${
                  plan.popular ? "text-slate-300" : "text-slate-600"
                }`}
              >
                {plan.desc}
              </p>

              <ul className="mt-6 space-y-2.5 border-t border-current/10 pt-5">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-center gap-2.5 text-sm">
                    <CheckCircle2
                      size={15}
                      className={plan.popular ? "text-indigo-400" : "text-indigo-600"}
                    />
                    <span className={plan.popular ? "text-slate-200" : "text-slate-700"}>
                      {f}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <Link
              to="/contact"
              className={`mt-7 inline-flex items-center justify-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold transition ${
                plan.popular
                  ? "bg-white text-slate-950 hover:bg-indigo-100"
                  : "bg-slate-950 text-white hover:bg-indigo-600"
              }`}
            >
              Get Proposal
              <ArrowRight size={14} />
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}

function Pricing() {
  return (
    <main className="bg-[#FAFAFA] text-slate-900">
      {/* HERO */}
      <section className="relative overflow-hidden bg-[#09090B] py-20 text-white md:py-24">
        <div className="pointer-events-none absolute inset-0 bg-tech-grid-dark opacity-70" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="font-mono-tech text-[11px] font-medium uppercase tracking-[0.18em] text-indigo-400">
            Transparent Pricing
          </p>
          <h1 className="mt-4 max-w-3xl font-display text-4xl font-extrabold leading-[1.08] tracking-tight md:text-5xl">
            Simple starting plans tailored to your scope.
          </h1>
          <p className="mt-5 max-w-2xl text-[16px] leading-7 text-slate-400">
            Pick a starting package for web, mobile, or growth — and we will
            customize a clear milestone quote for your exact requirements.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-20 pt-4 sm:px-6 lg:px-8">
        <PlanGrid
          title="Websites & Web Applications"
          subtitle="Modern, responsive builds with clean code and SEO fundamentals."
          plans={webPlans}
        />

        <PlanGrid
          title="Mobile Apps & Custom Software"
          subtitle="Flutter, Android, iOS, and full-stack product engineering."
          plans={appPlans}
        />

        {/* DINEX POS HIGHLIGHT */}
        <div className="mt-16 flex flex-col items-start justify-between gap-6 rounded-2xl border border-emerald-500/30 bg-[#022c22] p-8 text-white md:flex-row md:items-center">
          <div>
            <p className="font-mono-tech text-[11px] uppercase tracking-[0.18em] text-emerald-300">
              Flagship SaaS Subscription
            </p>
            <h3 className="mt-2 font-display text-2xl font-extrabold">
              DineX Restaurant POS — Starting at ₹999/month
            </h3>
            <p className="mt-1.5 text-sm text-emerald-100/80">
              Starter (₹999) · Pro SaaS (₹2,499) · Enterprise (₹4,999) — billing,
              KOT, offline sync &amp; thermal printing.
            </p>
          </div>
          <Link
            to="/dinex-pos"
            className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-emerald-400 px-5 py-2.5 text-sm font-bold text-slate-950 transition hover:bg-emerald-300"
          >
            View DineX Plans
            <ArrowRight size={15} />
          </Link>
        </div>

        {/* GROWTH & MAINTENANCE */}
        <div className="mt-16">
          <h2 className="font-display text-2xl font-extrabold tracking-tight text-slate-950 md:text-3xl">
            Growth &amp; Maintenance
          </h2>
          <div className="mt-8 grid gap-px overflow-hidden rounded-2xl border border-slate-200 bg-slate-200 sm:grid-cols-2 lg:grid-cols-4">
            {growthPlans.map((item) => (
              <div key={item.name} className="bg-white p-6">
                <h3 className="font-display text-base font-bold text-slate-950">
                  {item.name}
                </h3>
                <p className="mt-3 font-display text-2xl font-extrabold text-indigo-600">
                  {item.price}{" "}
                  <span className="text-xs font-medium text-slate-500">
                    {item.period}
                  </span>
                </p>
                <p className="mt-2.5 text-xs leading-5 text-slate-600">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}

export default Pricing;
