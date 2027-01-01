import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Check,
  ChefHat,
  CreditCard,
  LayoutDashboard,
  Package,
  Printer,
  Receipt,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Store,
  TrendingUp,
  Users,
  WifiOff,
  UtensilsCrossed,
  Clock,
  FileText,
  Layers,
  Monitor,
  Server,
} from "lucide-react";
import { FaWhatsapp } from "react-icons/fa";
import dinexLogo from "../assets/products/dinex_pos_logo.png";

const highlights = [
  { value: "20+", label: "Core POS & SaaS Modules" },
  { value: "5", label: "Role-Based Access Levels" },
  { value: "58/80mm", label: "ESC/POS Thermal Print" },
  { value: "100%", label: "Offline Billing Ready" },
];

const modules = [
  {
    icon: Receipt,
    title: "Table-Wise & Counter Billing",
    desc: "Fast GST-ready billing with CGST/SGST split, discounts, service charge, split bills, and partial payments for both dine-in and takeaway.",
    tags: ["GST Invoices", "Split Bill", "Partial Pay"],
    gradient: "from-emerald-600 to-teal-600",
  },
  {
    icon: ChefHat,
    title: "Real-Time Kitchen Display (KOT)",
    desc: "Instant Kitchen Order Tickets pushed via Socket.IO from waiter tablets and POS terminals straight to the kitchen screen.",
    tags: ["Live Sync", "Status Alerts", "Rush Tags"],
    gradient: "from-orange-500 to-amber-500",
  },
  {
    icon: UtensilsCrossed,
    title: "Smart Table Management",
    desc: "Visual floor layout showing occupied, available, and ready tables with one-tap table merge, transfer, and order tracking.",
    tags: ["Table Merge", "Transfer", "Live Floor"],
    gradient: "from-teal-600 to-cyan-600",
  },
  {
    icon: WifiOff,
    title: "Offline-First Billing & Sync",
    desc: "Keep billing seamlessly even when the internet drops. Local queue stores orders and invoices and reconciles automatically via /api/sync.",
    tags: ["Zero Downtime", "Auto Queue", "Cloud Sync"],
    gradient: "from-slate-700 to-emerald-800",
  },
  {
    icon: Printer,
    title: "Thermal Printing & PDF Share",
    desc: "Native 58mm & 80mm Bluetooth ESC/POS thermal receipt generation, branded GST PDF invoices, and one-tap WhatsApp bill sharing.",
    tags: ["Bluetooth POS", "PDF Export", "WhatsApp"],
    gradient: "from-emerald-700 to-green-600",
  },
  {
    icon: Package,
    title: "Inventory, Suppliers & Purchases",
    desc: "Track raw materials, low-stock alerts, supplier purchases, wastage, and daily kitchen expenses to protect margins.",
    tags: ["Low Stock", "Suppliers", "Wastage"],
    gradient: "from-amber-600 to-orange-600",
  },
  {
    icon: Clock,
    title: "Staff Attendance (SL/HL) & Payouts",
    desc: "Duty-hour attendance tracking with automatic short-leave / half-leave status, salary payouts, and automatic P&L expense mirroring.",
    tags: ["SL / HL Auto", "Payouts", "Shifts"],
    gradient: "from-indigo-600 to-emerald-600",
  },
  {
    icon: Users,
    title: "Customer CRM & Loyalty Points",
    desc: "Build repeat footfall with customer profiles, order history, and automatic loyalty points earned on every settled invoice.",
    tags: ["CRM", "Loyalty", "Repeat Orders"],
    gradient: "from-purple-600 to-fuchsia-600",
  },
  {
    icon: Store,
    title: "Multi-Restaurant SaaS Console",
    desc: "Built for chains and SaaS operators with strict restaurantId & branchId isolation, plan-based feature gating, and security audit logs.",
    tags: ["Multi-Branch", "Feature Gates", "Audit Logs"],
    gradient: "from-emerald-800 to-teal-700",
  },
];

