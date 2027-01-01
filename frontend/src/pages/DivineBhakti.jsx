import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Award,
  BookOpen,
  Calendar,
  Flame,
  Image as ImageIcon,
  Layers,
  Mic,
  Moon,
  Music,
  Palette,
  ScanText,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Sun,
  Trophy,
  Tv,
  Users,
  Volume2,
  Wallet,
  CheckCircle2,
  Brain,
  Heart,
  Server,
} from "lucide-react";
import { FaWhatsapp } from "react-icons/fa";
import phonesImg from "../assets/products/divine_bhakti_phones.png";
import bannerImg from "../assets/products/divine_bhakti_banner.jpg";
import ramImg from "../assets/products/divine_bhakti_ram.jpg";
import jaapImg from "../assets/products/divine_bhakti_jaap.jpg";

const highlights = [
  { value: "60+", label: "App Screens Built" },
  { value: "13+", label: "AI Bhakti Tools" },
  { value: "2", label: "Payment Gateways (PayU + Razorpay)" },
  { value: "100%", label: "Cloud-Synced Progress" },
];

const aiTools = [
  {
    icon: BookOpen,
    title: "AI Gita Guru (Sarathi)",
    desc: "Life guidance rooted in Shrimad Bhagavad Gita shlokas with practical Hindi explanations.",
    color: "from-amber-400 to-yellow-500",
  },
  {
    icon: Brain,
    title: "AI Pandit Ji (Jyotish)",
    desc: "Personalized rashi insights, shubh muhurat consultation, and step-by-step puja guidance.",
    color: "from-orange-500 to-amber-500",
  },
  {
    icon: Mic,
    title: "Voice Naam Jaap",
    desc: "Hands-free chanting counter powered by speech recognition so devotees can chant without touching the screen.",
    color: "from-emerald-500 to-teal-500",
  },
  {
    icon: Volume2,
    title: "Mantra Pronunciation Coach",
    desc: "Listen, repeat, and master pure Sanskrit mantra pronunciation with interactive feedback.",
    color: "from-sky-500 to-blue-600",
  },
  {
    icon: Sun,
    title: "Morning Puja Briefing",
    desc: "Personalized daily panchang summary delivered in both readable text and spoken TTS audio.",
    color: "from-amber-500 to-orange-500",
  },
  {
    icon: Palette,
    title: "AI Status Studio (9:16)",
    desc: "Generate devotional WhatsApp status cards personalized with the devotee's name.",
    color: "from-pink-500 to-rose-500",
  },
  {
    icon: ScanText,
    title: "AI Shloka Scanner",
    desc: "Snap a photo of any Sanskrit shloka to get an instant Hindi meaning and spiritual explanation.",
    color: "from-teal-500 to-emerald-600",
  },
  {
    icon: Layers,
    title: "Scripture RAG Search",
    desc: "Ask questions across uploaded scriptures and receive page-referenced answers.",
    color: "from-indigo-500 to-purple-600",
  },
  {
    icon: Moon,
    title: "Bal Sanskar Audio Stories",
    desc: "AI-generated moral and mythological bedtime stories personalized with a child's name.",
    color: "from-fuchsia-500 to-pink-500",
  },
];

const coreModules = [
  {
    icon: ImageIcon,
    title: "HD Wallpapers & Auto-Set",
    desc: "Curated deity wallpaper collections (Shiva, Ram, Hanuman, Krishna, Ganesha, Durga) with one-tap Android home & lock screen setup.",
  },
  {
    icon: Music,
    title: "Bhajans, Mantras & Ringtones",
    desc: "Smooth audio streaming, offline downloads, lyrics viewer, and native ringtone preview & playback support.",
  },
  {
    icon: Flame,
    title: "Ram Naam Jaap & Rudraksha Mala",
    desc: "Interactive mala counter with vibration feedback, Ram Naam Lekhan, global jaap counts, streaks, cloud sync, and shareable certificates.",
  },
  {
    icon: Tv,
    title: "Live Temple Darshan & Reels",
    desc: "YouTube-powered live temple darshan streams and devotional short status videos for daily sharing.",
  },
  {
    icon: Calendar,
    title: "Daily Panchang, Choghadiya & Kundli",
    desc: "Complete Hindu calendar, vrat katha, festival alerts, shubh muhurat advisor, horoscope, and kundli tools.",
  },
  {
    icon: Trophy,
    title: "Prayer Wall, Quiz & Referrals",
    desc: "Community prayer wall, daily sankalp tracking, Dharmik quiz leaderboard, referral pass rewards, and Bal Sanskar mini-games.",
  },
];

