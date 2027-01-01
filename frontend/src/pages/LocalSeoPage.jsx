import { Link } from "react-router-dom";
import { ArrowRight, CheckCircle2, MapPin, Phone, Sparkles } from "lucide-react";
import { useSiteConfig } from "../context/SiteConfigContext";
import { LOCAL_SEO_PAGES } from "../data/localSeoPages";

function LocalSeoPage({ slug }) {
  const { config } = useSiteConfig();
  const page = LOCAL_SEO_PAGES[slug] || LOCAL_SEO_PAGES["website-development-dehradun"];
  const phonePrimary = config.contact?.phonePrimary || "+91 7419064919";
  const phoneHref = `tel:${phonePrimary.replace(/\s+/g, "")}`;

  return (
    <main className="min-h-screen bg-[#FAFAFA] text-slate-900">
      <section className="border-b border-white/10 bg-[#09090B] py-16 text-white">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 font-mono-tech text-[11px] uppercase tracking-[0.16em] text-slate-400">
            <Link to="/" className="hover:text-white">Home</Link>
            <span>/</span>
            <Link to="/services" className="hover:text-white">Services</Link>
            <span>/</span>
            <span className="text-indigo-300">{slug}</span>
          </div>
          <span className="mt-5 inline-flex items-center gap-2 rounded-full border border-indigo-400/30 bg-indigo-500/10 px-3 py-1 font-mono-tech text-[11px] text-indigo-300">
            <Sparkles size={13} /> {page.eyebrow}
          </span>
          <h1 className="mt-4 font-display text-4xl font-extrabold tracking-tight sm:text-5xl">
            {page.h1}
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-7 text-slate-300">
            {page.subtitle}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              to="/calculator"
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-500"
            >
              Instant Cost Estimate <ArrowRight size={15} />
            </Link>
            <a
              href={phoneHref}
              className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.06] px-5 py-3 text-sm font-semibold text-white hover:bg-white/[0.12]"
            >
              <Phone size={15} /> {phonePrimary}
            </a>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl space-y-12 px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-7">
            <h2 className="font-display text-xl font-bold text-slate-950">Why Digital In App?</h2>
            <ul className="mt-5 space-y-3 text-sm text-slate-700">
              {page.highlights.map((h) => (
                <li key={h} className="flex items-start gap-2.5">
                  <CheckCircle2 size={17} className="mt-0.5 shrink-0 text-emerald-600" />
                  <span>{h}</span>
                </li>
              ))}
            </ul>
            <p className="mt-6 flex items-center gap-1.5 text-xs text-slate-500">
              <MapPin size={14} className="text-indigo-600" /> Patel Nagar, Dehradun, Uttarakhand · Serving clients across India
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-7">
            <h2 className="font-display text-xl font-bold text-slate-950">Packages &amp; Timelines</h2>
            <div className="mt-5 space-y-3">
              {page.deliverables.map(([title, price]) => (
                <div key={title} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-50 px-4 py-3 text-sm">
                  <span className="font-bold text-slate-900">{title}</span>
                  <span className="font-mono-tech text-xs font-semibold text-indigo-700">{price}</span>
                </div>
              ))}
            </div>
            <Link
              to="/contact"
              className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 hover:underline"
            >
              Book a free discovery call <ArrowRight size={14} />
            </Link>
          </div>
        </div>

        {/* FAQ SECTION */}
        <div className="rounded-2xl border border-slate-200 bg-white p-7">
          <h2 className="font-display text-xl font-bold text-slate-950">Frequently Asked Questions</h2>
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            {page.faqs.map((item) => (
              <div key={item.q} className="rounded-xl border border-slate-100 bg-slate-50 p-5">
                <h3 className="font-display text-base font-bold text-slate-950">{item.q}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">{item.a}</p>
              </div>
            ))}
          </div>
        </div>

        {/* INTERNAL LINKING — TARGET REGIONS */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <p className="font-mono-tech text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            Explore Other Service Areas
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {[
              ["Noida & Delhi NCR", "/it-company-noida-ncr"],
              ["Dehradun Websites", "/website-development-dehradun"],
              ["Dehradun SEO & GEO", "/seo-agency-dehradun"],
              ["Haridwar", "/website-development-haridwar"],
              ["Mussoorie", "/website-development-mussoorie"],
              ["Rishikesh", "/website-development-rishikesh"],
              ["Uttarakhand ERP", "/erp-software-uttarakhand"],
              ["Flutter Apps India", "/flutter-app-development-india"],
            ].map(([label, path]) => (
              <Link
                key={path}
                to={path}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  path === `/${slug}`
                    ? "bg-slate-950 text-white"
                    : "border border-slate-200 bg-slate-50 text-slate-700 hover:border-indigo-300 hover:text-indigo-700"
                }`}
              >
                {label}
              </Link>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}

export default LocalSeoPage;
