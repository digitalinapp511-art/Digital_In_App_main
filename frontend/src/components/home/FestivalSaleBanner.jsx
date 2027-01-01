import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Check, Copy, Sparkles, Tag, X } from "lucide-react";
import { useSiteConfig } from "../../context/SiteConfigContext";

const THEMES = {
  indigo: {
    bg: "bg-gradient-to-r from-[#0B0F2E] via-indigo-900 to-violet-900",
    border: "border-indigo-400/30",
    pill: "bg-indigo-400/20 text-indigo-100 ring-1 ring-indigo-300/40",
    cta: "bg-white text-slate-950 hover:bg-indigo-100",
    timer: "bg-black/35 text-indigo-100 border-white/15",
  },
  gold: {
    bg: "bg-gradient-to-r from-amber-950 via-amber-800 to-orange-900",
    border: "border-amber-300/40",
    pill: "bg-amber-300/25 text-amber-100 ring-1 ring-amber-200/50",
    cta: "bg-amber-300 text-slate-950 hover:bg-amber-200",
    timer: "bg-black/35 text-amber-100 border-amber-200/25",
  },
  crimson: {
    bg: "bg-gradient-to-r from-rose-950 via-red-800 to-pink-900",
    border: "border-rose-300/40",
    pill: "bg-rose-400/25 text-rose-100 ring-1 ring-rose-200/50",
    cta: "bg-white text-rose-950 hover:bg-rose-100",
    timer: "bg-black/35 text-rose-100 border-rose-200/25",
  },
  emerald: {
    bg: "bg-gradient-to-r from-emerald-950 via-teal-800 to-cyan-900",
    border: "border-emerald-300/40",
    pill: "bg-emerald-300/20 text-emerald-100 ring-1 ring-emerald-200/45",
    cta: "bg-emerald-300 text-slate-950 hover:bg-emerald-200",
    timer: "bg-black/35 text-emerald-100 border-emerald-200/25",
  },
};

function getTimeLeft(endDate = "") {
  if (!endDate) return null;
  const end = new Date(`${endDate}T23:59:59+05:30`).getTime();
  if (Number.isNaN(end)) return null;
  const diff = end - Date.now();
  if (diff <= 0) return { expired: true };
  return {
    expired: false,
    d: Math.floor(diff / (1000 * 60 * 60 * 24)),
    h: Math.floor((diff / (1000 * 60 * 60)) % 24),
    m: Math.floor((diff / (1000 * 60)) % 60),
    s: Math.floor((diff / 1000) % 60),
  };
}

export default function FestivalSaleBanner({ previewSale = null }) {
  const { config } = useSiteConfig();
  const sale = previewSale || config?.festivalSale;
  const isPreview = Boolean(previewSale);

  const [dismissed, setDismissed] = useState(() => {
    if (isPreview) return false;
    try {
      return sessionStorage.getItem("dia_sale_dismissed") === "1";
    } catch {
      return false;
    }
  });
  const [copied, setCopied] = useState(false);
  const [left, setLeft] = useState(() => getTimeLeft(sale?.endDate));

  useEffect(() => {
    setLeft(getTimeLeft(sale?.endDate));
    if (!sale?.endDate) return undefined;
    const id = setInterval(() => setLeft(getTimeLeft(sale.endDate)), 1000);
    return () => clearInterval(id);
  }, [sale?.endDate]);

  if (!sale) return null;
  if (!isPreview && (!sale.enabled || dismissed)) return null;
  if (!isPreview && left?.expired) return null;

  const theme = THEMES[sale.theme] || THEMES.indigo;
  const isExternal = /^https?:\/\//i.test(sale.ctaLink || "");

  const copyCoupon = () => {
    if (!sale.couponCode) return;
    navigator.clipboard?.writeText(sale.couponCode).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      className={`relative overflow-hidden border-b ${theme.border} ${theme.bg} text-white ${
        isPreview ? "rounded-2xl border shadow-lg" : ""
      }`}
    >
      <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-white/10 blur-3xl" />
      <div className="relative mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 py-3.5 sm:px-6 lg:flex-row lg:gap-5 lg:px-8">
        <div className="flex flex-wrap items-center justify-center gap-2.5 text-center lg:justify-start lg:text-left">
          {sale.badge && (
            <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-mono-tech text-[10px] font-bold uppercase tracking-wider ${theme.pill}`}>
              <Sparkles size={11} /> {sale.badge}
            </span>
          )}
          {sale.discountText && (
            <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-0.5 font-display text-xs font-extrabold text-slate-950 shadow-sm">
              <Tag size={11} /> {sale.discountText}
            </span>
          )}
          <p className="font-display text-sm font-bold text-white sm:text-[15px]">
            {sale.title || "Limited-Time Festival Sale on Websites, Apps & DineX POS!"}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2.5 lg:shrink-0">
          {sale.couponCode && (
            <button
              type="button"
              onClick={copyCoupon}
              title="Copy promo code"
              className="inline-flex items-center gap-1.5 rounded-lg border border-dashed border-white/40 bg-black/30 px-2.5 py-1.5 font-mono-tech text-[11px] font-bold tracking-wider text-white transition hover:bg-black/50"
            >
              <span>{sale.couponCode}</span>
              {copied ? <Check size={12} className="text-emerald-300" /> : <Copy size={12} />}
            </button>
          )}

          {left && !left.expired && (
            <div className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 font-mono-tech text-[11px] font-bold ${theme.timer}`}>
              <span>{String(left.d).padStart(2, "0")}d</span>:
              <span>{String(left.h).padStart(2, "0")}h</span>:
              <span>{String(left.m).padStart(2, "0")}m</span>:
              <span>{String(left.s).padStart(2, "0")}s</span>
            </div>
          )}

          {sale.ctaLabel && (
            isExternal ? (
              <a
                href={sale.ctaLink}
                target="_blank"
                rel="noopener noreferrer"
                className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-extrabold shadow-sm transition ${theme.cta}`}
              >
                {sale.ctaLabel} <ArrowRight size={13} />
              </a>
            ) : (
              <Link
                to={sale.ctaLink || "/calculator"}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-extrabold shadow-sm transition ${theme.cta}`}
              >
                {sale.ctaLabel} <ArrowRight size={13} />
              </Link>
            )
          )}

          {!isPreview && (
            <button
              type="button"
              aria-label="Dismiss festival offer"
              onClick={() => {
                setDismissed(true);
                try {
                  sessionStorage.setItem("dia_sale_dismissed", "1");
                } catch {
                  // Ignore storage error
                }
              }}
              className="rounded-lg p-1 text-white/70 hover:bg-white/15 hover:text-white"
            >
              <X size={15} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
