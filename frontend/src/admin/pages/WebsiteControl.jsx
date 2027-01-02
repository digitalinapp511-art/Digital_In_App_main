import { useEffect, useState } from "react";
import {
  CheckCircle2,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  Globe,
  HelpCircle,
  LayoutGrid,
  Megaphone,
  Package,
  Plus,
  RotateCcw,
  Save,
  Search,
  Sparkles,
  Tag,
  Trash2,
  Upload,
} from "lucide-react";
import { useSiteConfig } from "../../context/SiteConfigContext";
import FestivalSaleBanner from "../../components/home/FestivalSaleBanner";

const FESTIVAL_PRESETS = [
  {
    id: "new-year",
    name: "New Year Sale",
    badge: "New Year Special",
    title: "Kickstart 2027 — Save Big on Websites, Flutter Apps & DineX POS!",
    discountText: "UP TO 25% OFF",
    couponCode: "NEWYEAR2027",
    theme: "indigo",
  },
  {
    id: "republic-day",
    name: "Republic Day",
    badge: "Republic Day Offer",
    title: "Celebrate Digital India — Flat Discount on Custom Websites & ERP!",
    discountText: "26% OFF",
    couponCode: "INDIA26",
    theme: "emerald",
  },
  {
    id: "holi",
    name: "Holi Offer",
    badge: "Holi Special Sale",
    title: "Colorful Growth Deals on Websites, Apps & SEO Retainers!",
    discountText: "UP TO 30% OFF",
    couponCode: "HOLI30",
    theme: "crimson",
  },
  {
    id: "independence-day",
    name: "Independence Day",
    badge: "Azadi Tech Sale",
    title: "Launch Your Business Online with Special Freedom Day Pricing!",
    discountText: "15%–25% OFF",
    couponCode: "AZADI25",
    theme: "emerald",
  },
  {
    id: "diwali",
    name: "Diwali Dhamaka",
    badge: "Diwali Mega Sale",
    title: "Festival of Growth — Biggest Discounts of the Year on SaaS, Apps & Websites!",
    discountText: "UP TO 35% OFF",
    couponCode: "DIWALI35",
    theme: "gold",
  },
  {
    id: "christmas",
    name: "Christmas Sale",
    badge: "Christmas & Winter Offer",
    title: "Wrap Up the Year Strong — Special Offer on DineX POS & Web Builds!",
    discountText: "20% OFF",
    couponCode: "XMAS20",
    theme: "crimson",
  },
  {
    id: "monsoon",
    name: "Monsoon Offer",
    badge: "Monsoon Deal",
    title: "Upgrade Your Website, SEO & Cafe POS This Monsoon at Reduced Rates!",
    discountText: "FLAT 20% OFF",
    couponCode: "MONSOON20",
    theme: "indigo",
  },
  {
    id: "flash",
    name: "48h Flash Sale",
    badge: "Limited Flash Sale",
    title: "Book Any Website, App or DineX POS Plan Before Timer Ends!",
    discountText: "EXTRA ₹5,000 OFF",
    couponCode: "FLASH5K",
    theme: "crimson",
  },
];

const TABS = [
  { id: "brand", label: "Brand & Sections", icon: LayoutGrid },
  { id: "festival", label: "Festival Sale", icon: Tag },
  { id: "hero", label: "Hero & Stats", icon: Sparkles },
  { id: "products", label: "Products", icon: Package },
  { id: "services", label: "Services", icon: Globe },
  { id: "faqs", label: "FAQs & Reviews", icon: HelpCircle },
  { id: "contact", label: "Contact & Socials", icon: Megaphone },
  { id: "seo", label: "SEO & Backup", icon: Search },
];

