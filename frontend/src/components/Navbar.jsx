import { useEffect, useRef, useState } from "react";
import { NavLink, Link } from "react-router-dom";
import logoImg from "../assets/logo.png";
import divaLogo from "../assets/diva_ai_logo.jpg";
import {
  Menu,
  X,
  ChevronDown,
  ArrowRight,
  Layers,
  Globe,
  Smartphone,
  LayoutDashboard,
  School,
  ShoppingCart,
  Cloud,
  Megaphone,
  PenTool,
  Puzzle,
  GitBranch,
  Shield,
  Tags,
  Images,
  LifeBuoy,
  UserCheck,
  Briefcase,
  Calculator,
  UtensilsCrossed,
  Sparkles,
  Phone,
} from "lucide-react";
import { FaWhatsapp } from "react-icons/fa";
import { useSiteConfig } from "../context/SiteConfigContext";

const productItems = [
  {
    icon: UtensilsCrossed,
    title: "DineX POS",
    text: "Multi-restaurant billing, live KOT, offline sync & thermal printing SaaS.",
    link: "/dinex-pos",
    badge: "SaaS",
  },
  {
    icon: Sparkles,
    title: "Divine Bhakti App",
    text: "AI-powered devotional super-app with 60+ screens, jaap, bhajans & live darshan.",
    link: "/divine-bhakti",
    badge: "AI App",
  },
  {
    icon: Sparkles,
    image: divaLogo,
    title: "DIVA AI",
    text: "Digital Intelligent Virtual Assistant for research, live webpage building, coding & voice.",
    link: "/diva-ai",
    badge: "New AI",
  },
];

const serviceCategories = [
  { icon: Layers, title: "All Services", desc: "End-to-end engineering", link: "/services" },
  { icon: Globe, title: "Web Development", desc: "Sites & SaaS web apps", link: "/website-development" },
  { icon: Smartphone, title: "Mobile Apps", desc: "Flutter, Android & iOS", link: "/mobile-app-development" },
  { icon: LayoutDashboard, title: "ERP Panels", desc: "Custom admin workflows", link: "/erp-panel" },
  { icon: School, title: "School ERP", desc: "Campus & parent portal", link: "/school-erp" },
  { icon: ShoppingCart, title: "E-Commerce", desc: "Storefronts & checkout", link: "/ecommerce" },
  { icon: Cloud, title: "Cloud & DevOps", desc: "CI/CD, hosting & scale", link: "/cloud-devops" },
  { icon: Megaphone, title: "Digital Growth", desc: "SEO & paid acquisition", link: "/digital-marketing" },
];

const moreMenu = [
  { icon: Puzzle, title: "Solutions", desc: "Industry systems", path: "/solutions" },
  { icon: GitBranch, title: "Process", desc: "How we deliver", path: "/process" },
  { icon: Tags, title: "Pricing", desc: "Transparent tiers", path: "/pricing" },
  { icon: PenTool, title: "Blog", desc: "Engineering notes", path: "/blog" },
  { icon: Shield, title: "Trust Center", desc: "Security & privacy", path: "/trust-center" },
  { icon: LifeBuoy, title: "Support Desk", desc: "Raise & track tickets", path: "/support" },
  { icon: UserCheck, title: "Client Portal", desc: "Projects & invoices", path: "/portal" },
  { icon: Calculator, title: "Cost Estimator", desc: "Instant project quote", path: "/calculator" },
  { icon: Sparkles, title: "AI Studio", desc: "Chat, build & research", path: "/ai" },
  { icon: Briefcase, title: "Careers", desc: "Join our team", path: "/careers" },
  { icon: Images, title: "Gallery", desc: "Team & culture", path: "/gallery" },
];