const roles = [
  {
    name: "Super Admin",
    desc: "Manages SaaS tenants, subscription plans, module access flags, branches, and global audit logs.",
    badge: "Platform Level",
  },
  {
    name: "Restaurant Owner",
    desc: "Full visibility into sales, P&L profit, menu pricing, inventory, staff payouts, and branch settings.",
    badge: "Full Control",
  },
  {
    name: "Manager",
    desc: "Handles live operations, refunds, table transfers, purchases, expenses, and staff attendance.",
    badge: "Operations",
  },
  {
    name: "Cashier",
    desc: "Creates counter & dine-in bills, processes cash/UPI/card payments, prints receipts, and shares PDFs.",
    badge: "Billing Desk",
  },
  {
    name: "Waiter",
    desc: "Takes fast table orders on mobile/tablet and fires instant KOTs straight to the kitchen display.",
    badge: "Floor Staff",
  },
];

const plans = [
  {
    name: "Starter",
    price: "₹999",
    period: "/month",
    meta: "1 Branch • Up to 5 Staff",
    featured: false,
    features: [
      "Table + Counter Billing",
      "KOT Display",
      "PDF Invoices",
      "Basic Sales Reports",
    ],
  },
  {
    name: "Pro SaaS",
    price: "₹2,499",
    period: "/month",
    meta: "Up to 5 Branches • Up to 25 Staff",
    featured: true,
    features: [
      "Everything in Starter",
      "Bluetooth Thermal Printer (58/80mm)",
      "Offline Billing & Auto Sync",
      "Inventory & GST Reports",
      "Customer Loyalty Points",
      "WhatsApp Invoice Share",
    ],
  },
  {
    name: "Enterprise",
    price: "₹4,999",
    period: "/month",
    meta: "Up to 50 Branches • Up to 200 Staff",
    featured: false,
    features: [
      "Multi-Branch Chain Control",
      "Priority Support",
      "API & Webhook Access",
      "Custom White-Label Branding",
      "Full Security Audit Logs",
      "Attendance (SL/HL) & Payouts",
    ],
  },
];

const stack = [
  {
    icon: Smartphone,
    title: "Flutter POS App",
    desc: "Single responsive codebase for Android tablets, phones, Windows desktop & Web with offline queue and Bluetooth ESC/POS printing.",
  },
  {
    icon: Monitor,
    title: "React Admin Web Panel",
    desc: "Cloud SaaS console for owners and super admins — overview KPIs, restaurants, plans & feature flags, menu, billing, reports & audit logs.",
  },
  {
    icon: Server,
    title: "Node.js + Socket.IO + MongoDB",
    desc: "Real-time multi-tenant API covering 20 collections with JWT auth, role permissions, plan enforcement, and automatic JSON fallback mode.",
  },
];

