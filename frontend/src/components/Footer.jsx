import {
  FaFacebookF,
  FaTwitter,
  FaInstagram,
  FaLinkedinIn,
  FaYoutube,
  FaSkype,
  FaWhatsapp,
} from "react-icons/fa";
import { MdOutlineMail, MdOutlinePhoneInTalk } from "react-icons/md";
import { ChevronUp, MapPin } from "lucide-react";
import { Link } from "react-router-dom";
import { socialLinks } from "../data/footerData";
import logoImg from "../assets/logo.png";

const getIcon = (icon) => {
  switch (icon) {
    case "facebook":
      return <FaFacebookF size={14} />;
    case "twitter":
      return <FaTwitter size={14} />;
    case "instagram":
      return <FaInstagram size={14} />;
    case "linkedin":
      return <FaLinkedinIn size={14} />;
    case "youtube":
      return <FaYoutube size={14} />;
    case "skype":
      return <FaSkype size={14} />;
    case "whatsapp":
      return <FaWhatsapp size={14} />;
    default:
      return null;
  }
};

function Footer() {
  const productLinks = [
    ["DineX Restaurant POS", "/dinex-pos"],
    ["Divine Bhakti AI App", "/divine-bhakti"],
    ["School ERP System", "/school-erp"],
    ["Custom ERP Panels", "/erp-panel"],
    ["E-Commerce Platforms", "/ecommerce"],
  ];

  const companyLinks = [
    ["All Services", "/services"],
    ["Solutions", "/solutions"],
    ["Pricing", "/pricing"],
    ["About Us", "/about"],
    ["Our Team", "/team"],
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
                {socialLinks.map((item) => (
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
                    3rd Floor, Ashoka Apartment, THDC Colony, Dehrakhas, Patel
                    Nagar, Dehradun, UK 248001
                  </p>
                </div>

                <div className="flex gap-3">
                  <MdOutlinePhoneInTalk
                    size={16}
                    className="mt-1 shrink-0 text-indigo-400"
                  />
                  <div className="leading-6">
                    <a href="tel:+917419064919" className="block hover:text-white">
                      +91 74190 64919
                    </a>
                    <a href="tel:+917456804919" className="block hover:text-white">
                      +91 74568 04919
                    </a>
                  </div>
                </div>

                <div className="flex gap-3">
                  <MdOutlineMail
                    size={16}
                    className="mt-1 shrink-0 text-indigo-400"
                  />
                  <a
                    href="mailto:digitalinapp511@gmail.com"
                    className="hover:text-white"
                  >
                    digitalinapp511@gmail.com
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
      <a
        href="https://wa.me/917419064919"
        target="_blank"
        rel="noreferrer"
        aria-label="Chat on WhatsApp"
        className="fixed bottom-5 right-5 z-40 hidden items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-600 px-4 py-2.5 text-xs font-semibold text-white shadow-lg shadow-emerald-900/25 transition hover:-translate-y-0.5 hover:bg-emerald-500 md:inline-flex"
      >
        <FaWhatsapp size={17} />
        WhatsApp
      </a>
    </>
  );
}

export default Footer;
