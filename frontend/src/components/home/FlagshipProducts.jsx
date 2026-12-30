import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, ArrowUpRight, CheckCircle2 } from "lucide-react";
import dinexLogo from "../../assets/products/dinex_pos_logo.png";
import divinePhones from "../../assets/products/divine_bhakti_phones.png";

const products = [
  {
    id: "dinex-pos",
    label: "SaaS · Restaurant Tech",
    title: "DineX POS",
    subtitle: "Multi-restaurant billing, KOT & operations platform.",
    desc: "Built for cafes, dine-in outlets, and chains — with offline-first billing, live Socket.IO kitchen display, 58/80mm Bluetooth thermal printing, inventory, and GST-ready reporting.",
    points: [
      "Table-wise & counter GST billing",
      "Real-time KOT + offline auto-sync",
      "5 roles & multi-branch SaaS console",
    ],
    meta: "Plans from ₹999/mo",
    image: dinexLogo,
    imageAlt: "DineX POS Logo",
    imageBox: "bg-white p-4 rounded-xl",
    imageClass: "h-24 w-24 object-contain",
    link: "/dinex-pos",
    cta: "Explore DineX POS",
    accentBorder: "hover:border-emerald-500/40",
    labelColor: "text-emerald-400",
    checkColor: "text-emerald-400",
    btnBg: "bg-emerald-500 hover:bg-emerald-400 text-slate-950",
    glow: "bg-emerald-500/10",
  },
  {
    id: "divine-bhakti",
    label: "AI Mobile App · Flutter",
    title: "Divine Bhakti App",
    subtitle: "AI-powered spiritual & devotional super-app.",
    desc: "60+ mobile screens powered by 13+ AI tools including Gita Guru, AI Pandit Ji, Voice Naam Jaap, Shloka Scanner, HD wallpapers, bhajans, live darshan, and daily panchang.",
    points: [
      "13+ AI devotional & voice tools",
      "Ram Naam Jaap, mala & certificates",
      "PayU + Razorpay subscriptions",
    ],
    meta: "60+ Screens · Full Stack",
    image: divinePhones,
    imageAlt: "Divine Bhakti App Preview",
    imageBox: "bg-white/[0.06] border border-white/10 p-2.5 rounded-xl",
    imageClass: "h-28 w-auto object-contain",
    link: "/divine-bhakti",
    cta: "Explore Divine Bhakti",
    accentBorder: "hover:border-amber-400/40",
    labelColor: "text-amber-300",
    checkColor: "text-amber-300",
    btnBg: "bg-amber-400 hover:bg-amber-300 text-slate-950",
    glow: "bg-amber-500/10",
  },
];

function FlagshipProducts() {
  return (
    <section id="products" className="bg-[#FAFAFA] py-20 md:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="font-mono-tech text-[11px] font-medium uppercase tracking-[0.18em] text-indigo-600">
              Flagship Products
            </p>
            <h2 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-slate-950 md:text-4xl">
              In-house products engineered by Digital In App
            </h2>
          </div>

          <Link
            to="/solutions"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-700 transition hover:text-indigo-600"
          >
            View all solutions
            <ArrowUpRight size={16} />
          </Link>
        </div>

        <div className="mt-12 grid gap-6 lg:grid-cols-2">
          {products.map((product, idx) => (
            <motion.div
              key={product.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.45, delay: idx * 0.08 }}
              className={`group relative overflow-hidden rounded-2xl border border-slate-800 bg-[#0D0D11] p-7 text-white transition duration-300 md:p-8 ${product.accentBorder}`}
            >
              <div
                className={`pointer-events-none absolute -right-16 -top-16 h-60 w-60 rounded-full blur-[90px] ${product.glow}`}
              />

              <div className="relative flex h-full flex-col justify-between gap-7">
                <div>
                  <div className="flex items-start justify-between gap-5">
                    <div>
                      <p
                        className={`font-mono-tech text-[11px] font-medium uppercase tracking-[0.16em] ${product.labelColor}`}
                      >
                        {product.label}
                      </p>
                      <h3 className="mt-2.5 font-display text-2xl font-extrabold tracking-tight text-white md:text-3xl">
                        {product.title}
                      </h3>
                      <p className="mt-1.5 text-sm font-medium text-slate-300">
                        {product.subtitle}
                      </p>
                    </div>

                    <div className={`shrink-0 ${product.imageBox}`}>
                      <img
                        src={product.image}
                        alt={product.imageAlt}
                        className={product.imageClass}
                      />
                    </div>
                  </div>

                  <p className="mt-5 text-sm leading-6 text-slate-400">
                    {product.desc}
                  </p>

                  <ul className="mt-5 space-y-2.5 border-t border-white/10 pt-5">
                    {product.points.map((pt) => (
                      <li
                        key={pt}
                        className="flex items-center gap-2.5 text-sm text-slate-200"
                      >
                        <CheckCircle2
                          size={15}
                          className={`shrink-0 ${product.checkColor}`}
                        />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-5">
                  <span className="font-mono-tech text-xs text-slate-400">
                    {product.meta}
                  </span>

                  <Link
                    to={product.link}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-5 py-2.5 text-xs font-bold transition ${product.btnBg}`}
                  >
                    {product.cta}
                    <ArrowRight size={14} />
                  </Link>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default FlagshipProducts;
