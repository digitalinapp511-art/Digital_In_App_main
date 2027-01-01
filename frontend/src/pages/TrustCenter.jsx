import { Link } from "react-router-dom";
import { ShieldCheck, Lock, FileText, Headphones, Mail, ArrowRight, Building2, Clock, MapPin } from "lucide-react";

const cards = [
  {
    icon: ShieldCheck,
    title: "Security",
    text: "Baseline security practices across access control, encryption, code reviews, and backups.",
    button: "View security overview",
    link: "/security",
  },
  {
    icon: Lock,
    title: "Privacy",
    text: "How we collect, process, and protect data on our website and client engagements.",
    button: "Read privacy policy",
    link: "/privacy",
  },
  {
    icon: FileText,
    title: "Terms",
    text: "Website terms of use and standard engagement guidelines.",
    button: "Review terms",
    link: "/terms",
  },
  {
    icon: Headphones,
    title: "Support",
    text: "How to reach our engineering team, SLA hours, and response expectations.",
    button: "Support information",
    link: "/support",
  },
];

const credentials = [
  { icon: MapPin, label: "Location", value: "Dehradun, Uttarakhand (IN)" },
  { icon: Building2, label: "Registration", value: "MSME Registered Company" },
  { icon: ShieldCheck, label: "GSTIN", value: "05AAZFD3563E1Z8" },
  { icon: FileText, label: "PAN", value: "AAZFD3563E" },
  { icon: Clock, label: "Support Hours", value: "9:00 AM – 9:00 PM IST" },
  { icon: Lock, label: "Cookies", value: "Essential cookies only" },
];

function TrustCenter() {
  return (
    <main className="bg-[#FAFAFA] text-slate-900">
      <section className="relative overflow-hidden bg-[#09090B] py-20 text-white">
        <div className="pointer-events-none absolute inset-0 bg-tech-grid-dark opacity-70" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="font-mono-tech text-[11px] font-medium uppercase tracking-[0.18em] text-indigo-400">
            Compliance &amp; Transparency
          </p>
          <h1 className="mt-4 font-display text-4xl font-extrabold tracking-tight md:text-5xl">
            Trust Center
          </h1>
          <p className="mt-4 max-w-2xl text-[16px] leading-7 text-slate-400">
            Practical details on how Digital In App handles security, privacy,
            support, and corporate compliance.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {credentials.map((c) => {
            const Icon = c.icon;
            return (
              <div
                key={c.label}
                className="flex items-center gap-3.5 rounded-xl border border-slate-200 bg-white p-4"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-indigo-600">
                  <Icon size={17} />
                </span>
                <div>
                  <p className="font-mono-tech text-[10px] uppercase tracking-wider text-slate-400">
                    {c.label}
                  </p>
                  <p className="text-sm font-semibold text-slate-900">{c.value}</p>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
          {cards.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 transition hover:border-slate-300 hover:shadow-md"
              >
                <div>
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-950 text-white">
                    <Icon size={18} />
                  </span>
                  <h2 className="mt-5 font-display text-lg font-bold text-slate-950">
                    {item.title}
                  </h2>
                  <p className="mt-2.5 text-sm leading-6 text-slate-600">
                    {item.text}
                  </p>
                </div>
                <Link
                  to={item.link}
                  className="mt-6 inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:text-indigo-700"
                >
                  {item.button}
                  <ArrowRight size={13} />
                </Link>
              </div>
            );
          })}
        </div>

        {/* ENTERPRISE PROJECT GUARANTEES (DIRECT ANSWERS FOR BUYERS & DUE DILIGENCE) */}
        <div className="mt-12 rounded-2xl border border-slate-200 bg-white p-7 sm:p-8">
          <p className="font-mono-tech text-[11px] font-semibold uppercase tracking-[0.16em] text-indigo-600">
            Client Protection &amp; Delivery Standards
          </p>
          <h2 className="mt-2 font-display text-2xl font-extrabold text-slate-950">
            Enterprise Project Guarantees
          </h2>
          <p className="mt-1.5 max-w-2xl text-sm text-slate-600">
            Clear answers to every due-diligence question before you sign a contract — whether it is a business website or a full SaaS app with In-App Purchases.
          </p>

          <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {[
              [
                "100% Source Code Ownership",
                "Full Git repository, custom codebase, database schema & store accounts are transferred to your name on final handover.",
              ],
              [
                "Milestone Billing (40 / 30 / 30)",
                "40% kickoff, 30% on working staging demo, and 30% on launch — with compliant GST tax invoices (05AAZFD3563E1Z8).",
              ],
              [
                "In-App Purchases & Payments",
                "Production experience with Apple/Google Play IAP (consumable, non-consumable, auto-renewing/prepaid subs, restore & receipt verification), Razorpay, PayU & Stripe.",
              ],
              [
                "30–90 Days Free Warranty",
                "Complimentary post-launch bug-fix warranty on every custom build, plus optional monthly AMC & SLA monitoring.",
              ],
              [
                "Proven Complex Systems",
                "Not just brochures: we operate Divine Bhakti AI (60+ screens), DineX POS (multi-outlet offline sync), and a 10-dept ERP + 13-mode DIVA AI platform.",
              ],
              [
                "Direct Leadership Access",
                "Transparent weekly sprint demos and direct escalation path to senior engineers & founders (digitalinapp511@gmail.com | +91 74190 64919).",
              ],
            ].map(([title, desc]) => (
              <div key={title} className="rounded-xl border border-slate-100 bg-slate-50 p-5">
                <h3 className="font-display text-sm font-bold text-slate-950">{title}</h3>
                <p className="mt-1.5 text-xs leading-5 text-slate-600">{desc}</p>
              </div>
            ))}
          </div>

          <div className="mt-6 flex flex-wrap gap-3 text-xs font-bold">
            <Link to="/case-studies" className="rounded-lg bg-slate-950 px-4 py-2 text-white hover:bg-indigo-600">
              View Case Studies →
            </Link>
            <Link to="/dinex-demo" className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-2 text-slate-800 hover:bg-slate-100">
              Try Live DineX POS Demo
            </Link>
            <Link to="/status" className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2 text-emerald-800 hover:bg-emerald-100">
              ● Live System Status
            </Link>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-6 rounded-2xl bg-[#09090B] p-8 text-white md:flex-row md:items-center">
          <div>
            <h2 className="font-display text-2xl font-bold">
              Need a security or compliance answer?
            </h2>
            <p className="mt-1.5 text-sm text-slate-400">
              Reach out with your requirements and we will share project-specific details.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              to="/contact"
              className="rounded-lg bg-white px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-indigo-100"
            >
              Talk to Team
            </Link>
            <a
              href="mailto:digitalinapp511@gmail.com"
              className="inline-flex items-center gap-2 rounded-lg border border-white/15 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/10"
            >
              <Mail size={15} />
              Email Us
            </a>
          </div>
        </div>
      </section>
    </main>
  );
}

export default TrustCenter;
