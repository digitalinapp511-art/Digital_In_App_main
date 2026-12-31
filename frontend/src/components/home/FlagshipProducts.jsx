import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, ArrowUpRight, CheckCircle2, Package } from "lucide-react";
import dinexLogo from "../../assets/products/dinex_pos_logo.png";
import divinePhones from "../../assets/products/divine_bhakti_phones.png";
import divaLogo from "../../assets/diva_ai_logo.jpg";
import { useSiteConfig } from "../../context/SiteConfigContext";

const THEME_STYLES = {
  emerald: {
    imageBox: "bg-white p-4 rounded-xl",
    imageClass: "h-24 w-24 object-contain",
    accentBorder: "hover:border-emerald-500/40",
    labelColor: "text-emerald-400",
    checkColor: "text-emerald-400",
    btnBg: "bg-emerald-500 hover:bg-emerald-400 text-slate-950",
    glow: "bg-emerald-500/10",
  },
  amber: {
    imageBox: "bg-white/[0.06] border border-white/10 p-2.5 rounded-xl",
    imageClass: "h-28 w-auto object-contain",
    accentBorder: "hover:border-amber-400/40",
    labelColor: "text-amber-300",
    checkColor: "text-amber-300",
    btnBg: "bg-amber-400 hover:bg-amber-300 text-slate-950",
    glow: "bg-amber-500/10",
  },
  indigo: {
    imageBox: "bg-indigo-500/15 border border-indigo-400/30 p-1.5 rounded-xl",
    imageClass: "h-24 w-24 object-cover rounded-lg",
    accentBorder: "hover:border-indigo-400/50",
    labelColor: "text-cyan-300",
    checkColor: "text-indigo-300",
    btnBg: "bg-indigo-600 hover:bg-indigo-500 text-white",
    glow: "bg-indigo-500/15",
  },
};

const PRODUCT_IMAGES = {
  "dinex-pos": dinexLogo,
  "divine-bhakti": divinePhones,
  "diva-ai": divaLogo,
};

const DIVA_FALLBACK = {
  id: "diva-ai",
  visible: true,
  label: "AI Workspace · DIVA-1 Pro",
  title: "DIVA AI",
  subtitle: "Digital Intelligent Virtual Assistant.",
  desc: "All-in-one AI assistant for deep web research with citations, live HTML webpage building, coding, SEO/GEO strategy, copywriting, document analysis, and voice interaction.",
  points: [
    "8 AI modes + Live Webpage Preview",
    "Web research citations & file analysis",
    "Voice mic input (Hindi / English)",
  ],
  meta: "Free to Try · Live Studio",
  link: "/diva-ai",
  cta: "Explore DIVA AI",
  theme: "indigo",
};

function FlagshipProducts() {
  const { config } = useSiteConfig();
  const baseProducts = (config.products || []).filter((p) => p.visible !== false);
  const visibleProducts = baseProducts.some((p) => p.id === "diva-ai")
    ? baseProducts
    : [...baseProducts, DIVA_FALLBACK];

  if (!visibleProducts.length) return null;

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

        <div className={`mt-12 grid gap-6 ${visibleProducts.length >= 3 ? "lg:grid-cols-3" : "lg:grid-cols-2"}`}>
          {visibleProducts.map((product, idx) => {
            const style = THEME_STYLES[product.theme] || (idx % 2 === 0 ? THEME_STYLES.emerald : THEME_STYLES.amber);
            const image = PRODUCT_IMAGES[product.id];
            return (
              <motion.div
                key={product.id || product.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: "some" }}
                transition={{ duration: 0.45, delay: idx * 0.08 }}
                className={`group relative overflow-hidden rounded-2xl border border-slate-800 bg-[#0D0D11] p-7 text-white transition duration-300 md:p-8 ${style.accentBorder}`}
              >
                <div
                  className={`pointer-events-none absolute -right-16 -top-16 h-60 w-60 rounded-full blur-[90px] ${style.glow}`}
                />

                <div className="relative flex h-full flex-col justify-between gap-7">
                  <div>
                    <div className="flex items-start justify-between gap-5">
                      <div>
                        <p
                          className={`font-mono-tech text-[11px] font-medium uppercase tracking-[0.16em] ${style.labelColor}`}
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

                      {image ? (
                        <div className={`shrink-0 ${style.imageBox}`}>
                          <img
                            src={image}
                            alt={product.title}
                            className={style.imageClass}
                          />
                        </div>
                      ) : (
                        <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.06] text-indigo-300">
                          <Package size={28} />
                        </div>
                      )}
                    </div>

                    <p className="mt-5 text-sm leading-6 text-slate-400">
                      {product.desc}
                    </p>

                    <ul className="mt-5 space-y-2.5 border-t border-white/10 pt-5">
                      {(product.points || []).map((pt) => (
                        <li
                          key={pt}
                          className="flex items-center gap-2.5 text-sm text-slate-200"
                        >
                          <CheckCircle2
                            size={15}
                            className={`shrink-0 ${style.checkColor}`}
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
                      to={product.link || "/contact"}
                      className={`inline-flex items-center gap-1.5 rounded-lg px-5 py-2.5 text-xs font-bold transition ${style.btnBg}`}
                    >
                      {product.cta || "Explore"}
                      <ArrowRight size={14} />
                    </Link>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default FlagshipProducts;
