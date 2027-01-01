import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SITE_URL = (process.env.VITE_SITE_URL || "https://digitalinapp.in").replace(/\/+$/, "");
const API_URL = (process.env.VITE_API_URL || "https://areenamarketing.com/api").replace(/\/+$/, "");
const ACTIVE_MOD = "2027-01-01";
const STABLE_MOD = "2026-12-30";

// Canonical, indexable public routes (excludes /admin, /admin-login, /erp-login, /portal, /track, and redirects)
const ROUTES = [
  { path: "/", changefreq: "weekly", priority: "1.0", lastmod: ACTIVE_MOD },
  {
    path: "/dinex-pos",
    changefreq: "weekly",
    priority: "0.95",
    lastmod: ACTIVE_MOD,
    image: "/images/dinex-pos-og.png",
    imageTitle: "DineX POS — Restaurant POS & Billing Management SaaS",
  },
  {
    path: "/divine-bhakti",
    changefreq: "weekly",
    priority: "0.95",
    lastmod: ACTIVE_MOD,
    image: "/images/divine-bhakti-og.png",
    imageTitle: "Divine Bhakti — AI-Powered Devotional Super-App",
  },
  {
    path: "/diva-ai",
    changefreq: "weekly",
    priority: "0.95",
    lastmod: ACTIVE_MOD,
    image: "/images/diva-ai-og.png",
    imageTitle: "DIVA AI Studio — Digital Intelligent Virtual Assistant",
  },
  { path: "/ai", changefreq: "weekly", priority: "0.9", lastmod: ACTIVE_MOD },
  { path: "/services", changefreq: "monthly", priority: "0.9", lastmod: STABLE_MOD },
  { path: "/website-development", changefreq: "monthly", priority: "0.85", lastmod: STABLE_MOD },
  { path: "/mobile-app-development", changefreq: "monthly", priority: "0.85", lastmod: STABLE_MOD },
  { path: "/erp-panel", changefreq: "monthly", priority: "0.85", lastmod: STABLE_MOD },
  { path: "/school-erp", changefreq: "monthly", priority: "0.85", lastmod: STABLE_MOD },
  { path: "/ecommerce", changefreq: "monthly", priority: "0.8", lastmod: STABLE_MOD },
  { path: "/cloud-devops", changefreq: "monthly", priority: "0.8", lastmod: STABLE_MOD },
  { path: "/digital-marketing", changefreq: "monthly", priority: "0.8", lastmod: STABLE_MOD },
  { path: "/solutions", changefreq: "monthly", priority: "0.85", lastmod: STABLE_MOD },
  { path: "/pricing", changefreq: "monthly", priority: "0.85", lastmod: STABLE_MOD },
  { path: "/process", changefreq: "monthly", priority: "0.7", lastmod: STABLE_MOD },
  { path: "/about", changefreq: "monthly", priority: "0.8", lastmod: STABLE_MOD },
  { path: "/team", changefreq: "monthly", priority: "0.7", lastmod: STABLE_MOD },
  { path: "/team/vikrant-bhawani", changefreq: "monthly", priority: "0.6", lastmod: STABLE_MOD },
  { path: "/gallery", changefreq: "monthly", priority: "0.6", lastmod: STABLE_MOD },
  { path: "/blog", changefreq: "weekly", priority: "0.8", lastmod: ACTIVE_MOD },
  { path: "/faq", changefreq: "monthly", priority: "0.75", lastmod: ACTIVE_MOD },
  { path: "/contact", changefreq: "monthly", priority: "0.85", lastmod: STABLE_MOD },
  { path: "/trust-center", changefreq: "monthly", priority: "0.7", lastmod: ACTIVE_MOD },
  { path: "/security", changefreq: "yearly", priority: "0.55", lastmod: STABLE_MOD },
  { path: "/privacy", changefreq: "yearly", priority: "0.4", lastmod: STABLE_MOD },
  { path: "/terms", changefreq: "yearly", priority: "0.4", lastmod: STABLE_MOD },
  { path: "/support", changefreq: "monthly", priority: "0.6", lastmod: STABLE_MOD },
  { path: "/careers", changefreq: "weekly", priority: "0.75", lastmod: ACTIVE_MOD },
  { path: "/calculator", changefreq: "monthly", priority: "0.85", lastmod: ACTIVE_MOD },
  { path: "/case-studies", changefreq: "monthly", priority: "0.85", lastmod: ACTIVE_MOD },
  { path: "/dinex-demo", changefreq: "weekly", priority: "0.9", lastmod: ACTIVE_MOD },
  { path: "/dinex-vs-petpooja", changefreq: "monthly", priority: "0.85", lastmod: ACTIVE_MOD },
  { path: "/custom-erp-vs-saas", changefreq: "monthly", priority: "0.85", lastmod: ACTIVE_MOD },
  { path: "/partners", changefreq: "monthly", priority: "0.8", lastmod: ACTIVE_MOD },
  { path: "/status", changefreq: "weekly", priority: "0.6", lastmod: ACTIVE_MOD },
  { path: "/tools", changefreq: "monthly", priority: "0.85", lastmod: ACTIVE_MOD },
  { path: "/website-development-dehradun", changefreq: "monthly", priority: "0.9", lastmod: STABLE_MOD },
  { path: "/flutter-app-development-india", changefreq: "monthly", priority: "0.9", lastmod: STABLE_MOD },
  { path: "/erp-software-uttarakhand", changefreq: "monthly", priority: "0.9", lastmod: STABLE_MOD },
  { path: "/seo-agency-dehradun", changefreq: "monthly", priority: "0.9", lastmod: STABLE_MOD },
  { path: "/it-company-noida-ncr", changefreq: "weekly", priority: "0.95", lastmod: ACTIVE_MOD },
  { path: "/website-development-haridwar", changefreq: "monthly", priority: "0.9", lastmod: STABLE_MOD },
  { path: "/website-development-mussoorie", changefreq: "monthly", priority: "0.9", lastmod: STABLE_MOD },
  { path: "/website-development-rishikesh", changefreq: "monthly", priority: "0.9", lastmod: STABLE_MOD },
];

