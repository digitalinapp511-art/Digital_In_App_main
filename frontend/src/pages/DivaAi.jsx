import { Link } from "react-router-dom";
import {
  ArrowRight,
  BarChart3,
  Briefcase,
  CheckCircle2,
  Code2,
  Globe,
  Mic,
  PenTool,
  Search,
  Sparkles,
} from "lucide-react";
import divaLogo from "../assets/diva_ai_logo.jpg";

const CAPABILITIES = [
  { icon: Search, title: "Deep Web Research", desc: "Real-time Google Search grounded answers with clickable source citations." },
  { icon: Globe, title: "Live Webpage Builder", desc: "Describe any landing page or UI and preview the live rendered HTML instantly." },
  { icon: Code2, title: "Code & Debugging", desc: "Production React, Node.js, Flutter, Python & SQL snippets with 1-click copy." },
  { icon: PenTool, title: "Writer & Copywriter", desc: "Client proposals, emails, blogs, social captions, and WhatsApp pitches." },
  { icon: BarChart3, title: "Document & Data Analyst", desc: "Attach CSV, JSON, Markdown, or text files to summarize and extract insights." },
  { icon: Mic, title: "Voice Mic & Read Aloud", desc: "Hands-free Hindi/English voice input and natural speech playback." },
  { icon: Sparkles, title: "SEO & AI GEO Mode", desc: "Meta titles, keywords, JSON-LD schema & AI citation optimization tips." },
  { icon: Briefcase, title: "IT Sales Consultant", desc: "Instant budget, tech stack & architecture advice for DineX POS, ERP & apps." },
];

function DivaAi() {
  return (
    <main className="min-h-screen bg-[#09090B] text-white">
      {/* HERO */}
      <section className="relative overflow-hidden border-b border-white/10 py-20">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/2 h-96 w-[760px] -translate-x-1/2 rounded-full bg-indigo-600/25 blur-[120px]"
        />
        <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-[1.2fr_0.8fr] lg:px-8">
          <div>
            <div className="flex items-center gap-2 font-mono-tech text-[11px] uppercase tracking-[0.16em] text-slate-400">
              <Link to="/" className="hover:text-white">Home</Link>
              <span>/</span>
              <span className="text-indigo-300">DIVA AI</span>
            </div>
            <span className="mt-6 inline-flex items-center gap-2 rounded-full border border-indigo-400/30 bg-indigo-500/10 px-3.5 py-1 font-mono-tech text-[11px] text-indigo-300">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              Flagship AI Product · By Digital In App
            </span>
            <h1 className="mt-4 font-display text-4xl font-extrabold tracking-tight sm:text-6xl">
              DIVA <span className="bg-gradient-to-r from-cyan-400 via-indigo-400 to-purple-400 bg-clip-text text-transparent">AI</span>
            </h1>
            <p className="mt-2 font-display text-lg font-semibold text-indigo-200">
              Digital Intelligent Virtual Assistant
            </p>
            <p className="mt-4 max-w-xl text-base leading-7 text-slate-300">
              An all-in-one AI productivity platform engineered by Digital In App Pvt. Ltd.
              — combining Deep Web Research, Live Webpage Building, Coding, Copywriting,
              Document Analysis, SEO Strategy, and Voice Assistance in one sleek workspace.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/ai"
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-500 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-indigo-500/25 transition hover:opacity-95"
              >
                Launch DIVA AI Studio <ArrowRight size={16} />
              </Link>
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.06] px-6 py-3.5 text-sm font-semibold text-white hover:bg-white/[0.12]"
              >
                Request Custom AI Build
              </Link>
            </div>
          </div>

          <div className="flex justify-center">
            <div className="relative">
              <div className="absolute -inset-4 rounded-full bg-gradient-to-tr from-cyan-500/30 via-indigo-500/30 to-purple-500/30 blur-2xl" />
              <img
                src={divaLogo}
                alt="DIVA AI — Digital Intelligent Virtual Assistant by Digital In App"
                width={320}
                height={320}
                decoding="async"
                className="relative h-72 w-72 rounded-3xl object-cover shadow-2xl ring-2 ring-indigo-400/40 sm:h-80 sm:w-80"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 8 CAPABILITIES */}
      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="font-mono-tech text-[11px] uppercase tracking-[0.18em] text-indigo-400">
            8 Specialized Modes
          </p>
          <h2 className="mt-2 font-display text-3xl font-extrabold tracking-tight">
            One assistant for research, code, content &amp; strategy
          </h2>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {CAPABILITIES.map((c) => {
            const Icon = c.icon;
            return (
              <div key={c.title} className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 transition hover:border-indigo-400/40 hover:bg-white/[0.06]">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/20 text-indigo-300">
                  <Icon size={18} />
                </span>
                <h3 className="mt-4 font-display text-base font-bold text-white">{c.title}</h3>
                <p className="mt-1.5 text-xs leading-5 text-slate-400">{c.desc}</p>
              </div>
            );
          })}
        </div>

        {/* ENTERPRISE CTA */}
        <div className="mt-14 grid items-center gap-8 rounded-2xl border border-indigo-400/30 bg-indigo-500/10 p-8 md:grid-cols-[1.3fr_0.7fr]">
          <div>
            <h3 className="font-display text-2xl font-extrabold">
              Want a custom DIVA AI assistant for your business?
            </h3>
            <ul className="mt-4 space-y-2 text-sm text-indigo-100">
              {[
                "Trained on your company docs, PDFs, pricing & FAQs",
                "Integrated with WhatsApp, Website, ERP & Mobile Apps",
                "Multilingual support (English, Hindi & Hinglish)",
              ].map((pt) => (
                <li key={pt} className="flex items-center gap-2">
                  <CheckCircle2 size={15} className="shrink-0 text-cyan-400" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="flex flex-col gap-3">
            <Link
              to="/ai"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-slate-950 hover:bg-indigo-100"
            >
              Try DIVA AI Free <ArrowRight size={15} />
            </Link>
            <Link
              to="/calculator"
              className="inline-flex items-center justify-center rounded-xl border border-white/20 px-5 py-3 text-sm font-semibold text-white hover:bg-white/10"
            >
              Estimate Custom AI Cost
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}

export default DivaAi;
