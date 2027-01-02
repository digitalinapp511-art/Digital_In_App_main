import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { getSeoForPath, SITE_NAME, SITE_URL } from "../data/seoConfig";
import API from "../api/api";
import { captureAttribution, fireMarketingEvent } from "../utils/attribution";

function trackEvent(event, path, meta = "") {
  if (!API || !path || path.startsWith("/admin")) return;
  try {
    const payload = JSON.stringify({ event, path, meta });
    fetch(`${API}/analytics/track`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: payload,
      keepalive: true,
      credentials: "omit",
    }).catch(() => {});
  } catch {
    // Ignore tracking failures silently
  }
}

function setMetaTag(selector, attrName, attrValue, content) {
  let el = document.head.querySelector(selector);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

function setCanonical(href) {
  let el = document.head.querySelector('link[rel="canonical"]');
  if (!el) {
    el = document.createElement("link");
    el.setAttribute("rel", "canonical");
    document.head.appendChild(el);
  }
  el.setAttribute("href", href);

  // Keep hreflang alternates aligned with canonical URL
  ["en-IN", "x-default"].forEach((lang) => {
    let alt = document.head.querySelector(`link[rel="alternate"][hreflang="${lang}"]`);
    if (!alt) {
      alt = document.createElement("link");
      alt.setAttribute("rel", "alternate");
      alt.setAttribute("hreflang", lang);
      document.head.appendChild(alt);
    }
    alt.setAttribute("href", href);
  });
}

import { useSiteConfig } from "../context/SiteConfigContext";

function SeoManager() {
  const { pathname } = useLocation();
  const { config } = useSiteConfig();

  useEffect(() => {
    const seo = getSeoForPath(pathname);
    const isHome = pathname === "/" || pathname === "";
    const resolvedTitle =
      isHome && config.seo?.defaultTitle ? config.seo.defaultTitle : seo.title;
    const resolvedDesc =
      isHome && config.seo?.defaultDescription
        ? config.seo.defaultDescription
        : seo.description;
    const resolvedKeywords =
      isHome && config.seo?.keywords ? config.seo.keywords : seo.keywords;
    const canonicalUrl = `${SITE_URL}${seo.canonicalPath === "/" ? "/" : seo.canonicalPath}`;

    document.title = resolvedTitle;

    setMetaTag('meta[name="description"]', "name", "description", resolvedDesc);
    setMetaTag('meta[name="robots"]', "name", "robots", seo.robots || "index, follow");
    if (resolvedKeywords) {
      setMetaTag('meta[name="keywords"]', "name", "keywords", resolvedKeywords);
    }

    setCanonical(canonicalUrl);

    // Open Graph
    setMetaTag('meta[property="og:title"]', "property", "og:title", resolvedTitle);
    setMetaTag('meta[property="og:description"]', "property", "og:description", resolvedDesc);
    setMetaTag('meta[property="og:url"]', "property", "og:url", canonicalUrl);
    setMetaTag('meta[property="og:type"]', "property", "og:type", seo.type || "website");
    setMetaTag('meta[property="og:site_name"]', "property", "og:site_name", SITE_NAME);
    setMetaTag('meta[property="og:image"]', "property", "og:image", seo.image);
    setMetaTag('meta[property="og:image:width"]', "property", "og:image:width", "1200");
    setMetaTag('meta[property="og:image:height"]', "property", "og:image:height", "630");
    setMetaTag('meta[property="og:image:alt"]', "property", "og:image:alt", resolvedTitle);
    setMetaTag('meta[property="og:locale"]', "property", "og:locale", "en_IN");

    // Twitter Card
    setMetaTag('meta[name="twitter:card"]', "name", "twitter:card", "summary_large_image");
    setMetaTag('meta[name="twitter:title"]', "name", "twitter:title", resolvedTitle);
    setMetaTag('meta[name="twitter:description"]', "name", "twitter:description", resolvedDesc);
    setMetaTag('meta[name="twitter:image"]', "name", "twitter:image", seo.image);

    // Replace both static baseline and prior dynamic JSON-LD blocks to avoid duplicate entities
    document.head.querySelectorAll('script[data-seo-schema]').forEach((n) => n.remove());
    if (Array.isArray(seo.schemas)) {
      seo.schemas.forEach((schema) => {
        const effectiveSchema =
          schema?.["@type"] === "FAQPage" && Array.isArray(config.faqs)
            ? {
                ...schema,
                mainEntity: config.faqs.map((item) => ({
                  "@type": "Question",
                  name: item.q,
                  acceptedAnswer: { "@type": "Answer", text: item.a },
                })),
              }
            : schema;
        const script = document.createElement("script");
        script.type = "application/ld+json";
        script.setAttribute("data-seo-schema", "dynamic");
        script.textContent = JSON.stringify(effectiveSchema);
        document.head.appendChild(script);
      });
    }
  }, [pathname, config]);

  // Capture referral / UTM attribution & load admin-configured GA4 / Google Ads / Meta Pixel
  useEffect(() => {
    captureAttribution();
    const gaId = (config.seo?.ga4MeasurementId || "").trim();
    const awId = (config.seo?.googleAdsId || "").trim();
    const primaryTag = /^G-[A-Z0-9-]+$/i.test(gaId)
      ? gaId
      : /^AW-[A-Z0-9-]+$/i.test(awId)
      ? awId
      : "";

    if (primaryTag && !document.getElementById("dia-gtag-src")) {
      window.dataLayer = window.dataLayer || [];
      window.gtag = window.gtag || function gtag() { window.dataLayer.push(arguments); };
      window.gtag("js", new Date());
      const sc = document.createElement("script");
      sc.id = "dia-gtag-src";
      sc.async = true;
      sc.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(primaryTag)}`;
      document.head.appendChild(sc);
      if (/^G-[A-Z0-9-]+$/i.test(gaId)) window.gtag("config", gaId, { send_page_view: false });
      if (/^AW-[A-Z0-9-]+$/i.test(awId)) window.gtag("config", awId);
    }

    const pxId = (config.seo?.metaPixelId || "").trim();
    if (/^\d{8,20}$/.test(pxId) && !document.getElementById("dia-fbq-src")) {
      if (!window.fbq) {
        const fbq = function fbqFn() {
          if (fbq.callMethod) fbq.callMethod.apply(fbq, arguments);
          else fbq.queue.push(arguments);
        };
        fbq.queue = [];
        fbq.loaded = true;
        fbq.version = "2.0";
        window.fbq = fbq;
        window._fbq = fbq;
      }
      const fbSc = document.createElement("script");
      fbSc.id = "dia-fbq-src";
      fbSc.async = true;
      fbSc.src = "https://connect.facebook.net/en_US/fbevents.js";
      document.head.appendChild(fbSc);
      window.fbq("init", pxId);
    }
  }, [config.seo?.ga4MeasurementId, config.seo?.googleAdsId, config.seo?.metaPixelId]);

  // First-party cookie-free page view tracking + marketing pixels
  useEffect(() => {
    captureAttribution();
    trackEvent("page_view", pathname);
    fireMarketingEvent("page_view", { page_path: pathname });
  }, [pathname]);

  // First-party conversion click tracking (WhatsApp, Book a Call, Phone)
  useEffect(() => {
    const onClick = (e) => {
      const link = e.target?.closest?.("a[href]");
      if (!link) return;
      const href = link.getAttribute("href") || "";
      if (href.includes("wa.me")) {
        trackEvent("whatsapp_click", pathname, href);
        fireMarketingEvent("whatsapp_click", { page_path: pathname });
      } else if (href.includes("calendar.app.google")) {
        trackEvent("book_call_click", pathname);
        fireMarketingEvent("book_call_click", { page_path: pathname });
      } else if (href.startsWith("tel:")) {
        trackEvent("phone_click", pathname);
        fireMarketingEvent("phone_click", { page_path: pathname });
      }
    };
    document.addEventListener("click", onClick, { passive: true });
    return () => document.removeEventListener("click", onClick);
  }, [pathname]);

  return null;
}

export default SeoManager;