const SECTION_LABELS = [
  ["flagshipProducts", "Flagship Products Showcase", "DineX POS & Divine Bhakti cards"],
  ["services", "Services & Capabilities", "6-card engineering bento grid"],
  ["process", "How We Work (4-Step Strip)", "Discovery → Design → Build → Launch"],
  ["about", "About Company", "Overview & unified metrics"],
  ["testimonials", "Client Testimonials & Videos", "Reviews and founder video cards"],
  ["team", "Leadership Team", "Founder & Co-Founder cards"],
  ["faq", "Homepage FAQ & Schema", "8 entity-rich AI SEO Q&As"],
  ["contact", "Contact & Inquiry Form", "Direct phone, email, address & form"],
  ["whatsappFloat", "Floating WhatsApp Button", "Bottom-right desktop chat button"],
];

function InputField({ label, value, onChange, placeholder = "", type = "text" }) {
  return (
    <div>
      <label className="mb-1.5 block text-xs font-semibold text-slate-700">{label}</label>
      <input
        type={type}
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/15"
      />
    </div>
  );
}

function TextAreaField({ label, value, onChange, rows = 3, placeholder = "" }) {
  return (
    <div>
      <label className="mb-1.5 block text-xs font-semibold text-slate-700">{label}</label>
      <textarea
        rows={rows}
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/15"
      />
    </div>
  );
}

