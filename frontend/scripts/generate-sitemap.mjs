import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SITE_URL = (process.env.VITE_SITE_URL || "https://digitalinapp.in").replace(/\/+$/, "");
const TODAY = new Date().toISOString().split("T")[0];

// Canonical, indexable public routes (excludes /admin, /admin-login, /track, and duplicate aliases)
const ROUTES = [
  { path: "/", changefreq: "weekly", priority: "1.0" },
  {
    path: "/dinex-pos",
    changefreq: "weekly",
    priority: "0.95",
    image: "/images/dinex-pos-og.png",
    imageTitle: "DineX POS — Restaurant POS & Billing Management SaaS",
  },
  {
    path: "/divine-bhakti",
    changefreq: "weekly",
    priority: "0.95",
    image: "/images/divine-bhakti-og.png",
    imageTitle: "Divine Bhakti — AI-Powered Devotional Super-App",
  },
  { path: "/services", changefreq: "monthly", priority: "0.9" },
  { path: "/website-development", changefreq: "monthly", priority: "0.85" },
  { path: "/mobile-app-development", changefreq: "monthly", priority: "0.85" },
  { path: "/erp-panel", changefreq: "monthly", priority: "0.85" },
  { path: "/school-erp", changefreq: "monthly", priority: "0.85" },
  { path: "/ecommerce", changefreq: "monthly", priority: "0.8" },
  { path: "/cloud-devops", changefreq: "monthly", priority: "0.8" },
  { path: "/digital-marketing", changefreq: "monthly", priority: "0.8" },
  { path: "/solutions", changefreq: "monthly", priority: "0.85" },
  { path: "/pricing", changefreq: "monthly", priority: "0.85" },
  { path: "/process", changefreq: "monthly", priority: "0.7" },
  { path: "/about", changefreq: "monthly", priority: "0.8" },
  { path: "/team", changefreq: "monthly", priority: "0.7" },
  { path: "/team/vikrant-bhawani", changefreq: "monthly", priority: "0.6" },
  { path: "/gallery", changefreq: "monthly", priority: "0.6" },
  { path: "/blog", changefreq: "weekly", priority: "0.75" },
  { path: "/faq", changefreq: "monthly", priority: "0.7" },
  { path: "/contact", changefreq: "monthly", priority: "0.85" },
  { path: "/trust-center", changefreq: "monthly", priority: "0.65" },
  { path: "/security", changefreq: "yearly", priority: "0.55" },
  { path: "/privacy", changefreq: "yearly", priority: "0.4" },
  { path: "/terms", changefreq: "yearly", priority: "0.4" },
  { path: "/support", changefreq: "monthly", priority: "0.6" },
  { path: "/careers", changefreq: "weekly", priority: "0.75" },
  { path: "/calculator", changefreq: "monthly", priority: "0.85" },
  { path: "/case-studies", changefreq: "monthly", priority: "0.85" },
  { path: "/dinex-demo", changefreq: "weekly", priority: "0.9" },
  { path: "/dinex-vs-petpooja", changefreq: "monthly", priority: "0.85" },
  { path: "/custom-erp-vs-saas", changefreq: "monthly", priority: "0.85" },
  { path: "/partners", changefreq: "monthly", priority: "0.8" },
  { path: "/status", changefreq: "weekly", priority: "0.6" },
  { path: "/tools", changefreq: "monthly", priority: "0.85" },
  { path: "/ai", changefreq: "weekly", priority: "0.9" },
  { path: "/diva-ai", changefreq: "weekly", priority: "0.95" },
  { path: "/website-development-dehradun", changefreq: "monthly", priority: "0.9" },
  { path: "/flutter-app-development-india", changefreq: "monthly", priority: "0.9" },
  { path: "/erp-software-uttarakhand", changefreq: "monthly", priority: "0.9" },
  { path: "/seo-agency-dehradun", changefreq: "monthly", priority: "0.9" },
  { path: "/it-company-noida-ncr", changefreq: "weekly", priority: "0.95" },
  { path: "/website-development-haridwar", changefreq: "monthly", priority: "0.9" },
  { path: "/website-development-mussoorie", changefreq: "monthly", priority: "0.9" },
  { path: "/website-development-rishikesh", changefreq: "monthly", priority: "0.9" },
];

const escapeXml = (str = "") =>
  str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");

const urlEntries = ROUTES.map((route) => {
  const loc = `${SITE_URL}${route.path === "/" ? "/" : route.path}`;
  const imageXml = route.image
    ? `
    <image:image>
      <image:loc>${escapeXml(`${SITE_URL}${route.image}`)}</image:loc>
      <image:title>${escapeXml(route.imageTitle || "")}</image:title>
    </image:image>`
    : "";

  return `  <url>
    <loc>${escapeXml(loc)}</loc>
    <lastmod>${TODAY}</lastmod>
    <changefreq>${route.changefreq}</changefreq>
    <priority>${route.priority}</priority>${imageXml}
  </url>`;
}).join("\n");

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

console.log(`Generated sitemap.xml (${ROUTES.length} URLs) and robots.txt for ${SITE_URL}`);