async function fetchPublishedBlogs() {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);
  try {
    const res = await fetch(`${API_URL}/blogs`, { signal: controller.signal });
    if (!res.ok) return [];
    const data = await res.json();
    const list = Array.isArray(data?.allPost)
      ? data.allPost
      : Array.isArray(data?.blogs)
      ? data.blogs
      : Array.isArray(data)
      ? data
      : [];
    return list
      .filter((p) => p?.slug && typeof p.slug === "string")
      .map((p) => {
        const rawDate = p.updatedAt || p.publishDate || p.createdAt;
        const isoDate = rawDate && !Number.isNaN(Date.parse(rawDate))
          ? new Date(rawDate).toISOString().split("T")[0]
          : ACTIVE_MOD;
        return {
          path: `/blog/${p.slug.trim()}`,
          changefreq: "monthly",
          priority: "0.75",
          lastmod: isoDate,
          image: /^https?:\/\//i.test(p.coverImage || "") ? p.coverImage : "",
          imageTitle: p.title || "",
        };
      });
  } catch {
    return [];
  } finally {
    clearTimeout(timer);
  }
}

const escapeXml = (str = "") =>
  str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");

const blogRoutes = await fetchPublishedBlogs();
const seen = new Set();
const allRoutes = [...ROUTES, ...blogRoutes].filter((r) => {
  if (seen.has(r.path)) return false;
  seen.add(r.path);
  return true;
});

const urlEntries = allRoutes
  .map((route) => {
    const loc = `${SITE_URL}${route.path === "/" ? "/" : route.path}`;
    const imageUrl = route.image
      ? /^https?:\/\//i.test(route.image)
        ? route.image
        : `${SITE_URL}${route.image}`
      : "";
    const imageXml = imageUrl
      ? `
    <image:image>
      <image:loc>${escapeXml(imageUrl)}</image:loc>
      <image:title>${escapeXml(route.imageTitle || "")}</image:title>
    </image:image>`
      : "";

    return `  <url>
    <loc>${escapeXml(loc)}</loc>
    <lastmod>${route.lastmod || STABLE_MOD}</lastmod>
    <changefreq>${route.changefreq}</changefreq>
    <priority>${route.priority}</priority>${imageXml}
  </url>`;
  })
  .join("\n");

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset
  xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
  xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${urlEntries}
</urlset>
`;

const publicDir = path.resolve(__dirname, "../public");
fs.mkdirSync(publicDir, { recursive: true });
fs.writeFileSync(path.join(publicDir, "sitemap.xml"), xml, "utf8");

// Keep robots.txt aligned with SITE_URL (includes Googlebot, Bingbot & AI Search bots)
const robotsTxt = `# Digital In App — Robots & AI Search Crawler Policy
# Canonical site: ${SITE_URL}

User-agent: *
Allow: /
Disallow: /admin
Disallow: /admin-login
Disallow: /erp-login
Disallow: /portal
Disallow: /track

# Google Search
User-agent: Googlebot
Allow: /
Disallow: /admin
Disallow: /admin-login
Disallow: /erp-login
Disallow: /portal
Disallow: /track

# Bing Search
User-agent: Bingbot
Allow: /
Disallow: /admin
Disallow: /admin-login
Disallow: /erp-login
Disallow: /portal
Disallow: /track

# OpenAI Search & ChatGPT
User-agent: OAI-SearchBot
Allow: /
Disallow: /admin
Disallow: /admin-login
Disallow: /erp-login
Disallow: /portal
Disallow: /track

User-agent: GPTBot
Allow: /
Disallow: /admin
Disallow: /admin-login
Disallow: /erp-login
Disallow: /portal
Disallow: /track

User-agent: ChatGPT-User
Allow: /
Disallow: /admin
Disallow: /admin-login
Disallow: /erp-login
Disallow: /portal
Disallow: /track

# Google AI (Gemini / AI Overviews)
User-agent: Google-Extended
Allow: /
Disallow: /admin
Disallow: /admin-login
Disallow: /erp-login
Disallow: /portal
Disallow: /track

# Perplexity AI
User-agent: PerplexityBot
Allow: /
Disallow: /admin
Disallow: /admin-login
Disallow: /erp-login
Disallow: /portal
Disallow: /track

# Anthropic Claude
User-agent: ClaudeBot
Allow: /
Disallow: /admin
Disallow: /admin-login
Disallow: /erp-login
Disallow: /portal
Disallow: /track

# Sitemap & AI Discovery
Sitemap: ${SITE_URL}/sitemap.xml
`;
fs.writeFileSync(path.join(publicDir, "robots.txt"), robotsTxt, "utf8");

console.log(
  `Generated sitemap.xml (${allRoutes.length} URLs: ${ROUTES.length} static + ${blogRoutes.length} blog) and robots.txt for ${SITE_URL}`
);
