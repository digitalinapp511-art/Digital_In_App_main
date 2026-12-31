import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { useSiteConfig } from "../context/SiteConfigContext";

function Faq() {
  const { config } = useSiteConfig();
  const faqs = config.faqs || [];
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <main className="bg-[#FAFAFA] text-slate-900">
      <section className="relative overflow-hidden bg-[#09090B] py-20 text-white">
        <div className="pointer-events-none absolute inset-0 bg-tech-grid-dark opacity-70" />
        <div className="relative mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <p className="font-mono-tech text-[11px] font-medium uppercase tracking-[0.18em] text-indigo-400">
            FAQ
          </p>
          <h1 className="mt-4 font-display text-4xl font-extrabold tracking-tight md:text-5xl">
            Frequently asked questions
          </h1>
          <p className="mt-4 text-[16px] leading-7 text-slate-400">
            Quick answers about our engineering services, timelines, pricing,
            and post-launch support.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="space-y-3">
          {faqs.map((item, index) => {
            const isOpen = openIndex === index;
            return (
              <div
                key={item.q}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white"
              >
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? -1 : index)}
                  className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left"
                >
                  <span className="font-display text-base font-bold text-slate-950 md:text-lg">
                    {item.q}
                  </span>
                  <ChevronDown
                    size={18}
                    className={`shrink-0 text-slate-500 transition-transform ${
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
      </section>
    </main>
  );
}

export default Faq;
