import {
  FaFacebookF,
  FaInstagram,
  FaWhatsapp,
} from "react-icons/fa";
import { MdOutlineMail, MdOutlinePhoneInTalk } from "react-icons/md";
import { ChevronUp, MapPin } from "lucide-react";
import { Link } from "react-router-dom";
import { socialLinks } from "../data/footerData";
import logoImg from "../assets/logo.png";
import { useSiteConfig } from "../context/SiteConfigContext";

const getIcon = (icon) => {
  switch (icon) {
    case "facebook":
      return <FaFacebookF size={14} />;
    case "instagram":
      return <FaInstagram size={14} />;
    default:
      return null;
  }
};

function Footer() {
  const { config } = useSiteConfig();
  const dynamicSocials = [
    config.socials?.facebook
      ? { name: "Facebook", icon: "facebook", url: config.socials.facebook }
      : null,
    config.socials?.instagram
      ? { name: "Instagram", icon: "instagram", url: config.socials.instagram }
      : null,
  ].filter(Boolean);
  const activeSocials = dynamicSocials.length ? dynamicSocials : socialLinks;
  const phone1Href = `tel:${(config.contact.phonePrimary || "+917419064919").replace(/\s+/g, "")}`;
  const phone2Href = `tel:${(config.contact.phoneSecondary || "+917456804919").replace(/\s+/g, "")}`;
  const productLinks = [
    ["DineX Restaurant POS", "/dinex-pos"],
    ["Divine Bhakti AI App", "/divine-bhakti"],
    ["DIVA AI Assistant", "/diva-ai"],
    ["School ERP System", "/school-erp"],
    ["Custom ERP Panels", "/erp-panel"],
    ["E-Commerce Platforms", "/ecommerce"],
    ["Web Dev Dehradun", "/website-development-dehradun"],
    ["Flutter Apps India", "/flutter-app-development-india"],
    ["ERP Uttarakhand", "/erp-software-uttarakhand"],
    ["SEO Agency Dehradun", "/seo-agency-dehradun"],
  ];

  const companyLinks = [
    ["All Services", "/services"],
    ["Solutions", "/solutions"],
    ["Pricing", "/pricing"],
    ["About Us", "/about"],
    ["Our Team", "/team"],
    ["Support Desk", "/support"],
    ["Client Portal", "/portal"],
    ["Cost Estimator", "/calculator"],
    ["Case Studies", "/case-studies"],
    ["Free SEO & GST Tools", "/tools"],
    ["DineX Live Demo", "/dinex-demo"],
    ["Best POS India 2027", "/best-restaurant-pos-india"],
    ["Flutter vs React Native", "/flutter-vs-react-native"],
    ["Company Facts", "/company-facts"],
    ["Brochure (PDF)", "/brochure"],
    ["Partner Program", "/partners"],
    ["System Status", "/status"],
    ["AI Studio", "/ai"],
    ["Careers", "/careers"],
    ["Contact", "/contact"],
  ];

  return (
    <>
      <footer className="border-t border-white/10 bg-[#09090B] text-slate-300">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-[1.35fr_0.9fr_0.85fr_1.2fr]">
            {/* BRAND */}
            <div>
              <Link to="/" className="inline-flex items-center gap-2.5">
                <img
                  src={logoImg}
                  alt="Digital In App"
                  width={40}
                  height={40}
                  loading="lazy"
                  decoding="async"
                  className="h-10 w-10 rounded-xl bg-white p-0.5 object-contain"
                />
                <span className="font-display text-lg font-extrabold tracking-tight text-white">
                  Digital<span className="text-indigo-400">In</span>App
                </span>
              </Link>

              <p className="mt-5 max-w-xs text-sm leading-6 text-slate-400">
                Software engineering studio building scalable websites, mobile
                apps, enterprise ERPs, SaaS platforms, and AI products from
                Dehradun, India.
              </p>

              <div className="mt-6 flex flex-wrap gap-2">
                {activeSocials.map((item) => (
                  <a
                    key={item.name}
                    href={item.url}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={item.name}
                    title={item.name}
                    className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-slate-300 transition hover:border-indigo-400/50 hover:bg-indigo-600 hover:text-white"
                  >
                    {getIcon(item.icon)}
                  </a>
                ))}
              </div>
            </div>

            {/* PRODUCTS */}
            <div>
              <h3 className="font-mono-tech text-[11px] font-medium uppercase tracking-[0.18em] text-slate-500">
                Products &amp; Systems
              </h3>
              <ul className="mt-5 space-y-3 text-sm">
                {productLinks.map(([name, url]) => (
                  <li key={name}>
                    <Link
                      to={url}
                      className="text-slate-300 transition hover:text-white"
                    >
                      {name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* COMPANY */}
            <div>
              <h3 className="font-mono-tech text-[11px] font-medium uppercase tracking-[0.18em] text-slate-500">
                Company
              </h3>
              <ul className="mt-5 space-y-3 text-sm">
                {companyLinks.map(([name, url]) => (
                  <li key={name}>
                    <Link
                      to={url}
                      className="text-slate-300 transition hover:text-white"
                    >
                      {name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* CONTACT */}
            <div>
              <h3 className="font-mono-tech text-[11px] font-medium uppercase tracking-[0.18em] text-slate-500">
                Contact &amp; Offices
              </h3>
              <div className="mt-5 space-y-4 text-sm text-slate-400">
                <div className="flex gap-3">
                  <MapPin size={16} className="mt-0.5 shrink-0 text-indigo-400" />
                  <p className="leading-6">
                    <span className="font-semibold text-slate-200">Main Office:</span>{" "}
                    {config.contact.mainOffice}
                  </p>
                </div>

                <div className="flex gap-3">
                  <MdOutlinePhoneInTalk
                    size={16}
                    className="mt-1 shrink-0 text-indigo-400"
                  />
                  <div className="leading-6">
                    <a href={phone1Href} className="block hover:text-white">
                      {config.contact.phonePrimary}
                    </a>
                    <a href={phone2Href} className="block hover:text-white">
                      {config.contact.phoneSecondary}
                    </a>
                  </div>
                </div>

                <div className="flex gap-3">
                  <MdOutlineMail
                    size={16}
                    className="mt-1 shrink-0 text-indigo-400"
                  />
                  <a
                    href={`mailto:${config.contact.email}`}
                    className="hover:text-white"
                  >
                    {config.contact.email}
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* BOTTOM BAR */}
          <div className="mt-14 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-8 text-xs text-slate-500 sm:flex-row">
            <p>© {new Date().getFullYear()} Digital In App Pvt. Ltd. All rights reserved.</p>

            <div className="flex items-center gap-6">
              <Link to="/privacy" className="hover:text-slate-200">
                Privacy Policy
              </Link>
              <Link to="/terms" className="hover:text-slate-200">
                Terms
              </Link>
              <Link to="/support" className="hover:text-slate-200">
                Support Desk
              </Link>
              <Link to="/portal" className="hover:text-slate-200">
                Client Portal
              </Link>
              <Link to="/erp-login" className="hover:text-slate-200">
                Team ERP
              </Link>
              <Link to="/trust-center" className="hover:text-slate-200">
                Trust Center
              </Link>
              <button
                type="button"
                onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
                aria-label="Back to top"
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-slate-300 transition hover:bg-indigo-600 hover:text-white"
              >
                <ChevronUp size={16} />
              </button>
            </div>
          </div>
        </div>
      </footer>

      {/* CLEAN WHATSAPP FLOAT */}
      {config.visibility?.whatsappFloat !== false && (
        <a
          href={config.contact.whatsapp}
          target="_blank"
          rel="noreferrer"
          aria-label="Chat on WhatsApp"
          className="fixed bottom-5 right-5 z-40 hidden items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-600 px-4 py-2.5 text-xs font-semibold text-white shadow-lg shadow-emerald-900/25 transition hover:-translate-y-0.5 hover:bg-emerald-500 md:inline-flex"
        >
          <FaWhatsapp size={17} />
          WhatsApp
        </a>
      )}

      {/* STICKY MOBILE BOTTOM CONVERSION BAR */}
      <div className="fixed bottom-0 left-0 right-0 z-40 grid grid-cols-3 border-t border-slate-200 bg-white/95 backdrop-blur md:hidden">
        <a
          href={phone1Href}
          className="flex flex-col items-center justify-center gap-0.5 py-2.5 text-[11px] font-semibold text-slate-800"
        >
          <MdOutlinePhoneInTalk size={16} className="text-indigo-600" />
          Call
        </a>
        <a
          href={config.contact.whatsapp}
          target="_blank"
          rel="noreferrer"
          className="flex flex-col items-center justify-center gap-0.5 border-x border-slate-200 bg-emerald-50 py-2.5 text-[11px] font-semibold text-emerald-700"
        >
          <FaWhatsapp size={16} />
          WhatsApp
        </a>
        <Link
          to="/calculator"
          className="flex flex-col items-center justify-center gap-0.5 bg-[#09090B] py-2.5 text-[11px] font-semibold text-white"
        >
          <span className="text-indigo-300">₹</span>
          Get Estimate
        </Link>
      </div>
    </>
  );
}

export default Footer;
