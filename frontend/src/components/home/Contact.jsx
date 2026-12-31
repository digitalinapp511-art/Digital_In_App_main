import { memo } from "react";
import { ArrowRight, Mail, MapPin, Phone } from "lucide-react";
import { FaWhatsapp } from "react-icons/fa";
import { useSiteConfig } from "../../context/SiteConfigContext";

const Contact = memo(() => {
  const { config } = useSiteConfig();
  const c = config.contact;
  const phone1Href = `tel:${(c.phonePrimary || "+917419064919").replace(/\s+/g, "")}`;
  return (
    <section id="contact" className="border-t border-slate-200/80 bg-white py-20 md:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-[0.88fr_1.12fr]">
          {/* LEFT INFO */}
          <div>
            <p className="font-mono-tech text-[11px] font-medium uppercase tracking-[0.18em] text-indigo-600">
              Start a Project
            </p>
            <h2 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-slate-950 md:text-4xl">
              Let’s build your next digital product.
            </h2>
            <p className="mt-4 text-[15px] leading-7 text-slate-600">
              Share your scope, product idea, or demo request for DineX POS or
              Divine Bhakti App. We respond within one business day.
            </p>

            <div className="mt-8 space-y-4">
              <a
                href={phone1Href}
                className="flex items-center gap-3.5 rounded-xl border border-slate-200 bg-[#FAFAFA] p-4 transition hover:border-indigo-300 hover:bg-white"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-slate-950 text-white">
                  <Phone size={16} />
                </span>
                <div>
                  <p className="font-mono-tech text-[10px] uppercase tracking-wider text-slate-500">
                    Phone
                  </p>
                  <p className="text-sm font-semibold text-slate-900">
                    {c.phonePrimary} · {c.phoneSecondary}
                  </p>
                </div>
              </a>

              <a
                href={`mailto:${c.email}`}
                className="flex items-center gap-3.5 rounded-xl border border-slate-200 bg-[#FAFAFA] p-4 transition hover:border-indigo-300 hover:bg-white"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-slate-950 text-white">
                  <Mail size={16} />
                </span>
                <div>
                  <p className="font-mono-tech text-[10px] uppercase tracking-wider text-slate-500">
                    Email
                  </p>
                  <p className="text-sm font-semibold text-slate-900">
                    {c.email}
                  </p>
                </div>
              </a>

              <div className="flex items-start gap-3.5 rounded-xl border border-slate-200 bg-[#FAFAFA] p-4">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-slate-950 text-white">
                  <MapPin size={16} />
                </span>
                <div>
                  <p className="font-mono-tech text-[10px] uppercase tracking-wider text-slate-500">
                    Headquarters
                  </p>
                  <p className="text-sm font-medium leading-6 text-slate-700">
                    {c.mainOffice}
                  </p>
                </div>
              </div>
            </div>

            <a
              href={c.whatsapp}
              target="_blank"
              rel="noreferrer"
              className="mt-6 inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-500"
            >
              <FaWhatsapp size={17} />
              Chat on WhatsApp
            </a>
          </div>

          {/* RIGHT CLEAN FORM */}
          <div className="rounded-2xl border border-slate-200 bg-[#FAFAFA] p-6 md:p-8">
            <h3 className="font-display text-xl font-bold text-slate-950">
              Request a Proposal or Demo
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              Tell us a few details so the right engineer can follow up.
            </p>

            <form className="mt-6 grid gap-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Full Name
                  </label>
                  <input
                    placeholder="Your name"
                    className="h-11 w-full rounded-lg border border-slate-200 bg-white px-3.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Work Email
                  </label>
                  <input
                    type="email"
                    placeholder="you@company.com"
                    className="h-11 w-full rounded-lg border border-slate-200 bg-white px-3.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Interest
                  </label>
                  <select className="h-11 w-full rounded-lg border border-slate-200 bg-white px-3.5 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15">
                    <option>Select a product or service</option>
                    <option>DineX Restaurant POS Demo</option>
                    <option>Divine Bhakti App Inquiry</option>
                    <option>Custom Web / SaaS Platform</option>
                    <option>Mobile App Development</option>
                    <option>School / Custom ERP</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Estimated Budget
                  </label>
                  <select className="h-11 w-full rounded-lg border border-slate-200 bg-white px-3.5 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15">
                    <option>Select a range</option>
                    <option>₹10k – ₹50k</option>
                    <option>₹50k – ₹1L</option>
                    <option>₹1L – ₹5L</option>
                    <option>₹5L+</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Project Details
                </label>
                <textarea
                  rows="4"
                  placeholder="Briefly describe your goals, timeline, and key requirements."
                  className="w-full resize-none rounded-lg border border-slate-200 bg-white px-3.5 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                <p className="text-xs text-slate-500">
                  Response within 1 business day · NDA available on request
                </p>

                <button
                  type="submit"
                  className="inline-flex items-center gap-2 rounded-lg bg-slate-950 px-6 py-3 text-sm font-semibold text-white transition hover:bg-indigo-600"
                >
                  Send Inquiry
                  <ArrowRight size={15} />
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
});

export default Contact;