function DineXPos() {
  return (
    <main className="overflow-hidden bg-slate-50 text-slate-950">
      {/* HERO */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#022c22] via-[#064e3b] to-[#0f172a] py-20 text-white md:py-24">
        <div className="pointer-events-none absolute -left-24 top-10 h-96 w-96 rounded-full bg-emerald-400/20 blur-[120px]" />
        <div className="pointer-events-none absolute -right-24 bottom-0 h-96 w-96 rounded-full bg-orange-500/20 blur-[120px]" />
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.04)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.04)_1px,transparent_1px)] bg-[size:48px_48px]" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-[1.08fr_0.92fr] lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-emerald-300/25 bg-white/[0.06] px-3.5 py-1.5 font-mono-tech text-[11px] font-medium uppercase tracking-[0.16em] text-emerald-200 backdrop-blur">
              <Sparkles size={13} className="text-orange-400" />
              Flagship SaaS by Digital In App
            </div>

            <div className="mb-6 inline-flex items-center gap-4 rounded-2xl bg-white p-3 pr-6 shadow-2xl shadow-black/30">
              <img
                src={dinexLogo}
                alt="DineX POS"
                width={56}
                height={56}
                decoding="async"
                className="h-14 w-14 rounded-xl object-contain"
              />
              <div>
                <p className="text-lg font-black leading-none text-[#064e3b]">
                  Dine<span className="text-orange-500">X</span> POS
                </p>
                <p className="mt-1 text-xs font-semibold text-slate-600">
                  Smart Restaurant Management SaaS
                </p>
              </div>
            </div>

            <h1 className="text-4xl font-black leading-[1.08] md:text-6xl">
              Billing, KOT & Multi-Branch{" "}
              <span className="bg-gradient-to-r from-emerald-300 via-teal-200 to-orange-300 bg-clip-text text-transparent">
                Restaurant POS
              </span>
            </h1>

            <p className="mt-6 max-w-2xl text-base leading-8 text-emerald-50/85 md:text-lg">
              A complete multi-restaurant SaaS built by Digital In App — combining
              table-wise & counter billing, live Kitchen Display (KOT), offline
              sync, Bluetooth thermal printing, inventory, staff attendance, and
              GST-ready reports.
            </p>

            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-orange-500 to-amber-500 px-7 py-3.5 text-sm font-black text-white shadow-xl shadow-orange-500/30 transition hover:-translate-y-0.5 hover:shadow-orange-500/50"
              >
                Book Live Demo
                <ArrowRight size={18} />
              </Link>

              <a
                href="https://wa.me/917419064919?text=Hi%2C%20I%20want%20a%20demo%20of%20DineX%20Restaurant%20POS."
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-emerald-500 px-7 py-3.5 text-sm font-black text-white shadow-lg shadow-emerald-500/25 transition hover:-translate-y-0.5 hover:bg-emerald-400"
              >
                <FaWhatsapp className="text-lg" />
                WhatsApp Demo
              </a>
            </div>
          </motion.div>

          {/* LIVE POS MOCKUP PREVIEW */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="relative"
          >
            <div className="overflow-hidden rounded-[32px] border border-white/15 bg-white/10 p-4 shadow-2xl shadow-black/40 backdrop-blur-xl">
              <div className="rounded-[24px] bg-slate-950/90 p-5">
                <div className="mb-5 flex items-center justify-between border-b border-white/10 pb-4">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-widest text-emerald-300">
                      Live Floor & KOT
                    </p>
                    <h3 className="mt-1 text-lg font-black text-white">
                      Spice Garden Kitchen • Main Branch
                    </h3>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-bold text-emerald-300">
                    <span className="h-2 w-2 rounded-full bg-emerald-400" />
                    Synced
                  </span>
                </div>

                {/* KPI Mini Grid */}
                <div className="grid grid-cols-3 gap-3">
                  {[
                    ["₹48,250", "Today Sales", "text-emerald-300"],
                    ["14", "Live KOTs", "text-orange-300"],
                    ["92%", "Tables Active", "text-teal-200"],
                  ].map(([val, lbl, cls]) => (
                    <div
                      key={lbl}
                      className="rounded-2xl border border-white/10 bg-white/[0.06] p-3.5 text-center"
                    >
                      <p className={`text-xl font-black ${cls}`}>{val}</p>
                      <p className="mt-1 text-[11px] font-semibold text-slate-400">
                        {lbl}
                      </p>
                    </div>
                  ))}
                </div>

                {/* Table Status Preview */}
                <div className="mt-5 grid grid-cols-4 gap-2.5">
                  {[
                    ["T1", "Free", "bg-emerald-500/20 border-emerald-400/30 text-emerald-200"],
                    ["T2", "Preparing", "bg-orange-500/20 border-orange-400/30 text-orange-200"],
                    ["T3", "Ready", "bg-sky-500/20 border-sky-400/30 text-sky-200"],
                    ["T4", "Occupied", "bg-amber-500/20 border-amber-400/30 text-amber-200"],
                    ["T5", "Free", "bg-emerald-500/20 border-emerald-400/30 text-emerald-200"],
                    ["T6", "Billed", "bg-purple-500/20 border-purple-400/30 text-purple-200"],
                    ["T7", "Counter", "bg-teal-500/20 border-teal-400/30 text-teal-200"],
                    ["T8", "Free", "bg-emerald-500/20 border-emerald-400/30 text-emerald-200"],
                  ].map(([code, status, cls]) => (
                    <div
                      key={code}
                      className={`rounded-xl border px-2 py-2.5 text-center ${cls}`}
                    >
                      <p className="text-sm font-black">{code}</p>
                      <p className="text-[10px] font-semibold opacity-90">
                        {status}
                      </p>
                    </div>
                  ))}
                </div>

                {/* Active Order Bar */}
                <div className="mt-5 flex items-center justify-between rounded-2xl border border-emerald-400/20 bg-emerald-500/10 px-4 py-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-orange-500 text-white">
                      <Printer size={17} />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-white">
                        KOT-0102 • Table T3
                      </p>
                      <p className="text-[11px] text-emerald-200">
                        58mm ESC/POS • GST Invoice Ready
                      </p>
                    </div>
                  </div>
                  <span className="rounded-lg bg-white px-2.5 py-1 text-xs font-black text-slate-950">
                    ₹610
                  </span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* STATS STRIP */}
      <section className="relative z-10 mx-auto -mt-10 max-w-6xl px-4 sm:px-6">
        <div className="grid gap-4 rounded-[30px] border border-emerald-100 bg-white p-6 shadow-xl shadow-emerald-900/10 sm:grid-cols-2 lg:grid-cols-4">
          {highlights.map((item) => (
            <div
              key={item.label}
              className="rounded-2xl bg-emerald-50/70 p-4 text-center"
            >
              <p className="text-3xl font-black text-[#064e3b]">{item.value}</p>
              <p className="mt-1 text-xs font-bold uppercase tracking-wider text-slate-600">
                {item.label}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* CORE MODULES */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <p className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs font-black uppercase tracking-[0.22em] text-emerald-800">
            <Layers size={14} /> Complete Feature Suite
          </p>
          <h2 className="mt-5 text-3xl font-black text-slate-950 md:text-5xl">
            Everything a modern restaurant needs in{" "}
            <span className="bg-gradient-to-r from-emerald-700 to-orange-500 bg-clip-text text-transparent">
              one platform
            </span>
          </h2>
          <p className="mt-4 text-base leading-7 text-slate-600">
            Designed for single outlets, cafes, cloud kitchens, and multi-branch
            restaurant chains across India.
          </p>
        </div>

        <div className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {modules.map((mod, idx) => {
            const Icon = mod.icon;
            return (
              <motion.div
                key={mod.title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: "some" }}
                transition={{ duration: 0.35, delay: idx * 0.03 }}
                className="group rounded-2xl border border-slate-200 bg-white p-7 transition duration-300 hover:-translate-y-1 hover:border-emerald-300 hover:shadow-lg hover:shadow-emerald-900/5"
              >
                <div
                  className={`flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br ${mod.gradient} text-white shadow-lg transition duration-300 group-hover:scale-110`}
                >
                  <Icon size={26} />
                </div>
                <h3 className="mt-6 text-xl font-black text-slate-950">
                  {mod.title}
                </h3>
                <p className="mt-3 text-sm leading-7 text-slate-600">
                  {mod.desc}
                </p>
                <div className="mt-5 flex flex-wrap gap-2">
                  {mod.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-emerald-100 bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-800"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* ROLES SECTION */}
      <section className="bg-white py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-[0.85fr_1.15fr]">
            <div>
              <p className="inline-flex items-center gap-2 rounded-full border border-orange-200 bg-orange-50 px-4 py-2 text-xs font-black uppercase tracking-[0.22em] text-orange-700">
                <ShieldCheck size={14} /> Role-Based Security
              </p>
              <h2 className="mt-5 text-3xl font-black text-slate-950 md:text-4xl">
                Built for all 5 restaurant roles
              </h2>
              <p className="mt-4 text-base leading-7 text-slate-600">
                Every team member sees only the tools they need — with strict
                tenant isolation, refund approval controls, and full activity
                audit trails.
              </p>

              <div className="mt-8 grid grid-cols-2 gap-4">
                {[
                  [CreditCard, "UPI, Cash & Card"],
                  [TrendingUp, "Live P&L Reports"],
                  [FileText, "GST PDF Invoices"],
                  [LayoutDashboard, "SaaS Admin Panel"],
                ].map(([IconComp, label]) => (
                  <div
                    key={label}
                    className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-3.5"
                  >
                    <IconComp size={18} className="shrink-0 text-emerald-700" />
                    <span className="text-xs font-bold text-slate-800">
                      {label}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {roles.map((r) => (
                <div
                  key={r.name}
                  className="rounded-2xl border border-slate-200 bg-slate-50 p-5 transition hover:border-emerald-300 hover:bg-white hover:shadow-md"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-lg font-black text-slate-950">
                      {r.name}
                    </h3>
                    <span className="rounded-full bg-emerald-100 px-3 py-1 text-[11px] font-bold text-emerald-800">
                      {r.badge}
                    </span>
                  </div>
                  <p className="mt-2.5 text-sm leading-6 text-slate-600">
                    {r.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* SAAS PRICING PLANS */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs font-black uppercase tracking-[0.22em] text-emerald-800">
            Flexible SaaS Pricing
          </p>
          <h2 className="mt-5 text-3xl font-black text-slate-950 md:text-5xl">
            Simple plans that scale with your outlets
          </h2>
          <p className="mt-4 text-sm leading-7 text-slate-600 md:text-base">
            Available as monthly SaaS subscription or custom white-label source
            deployment for your restaurant brand.
          </p>
        </div>

        <div className="mt-14 grid gap-6 lg:grid-cols-3">
          {plans.map((p) => (
            <div
              key={p.name}
              className={`relative flex flex-col justify-between rounded-[30px] border p-8 transition duration-300 hover:-translate-y-1.5 ${
                p.featured
                  ? "border-emerald-500 bg-gradient-to-br from-[#022c22] to-[#064e3b] text-white shadow-2xl shadow-emerald-900/30"
                  : "border-slate-200 bg-white text-slate-950 shadow-sm hover:shadow-xl"
              }`}
            >
              {p.featured && (
                <span className="absolute -top-3.5 right-6 rounded-full bg-gradient-to-r from-orange-500 to-amber-500 px-4 py-1 text-xs font-black uppercase tracking-wider text-white shadow-lg">
                  Most Popular
                </span>
              )}

              <div>
                <h3 className="text-2xl font-black">{p.name}</h3>
                <p
                  className={`mt-1 text-xs font-semibold ${
                    p.featured ? "text-emerald-200" : "text-slate-500"
                  }`}
                >
                  {p.meta}
                </p>

                <div className="mt-6 flex items-baseline gap-1">
                  <span
                    className={`text-4xl font-black ${
                      p.featured ? "text-white" : "text-[#064e3b]"
                    }`}
                  >
                    {p.price}
                  </span>
                  <span
                    className={`text-sm font-semibold ${
                      p.featured ? "text-emerald-200" : "text-slate-500"
                    }`}
                  >
                    {p.period}
                  </span>
                </div>

                <ul className="mt-7 space-y-3">
                  {p.features.map((feat) => (
                    <li
                      key={feat}
                      className="flex items-start gap-3 text-sm font-medium"
                    >
                      <span
                        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${
                          p.featured
                            ? "bg-emerald-400/20 text-emerald-300"
                            : "bg-emerald-100 text-emerald-700"
                        }`}
                      >
                        <Check size={13} />
                      </span>
                      <span
                        className={
                          p.featured ? "text-emerald-50" : "text-slate-700"
                        }
                      >
                        {feat}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <Link
                to="/contact"
                className={`mt-8 inline-flex items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm font-black transition ${
                  p.featured
                    ? "bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-lg hover:opacity-95"
                    : "bg-slate-950 text-white hover:bg-emerald-700"
                }`}
              >
                Request {p.name} Demo
                <ArrowRight size={16} />
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* TECH STACK */}
      <section className="bg-slate-950 py-20 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-black uppercase tracking-[0.25em] text-emerald-300">
              Engineering Architecture
            </p>
            <h2 className="mt-4 text-3xl font-black md:text-4xl">
              Production-ready multi-tenant stack
            </h2>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {stack.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-[26px] border border-white/10 bg-white/[0.06] p-7 backdrop-blur"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white">
                    <Icon size={24} />
                  </div>
                  <h3 className="mt-5 text-xl font-black">{item.title}</h3>
                  <p className="mt-3 text-sm leading-7 text-slate-300">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* BOTTOM CTA */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-[36px] bg-gradient-to-r from-[#064e3b] via-emerald-800 to-[#0f172a] p-8 text-white shadow-2xl md:p-14">
          <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-orange-500/25 blur-3xl" />
          <div className="relative grid items-center gap-8 md:grid-cols-[1fr_auto]">
            <div>
              <h2 className="text-3xl font-black md:text-4xl">
                Ready to launch DineX POS for your restaurant?
              </h2>
              <p className="mt-4 max-w-2xl text-base leading-7 text-emerald-100/90">
                Get a live walkthrough of the Flutter POS app, React Admin SaaS
                panel, Bluetooth printing, and GST billing workflows.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 rounded-full bg-white px-7 py-3.5 text-sm font-black text-slate-950 transition hover:bg-orange-400 hover:text-white"
              >
                Schedule Demo
                <ArrowRight size={17} />
              </Link>
              <a
                href="https://wa.me/917419064919?text=Hi%2C%20I%20want%20DineX%20POS%20pricing%20and%20demo."
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-emerald-500 px-7 py-3.5 text-sm font-black text-white transition hover:bg-emerald-400"
              >
                <FaWhatsapp size={18} />
                Chat Now
              </a>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

export default DineXPos;
