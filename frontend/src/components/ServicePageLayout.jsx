import { Link } from "react-router-dom";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { FaWhatsapp } from "react-icons/fa";

function ServicePageLayout({
  eyebrow,
  title,
  highlight,
  subtitle,
  ctaLabel = "Start a Project",
  icon: Icon,
  modules = [],
  deliverables = [],
  relatedProduct = null,
}) {
  return (
    <main className="overflow-x-hidden bg-[#FAFAFA] text-slate-900">
      {/* HERO */}
      <section className="relative overflow-hidden bg-[#09090B] py-20 text-white md:py-24">
        <div className="pointer-events-none absolute inset-0 bg-tech-grid-dark opacity-70" />
        <div className="pointer-events-none absolute left-1/3 top-[-120px] h-[380px] w-[520px] rounded-full bg-indigo-600/20 blur-[130px]" />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-6 flex items-center gap-2 font-mono-tech text-[11px] uppercase tracking-[0.16em] text-slate-400">
            <Link to="/" className="hover:text-white">Home</Link>
            <span>/</span>
            <Link to="/services" className="hover:text-white">Services</Link>
            <span>/</span>
            <span className="text-indigo-300">{eyebrow}</span>
          </div>

          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1.5 font-mono-tech text-[11px] font-medium uppercase tracking-[0.16em] text-indigo-300">
              {Icon && <Icon size={13} />}
              {eyebrow}
            </div>

            <h1 className="mt-6 font-display text-4xl font-extrabold leading-[1.08] tracking-tight text-white md:text-5xl">
              {title}{" "}
              {highlight && (
                <span className="bg-gradient-to-r from-indigo-300 via-violet-300 to-sky-300 bg-clip-text text-transparent">
                  {highlight}
                </span>
              )}
            </h1>

            <p className="mt-5 text-[16px] leading-7 text-slate-400">
              {subtitle}
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 rounded-lg bg-white px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-indigo-100"
              >
                {ctaLabel}
                <ArrowRight size={15} />
              </Link>
              <a
                href="https://wa.me/917419064919"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-white/[0.04] px-6 py-3 text-sm font-semibold text-white transition hover:border-emerald-400/50 hover:bg-emerald-600"
              >
                <FaWhatsapp size={16} />
                WhatsApp
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* MODULES GRID */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="font-mono-tech text-[11px] font-medium uppercase tracking-[0.18em] text-indigo-600">
            What We Deliver
          </p>
          <h2 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-slate-950">
            Core capabilities &amp; modules
          </h2>
        </div>

        <div className="mt-10 grid gap-px overflow-hidden rounded-2xl border border-slate-200 bg-slate-200 md:grid-cols-2 lg:grid-cols-3">
          {modules.map((mod, idx) => (
            <div key={mod.title} className="bg-white p-7 transition hover:bg-slate-50/80">
              <span className="font-mono-tech text-xs font-medium text-indigo-600">
                {String(idx + 1).padStart(2, "0")}
              </span>
              <h3 className="mt-4 font-display text-lg font-bold text-slate-950">
                {mod.title}
              </h3>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                {mod.desc}
              </p>
            </div>
          ))}
        </div>

        {/* DELIVERABLES & RELATED PRODUCT */}
        {(deliverables.length > 0 || relatedProduct) && (
          <div className="mt-14 grid gap-6 lg:grid-cols-2">
            {deliverables.length > 0 && (
              <div className="rounded-2xl border border-slate-200 bg-white p-7 md:p-8">
                <p className="font-mono-tech text-[11px] font-medium uppercase tracking-[0.18em] text-indigo-600">
                  Engineering Standards
                </p>
                <h3 className="mt-2 font-display text-2xl font-bold text-slate-950">
                  Included in every build
                </h3>
                <ul className="mt-6 grid gap-3 sm:grid-cols-2">
                  {deliverables.map((d) => (
                    <li key={d} className="flex items-start gap-2.5 text-sm text-slate-700">
                      <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-indigo-600" />
                      <span>{d}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {relatedProduct && (
              <div className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-[#0D0D11] p-7 text-white md:p-8">
                <div>
                  <p className="font-mono-tech text-[11px] font-medium uppercase tracking-[0.18em] text-indigo-300">
                    Featured Case Study
                  </p>
                  <h3 className="mt-2 font-display text-2xl font-bold text-white">
                    {relatedProduct.title}
                  </h3>
                  <p className="mt-3 text-sm leading-6 text-slate-400">
                    {relatedProduct.desc}
                  </p>
                </div>
                <Link
                  to={relatedProduct.link}
                  className="mt-6 inline-flex w-fit items-center gap-2 rounded-lg bg-white px-5 py-2.5 text-xs font-bold text-slate-950 transition hover:bg-indigo-100"
                >
                  {relatedProduct.cta}
                  <ArrowRight size={14} />
                </Link>
              </div>
            )}
          </div>
        )}
      </section>

      {/* BOTTOM CTA */}
      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-6 rounded-2xl bg-[#09090B] p-8 text-white md:flex-row md:items-center md:p-12">
          <div>
            <h2 className="font-display text-2xl font-extrabold md:text-3xl">
              Ready to discuss your {eyebrow.toLowerCase()} project?
            </h2>
            <p className="mt-2 text-sm text-slate-400">
              Get a clear architecture plan, timeline, and estimate within one business day.
            </p>
          </div>
          <Link
            to="/contact"
            className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-white px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-indigo-100"
          >
            Get Proposal
            <ArrowRight size={15} />
          </Link>
        </div>
      </section>
    </main>
  );
}

export default ServicePageLayout;
