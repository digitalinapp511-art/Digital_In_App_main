import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { getSeoForPath, SITE_NAME, SITE_URL } from "../data/seoConfig";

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
}

function SeoManager() {
  const { pathname } = useLocation();

  useEffect(() => {
    const seo = getSeoForPath(pathname);
    const canonicalUrl = `${SITE_URL}${seo.canonicalPath === "/" ? "/" : seo.canonicalPath}`;

    document.title = seo.title;

    setMetaTag('meta[name="description"]', "name", "description", seo.description);
    setMetaTag('meta[name="robots"]', "name", "robots", seo.robots || "index, follow");
    if (seo.keywords) {
      setMetaTag('meta[name="keywords"]', "name", "keywords", seo.keywords);
    }

    setCanonical(canonicalUrl);

    // Open Graph
    setMetaTag('meta[property="og:title"]', "property", "og:title", seo.title);
    setMetaTag('meta[property="og:description"]', "property", "og:description", seo.description);
    setMetaTag('meta[property="og:url"]', "property", "og:url", canonicalUrl);
    setMetaTag('meta[property="og:type"]', "property", "og:type", seo.type || "website");
    setMetaTag('meta[property="og:site_name"]', "property", "og:site_name", SITE_NAME);
    setMetaTag('meta[property="og:image"]', "property", "og:image", seo.image);
    setMetaTag('meta[property="og:locale"]', "property", "og:locale", "en_IN");

    // Twitter Card
    setMetaTag('meta[name="twitter:card"]', "name", "twitter:card", "summary_large_image");
    setMetaTag('meta[name="twitter:title"]', "name", "twitter:title", seo.title);
    setMetaTag('meta[name="twitter:description"]', "name", "twitter:description", seo.description);
    setMetaTag('meta[name="twitter:image"]', "name", "twitter:image", seo.image);

    // Dynamic JSON-LD schemas (replaces prior dynamic blocks cleanly)
    document.head.querySelectorAll('script[data-seo-schema="dynamic"]').forEach((n) => n.remove());
    if (Array.isArray(seo.schemas)) {
      seo.schemas.forEach((schema) => {
        const script = document.createElement("script");
        script.type = "application/ld+json";
        script.setAttribute("data-seo-schema", "dynamic");
        script.textContent = JSON.stringify(schema);
        document.head.appendChild(script);
      });
    }
  }, [pathname]);

  return null;
}

export default SeoManager;