function Navbar() {
  const { config } = useSiteConfig();
  const [open, setOpen] = useState(false);
  const [activeMenu, setActiveMenu] = useState(null);
  const [mobileSection, setMobileSection] = useState(null);
  const timerRef = useRef(null);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const clearTimer = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
  };

  const openMenu = (name) => {
    clearTimer();
    setActiveMenu(name);
  };

  const closeMenus = () => {
    clearTimer();
    setActiveMenu(null);
  };

  const closeMenusDelay = () => {
    clearTimer();
    timerRef.current = setTimeout(() => setActiveMenu(null), 180);
  };

  const navLinkClass = ({ isActive }) =>
    `text-[14px] font-medium transition-colors duration-200 ${
      isActive ? "text-slate-950" : "text-slate-600 hover:text-slate-950"
    }`;

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/90 backdrop-blur-xl">
      {config.brand?.announcementEnabled && config.brand?.announcementText && (
        <Link
          to={config.brand.announcementLink || "/contact"}
          className="block bg-[#09090B] px-4 py-2 text-center text-xs font-medium text-white transition hover:bg-indigo-700"
        >
          {config.brand.announcementText} →
        </Link>
      )}
      <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* BRAND */}
        <Link
          to="/"
          onClick={closeMenus}
          className="flex shrink-0 items-center gap-2.5"
        >
          <img
            src={logoImg}
            alt="Digital In App"
            width={40}
            height={40}
            decoding="async"
            className="h-10 w-10 rounded-xl object-contain"
          />
          <div className="leading-none">
            <span className="font-display text-[17px] font-extrabold tracking-tight text-slate-950">
              Digital<span className="text-indigo-600">In</span>App
            </span>
            <span className="mt-0.5 block font-mono-tech text-[10px] font-medium uppercase tracking-[0.14em] text-slate-400">
              {config.brand?.tagline || "IT & SaaS Studio"}
            </span>
          </div>
        </Link>

        {/* DESKTOP NAV */}
        <nav className="hidden items-center gap-7 lg:flex">
          <div
            onMouseEnter={() => openMenu("products")}
            onMouseLeave={closeMenusDelay}
          >
            <button
              type="button"
              className={`flex items-center gap-1 text-[14px] font-medium transition-colors ${
                activeMenu === "products"
                  ? "text-indigo-600"
                  : "text-slate-600 hover:text-slate-950"
              }`}
            >
              Products
              <ChevronDown
                size={14}
                className={`transition-transform duration-200 ${
                  activeMenu === "products" ? "rotate-180" : ""
                }`}
              />
            </button>
          </div>

          <div
            onMouseEnter={() => openMenu("services")}
            onMouseLeave={closeMenusDelay}
          >
            <button
              type="button"
              className={`flex items-center gap-1 text-[14px] font-medium transition-colors ${
                activeMenu === "services"
                  ? "text-indigo-600"
                  : "text-slate-600 hover:text-slate-950"
              }`}
            >
              Services
              <ChevronDown
                size={14}
                className={`transition-transform duration-200 ${
                  activeMenu === "services" ? "rotate-180" : ""
                }`}
              />
            </button>
          </div>

          <NavLink to="/about" onClick={closeMenus} className={navLinkClass}>
            About
          </NavLink>

          <NavLink to="/pricing" onClick={closeMenus} className={navLinkClass}>
            Pricing
          </NavLink>

          <NavLink to="/contact" onClick={closeMenus} className={navLinkClass}>
            Contact
          </NavLink>

          <div
            onMouseEnter={() => openMenu("more")}
            onMouseLeave={closeMenusDelay}
          >
            <button
              type="button"
              className={`flex items-center gap-1 text-[14px] font-medium transition-colors ${
                activeMenu === "more"
                  ? "text-indigo-600"
                  : "text-slate-600 hover:text-slate-950"
              }`}
            >
              Company
              <ChevronDown
                size={14}
                className={`transition-transform duration-200 ${
                  activeMenu === "more" ? "rotate-180" : ""
                }`}
              />
            </button>
          </div>
        </nav>

        {/* RIGHT ACTIONS */}
        <div className="hidden items-center gap-2.5 lg:flex">
          <a
            href={config.contact.calendarUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={closeMenus}
            className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-[13px] font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50 hover:text-slate-950"
          >
            Book a Call
          </a>

          <Link
            to="/contact"
            onClick={closeMenus}
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-950 px-4 py-2 text-[13px] font-semibold text-white transition hover:bg-indigo-600"
          >
            Get Proposal
            <ArrowRight size={14} />
          </Link>
        </div>

        {/* MOBILE TOGGLE */}
        <button
          type="button"
          onClick={() => setOpen(!open)}
          aria-label="Toggle navigation"
          className="rounded-lg border border-slate-200 bg-white p-2 text-slate-700 transition hover:bg-slate-50 lg:hidden"
        >
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* DESKTOP DROPDOWN: PRODUCTS */}
      {activeMenu === "products" && (
        <div
          onMouseEnter={() => openMenu("products")}
          onMouseLeave={closeMenusDelay}
          className="absolute left-0 right-0 top-[72px] z-50 hidden px-6 pt-2 lg:block"
        >
          <div className="mx-auto max-w-[920px] rounded-2xl border border-slate-800 bg-[#09090B] p-5 shadow-2xl shadow-black/25">
            <p className="mb-3.5 px-1 font-mono-tech text-[11px] font-medium uppercase tracking-[0.18em] text-slate-400">
              Flagship Products
            </p>
            <div className="grid grid-cols-3 gap-3">
              {productItems.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.title}
                    to={item.link}
                    onClick={closeMenus}
                    className="group rounded-xl border border-white/10 bg-white/[0.03] p-4 transition hover:border-indigo-400/50 hover:bg-white/[0.07]"
                  >
                    <div className="flex items-center justify-between">
                      {item.image ? (
                        <img
                          src={item.image}
                          alt={item.title}
                          width={36}
                          height={36}
                          loading="lazy"
                          decoding="async"
                          className="h-9 w-9 rounded-lg object-cover ring-1 ring-indigo-400/40"
                        />
                      ) : (
                        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-500/15 text-indigo-300 transition group-hover:bg-indigo-500 group-hover:text-white">
                          <Icon size={18} />
                        </span>
                      )}
                      <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 font-mono-tech text-[10px] font-medium text-slate-300">
                        {item.badge}
                      </span>
                    </div>
                    <h3 className="mt-3.5 font-display text-[15px] font-bold text-white">
                      {item.title}
                    </h3>
                    <p className="mt-1.5 text-xs leading-5 text-slate-400">
                      {item.text}
                    </p>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* DESKTOP DROPDOWN: SERVICES */}
      {activeMenu === "services" && (
        <div
          onMouseEnter={() => openMenu("services")}
          onMouseLeave={closeMenusDelay}
          className="absolute left-0 right-0 top-[72px] z-50 hidden px-6 pt-2 lg:block"
        >
          <div className="mx-auto max-w-[820px] rounded-2xl border border-slate-800 bg-[#09090B] p-5 shadow-2xl shadow-black/25">
            <p className="mb-3.5 px-1 font-mono-tech text-[11px] font-medium uppercase tracking-[0.18em] text-slate-400">
              Engineering &amp; Services
            </p>
            <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
              {serviceCategories.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.title}
                    to={item.link}
                    onClick={closeMenus}
                    className="group rounded-xl border border-transparent p-3 transition hover:border-white/10 hover:bg-white/[0.06]"
                  >
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/[0.06] text-indigo-300 transition group-hover:bg-indigo-600 group-hover:text-white">
                      <Icon size={16} />
                    </span>
                    <h3 className="mt-2.5 text-[13px] font-semibold text-white">
                      {item.title}
                    </h3>
                    <p className="mt-0.5 text-[11px] text-slate-400">
                      {item.desc}
                    </p>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* DESKTOP DROPDOWN: COMPANY / MORE */}
      {activeMenu === "more" && (
        <div
          onMouseEnter={() => openMenu("more")}
          onMouseLeave={closeMenusDelay}
          className="absolute left-0 right-0 top-[72px] z-50 hidden px-6 pt-2 lg:block"
        >
          <div className="mx-auto max-w-[660px] rounded-2xl border border-slate-800 bg-[#09090B] p-5 shadow-2xl shadow-black/25">
            <p className="mb-3.5 px-1 font-mono-tech text-[11px] font-medium uppercase tracking-[0.18em] text-slate-400">
              Explore Digital In App
            </p>
            <div className="grid grid-cols-3 gap-2">
              {moreMenu.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.title}
                    to={item.path}
                    onClick={closeMenus}
                    className="group rounded-xl border border-transparent p-3 transition hover:border-white/10 hover:bg-white/[0.06]"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/[0.06] text-indigo-300 transition group-hover:bg-indigo-600 group-hover:text-white">
                        <Icon size={15} />
                      </span>
                      <div>
                        <p className="text-[13px] font-semibold text-white">
                          {item.title}
                        </p>
                        <p className="text-[11px] text-slate-400">
                          {item.desc}
                        </p>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* MOBILE DRAWER */}
      {open && (
        <div className="max-h-[calc(100vh-72px)] overflow-y-auto border-t border-slate-200 bg-white px-4 py-4 lg:hidden">
          <div className="flex flex-col gap-1">
            <button
              type="button"
              onClick={() =>
                setMobileSection(mobileSection === "products" ? null : "products")
              }
              className="flex items-center justify-between rounded-lg px-3 py-2.5 text-sm font-semibold text-slate-900 hover:bg-slate-50"
            >
              Products
              <ChevronDown
                size={16}
                className={`transition-transform ${
                  mobileSection === "products" ? "rotate-180" : ""
                }`}
              />
            </button>
            {mobileSection === "products" && (
              <div className="ml-3 flex flex-col gap-1 border-l border-slate-200 pl-3">
                {productItems.map((item) => (
                  <Link
                    key={item.title}
                    to={item.link}
                    onClick={() => setOpen(false)}
                    className="rounded-lg px-3 py-2 text-sm text-slate-600 hover:bg-slate-50 hover:text-slate-950"
                  >
                    {item.title}
                  </Link>
                ))}
              </div>
            )}

            <button
              type="button"
              onClick={() =>
                setMobileSection(mobileSection === "services" ? null : "services")
              }
              className="flex items-center justify-between rounded-lg px-3 py-2.5 text-sm font-semibold text-slate-900 hover:bg-slate-50"
            >
              Services
              <ChevronDown
                size={16}
                className={`transition-transform ${
                  mobileSection === "services" ? "rotate-180" : ""
                }`}
              />
            </button>
            {mobileSection === "services" && (
              <div className="ml-3 flex flex-col gap-1 border-l border-slate-200 pl-3">
                {serviceCategories.map((item) => (
                  <Link
                    key={item.title}
                    to={item.link}
                    onClick={() => setOpen(false)}
                    className="rounded-lg px-3 py-2 text-sm text-slate-600 hover:bg-slate-50 hover:text-slate-950"
                  >
                    {item.title}
                  </Link>
                ))}
              </div>
            )}

            <Link
              to="/about"
              onClick={() => setOpen(false)}
              className="rounded-lg px-3 py-2.5 text-sm font-semibold text-slate-900 hover:bg-slate-50"
            >
              About
            </Link>
            <Link
              to="/pricing"
              onClick={() => setOpen(false)}
              className="rounded-lg px-3 py-2.5 text-sm font-semibold text-slate-900 hover:bg-slate-50"
            >
              Pricing
            </Link>
            <Link
              to="/solutions"
              onClick={() => setOpen(false)}
              className="rounded-lg px-3 py-2.5 text-sm font-semibold text-slate-900 hover:bg-slate-50"
            >
              Solutions
            </Link>
            <Link
              to="/support"
              onClick={() => setOpen(false)}
              className="rounded-lg px-3 py-2.5 text-sm font-semibold text-slate-900 hover:bg-slate-50"
            >
              Support Desk
            </Link>
            <Link
              to="/portal"
              onClick={() => setOpen(false)}
              className="rounded-lg px-3 py-2.5 text-sm font-semibold text-slate-900 hover:bg-slate-50"
            >
              Client Portal
            </Link>
            <Link
              to="/calculator"
              onClick={() => setOpen(false)}
              className="rounded-lg px-3 py-2.5 text-sm font-semibold text-slate-900 hover:bg-slate-50"
            >
              Cost Estimator
            </Link>
            <Link
              to="/ai"
              onClick={() => setOpen(false)}
              className="rounded-lg px-3 py-2.5 text-sm font-semibold text-indigo-700 hover:bg-indigo-50"
            >
              AI Studio ✨
            </Link>
            <Link
              to="/careers"
              onClick={() => setOpen(false)}
              className="rounded-lg px-3 py-2.5 text-sm font-semibold text-slate-900 hover:bg-slate-50"
            >
              Careers
            </Link>
            <Link
              to="/contact"
              onClick={() => setOpen(false)}
              className="rounded-lg px-3 py-2.5 text-sm font-semibold text-slate-900 hover:bg-slate-50"
            >
              Contact
            </Link>

            <div className="mt-4 grid gap-2 border-t border-slate-200 pt-4">
              <a
                href={`tel:${(config.contact.phonePrimary || "+917419064919").replace(/\s+/g, "")}`}
                className="flex items-center justify-center gap-2 rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-800"
              >
                <Phone size={15} /> {config.contact.phonePrimary}
              </a>
              <a
                href={config.contact.whatsapp}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white"
              >
                <FaWhatsapp size={16} /> WhatsApp
              </a>
              <Link
                to="/contact"
                onClick={() => setOpen(false)}
                className="rounded-lg bg-slate-950 px-4 py-2.5 text-center text-sm font-semibold text-white"
              >
                Get Proposal
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

export default Navbar;
