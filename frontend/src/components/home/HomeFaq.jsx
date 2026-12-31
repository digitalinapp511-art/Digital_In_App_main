import { memo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ChevronDown } from "lucide-react";
import { useSiteConfig } from "../../context/SiteConfigContext";

const HomeFaq = memo(() => {
  const { config } = useSiteConfig();
  const faqList = config.faqs || [];
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <section
      id="faq"
      className="border-t border-slate-200/80 bg-[#FAFAFA] py-20 md:py-24"
    >
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="font-mono-tech text-[11px] font-medium uppercase tracking-[0.18em] text-indigo-600">
              FAQ &amp; Quick Answers
            </p>
            <h2 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-slate-950 md:text-4xl">
              Common questions about our services &amp; products
            </h2>
          </div>

          <Link
            to="/faq"
            className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-slate-700 transition hover:text-indigo-600"
          >
            Full FAQ
            <ArrowRight size={15} />
          </Link>
        </div>

        <div className="mt-10 space-y-3">
          {faqList.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={item.q}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white transition hover:border-slate-300"
              >
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left"
                >
                  <span className="font-display text-base font-bold text-slate-950 md:text-[17px]">
                    {item.q}
                  </span>
                  <ChevronDown
                    size={18}
                    className={`shrink-0 text-slate-500 transition-transform duration-200 ${
                      isOpen ? "rotate-180 text-indigo-600" : ""
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="border-t border-slate-100 px-6 pb-5 pt-4">
                    <p className="text-sm leading-7 text-slate-600">{item.a}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Helpful Internal Links for Crawlability & UX */}
        <div className="mt-10 flex flex-wrap items-center gap-2 text-xs text-slate-500">
          <span className="font-mono-tech uppercase tracking-wider text-slate-400">
            Quick links:
          </span>
          {[
            ["DineX POS", "/dinex-pos"],
            ["Divine Bhakti AI", "/divine-bhakti"],
            ["Web Development", "/website-development"],
            ["Flutter Apps", "/mobile-app-development"],
            ["ERP Software", "/erp-panel"],
            ["SEO Services", "/digital-marketing"],
          ].map(([label, href]) => (
            <Link
              key={label}
              to={href}
              className="rounded-md border border-slate-200 bg-white px-2.5 py-1 font-medium text-slate-700 transition hover:border-indigo-300 hover:text-indigo-600"
            >
              {label}
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
});

export default HomeFaq;
