import { Link } from "react-router-dom";
import { ArrowRight, CheckCircle2 } from "lucide-react";

const stats = [
  { value: "150+", label: "Projects Delivered" },
  { value: "120+", label: "Clients Served" },
  { value: "2", label: "Flagship Products" },
  { value: "24/7", label: "Support Options" },
];

const principles = [
  "Clear communication & sprint transparency",
  "On-time delivery with milestone sign-offs",
  "Clean, maintainable, scalable architecture",
  "SEO-ready & performance-tuned builds",
  "Security & role-based access by default",
  "Long-term support after launch",
];

const pillars = [
  {
    num: "01",
    title: "Strategy First",
    text: "We map business goals, user journeys, and technical architecture before writing code.",
  },
  {
    num: "02",
    title: "Modern Engineering",
    text: "Production-grade React, Node.js, Flutter, MongoDB, and cloud stacks engineered for reliability.",
  },
  {
    num: "03",
    title: "Launch & Long-Term Support",
    text: "Ongoing monitoring, optimizations, feature iterations, and growth support after release.",
  },
];

function About() {
  return (
    <main className="bg-[#FAFAFA] text-slate-900">
      <section className="relative overflow-hidden bg-[#09090B] py-20 text-white md:py-24">
        <div className="pointer-events-none absolute inset-0 bg-tech-grid-dark opacity-70" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="font-mono-tech text-[11px] font-medium uppercase tracking-[0.18em] text-indigo-400">
            About Digital In App
          </p>
          <h1 className="mt-4 max-w-3xl font-display text-4xl font-extrabold leading-[1.08] tracking-tight md:text-5xl">
            Engineering dependable digital products from Dehradun, India.
          </h1>
          <p className="mt-5 max-w-2xl text-[16px] leading-7 text-slate-400">
            Digital In App Pvt. Ltd. builds custom web applications, mobile
            apps, enterprise ERP systems, and in-house products like DineX POS
            and Divine Bhakti AI.
          </p>

          <div className="mt-14 grid grid-cols-2 gap-6 border-t border-white/10 pt-10 md:grid-cols-4">
            {stats.map((s) => (
              <div key={s.label}>
                <p className="font-display text-3xl font-extrabold text-white md:text-4xl">
                  {s.value}
                </p>
                <p className="mt-1 text-xs font-medium text-slate-400 md:text-sm">
                  {s.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-2">
          <div>
            <p className="font-mono-tech text-[11px] font-medium uppercase tracking-[0.18em] text-indigo-600">
              Who We Are
            </p>
            <h2 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-slate-950">
              A product-focused IT partner for ambitious teams.
            </h2>
            <p className="mt-5 text-[15px] leading-7 text-slate-600">
              We help startups, schools, restaurants, clinics, and enterprises
              digitize their core operations — replacing manual spreadsheets
              with reliable software, crisp interfaces, and real-time visibility.
            </p>
            <div className="mt-7 grid gap-3 sm:grid-cols-2">
              {principles.map((p) => (
                <div key={p} className="flex items-start gap-2.5 text-sm text-slate-700">
                  <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-indigo-600" />
                  <span>{p}</span>
                </div>
              ))}
            </div>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/team"
                className="inline-flex items-center gap-2 rounded-lg bg-slate-950 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-600"
              >
                Meet Our Team
                <ArrowRight size={15} />
              </Link>
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 transition hover:bg-slate-50"
              >
                Contact Us
              </Link>
            </div>
          </div>

          <div className="space-y-4">
            {pillars.map((item) => (
              <div
                key={item.num}
                className="rounded-2xl border border-slate-200 bg-white p-7"
              >
                <span className="font-mono-tech text-xs font-semibold text-indigo-600">
                  {item.num}
                </span>
                <h3 className="mt-2 font-display text-xl font-bold text-slate-950">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  {item.text}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}

export default About;
