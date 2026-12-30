import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  Cloud,
  Globe,
  GraduationCap,
  LayoutDashboard,
  Megaphone,
  ShoppingCart,
  Smartphone,
  Sparkles,
  UtensilsCrossed,
} from "lucide-react";

const allServices = [
  {
    icon: Globe,
    title: "Website Development",
    desc: "Fast corporate sites, landing pages, CMS portals, and full-stack SaaS web apps.",
    link: "/website-development",
  },
  {
    icon: Smartphone,
    title: "Mobile App Development",
    desc: "Flutter, Android, and iOS apps with offline storage, payments, and AI features.",
    link: "/mobile-app-development",
  },
  {
    icon: LayoutDashboard,
    title: "Custom ERP Panels",
    desc: "Multi-role operational dashboards for billing, inventory, HR, and analytics.",
    link: "/erp-panel",
  },
  {
    icon: GraduationCap,
    title: "School ERP Systems",
    desc: "Admissions, fees, attendance, report cards, and parent communication apps.",
    link: "/school-erp",
  },
  {
    icon: ShoppingCart,
    title: "E-Commerce Solutions",
    desc: "High-converting storefronts, checkout flows, payment gateways, and order admin.",
    link: "/ecommerce",
  },
  {
    icon: Cloud,
    title: "Cloud & DevOps",
    desc: "Production deployment, CI/CD, backups, SSL, monitoring, and optimization.",
    link: "/cloud-devops",
  },
  {
    icon: Megaphone,
    title: "Digital Marketing & SEO",
    desc: "Technical SEO, Google/Meta ads, local GMB growth, and brand content.",
    link: "/digital-marketing",
  },
  {
    icon: UtensilsCrossed,
    title: "DineX Restaurant POS",
    desc: "Our flagship multi-restaurant billing, KOT, and offline-first POS SaaS.",
    link: "/dinex-pos",
    badge: "Product",
  },
  {
    icon: Sparkles,
    title: "Divine Bhakti AI App",
    desc: "Our flagship AI-powered devotional super-app with 60+ Flutter screens.",
    link: "/divine-bhakti",
    badge: "Product",
  },
];

function Services() {
  return (
    <main className="bg-[#FAFAFA] text-slate-900">
      <section className="relative overflow-hidden bg-[#09090B] py-20 text-white md:py-24">
        <div className="pointer-events-none absolute inset-0 bg-tech-grid-dark opacity-70" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="font-mono-tech text-[11px] font-medium uppercase tracking-[0.18em] text-indigo-400">
            Services &amp; Products
          </p>
          <h1 className="mt-4 max-w-3xl font-display text-4xl font-extrabold leading-[1.08] tracking-tight md:text-5xl">
            Everything you need to design, build &amp; scale software.
          </h1>
          <p className="mt-5 max-w-2xl text-[16px] leading-7 text-slate-400">
            Explore our core engineering capabilities alongside our in-house
            SaaS and AI platforms.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="grid gap-px overflow-hidden rounded-2xl border border-slate-200 bg-slate-200 md:grid-cols-2 lg:grid-cols-3">
          {allServices.map((s) => {
            const Icon = s.icon;
            return (
              <Link
                key={s.title}
                to={s.link}
                className="group flex flex-col justify-between bg-white p-7 transition hover:bg-slate-50"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-900 transition group-hover:border-indigo-200 group-hover:bg-indigo-600 group-hover:text-white">
                      <Icon size={19} />
                    </span>
                    {s.badge && (
                      <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 font-mono-tech text-[10px] font-semibold text-indigo-700">
                        {s.badge}
                      </span>
                    )}
                  </div>
                  <h2 className="mt-5 font-display text-lg font-bold text-slate-950">
                    {s.title}
                  </h2>
                  <p className="mt-2 text-sm leading-6 text-slate-600">
                    {s.desc}
                  </p>
                </div>
                <span className="mt-6 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-900 group-hover:text-indigo-600">
                  Learn more <ArrowUpRight size={14} />
                </span>
              </Link>
            );
          })}
        </div>

        <div className="mt-14 flex flex-col items-start justify-between gap-6 rounded-2xl bg-[#09090B] p-8 text-white md:flex-row md:items-center md:p-12">
          <div>
            <h2 className="font-display text-2xl font-extrabold md:text-3xl">
              Not sure where to start?
            </h2>
            <p className="mt-2 text-sm text-slate-400">
              Talk to our team for a free architecture &amp; scoping session.
            </p>
          </div>
          <Link
            to="/contact"
            className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-white px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-indigo-100"
          >
            Schedule Call <ArrowRight size={15} />
          </Link>
        </div>
      </section>
    </main>
  );
}

export default Services;
