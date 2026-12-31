import React, { memo } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  Code2,
  Sparkles,
  UtensilsCrossed,
  ShieldCheck,
} from "lucide-react";

const metrics = [
  { value: "150+", label: "Projects Delivered" },
  { value: "120+", label: "Clients Served" },
  { value: "2", label: "Flagship Products" },
  { value: "24/7", label: "Engineering Support" },
];

const Hero = () => {
  return (
    <section className="relative overflow-hidden bg-[#09090B] text-white">
      {/* Subtle Architectural Grid & Glow */}
      <div className="pointer-events-none absolute inset-0 bg-tech-grid-dark opacity-70" />
      <div className="pointer-events-none absolute left-1/4 top-[-140px] h-[480px] w-[620px] rounded-full bg-indigo-600/20 blur-[140px]" />
      <div className="pointer-events-none absolute bottom-[-160px] right-[-80px] h-[420px] w-[480px] rounded-full bg-violet-600/15 blur-[130px]" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-white/15 to-transparent" />

      <div className="relative mx-auto max-w-7xl px-4 pb-16 pt-20 sm:px-6 md:pb-24 md:pt-28 lg:px-8">
        <div className="grid items-center gap-14 lg:grid-cols-[1.12fr_0.88fr]">
          {/* LEFT COPY */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55 }}
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1.5 backdrop-blur">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              <span className="font-mono-tech text-[11px] font-medium uppercase tracking-[0.14em] text-slate-300">
                Digital In App · Dehradun, India
              </span>
            </div>

            <h1 className="mt-7 font-display text-4xl font-extrabold leading-[1.06] tracking-[-0.035em] text-white sm:text-5xl lg:text-[62px]">
              Engineering software,{" "}
              <span className="bg-gradient-to-r from-indigo-300 via-violet-300 to-sky-300 bg-clip-text text-transparent">
                SaaS &amp; AI products
              </span>{" "}
              built to scale.
            </h1>

            <p className="mt-6 max-w-xl text-[16px] leading-7 text-slate-400 sm:text-[17px]">
              We partner with startups and enterprises to design, architect, and
              ship reliable web platforms, Flutter apps, custom ERPs, and
              AI-powered digital products.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-3.5">
              <a
                href="https://calendar.app.google/d926y4ic96RjNsGT7"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-lg bg-white px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-indigo-100"
              >
                Schedule a Strategy Call
                <ArrowRight size={16} />
              </a>

              <a
                href="#products"
                className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-white/[0.04] px-6 py-3 text-sm font-semibold text-white transition hover:border-white/30 hover:bg-white/[0.08]"
              >
                Explore Products
              </a>
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-500">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck size={14} className="text-indigo-400" />
                MSME Registered IT Company
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Code2 size={14} className="text-indigo-400" />
                React · Node.js · Flutter · Cloud
              </span>
            </div>
          </motion.div>

          {/* RIGHT ARCHITECTURAL PRODUCT PANEL */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.1 }}
            className="relative"
          >
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 shadow-2xl shadow-black/40 backdrop-blur-xl sm:p-6">
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <div>
                  <p className="font-mono-tech text-[10px] font-medium uppercase tracking-[0.18em] text-indigo-300">
                    Portfolio Snapshot
                  </p>
                  <h2 className="mt-1 font-display text-lg font-bold text-white">
                    Shipped &amp; Active Systems
                  </h2>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-2.5 py-1 font-mono-tech text-[10px] font-medium text-emerald-300">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  LIVE
                </span>
              </div>

              <div className="mt-4 space-y-3">
                <Link
                  to="/dinex-pos"
                  className="group flex items-center justify-between rounded-xl border border-white/10 bg-[#111115] p-4 transition hover:border-emerald-400/40 hover:bg-[#141918]"
                >
                  <div className="flex items-center gap-3.5">
                    <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-300">
                      <UtensilsCrossed size={18} />
                    </span>
                    <div>
                      <p className="font-display text-sm font-bold text-white">
                        DineX POS
                      </p>
                      <p className="text-xs text-slate-400">
                        Multi-Branch Restaurant SaaS · KOT · Offline Sync
                      </p>
                    </div>
                  </div>
                  <ArrowUpRight
                    size={16}
                    className="shrink-0 text-slate-500 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-emerald-300"
                  />
                </Link>

                <Link
                  to="/divine-bhakti"
                  className="group flex items-center justify-between rounded-xl border border-white/10 bg-[#111115] p-4 transition hover:border-amber-400/40 hover:bg-[#17131a]"
                >
                  <div className="flex items-center gap-3.5">
                    <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-500/15 text-amber-300">
                      <Sparkles size={18} />
                    </span>
                    <div>
                      <p className="font-display text-sm font-bold text-white">
                        Divine Bhakti AI
                      </p>
                      <p className="text-xs text-slate-400">
                        60+ Screens · 13+ AI Devotional Tools · Flutter
                      </p>
                    </div>
                  </div>
                  <ArrowUpRight
                    size={16}
                    className="shrink-0 text-slate-500 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-amber-300"
                  />
                </Link>

                <Link
                  to="/school-erp"
                  className="group flex items-center justify-between rounded-xl border border-white/10 bg-[#111115] p-4 transition hover:border-indigo-400/40 hover:bg-[#13131b]"
                >
                  <div className="flex items-center gap-3.5">
                    <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-500/15 text-indigo-300">
                      <Code2 size={18} />
                    </span>
                    <div>
                      <p className="font-display text-sm font-bold text-white">
                        Custom ERP &amp; Enterprise Web
                      </p>
                      <p className="text-xs text-slate-400">
                        School ERP · E-Commerce · Cloud Infrastructure
                      </p>
                    </div>
                  </div>
                  <ArrowUpRight
                    size={16}
                    className="shrink-0 text-slate-500 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-indigo-300"
                  />
                </Link>
              </div>

              <div className="mt-4 flex flex-wrap gap-2 border-t border-white/10 pt-4">
                {["React 19", "Node.js", "Flutter", "MongoDB", "AWS / Cloud", "AI / RAG"].map(
                  (tech) => (
                    <span
                      key={tech}
                      className="rounded-md border border-white/10 bg-white/[0.04] px-2.5 py-1 font-mono-tech text-[10px] font-medium text-slate-300"
                    >
                      {tech}
                    </span>
                  )
                )}
              </div>
            </div>
          </motion.div>
        </div>

        {/* BOTTOM UNIFIED METRIC STRIP */}
        <div className="mt-16 grid grid-cols-2 gap-6 border-t border-white/10 pt-10 md:grid-cols-4">
          {metrics.map((m) => (
            <div key={m.label}>
              <p className="font-display text-3xl font-extrabold tracking-tight text-white md:text-4xl">
                {m.value}
              </p>
              <p className="mt-1 text-xs font-medium text-slate-400 md:text-sm">
                {m.label}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default memo(Hero);