function WebsiteControl() {
  const { config, syncMode, lastSavedAt, saveConfig, resetConfig } = useSiteConfig();
  const [draft, setDraft] = useState(config);
  const [tab, setTab] = useState("brand");
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    setDraft(config);
  }, [config]);

  const showToast = (message, tone = "success") => {
    setToast({ message, tone });
    setTimeout(() => setToast(null), 3500);
  };

  const updateSection = (section, key, value) => {
    setDraft((prev) => ({
      ...prev,
      [section]: {
        ...prev[section],
        [key]: value,
      },
    }));
  };

  const handleSave = async () => {
    setSaving(true);
    const res = await saveConfig(draft);
    setSaving(false);
    showToast(res.message, res.mode === "api" ? "success" : "info");
  };

  const handleReset = async () => {
    if (!window.confirm("Reset all website text, links, and toggles back to defaults?")) return;
    const res = await resetConfig();
    showToast(res.message, "info");
  };

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(draft, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "digitalinapp-site-config.json";
    a.click();
    URL.revokeObjectURL(url);
    showToast("Exported site configuration JSON.");
  };

  const handleImport = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || "{}"));
        setDraft(parsed);
        showToast("Imported JSON — click Save Changes to apply.", "info");
      } catch {
        showToast("Invalid JSON file.", "error");
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 md:flex-row md:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="font-display text-2xl font-extrabold tracking-tight text-slate-950">
              Website Control Center
            </h1>
            <span
              className={`rounded-full px-2.5 py-0.5 font-mono-tech text-[10px] font-semibold uppercase tracking-wider ${
                syncMode === "api"
                  ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200"
                  : "bg-amber-50 text-amber-700 ring-1 ring-amber-200"
              }`}
            >
              {syncMode === "api" ? "Live API Sync" : "Local Preview Mode"}
            </span>
          </div>
          <p className="mt-1 text-sm text-slate-500">
            Edit homepage sections, products, services, FAQs, Book a Call calendar,
            socials &amp; SEO from one place.
            {lastSavedAt && (
              <span className="ml-2 text-xs text-slate-400">
                Last saved: {new Date(lastSavedAt).toLocaleTimeString()}
              </span>
            )}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <a
            href="/"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            View Live Site
            <ExternalLink size={13} />
          </a>

          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-950 px-5 py-2 text-xs font-semibold text-white transition hover:bg-indigo-600 disabled:opacity-60"
          >
            <Save size={14} />
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </div>

      {/* TOAST */}
      {toast && (
        <div
          className={`flex items-center gap-2 rounded-xl border px-4 py-3 text-sm font-medium ${
            toast.tone === "error"
              ? "border-rose-200 bg-rose-50 text-rose-800"
              : toast.tone === "info"
              ? "border-indigo-200 bg-indigo-50 text-indigo-800"
              : "border-emerald-200 bg-emerald-50 text-emerald-800"
          }`}
        >
          <CheckCircle2 size={16} />
          <span>{toast.message}</span>
        </div>
      )}

      {/* TABS */}
      <div className="flex flex-wrap gap-2">
        {TABS.map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
                active
                  ? "bg-slate-950 text-white"
                  : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-950"
              }`}
            >
              <Icon size={14} />
              {item.label}
            </button>
          );
        })}
      </div>

      {/* TAB: FESTIVAL SALE & DISCOUNTS */}
      {tab === "festival" && (() => {
        const sale = draft.festivalSale || {
          enabled: false,
          badge: "Festival Special",
          title: "Save Big on Websites, Flutter Apps & DineX POS!",
          discountText: "UP TO 25% OFF",
          couponCode: "FESTIVAL25",
          endDate: "",
          ctaLabel: "Claim Offer",
          ctaLink: "/calculator",
          theme: "gold",
        };
        const updateSale = (patch) =>
          setDraft((prev) => ({
            ...prev,
            festivalSale: { ...sale, ...patch },
          }));

        return (
          <div className="space-y-6">
            {/* LIVE PREVIEW */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-display text-base font-bold text-slate-950">
                    Live Top-of-Homepage Preview
                  </h2>
                  <p className="text-xs text-slate-500">
                    This exact banner appears right at the top of <strong>digitalinapp.in</strong> when switched ON.
                  </p>
                </div>
                <label className="inline-flex cursor-pointer items-center gap-2.5 rounded-full border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-bold text-slate-900">
                  <input
                    type="checkbox"
                    checked={Boolean(sale.enabled)}
                    onChange={(e) => updateSale({ enabled: e.target.checked })}
                    className="h-4 w-4 accent-indigo-600"
                  />
                  {sale.enabled ? "LIVE ON WEBSITE" : "OFF (HIDDEN)"}
                </label>
              </div>
              <FestivalSaleBanner previewSale={sale} />
            </div>

            {/* 1-CLICK FESTIVAL PRESETS */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6">
              <h3 className="font-display text-sm font-bold text-slate-950">
                1-Click Festival Presets
              </h3>
              <p className="mt-0.5 text-xs text-slate-500">
                Click any festival to auto-fill title, discount, coupon code &amp; theme — then edit as needed and hit <strong>Save Changes</strong>.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {FESTIVAL_PRESETS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() =>
                      updateSale({
                        preset: p.id,
                        badge: p.badge,
                        title: p.title,
                        discountText: p.discountText,
                        couponCode: p.couponCode,
                        theme: p.theme,
                        enabled: true,
                      })
                    }
                    className={`rounded-xl border px-3.5 py-2 text-xs font-bold transition ${
                      sale.preset === p.id
                        ? "border-indigo-500 bg-indigo-600 text-white"
                        : "border-slate-200 bg-slate-50 text-slate-800 hover:border-indigo-300 hover:bg-indigo-50"
                    }`}
                  >
                    {p.name}
                  </button>
                ))}
              </div>
            </div>

            {/* CUSTOM CONTROLS */}
            <div className="grid gap-4 rounded-2xl border border-slate-200 bg-white p-6 md:grid-cols-2">
              <InputField
                label="Festival Badge"
                value={sale.badge}
                onChange={(v) => updateSale({ badge: v })}
                placeholder="e.g., Diwali Mega Sale"
              />
              <InputField
                label="Discount Pill Text"
                value={sale.discountText}
                onChange={(v) => updateSale({ discountText: v })}
                placeholder="e.g., UP TO 30% OFF"
              />
              <div className="md:col-span-2">
                <InputField
                  label="Offer Headline"
                  value={sale.title}
                  onChange={(v) => updateSale({ title: v })}
                  placeholder="Save Big on Websites, Flutter Apps & DineX POS!"
                />
              </div>
              <InputField
                label="Coupon / Promo Code (click-to-copy)"
                value={sale.couponCode}
                onChange={(v) => updateSale({ couponCode: v.toUpperCase() })}
                placeholder="e.g., DIWALI30"
              />
              <InputField
                label="Offer End Date (Auto Countdown & Auto-Hide)"
                type="date"
                value={sale.endDate}
                onChange={(v) => updateSale({ endDate: v })}
              />
              <InputField
                label="CTA Button Label"
                value={sale.ctaLabel}
                onChange={(v) => updateSale({ ctaLabel: v })}
                placeholder="Claim Offer"
              />
              <InputField
                label="CTA Button Link"
                value={sale.ctaLink}
                onChange={(v) => updateSale({ ctaLink: v })}
                placeholder="/calculator or /contact or /dinex-pos"
              />
              <div className="md:col-span-2">
                <label className="mb-2 block text-xs font-semibold text-slate-700">Banner Theme Color</label>
                <div className="flex flex-wrap gap-2">
                  {[
                    ["indigo", "Obsidian Indigo", "bg-indigo-700"],
                    ["gold", "Diwali Festive Gold", "bg-amber-600"],
                    ["crimson", "Flash / Holi Crimson", "bg-rose-700"],
                    ["emerald", "Independence Emerald", "bg-emerald-700"],
                  ].map(([id, label, swatch]) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => updateSale({ theme: id })}
                      className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
                        sale.theme === id ? "border-slate-950 bg-slate-950 text-white" : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                      }`}
                    >
                      <span className={`h-3.5 w-3.5 rounded-full ${swatch}`} /> {label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {/* TAB: BRAND & SECTION TOGGLES */}
      {tab === "brand" && (
        <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
          <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="font-display text-lg font-bold text-slate-950">
              Brand &amp; Announcement Bar
            </h2>
            <InputField
              label="Brand Name"
              value={draft.brand.name}
              onChange={(v) => updateSection("brand", "name", v)}
            />
            <InputField
              label="Tagline"
              value={draft.brand.tagline}
              onChange={(v) => updateSection("brand", "tagline", v)}
            />

            <div className="border-t border-slate-100 pt-4">
              <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    Top Announcement Banner
                  </p>
                  <p className="text-xs text-slate-500">
                    Show a promo bar above the navbar across the website.
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={Boolean(draft.brand.announcementEnabled)}
                  onChange={(e) =>
                    updateSection("brand", "announcementEnabled", e.target.checked)
                  }
                  className="h-4 w-4 accent-indigo-600"
                />
              </label>

              <div className="mt-4 space-y-3">
                <InputField
                  label="Banner Text"
                  value={draft.brand.announcementText}
                  onChange={(v) => updateSection("brand", "announcementText", v)}
                />
                <InputField
                  label="Banner Link"
                  value={draft.brand.announcementLink}
                  onChange={(v) => updateSection("brand", "announcementLink", v)}
                  placeholder="/dinex-pos"
                />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="font-display text-lg font-bold text-slate-950">
              Homepage Section Visibility
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Turn any section on or off instantly with one click.
            </p>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {SECTION_LABELS.map(([key, title, desc]) => {
                const enabled = Boolean(draft.visibility?.[key]);
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => updateSection("visibility", key, !enabled)}
                    className={`flex items-start justify-between gap-3 rounded-xl border p-3.5 text-left transition ${
                      enabled
                        ? "border-emerald-200 bg-emerald-50/50"
                        : "border-slate-200 bg-slate-50 opacity-70"
                    }`}
                  >
                    <div>
                      <p className="text-xs font-bold text-slate-950">{title}</p>
                      <p className="mt-0.5 text-[11px] text-slate-500">{desc}</p>
                    </div>
                    {enabled ? (
                      <Eye size={16} className="shrink-0 text-emerald-600" />
                    ) : (
                      <EyeOff size={16} className="shrink-0 text-slate-400" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* TAB: HERO & STATS */}
      {tab === "hero" && (
        <div className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="font-display text-lg font-bold text-slate-950">
            Hero Section &amp; Metrics
          </h2>
          <div className="grid gap-4 md:grid-cols-2">
            <InputField
              label="Top Status Badge"
              value={draft.hero.badge}
              onChange={(v) => updateSection("hero", "badge", v)}
            />
            <InputField
              label="Primary CTA Button"
              value={draft.hero.primaryCtaLabel}
              onChange={(v) => updateSection("hero", "primaryCtaLabel", v)}
            />
            <InputField
              label="Headline Start"
              value={draft.hero.headlineStart}
              onChange={(v) => updateSection("hero", "headlineStart", v)}
            />
            <InputField
              label="Headline Highlight (Gradient)"
              value={draft.hero.headlineHighlight}
              onChange={(v) => updateSection("hero", "headlineHighlight", v)}
            />
            <InputField
              label="Headline End"
              value={draft.hero.headlineEnd}
              onChange={(v) => updateSection("hero", "headlineEnd", v)}
            />
            <InputField
              label="Secondary CTA Button"
              value={draft.hero.secondaryCtaLabel}
              onChange={(v) => updateSection("hero", "secondaryCtaLabel", v)}
            />
          </div>
          <TextAreaField
            label="Hero Subtitle"
            value={draft.hero.subtitle}
            onChange={(v) => updateSection("hero", "subtitle", v)}
          />

          <div className="border-t border-slate-100 pt-5">
            <h3 className="text-sm font-bold text-slate-900">KPI Stats Strip</h3>
            <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {draft.hero.stats.map((stat, idx) => (
                <div
                  key={idx}
                  className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-3.5"
                >
                  <InputField
                    label={`Value #${idx + 1}`}
                    value={stat.value}
                    onChange={(v) => {
                      const next = [...draft.hero.stats];
                      next[idx] = { ...next[idx], value: v };
                      updateSection("hero", "stats", next);
                    }}
                  />
                  <InputField
                    label="Label"
                    value={stat.label}
                    onChange={(v) => {
                      const next = [...draft.hero.stats];
                      next[idx] = { ...next[idx], label: v };
                      updateSection("hero", "stats", next);
                    }}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB: PRODUCTS */}
      {tab === "products" && (
        <div className="space-y-5">
          {draft.products.map((prod, idx) => (
            <div
              key={prod.id || idx}
              className="rounded-2xl border border-slate-200 bg-white p-6"
            >
              <div className="mb-4 flex items-center justify-between gap-3">
                <h3 className="font-display text-lg font-bold text-slate-950">
                  {prod.title || `Product ${idx + 1}`}
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    const next = [...draft.products];
                    next[idx] = { ...next[idx], visible: !prod.visible };
                    setDraft((p) => ({ ...p, products: next }));
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold ${
                    prod.visible
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-slate-100 text-slate-500"
                  }`}
                >
                  {prod.visible ? <Eye size={13} /> : <EyeOff size={13} />}
                  {prod.visible ? "Visible" : "Hidden"}
                </button>
              </div>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                <InputField
                  label="Title"
                  value={prod.title}
                  onChange={(v) => {
                    const next = [...draft.products];
                    next[idx] = { ...next[idx], title: v };
                    setDraft((p) => ({ ...p, products: next }));
                  }}
                />
                <InputField
                  label="Label / Category"
                  value={prod.label}
                  onChange={(v) => {
                    const next = [...draft.products];
                    next[idx] = { ...next[idx], label: v };
                    setDraft((p) => ({ ...p, products: next }));
                  }}
                />
                <InputField
                  label="Pricing / Meta Tag"
                  value={prod.meta}
                  onChange={(v) => {
                    const next = [...draft.products];
                    next[idx] = { ...next[idx], meta: v };
                    setDraft((p) => ({ ...p, products: next }));
                  }}
                />
                <InputField
                  label="Subtitle"
                  value={prod.subtitle}
                  onChange={(v) => {
                    const next = [...draft.products];
                    next[idx] = { ...next[idx], subtitle: v };
                    setDraft((p) => ({ ...p, products: next }));
                  }}
                />
                <InputField
                  label="Page Link"
                  value={prod.link}
                  onChange={(v) => {
                    const next = [...draft.products];
                    next[idx] = { ...next[idx], link: v };
                    setDraft((p) => ({ ...p, products: next }));
                  }}
                />
                <InputField
                  label="Button Text"
                  value={prod.cta}
                  onChange={(v) => {
                    const next = [...draft.products];
                    next[idx] = { ...next[idx], cta: v };
                    setDraft((p) => ({ ...p, products: next }));
                  }}
                />
              </div>
              <div className="mt-4 grid gap-4 md:grid-cols-2">
                <TextAreaField
                  label="Description"
                  value={prod.desc}
                  onChange={(v) => {
                    const next = [...draft.products];
                    next[idx] = { ...next[idx], desc: v };
                    setDraft((p) => ({ ...p, products: next }));
                  }}
                />
                <TextAreaField
                  label="Key Highlights (one per line)"
                  value={(prod.points || []).join("\n")}
                  onChange={(v) => {
                    const next = [...draft.products];
                    next[idx] = {
                      ...next[idx],
                      points: v.split("\n").map((s) => s.trim()).filter(Boolean),
                    };
                    setDraft((p) => ({ ...p, products: next }));
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB: SERVICES */}
      {tab === "services" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-slate-950">
              Services ({draft.services.length})
            </h2>
            <button
              type="button"
              onClick={() =>
                setDraft((p) => ({
                  ...p,
                  services: [
                    ...p.services,
                    {
                      code: String(p.services.length + 1).padStart(2, "0"),
                      visible: true,
                      iconKey: "code",
                      title: "New Service",
                      desc: "Describe what you build and deliver.",
                      tags: ["Custom"],
                      link: "/services",
                    },
                  ],
                }))
              }
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-500"
            >
              <Plus size={14} /> Add Service
            </button>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {draft.services.map((svc, idx) => (
              <div
                key={idx}
                className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono-tech text-xs font-semibold text-indigo-600">
                    {svc.code}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        const next = [...draft.services];
                        next[idx] = { ...next[idx], visible: !svc.visible };
                        setDraft((p) => ({ ...p, services: next }));
                      }}
                      className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-50"
                      title="Toggle visibility"
                    >
                      {svc.visible ? <Eye size={14} /> : <EyeOff size={14} />}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setDraft((p) => ({
                          ...p,
                          services: p.services.filter((_, i) => i !== idx),
                        }))
                      }
                      className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50"
                      title="Delete service"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
                <InputField
                  label="Service Title"
                  value={svc.title}
                  onChange={(v) => {
                    const next = [...draft.services];
                    next[idx] = { ...next[idx], title: v };
                    setDraft((p) => ({ ...p, services: next }));
                  }}
                />
                <TextAreaField
                  label="Description"
                  rows={2}
                  value={svc.desc}
                  onChange={(v) => {
                    const next = [...draft.services];
                    next[idx] = { ...next[idx], desc: v };
                    setDraft((p) => ({ ...p, services: next }));
                  }}
                />
                <div className="grid grid-cols-2 gap-3">
                  <InputField
                    label="Tags (comma separated)"
                    value={(svc.tags || []).join(", ")}
                    onChange={(v) => {
                      const next = [...draft.services];
                      next[idx] = {
                        ...next[idx],
                        tags: v.split(",").map((s) => s.trim()).filter(Boolean),
                      };
                      setDraft((p) => ({ ...p, services: next }));
                    }}
                  />
                  <InputField
                    label="Link"
                    value={svc.link}
                    onChange={(v) => {
                      const next = [...draft.services];
                      next[idx] = { ...next[idx], link: v };
                      setDraft((p) => ({ ...p, services: next }));
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB: FAQs & REVIEWS */}
      {tab === "faqs" && (
        <div className="space-y-8">
          {/* FAQs */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="font-display text-lg font-bold text-slate-950">
                  FAQs ({draft.faqs.length})
                </h2>
                <p className="text-xs text-slate-500">
                  Updates Homepage, /faq page &amp; Google FAQPage Schema automatically.
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  setDraft((p) => ({
                    ...p,
                    faqs: [...p.faqs, { q: "New question?", a: "Clear helpful answer." }],
                  }))
                }
                className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-500"
              >
                <Plus size={14} /> Add FAQ
              </button>
            </div>
            <div className="space-y-3">
              {draft.faqs.map((faq, idx) => (
                <div
                  key={idx}
                  className="space-y-2.5 rounded-xl border border-slate-200 bg-slate-50 p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1">
                      <InputField
                        label={`Question #${idx + 1}`}
                        value={faq.q}
                        onChange={(v) => {
                          const next = [...draft.faqs];
                          next[idx] = { ...next[idx], q: v };
                          setDraft((p) => ({ ...p, faqs: next }));
                        }}
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setDraft((p) => ({
                          ...p,
                          faqs: p.faqs.filter((_, i) => i !== idx),
                        }))
                      }
                      className="mt-6 rounded-lg border border-rose-200 bg-white p-2 text-rose-600 hover:bg-rose-50"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                  <TextAreaField
                    label="Answer"
                    rows={2}
                    value={faq.a}
                    onChange={(v) => {
                      const next = [...draft.faqs];
                      next[idx] = { ...next[idx], a: v };
                      setDraft((p) => ({ ...p, faqs: next }));
                    }}
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Testimonials */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-slate-950">
                Client Testimonials ({draft.testimonials.length})
              </h2>
              <button
                type="button"
                onClick={() =>
                  setDraft((p) => ({
                    ...p,
                    testimonials: [
                      ...p.testimonials,
                      { name: "Client Name", role: "Founder", initials: "CN", text: "Great experience working with Digital In App." },
                    ],
                  }))
                }
                className="inline-flex items-center gap-1.5 rounded-lg bg-slate-950 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-600"
              >
                <Plus size={14} /> Add Review
              </button>
            </div>
            <div className="grid gap-4 md:grid-cols-3">
              {draft.testimonials.map((t, idx) => (
                <div
                  key={idx}
                  className="space-y-2.5 rounded-xl border border-slate-200 bg-slate-50 p-4"
                >
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() =>
                        setDraft((p) => ({
                          ...p,
                          testimonials: p.testimonials.filter((_, i) => i !== idx),
                        }))
                      }
                      className="text-rose-600 hover:text-rose-700"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                  <InputField
                    label="Client Name"
                    value={t.name}
                    onChange={(v) => {
                      const next = [...draft.testimonials];
                      next[idx] = { ...next[idx], name: v };
                      setDraft((p) => ({ ...p, testimonials: next }));
                    }}
                  />
                  <InputField
                    label="Role / Company"
                    value={t.role}
                    onChange={(v) => {
                      const next = [...draft.testimonials];
                      next[idx] = { ...next[idx], role: v };
                      setDraft((p) => ({ ...p, testimonials: next }));
                    }}
                  />
                  <TextAreaField
                    label="Review Text"
                    rows={3}
                    value={t.text}
                    onChange={(v) => {
                      const next = [...draft.testimonials];
                      next[idx] = { ...next[idx], text: v };
                      setDraft((p) => ({ ...p, testimonials: next }));
                    }}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB: CONTACT, CALENDAR & SOCIALS */}
      {tab === "contact" && (
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="font-display text-lg font-bold text-slate-950">
              Contact &amp; Booking Calendar
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <InputField
                label="Primary Phone"
                value={draft.contact.phonePrimary}
                onChange={(v) => updateSection("contact", "phonePrimary", v)}
              />
              <InputField
                label="Secondary Phone"
                value={draft.contact.phoneSecondary}
                onChange={(v) => updateSection("contact", "phoneSecondary", v)}
              />
              <InputField
                label="Landline"
                value={draft.contact.landline}
                onChange={(v) => updateSection("contact", "landline", v)}
              />
              <InputField
                label="Support Hours"
                value={draft.contact.supportHours}
                onChange={(v) => updateSection("contact", "supportHours", v)}
              />
            </div>
            <InputField
              label="Email Address"
              value={draft.contact.email}
              onChange={(v) => updateSection("contact", "email", v)}
            />
            <InputField
              label="WhatsApp Chat URL"
              value={draft.contact.whatsapp}
              onChange={(v) => updateSection("contact", "whatsapp", v)}
            />
            <InputField
              label="Google Calendar Book-a-Call URL"
              value={draft.contact.calendarUrl}
              onChange={(v) => updateSection("contact", "calendarUrl", v)}
            />
          </div>

          <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="font-display text-lg font-bold text-slate-950">
              Offices &amp; Social Links
            </h2>
            <TextAreaField
              label="Main Office Address"
              rows={2}
              value={draft.contact.mainOffice}
              onChange={(v) => updateSection("contact", "mainOffice", v)}
            />
            <TextAreaField
              label="Branch Office Address"
              rows={2}
              value={draft.contact.branchOffice}
              onChange={(v) => updateSection("contact", "branchOffice", v)}
            />
            <div className="border-t border-slate-100 pt-4 space-y-4">
              <InputField
                label="Facebook URL"
                value={draft.socials.facebook}
                onChange={(v) => updateSection("socials", "facebook", v)}
              />
              <InputField
                label="Instagram URL"
                value={draft.socials.instagram}
                onChange={(v) => updateSection("socials", "instagram", v)}
              />
            </div>
          </div>
        </div>
      )}

      {/* TAB: SEO & BACKUP */}
      {tab === "seo" && (
        <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="font-display text-lg font-bold text-slate-950">
              Global SEO Defaults
            </h2>
            <InputField
              label="Canonical Site URL"
              value={draft.seo.siteUrl}
              onChange={(v) => updateSection("seo", "siteUrl", v)}
            />
            <InputField
              label="Default SEO Title"
              value={draft.seo.defaultTitle}
              onChange={(v) => updateSection("seo", "defaultTitle", v)}
            />
            <TextAreaField
              label="Default Meta Description"
              rows={3}
              value={draft.seo.defaultDescription}
              onChange={(v) => updateSection("seo", "defaultDescription", v)}
            />
            <TextAreaField
              label="Target Keywords"
              rows={3}
              value={draft.seo.keywords}
              onChange={(v) => updateSection("seo", "keywords", v)}
            />
            <div className="mt-4 space-y-3 border-t border-slate-200 pt-4">
              <h3 className="font-display text-sm font-bold text-slate-950">
                Marketing Pixels &amp; Lead Capture
              </h3>
              <InputField
                label="GA4 Measurement ID (e.g. G-XXXXXXXXXX)"
                value={draft.seo.ga4MeasurementId || ""}
                onChange={(v) => updateSection("seo", "ga4MeasurementId", v.trim())}
              />
              <InputField
                label="Google Ads ID (e.g. AW-XXXXXXXXX)"
                value={draft.seo.googleAdsId || ""}
                onChange={(v) => updateSection("seo", "googleAdsId", v.trim())}
              />
              <InputField
                label="Meta Pixel ID (numeric)"
                value={draft.seo.metaPixelId || ""}
                onChange={(v) => updateSection("seo", "metaPixelId", v.replace(/\D/g, ""))}
              />
              <label className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                <input
                  type="checkbox"
                  checked={draft.seo.leadMagnetEnabled !== false}
                  onChange={(e) => updateSection("seo", "leadMagnetEnabled", e.target.checked)}
                />
                Enable Exit-Intent / Scroll Lead Magnet Popup
              </label>
            </div>
          </div>

          <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="font-display text-lg font-bold text-slate-950">
              Backup &amp; Restore
            </h2>
            <p className="text-sm text-slate-500">
              Download your full website configuration as JSON, import a backup,
              or reset back to factory defaults.
            </p>
            <div className="flex flex-col gap-2.5 pt-2">
              <button
                type="button"
                onClick={handleExport}
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50"
              >
                <Download size={15} /> Export JSON Backup
              </button>

              <label className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50">
                <Upload size={15} /> Import JSON Backup
                <input
                  type="file"
                  accept="application/json"
                  onChange={handleImport}
                  className="hidden"
                />
              </label>

              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm font-semibold text-rose-700 hover:bg-rose-100"
              >
                <RotateCcw size={15} /> Reset to Defaults
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default WebsiteControl;
