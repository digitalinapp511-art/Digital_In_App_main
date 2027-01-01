import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, CheckCircle2, HelpCircle, Smartphone } from "lucide-react";

const MATRIX = [
  ["Rendering Engine", "Impeller (60–120fps pixel-identical UI)", "New Architecture / Fabric (native views)"],
  ["Startup MVP Speed", "Very fast — single Dart widget tree", "Fast if team already knows React/TS"],
  ["Web Code Sharing", "Separate UI (best for mobile-first apps)", "High code reuse with React web apps"],
  ["Hardware & Offline POS", "Excellent Bluetooth print, SQLite & camera", "Good via Expo / community native modules"],
  ["Payments & IAPs", "Mature Razorpay, PayU, UPI, Apple/Google IAP", "Mature Stripe, Razorpay & RevenueCat"],
  ["Long-Term Maintenance", "Low OS breakage across Android/iOS upgrades", "Occasional native bridge patch upgrades"],
  ["Typical India MVP Cost", "₹65,000 – ₹1,40,000 (4–8 weeks)", "₹75,000 – ₹1,60,000 (5–8 weeks)"],
];

const QUIZ = [
  {
    q: "Do you already have an experienced React/TypeScript web team maintaining this app?",
    a: ["Yes, our React team will build it", "No, hiring a dedicated mobile team"],
    prefer: ["rn", "flutter"],
  },
  {
    q: "How important is pixel-identical custom UI & smooth 60–120fps animations?",
    a: ["Critical (branded consumer/AI app)", "Standard OS-native controls are fine"],
    prefer: ["flutter", "rn"],
  },
  {
    q: "Does the app need Bluetooth printers, offline SQLite sync, or POS hardware?",
    a: ["Yes, offline/hardware workflows", "No, mostly online API screens"],
    prefer: ["flutter", "rn"],
  },
  {
    q: "Are you a startup building your first Android + iOS MVP on a tight budget?",
    a: ["Yes — speed & budget matter most", "We plan heavy web+mobile monorepo reuse"],
    prefer: ["flutter", "rn"],
  },
  {
    q: "Do you plan rich audio/voice/AI tooling (like Divine Bhakti AI)?",
    a: ["Yes — audio, voice & custom UI", "Mostly forms, feeds & dashboards"],
    prefer: ["flutter", "rn"],
  },
];

const FAQS = [
  {
    q: "Flutter vs React Native: which is better for startups on a tight budget in India?",
    a: "Flutter is usually the stronger choice for budget-conscious startups because one Dart codebase produces identical Android and iOS apps with fewer platform-specific UI bugs and lower QA overhead. React Native wins mainly when you already employ a React/TypeScript web team.",
  },
  {
    q: "Which is better for e-commerce mobile apps: Flutter or React Native?",
    a: "Both work well, and Digital In App ships e-commerce apps on Flutter when smooth product animations, offline cart caching, Razorpay/UPI checkout, and fast QA cycles are top priorities. Live proof: our 60+ screen Divine Bhakti AI Flutter super-app with PayU and Razorpay subscriptions.",
  },
  {
    q: "Do I own the source code after Digital In App builds my Flutter or React Native app?",
    a: "Yes — 100% source code, private Git repository, database, and Google Play / Apple App Store deployments transfer to you upon final milestone completion with GST invoicing.",
  },
];

