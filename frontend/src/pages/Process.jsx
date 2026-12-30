import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { processSteps } from "../data/siteData";

function Process() {
  return (
    <main className="bg-[#FAFAFA] text-slate-900">
      <section className="relative overflow-hidden bg-[#09090B] py-20 text-white md:py-24">
        <div className="pointer-events-none absolute inset-0 bg-tech-grid-dark opacity-70" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="font-mono-tech text-[11px] font-medium uppercase tracking-[0.18em] text-indigo-400">
            Delivery Process
          </p>
          <h1 className="mt-4 max-w-3xl font-display text-4xl font-extrabold leading-[1.08] tracking-tight md:text-5xl">
            A clear, predictable workflow from idea to launch.
          </h1>
          <p className="mt-5 max-w-2xl text-[16px] leading-7 text-slate-400">
            Every engagement runs in structured milestones so scope, progress,
            and quality remain transparent from day one.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {processSteps.map((item) => (
            <div
              key={item.step}
              className="rounded-2xl border border-slate-200 bg-white p-7"
            >
              <span className="font-mono-tech text-xs font-semibold text-indigo-600">
                {item.step}
              </span>
              <h2 className="mt-4 font-display text-xl font-bold text-slate-950">
                {item.title}
              </h2>
              <p className="mt-3 text-sm leading-6 text-slate-600">
                {item.text}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-12 rounded-2xl border border-slate-200 bg-white p-8 md:flex md:items-center md:justify-between">
          <div>
            <h3 className="font-display text-2xl font-bold text-slate-950">
              Ready to kick off Phase 01?
            </h3>
            <p className="mt-1.5 text-sm text-slate-600">
              Share your requirements and we will prepare a milestone plan.
            </p>
          </div>
          <Link
            to="/contact"
            className="mt-5 inline-flex items-center gap-2 rounded-lg bg-slate-950 px-6 py-3 text-sm font-semibold text-white transition hover:bg-indigo-600 md:mt-0"
          >
            Start Discovery Call <ArrowRight size={15} />
          </Link>
        </div>
      </section>
    </main>
  );
}

export default Process;
