import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { solutions } from "../data/siteData";

function Solutions() {
  return (
    <main className="bg-[#FAFAFA] text-slate-900">
      <section className="relative overflow-hidden bg-[#09090B] py-20 text-white">
        <div className="pointer-events-none absolute inset-0 bg-tech-grid-dark opacity-70" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="font-mono-tech text-[11px] font-medium uppercase tracking-[0.18em] text-indigo-400">
            Solutions
          </p>
          <h1 className="mt-4 max-w-3xl font-display text-4xl font-extrabold tracking-tight md:text-5xl">
            Proven software systems built for real industries.
          </h1>
          <p className="mt-4 max-w-2xl text-[16px] leading-7 text-slate-400">
            Adaptable platforms engineered for restaurants, spiritual media,
            schools, clinics, retail, and growing startups.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="grid gap-6 md:grid-cols-2">
          {solutions.map((item) => (
            <div
              key={item.title}
              className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-8 transition hover:border-slate-300 hover:shadow-md"
            >
              <div>
                <span className="inline-flex rounded-full bg-indigo-50 px-3 py-1 font-mono-tech text-[10px] font-semibold uppercase tracking-wider text-indigo-700">
                  {item.badge || "Solution"}
                </span>

                <h2 className="mt-5 font-display text-2xl font-bold text-slate-950">
                  {item.title}
                </h2>

                <p className="mt-3 text-sm leading-7 text-slate-600">
                  {item.text}
                </p>

                <div className="mt-5 flex flex-wrap gap-1.5">
                  {item.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-md bg-slate-100 px-2.5 py-1 font-mono-tech text-[10px] font-medium text-slate-600"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              <Link
                to={item.link || "/contact"}
                className="mt-7 inline-flex w-fit items-center gap-1.5 text-sm font-semibold text-slate-950 transition group-hover:text-indigo-600"
              >
                {item.cta || "Discuss Project"}
                <ArrowRight size={15} />
              </Link>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}

export default Solutions;
