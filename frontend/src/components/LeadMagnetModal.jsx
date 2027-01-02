import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import axios from "axios";
import { CheckCircle2, Gift, Sparkles, X } from "lucide-react";
import { FaWhatsapp } from "react-icons/fa";
import API from "../api/api";
import { useSiteConfig } from "../context/SiteConfigContext";
import { fireMarketingEvent, formatAttributionLine } from "../utils/attribution";

const DISMISS_KEY = "dia_lead_magnet_seen_v1";

export default function LeadMagnetModal() {
  const { pathname } = useLocation();
  const { config } = useSiteConfig();
  const [open, setOpen] = useState(false);
  const [offer, setOffer] = useState("Free Website SEO & AI Audit");
  const [phone, setPhone] = useState("");
  const [name, setName] = useState("");
  const [website, setWebsite] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  const disabled = config?.seo?.leadMagnetEnabled === false;
  const hiddenRoute =
    pathname.startsWith("/admin") ||
    pathname.startsWith("/erp-login") ||
    pathname.startsWith("/portal") ||
    pathname.startsWith("/lp/") ||
    pathname === "/ai";

  useEffect(() => {
    if (disabled || hiddenRoute) return undefined;
    try {
      if (sessionStorage.getItem(DISMISS_KEY) === "1") return undefined;
    } catch {
      return undefined;
    }

    const trigger = () => {
      try {
        if (sessionStorage.getItem(DISMISS_KEY) === "1") return;
        sessionStorage.setItem(DISMISS_KEY, "1");
      } catch {
        // Ignore storage error
      }
      setOpen(true);
      fireMarketingEvent("lead_magnet_open", { path: pathname });
    };

    // Desktop exit-intent
    const onMouseOut = (e) => {
      if (e.clientY <= 12 && !e.relatedTarget) trigger();
    };
    document.addEventListener("mouseout", onMouseOut);

    // Mobile / general fallback: 45s OR 60% scroll
    const timer = window.setTimeout(() => {
      if (window.scrollY > 300) trigger();
    }, 45000);

    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (max > 600 && window.scrollY / max > 0.65) {
        trigger();
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      document.removeEventListener("mouseout", onMouseOut);
      window.removeEventListener("scroll", onScroll);
      window.clearTimeout(timer);
    };
  }, [disabled, hiddenRoute, pathname]);

  if (!open || disabled || hiddenRoute) return null;

  const submit = async (e) => {
    e.preventDefault();
    if (phone.replace(/\D/g, "").length < 10) return;
    setBusy(true);
    try {
      await axios.post(`${API}/send-mail`, {
        name: name.trim() || "Website Visitor",
        phone: phone.trim(),
        email: "lead-magnet@digitalinapp.in",
        service: offer,
        source: `Exit/Scroll Lead Magnet (${pathname})`,
        message: `Requested: ${offer}\nWebsite/Business: ${website.trim() || "N/A"}\n${formatAttributionLine()}`,
      });
      fireMarketingEvent("lead_submit", { source: "lead_magnet", offer });
      setDone(true);
    } catch {
      alert("Please WhatsApp us at +91 74190 64919.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Free SEO Audit or DineX POS Trial"
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm"
    >
      <div className="relative w-full max-w-md overflow-hidden rounded-3xl border border-slate-800 bg-[#09090B] p-6 text-white shadow-2xl">
        <button
          type="button"
          onClick={() => setOpen(false)}
          aria-label="Close popup"
          className="absolute right-4 top-4 rounded-full p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
        >
          <X size={18} />
        </button>

        {done ? (
          <div className="py-6 text-center">
            <CheckCircle2 size={40} className="mx-auto text-emerald-400" />
            <h3 className="mt-3 font-display text-xl font-extrabold">
              Request Confirmed!
            </h3>
            <p className="mt-2 text-sm text-slate-300">
              Hamari team 24 hours me aapke WhatsApp par report / demo link bhej degi.
            </p>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="mt-5 rounded-xl bg-white px-5 py-2.5 text-xs font-bold text-slate-950"
            >
              Continue Browsing
            </button>
          </div>
        ) : (
          <>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/20 px-3 py-1 font-mono-tech text-[10px] font-semibold uppercase tracking-wider text-indigo-300 ring-1 ring-indigo-400/30">
              <Gift size={12} /> Free Before You Go
            </span>
            <h2 className="mt-3 font-display text-2xl font-extrabold leading-tight">
              Get a Free Audit or 7-Day POS Trial
            </h2>
            <p className="mt-1.5 text-xs leading-5 text-slate-400">
              No credit card, no spam — get actionable growth steps straight on WhatsApp.
            </p>

            <div className="mt-4 grid grid-cols-2 gap-2">
              {["Free Website SEO & AI Audit", "Free DineX POS 7-Day Trial"].map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setOffer(opt)}
                  className={`rounded-xl border px-3 py-2 text-left text-[11px] font-bold transition ${
                    offer === opt
                      ? "border-indigo-400 bg-indigo-600/30 text-white"
                      : "border-white/10 bg-white/[0.04] text-slate-300 hover:bg-white/[0.08]"
                  }`}
                >
                  <Sparkles size={12} className="mb-1 text-cyan-300" />
                  {opt}
                </button>
              ))}
            </div>

            <form onSubmit={submit} className="mt-4 space-y-2.5">
              <input
                placeholder="Your Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="h-10 w-full rounded-xl border border-white/15 bg-white/[0.06] px-3.5 text-sm text-white placeholder:text-slate-500 outline-none focus:border-indigo-400"
              />
              <input
                required
                type="tel"
                placeholder="WhatsApp / Phone Number *"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="h-10 w-full rounded-xl border border-white/15 bg-white/[0.06] px-3.5 text-sm text-white placeholder:text-slate-500 outline-none focus:border-indigo-400"
              />
              <input
                placeholder={
                  offer.includes("SEO") ? "Your Website URL (optional)" : "Restaurant / Cafe Name (optional)"
                }
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                className="h-10 w-full rounded-xl border border-white/15 bg-white/[0.06] px-3.5 text-sm text-white placeholder:text-slate-500 outline-none focus:border-indigo-400"
              />
              <button
                type="submit"
                disabled={busy}
                className="btn-micro h-11 w-full rounded-xl bg-white text-sm font-extrabold text-slate-950 hover:bg-indigo-100 disabled:opacity-50"
              >
                {busy ? "Sending..." : "Claim Free Offer →"}
              </button>
            </form>

            <a
              href={`https://wa.me/917419064919?text=${encodeURIComponent(
                `Hi Digital In App, I want: ${offer}`
              )}`}
              target="_blank"
              rel="noreferrer"
              onClick={() => fireMarketingEvent("whatsapp_click", { source: "lead_magnet" })}
              className="mt-3 flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/15 text-xs font-bold text-emerald-300 hover:bg-emerald-500/25"
            >
              <FaWhatsapp size={15} /> Or Chat Directly on WhatsApp
            </a>
          </>
        )}
      </div>
    </div>
  );
}