export default function FlutterVsReactNative() {
  const [answers, setAnswers] = useState({});
  const answeredCount = Object.keys(answers).length;
  const flutterScore = Object.values(answers).filter((v) => v === "flutter").length;
  const rnScore = Object.values(answers).filter((v) => v === "rn").length;
  const recommendation =
    answeredCount === QUIZ.length
      ? flutterScore >= rnScore
        ? "Flutter"
        : "React Native"
      : null;

  return (
    <main className="min-h-screen bg-[#FAFAFA] text-slate-900">
      <section className="border-b border-white/10 bg-[#09090B] py-16 text-white">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <span className="type-label inline-flex items-center gap-1.5 rounded-full border border-indigo-400/30 bg-indigo-500/10 px-3 py-1 text-indigo-300">
            <Smartphone size={12} /> 2027 Engineering Comparison
          </span>
          <h1 className="type-display mt-4 text-white">
            Flutter vs React Native: Which Is Better for Your App?
          </h1>
          <p className="type-lead mt-4 max-w-2xl text-slate-300">
            An honest, production-tested guide comparing Impeller vs Fabric performance,
            MVP budget in INR, offline hardware support, and e-commerce readiness for
            startups and enterprises in India.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              to="/calculator"
              className="btn-micro inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white hover:bg-indigo-500"
            >
              Estimate App Cost <ArrowRight size={15} />
            </Link>
            <Link
              to="/flutter-app-development-india"
              className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.06] px-5 py-3 text-sm font-bold text-white hover:bg-white/[0.12]"
            >
              Our Flutter Services
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-5xl space-y-12 px-4 py-14 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 px-6 py-4">
            <h2 className="font-display text-xl font-bold text-slate-950">
              Side-by-Side Technical Comparison
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="bg-slate-950 text-xs uppercase tracking-wider text-slate-300">
                <tr>
                  <th className="px-5 py-3.5">Factor</th>
                  <th className="px-5 py-3.5 text-indigo-300">Flutter (Dart)</th>
                  <th className="px-5 py-3.5">React Native (JS / TS)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {MATRIX.map(([factor, fl, rn]) => (
                  <tr key={factor} className="hover:bg-slate-50">
                    <td className="px-5 py-3.5 font-bold text-slate-950">{factor}</td>
                    <td className="px-5 py-3.5 font-medium text-indigo-900">{fl}</td>
                    <td className="px-5 py-3.5 text-slate-600">{rn}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Interactive Decision Quiz */}
        <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
          <div className="flex items-center gap-2 text-indigo-600">
            <HelpCircle size={18} />
            <p className="font-mono-tech text-[11px] font-semibold uppercase tracking-wider">
              Interactive Tool
            </p>
          </div>
          <h2 className="mt-2 font-display text-2xl font-bold text-slate-950">
            60-Second Flutter vs React Native Quiz
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Answer 5 quick questions to get an instant recommendation for your project.
          </p>

          <div className="mt-6 space-y-4">
            {QUIZ.map((item, idx) => (
              <div key={item.q} className="rounded-xl border border-slate-200 bg-[#FAFAFA] p-4">
                <p className="text-sm font-bold text-slate-950">
                  {idx + 1}. {item.q}
                </p>
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  {item.a.map((label, optIdx) => {
                    const pick = item.prefer[optIdx];
                    const selected = answers[idx] === pick;
                    return (
                      <button
                        key={label}
                        type="button"
                        onClick={() => setAnswers((prev) => ({ ...prev, [idx]: pick }))}
                        className={`rounded-lg border px-3.5 py-2.5 text-left text-xs font-semibold transition ${
                          selected
                            ? "border-indigo-600 bg-indigo-600 text-white shadow-sm"
                            : "border-slate-200 bg-white text-slate-700 hover:border-indigo-300"
                        }`}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          {recommendation && (
            <div className="mt-6 flex flex-col justify-between gap-4 rounded-2xl bg-[#09090B] p-6 text-white sm:flex-row sm:items-center">
              <div>
                <p className="font-mono-tech text-[10px] uppercase tracking-wider text-emerald-400">
                  Recommended Stack ({flutterScore} Flutter · {rnScore} React Native)
                </p>
                <h3 className="mt-1 font-display text-2xl font-extrabold">
                  Best Fit: {recommendation}
                </h3>
                <p className="mt-1 text-xs text-slate-400">
                  {recommendation === "Flutter"
                    ? "Flutter gives you faster MVP delivery, smoother custom UI, offline/POS hardware strength, and lower QA overhead."
                    : "React Native lets you leverage existing React/TypeScript engineers and share logic across web and mobile."}
                </p>
              </div>
              <Link
                to="/contact"
                className="btn-micro inline-flex shrink-0 items-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-bold text-slate-950 hover:bg-emerald-400"
              >
                Get Free Architecture Call <ArrowRight size={15} />
              </Link>
            </div>
          )}
        </div>

        {/* FAQ */}
        <div className="rounded-2xl border border-slate-200 bg-white p-7">
          <h2 className="font-display text-xl font-bold text-slate-950">
            Frequently Asked Questions
          </h2>
          <div className="mt-5 space-y-4">
            {FAQS.map((f) => (
              <div key={f.q} className="rounded-xl border border-slate-100 bg-slate-50 p-5">
                <h3 className="flex items-start gap-2 font-display text-base font-bold text-slate-950">
                  <CheckCircle2 size={17} className="mt-0.5 shrink-0 text-indigo-600" />
                  <span>{f.q}</span>
                </h3>
                <p className="mt-2 pl-6 text-sm leading-6 text-slate-600">{f.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
