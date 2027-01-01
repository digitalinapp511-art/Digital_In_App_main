import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { getSeoForPath, SITE_NAME, SITE_URL } from "../data/seoConfig";
import API from "../api/api";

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

  // First-party cookie-free page view tracking
  useEffect(() => {
    trackEvent("page_view", pathname);
  }, [pathname]);

  // First-party conversion click tracking (WhatsApp, Book a Call, Phone)
  useEffect(() => {
    const onClick = (e) => {
      const link = e.target?.closest?.("a[href]");
      if (!link) return;
      const href = link.getAttribute("href") || "";
      if (href.includes("wa.me")) trackEvent("whatsapp_click", pathname, href);
      else if (href.includes("calendar.app.google")) trackEvent("book_call_click", pathname);
      else if (href.startsWith("tel:")) trackEvent("phone_click", pathname);
    };
    document.addEventListener("click", onClick, { passive: true });
    return () => document.removeEventListener("click", onClick);
  }, [pathname]);

  return null;
}

export default SeoManager;
