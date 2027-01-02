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
  { path: "/flutter-vs-react-native", changefreq: "monthly", priority: "0.9", lastmod: ACTIVE_MOD },
  { path: "/best-restaurant-pos-india", changefreq: "monthly", priority: "0.9", lastmod: ACTIVE_MOD },
  { path: "/company-facts", changefreq: "monthly", priority: "0.8", lastmod: ACTIVE_MOD },
  { path: "/brochure", changefreq: "monthly", priority: "0.75", lastmod: ACTIVE_MOD },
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
  const timer = setTimeout(() => controller.abort(), 12000);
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
          title: p.title || p.slug.trim(),
          desc: (p.shortDescription || p.excerpt || p.summary || p.title || "").toString().replace(/<[^>]+>/g, "").slice(0, 260),
          pubDate: rawDate && !Number.isNaN(Date.parse(rawDate)) ? new Date(rawDate).toUTCString() : new Date(ACTIVE_MOD).toUTCString(),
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

// Auto-generate /rss.xml (RSS 2.0 feed for blogs & flagship guides)
const rssEntries = [
  ...blogRoutes.map((b) => ({
    title: b.title || b.path,
    link: `${SITE_URL}${b.path}`,
    desc: b.desc || b.title,
    pubDate: b.pubDate || new Date(ACTIVE_MOD).toUTCString(),
  })),
  {
    title: "Flutter vs React Native (2027 Guide + Interactive Quiz)",
    link: `${SITE_URL}/flutter-vs-react-native`,
    desc: "Compare Impeller vs Fabric performance, INR MVP costs, hardware/offline support, and e-commerce readiness.",
    pubDate: new Date(ACTIVE_MOD).toUTCString(),
  },
  {
    title: "Best Restaurant POS Software in India (2027 Comparison)",
    link: `${SITE_URL}/best-restaurant-pos-india`,
    desc: "DineX POS vs Petpooja, Restroworks, SlickPOS & Zoho POS on inventory, offline sync, UPI/Razorpay, and support.",
    pubDate: new Date(ACTIVE_MOD).toUTCString(),
  },
];

const rssXml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Digital In App — Engineering, SaaS, POS &amp; AI Insights</title>
    <link>${SITE_URL}/</link>
    <description>Articles, guides, and comparisons on Flutter apps, Restaurant POS, custom ERP, AI automation, and SEO/GEO from Digital In App Pvt. Ltd.</description>
    <language>en-IN</language>
    <atom:link href="${SITE_URL}/rss.xml" rel="self" type="application/rss+xml" />
${rssEntries
  .map(
    (it) => `    <item>
      <title>${escapeXml(it.title)}</title>
      <link>${escapeXml(it.link)}</link>
      <guid isPermaLink="true">${escapeXml(it.link)}</guid>
      <description>${escapeXml(it.desc)}</description>
      <pubDate>${it.pubDate}</pubDate>
    </item>`
  )
  .join("\n")}
  </channel>
</rss>
`;
fs.writeFileSync(path.join(publicDir, "rss.xml"), rssXml, "utf8");

// Auto-generate /products.json (machine-readable catalog for AI shopping/comparison agents)
const productsCatalog = {
  organization: {
    name: "Digital In App Pvt. Ltd.",
    url: SITE_URL,
    email: "digitalinapp511@gmail.com",
    phone: "+91-7419064919",
    gstin: "05AAZFD3563E1Z8",
    headquarters: "Patel Nagar, Dehradun, Uttarakhand 248001, India",
    serviceAreas: ["Dehradun", "Haridwar", "Mussoorie", "Rishikesh", "Noida", "Delhi NCR", "India", "Global"],
    factSheet: `${SITE_URL}/company-facts`,
    codeOwnership: "100% client-owned source code, Git repository, DB & store accounts",
    warranty: "30-90 days complimentary post-launch bug-fix warranty",
  },
  updatedAt: ACTIVE_MOD,
  currency: "INR",
  products: [
    {
      id: "dinex-pos",
      name: "DineX POS",
      category: "Restaurant POS & Billing SaaS",
      url: `${SITE_URL}/dinex-pos`,
      demoUrl: `${SITE_URL}/dinex-demo`,
      pricingMonthly: { starter: 999, pro: 2499, enterprise: 4999 },
      features: ["Built-in inventory & recipe stock alerts", "Offline-first auto-sync", "Live KOT kitchen display", "58/80mm Bluetooth thermal printing", "Razorpay, Paytm, PayU & UPI QR", "Dine-in & delivery workflows", "GST billing & reports"],
    },
    {
      id: "divine-bhakti",
      name: "Divine Bhakti AI",
      category: "AI Devotional Flutter Super-App",
      url: `${SITE_URL}/divine-bhakti`,
      pricing: "Freemium (PayU & Razorpay subscriptions)",
      features: ["60+ Flutter screens", "13+ AI tools", "AI Gita Guru", "AI Pandit Ji", "Voice Naam Jaap", "Daily Panchang & Live Darshan"],
    },
    {
      id: "diva-ai",
      name: "DIVA AI Studio",
      category: "Digital Intelligent Virtual Assistant",
      url: `${SITE_URL}/diva-ai`,
      studioUrl: `${SITE_URL}/ai`,
      pricing: "Free to try online",
      features: ["13 specialized AI modes", "Live HTML webpage builder", "Deep web research with citations", "Vision screenshot analysis", "Voice dictation & audio transcription", "Native WebRTC live expert escalation"],
    },
  ],
  servicesStartingPricesInr: {
    businessWebsite: 18000,
    ecommerceOrWebApp: 45000,
    flutterMobileAppMvp: 65000,
    customErpOrSaas: 95000,
    seoAndAiGeoMonthly: 15000,
    corporateRedesign: 12000,
  },
  comparisons: [
    `${SITE_URL}/flutter-vs-react-native`,
    `${SITE_URL}/best-restaurant-pos-india`,
    `${SITE_URL}/dinex-vs-petpooja`,
    `${SITE_URL}/custom-erp-vs-saas`,
  ],
  freeTools: `${SITE_URL}/tools`,
};
fs.writeFileSync(path.join(publicDir, "products.json"), JSON.stringify(productsCatalog, null, 2) + "\n", "utf8");
console.log(`Generated rss.xml (${rssEntries.length} items) and products.json`);
