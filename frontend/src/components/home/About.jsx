import { memo } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, CheckCircle2 } from "lucide-react";

const highlights = [
  "Senior-led architecture & clean codebases",
  "Transparent sprint milestones & delivery",
  "Secure backend systems & role controls",
  "Dedicated post-launch support & SLA options",
];

const stats = [
  { value: "150+", label: "Projects Delivered", detail: "Web, mobile, ERP & SaaS" },
  { value: "120+", label: "Clients Served", detail: "Startups, schools & enterprises" },
  { value: "3+", label: "Years Building", detail: "Production software systems" },
  { value: "24/7", label: "Support Options", detail: "Monitoring & fast response" },
];

const About = memo(() => {
  return (
    <section className="bg-[#FAFAFA] py-20 md:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-[1.05fr_0.95fr]">
          <div>
            <p className="font-mono-tech text-[11px] font-medium uppercase tracking-[0.18em] text-indigo-600">
              About Digital In App
            </p>
            <h2 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-slate-950 md:text-4xl">
              Practical software. Clear delivery. Long-term engineering support.
            </h2>
            <p className="mt-5 text-[15px] leading-7 text-slate-600">
              We help growing organizations replace manual workflows with
              dependable software — from customer-facing web platforms and
              Flutter apps to multi-branch ERP systems and AI-powered products.
            </p>

            <div className="mt-7 grid gap-3 sm:grid-cols-2">
              {highlights.map((item) => (
                <div key={item} className="flex items-start gap-2.5">
                  <CheckCircle2
                    size={16}
                    className="mt-0.5 shrink-0 text-indigo-600"
                  />
                  <span className="text-sm font-medium text-slate-700">
                    {item}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/about"
                className="inline-flex items-center gap-2 rounded-lg bg-slate-950 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-600"
              >
                About Our Company
                <ArrowRight size={15} />
              </Link>
              <Link
                to="/trust-center"
                className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 transition hover:border-slate-300 hover:bg-slate-50"
              >
                Security &amp; Trust
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-slate-200 bg-slate-200">
            {stats.map((s) => (
              <div key={s.label} className="bg-white p-6 md:p-8">
                <p className="font-display text-3xl font-extrabold tracking-tight text-slate-950 md:text-4xl">
                  {s.value}
                </p>
                <p className="mt-2 text-sm font-semibold text-slate-900">
                  {s.label}
                </p>
                <p className="mt-1 text-xs text-slate-500">{s.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
});

export default About;