const platformCards = [
  {
    icon: Smartphone,
    title: "Flutter Mobile App",
    points: [
      "GetX state management & SQLite offline storage",
      "Firebase Core + FCM push notifications",
      "TTS & Speech-to-Text voice AI features",
      "Multi-language UI with sacred dark/gold theme",
      "In-app review, share helpers & Meta App Events",
    ],
  },
  {
    icon: Server,
    title: "Node.js API & Admin Panel",
    points: [
      "Express + MongoDB backend with JWT auth",
      "Dedicated Admin Dashboard for media & plans",
      "Dynamic sliders, categories, posters & books CMS",
      "User progress, jaap/lekhan sync & support tickets",
      "Remote AI Suite config & content moderation",
    ],
  },
  {
    icon: Wallet,
    title: "Monetization & Subscriptions",
    points: [
      "Dual gateways: PayU CheckoutPro & Razorpay",
      "Coupon validation & quota-based AI access",
      "Referral pass claims & leaderboard rewards",
      "Server-verified payment hashes & orders",
      "Flexible free + premium subscription tiers",
    ],
  },
];

function DivineBhakti() {
  return (
    <main className="overflow-hidden bg-[#faf7ff] text-slate-950">
      {/* HERO */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#1a0b26] via-[#311646] to-[#14052d] py-20 text-white md:py-24">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-15 mix-blend-screen"
          style={{ backgroundImage: `url(${bannerImg})` }}
        />
        <div className="pointer-events-none absolute -left-24 top-10 h-96 w-96 rounded-full bg-amber-400/20 blur-[130px]" />
        <div className="pointer-events-none absolute -right-24 bottom-0 h-96 w-96 rounded-full bg-fuchsia-500/25 blur-[130px]" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-[1.08fr_0.92fr] lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-amber-300/30 bg-amber-400/10 px-3.5 py-1.5 font-mono-tech text-[11px] font-medium uppercase tracking-[0.16em] text-amber-200 backdrop-blur">
              <Sparkles size={13} className="text-amber-300" />
              Flagship AI Mobile App by Digital In App
            </div>

            <h1 className="text-4xl font-black leading-[1.06] md:text-6xl">
              Divine Bhakti —{" "}
              <span className="bg-gradient-to-r from-amber-200 via-yellow-400 to-orange-400 bg-clip-text text-transparent">
                AI-Powered Devotional
              </span>{" "}
              Super-App
            </h1>

            <p className="mt-6 max-w-2xl text-base leading-8 text-purple-100/90 md:text-lg">
              A feature-rich spiritual & devotional Flutter application built by
              Digital In App — combining 60+ screens, 13+ AI tools (Gita Guru, AI
              Pandit Ji, Voice Naam Jaap, Shloka Scanner), HD wallpapers, bhajans,
              live darshan, daily panchang, and PayU/Razorpay subscriptions.
            </p>

            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-amber-400 via-yellow-400 to-orange-500 px-7 py-3.5 text-sm font-black text-[#1a0b26] shadow-xl shadow-amber-500/25 transition hover:-translate-y-0.5 hover:shadow-amber-500/45"
              >
                Request App Demo
                <ArrowRight size={18} />
              </Link>

              <a
                href="https://wa.me/917419064919?text=Hi%2C%20I%20want%20details%20about%20the%20Divine%20Bhakti%20App."
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-7 py-3.5 text-sm font-bold text-white backdrop-blur transition hover:-translate-y-0.5 hover:bg-emerald-500 hover:border-emerald-400"
              >
                <FaWhatsapp className="text-lg" />
                WhatsApp Inquiry
              </a>
            </div>
          </motion.div>

          {/* HERO PHONE FAN SHOWCASE */}
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="relative flex justify-center"
          >
            <div className="pointer-events-none absolute inset-6 rounded-full bg-gradient-to-tr from-amber-400/25 via-orange-400/15 to-purple-500/25 blur-3xl" />
            <div className="relative overflow-hidden rounded-[36px] border border-amber-300/25 bg-white/[0.06] p-6 shadow-2xl shadow-black/45 backdrop-blur-xl">
              <img
                src={phonesImg}
                alt="Divine Bhakti App Screens Preview"
                width={226}
                height={182}
                decoding="async"
                className="mx-auto max-h-[380px] w-auto object-contain drop-shadow-[0_25px_40px_rgba(246,194,78,0.28)]"
              />
              <div className="mt-5 flex flex-wrap justify-center gap-2">
                {["AI Gita Guru", "HD Wallpapers", "Live Darshan", "Voice Jaap"].map(
                  (chip) => (
                    <span
                      key={chip}
                      className="rounded-full border border-amber-300/30 bg-amber-400/10 px-3.5 py-1 text-xs font-bold text-amber-200"
                    >
                      {chip}
                    </span>
                  )
                )}
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* STATS STRIP */}
      <section className="relative z-10 mx-auto -mt-10 max-w-6xl px-4 sm:px-6">
        <div className="grid gap-4 rounded-[30px] border border-purple-100 bg-white p-6 shadow-xl shadow-purple-900/10 sm:grid-cols-2 lg:grid-cols-4">
          {highlights.map((item) => (
            <div
              key={item.label}
              className="rounded-2xl bg-purple-50/75 p-4 text-center"
            >
              <p className="text-3xl font-black text-[#311646]">{item.value}</p>
              <p className="mt-1 text-xs font-bold uppercase tracking-wider text-slate-600">
                {item.label}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* AI BHAKTI SUITE */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <p className="inline-flex items-center gap-2 rounded-full border border-amber-300 bg-amber-50 px-4 py-2 text-xs font-black uppercase tracking-[0.22em] text-amber-800">
            <Sparkles size={14} /> AI Bhakti Hub
          </p>
          <h2 className="mt-5 text-3xl font-black text-slate-950 md:text-5xl">
            Next-generation{" "}
            <span className="bg-gradient-to-r from-[#311646] via-purple-600 to-amber-500 bg-clip-text text-transparent">
              AI spiritual tools
            </span>
          </h2>
          <p className="mt-4 text-base leading-7 text-slate-600">
            Thoughtfully built AI experiences with privacy controls (AI Memory
            ON/OFF), daily usage quotas, voice input, and Hindi-first guidance.
          </p>
        </div>

        <div className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {aiTools.map((tool, idx) => {
            const Icon = tool.icon;
            return (
              <motion.div
                key={tool.title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: "some" }}
                transition={{ duration: 0.35, delay: idx * 0.03 }}
                className="group rounded-2xl border border-purple-100 bg-white p-7 transition duration-300 hover:-translate-y-1 hover:border-amber-300 hover:shadow-lg hover:shadow-purple-900/5"
              >
                <div
                  className={`flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br ${tool.color} text-white shadow-lg transition duration-300 group-hover:scale-110`}
                >
                  <Icon size={26} />
                </div>
                <h3 className="mt-6 text-xl font-black text-slate-950">
                  {tool.title}
                </h3>
                <p className="mt-3 text-sm leading-7 text-slate-600">
                  {tool.desc}
                </p>
              </motion.div>
            );
          })}
        </div>

        <div className="mt-10 flex flex-wrap justify-center gap-3">
          {[
            "AI Puja & Vrat Planner",
            "AI Dream Interpreter",
            "AI Muhurat Advisor",
            "AI Festival Card Maker",
            "AI Memory Profile (Privacy Toggle)",
            "Mood-Based Bhakti Search",
          ].map((extra) => (
            <span
              key={extra}
              className="rounded-full border border-purple-200 bg-white px-4 py-2 text-xs font-bold text-[#311646] shadow-sm"
            >
              + {extra}
            </span>
          ))}
        </div>
      </section>

      {/* CORE MODULES + VISUAL STRIP */}
      <section className="bg-white py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="inline-flex items-center gap-2 rounded-full border border-purple-200 bg-purple-50 px-4 py-2 text-xs font-black uppercase tracking-[0.22em] text-purple-700">
              <Heart size={14} /> Complete Devotional Ecosystem
            </p>
            <h2 className="mt-5 text-3xl font-black text-slate-950 md:text-4xl">
              Rich daily engagement modules
            </h2>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {coreModules.map((mod) => {
              const Icon = mod.icon;
              return (
                <div
                  key={mod.title}
                  className="rounded-[26px] border border-purple-100 bg-purple-50/40 p-6 transition hover:bg-white hover:shadow-lg"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#311646] text-amber-300">
                    <Icon size={23} />
                  </div>
                  <h3 className="mt-5 text-lg font-black text-slate-950">
                    {mod.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-6 text-slate-600">
                    {mod.desc}
                  </p>
                </div>
              );
            })}
          </div>

          {/* ARTWORK PREVIEW STRIP */}
          <div className="mt-14 grid gap-5 md:grid-cols-3">
            {[
              { img: bannerImg, label: "HD Deity Banners & Wallpapers" },
              { img: ramImg, label: "Festival & Subscription Artwork" },
              { img: jaapImg, label: "Ram Naam Jaap & Mala Experience" },
            ].map((item) => (
              <div
                key={item.label}
                className="group relative overflow-hidden rounded-[26px] border border-purple-100 shadow-lg"
              >
                <img
                  src={item.img}
                  alt={item.label}
                  width={400}
                  height={224}
                  loading="lazy"
                  decoding="async"
                  className="h-56 w-full object-cover transition duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#1a0b26]/90 via-[#1a0b26]/20 to-transparent" />
                <p className="absolute bottom-4 left-5 right-5 text-sm font-black text-amber-200">
                  {item.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TECH STACK & MONETIZATION */}
      <section className="bg-gradient-to-br from-[#1a0b26] via-[#261038] to-[#0b0316] py-20 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="inline-flex items-center gap-2 text-xs font-black uppercase tracking-[0.25em] text-amber-300">
              <ShieldCheck size={14} /> Built End-to-End
            </p>
            <h2 className="mt-4 text-3xl font-black md:text-4xl">
              App, Backend, Admin Panel & Payments
            </h2>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {platformCards.map((card) => {
              const Icon = card.icon;
              return (
                <div
                  key={card.title}
                  className="rounded-[28px] border border-white/10 bg-white/[0.06] p-7 backdrop-blur"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 text-[#1a0b26]">
                    <Icon size={24} />
                  </div>
                  <h3 className="mt-5 text-xl font-black">{card.title}</h3>
                  <ul className="mt-5 space-y-3">
                    {card.points.map((pt) => (
                      <li
                        key={pt}
                        className="flex items-start gap-2.5 text-sm text-purple-100/90"
                      >
                        <CheckCircle2
                          size={16}
                          className="mt-0.5 shrink-0 text-amber-300"
                        />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* BOTTOM CTA */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-[36px] bg-gradient-to-r from-[#311646] via-purple-800 to-[#1a0b26] p-8 text-white shadow-2xl md:p-14">
          <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-amber-400/25 blur-3xl" />
          <div className="relative grid items-center gap-8 md:grid-cols-[1fr_auto]">
            <div>
              <p className="mb-3 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-amber-300">
                <Award size={15} /> Custom Build & Partnership
              </p>
              <h2 className="text-3xl font-black md:text-4xl">
                Want to launch an AI devotional or media app like Divine Bhakti?
              </h2>
              <p className="mt-4 max-w-2xl text-base leading-7 text-purple-100/90">
                Talk to Digital In App for a live walkthrough, Play Store launch
                strategy, monetization setup, or custom brand adaptation.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-amber-400 to-orange-500 px-7 py-3.5 text-sm font-black text-[#1a0b26] transition hover:opacity-95"
              >
                Talk to Team
                <ArrowRight size={17} />
              </Link>
              <a
                href="https://wa.me/917419064919?text=Hi%2C%20I%20want%20to%20discuss%20Divine%20Bhakti%20App."
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-emerald-500 px-7 py-3.5 text-sm font-black text-white transition hover:bg-emerald-400"
              >
                <FaWhatsapp size={18} />
                WhatsApp
              </a>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

export default DivineBhakti;
