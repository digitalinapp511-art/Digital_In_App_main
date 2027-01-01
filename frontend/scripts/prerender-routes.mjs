import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { LOCAL_SEO_PAGES } from "../src/data/localSeoPages.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const distDir = path.join(rootDir, "dist");
const SITE_URL = (process.env.VITE_SITE_URL || "https://digitalinapp.in").replace(/\/+$/, "");
const DEFAULT_OG = `${SITE_URL}/images/og-default.png`;

function escapeHtml(str = "") {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// Parse route-level metadata directly from src/data/seoConfig.js (single source of truth)
function parseSeoConfig() {
  const src = fs.readFileSync(path.join(rootDir, "src/data/seoConfig.js"), "utf8");
  const startIdx = src.indexOf("export const ROUTE_SEO = {");
  const endIdx = src.indexOf("export function getSeoForPath");
  if (startIdx === -1 || endIdx === -1) return {};
  const block = src.slice(startIdx, endIdx);

  const map = {};
  const keyRegex = /^\s*"(\/[^"]*)":\s*\{/gm;
  const matches = [...block.matchAll(keyRegex)];
  for (let i = 0; i < matches.length; i++) {
    const route = matches[i][1];
    const sliceStart = matches[i].index;
    const sliceEnd = i + 1 < matches.length ? matches[i + 1].index : block.length;
    const entry = block.slice(sliceStart, sliceEnd);

    const pickStr = (field) => {
      const m = entry.match(new RegExp(`${field}:\\s*"([^"]*)"`));
      return m ? m[1] : "";
    };
    const pickTemplateOrStr = (field) => {
      const m = entry.match(new RegExp(`${field}:\\s*\`\\$\\{SITE_URL\\}([^\`]*)\``));
      if (m) return `${SITE_URL}${m[1]}`;
      return pickStr(field);
    };

    map[route] = {
      title: pickStr("title"),
      description: pickStr("description"),
      keywords: pickStr("keywords"),
      canonicalPath: pickStr("canonicalPath") || route,
      image: pickTemplateOrStr("image") || DEFAULT_OG,
      type: pickStr("type") || "website",
      robots: pickStr("robots") || "index, follow",
    };
  }
  return map;
}

function injectMeta(template, meta) {
  const canonical = `${SITE_URL}${meta.canonicalPath === "/" ? "/" : meta.canonicalPath}`;
  const title = escapeHtml(meta.title);
  const desc = escapeHtml(meta.description);
  const keywords = escapeHtml(meta.keywords);
  const image = escapeHtml(meta.image || DEFAULT_OG);
  const robots = escapeHtml(meta.robots || "index, follow");
  const type = escapeHtml(meta.type || "website");

  let html = template;
  html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${title}</title>`);
  html = html.replace(
    /<meta\s+name="description"[\s\S]*?\/>/i,
    `<meta name="description" content="${desc}" />`
  );
  if (keywords) {
    html = html.replace(
      /<meta\s+name="keywords"[\s\S]*?\/>/i,
      `<meta name="keywords" content="${keywords}" />`
    );
  }
  html = html.replace(
    /<meta\s+name="robots"[\s\S]*?\/>/i,
    `<meta name="robots" content="${robots}" />`
  );
  html = html.replace(
    /<link\s+rel="canonical"\s+href="[^"]*"\s*\/>/i,
    `<link rel="canonical" href="${canonical}" />`
  );
  html = html.replace(
    /<link\s+rel="alternate"\s+hreflang="en-IN"\s+href="[^"]*"\s*\/>/i,
    `<link rel="alternate" hreflang="en-IN" href="${canonical}" />`
  );
  html = html.replace(
    /<link\s+rel="alternate"\s+hreflang="x-default"\s+href="[^"]*"\s*\/>/i,
    `<link rel="alternate" hreflang="x-default" href="${canonical}" />`
  );
  html = html.replace(
    /<meta\s+property="og:type"\s+content="[^"]*"\s*\/>/i,
    `<meta property="og:type" content="${type}" />`
  );
  html = html.replace(
    /<meta\s+property="og:title"\s+content="[^"]*"\s*\/>/i,
    `<meta property="og:title" content="${title}" />`
  );
  html = html.replace(
    /<meta\s+property="og:description"[\s\S]*?\/>/i,
    `<meta property="og:description" content="${desc}" />`
  );
  html = html.replace(
    /<meta\s+property="og:url"\s+content="[^"]*"\s*\/>/i,
    `<meta property="og:url" content="${canonical}" />`
  );
  html = html.replace(
    /<meta\s+property="og:image"\s+content="[^"]*"\s*\/>/i,
    `<meta property="og:image" content="${image}" />`
  );
  html = html.replace(
    /<meta\s+property="og:image:alt"\s+content="[^"]*"\s*\/>/i,
    `<meta property="og:image:alt" content="${title}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/>/i,
    `<meta name="twitter:title" content="${title}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:description"[\s\S]*?\/>/i,
    `<meta name="twitter:description" content="${desc}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:image"\s+content="[^"]*"\s*\/>/i,
    `<meta name="twitter:image" content="${image}" />`
  );

  // Route-specific semantic SSR fallback inside <div id="root"> for non-JS crawlers
  const slug = meta.canonicalPath.replace(/^\/+/, "");
  const localData = LOCAL_SEO_PAGES[slug];
  const headingText = localData?.h1 || meta.title.split(" | ")[0];
  const subText = localData?.subtitle || meta.description;
  const extraList = localData?.highlights?.length
    ? `<ul>${localData.highlights.map((h) => `<li>${escapeHtml(h)}</li>`).join("")}</ul>`
    : "";
  const faqHtml = localData?.faqs?.length
    ? `<h2>Frequently Asked Questions</h2>${localData.faqs
        .map((f) => `<h3>${escapeHtml(f.q)}</h3><p>${escapeHtml(f.a)}</p>`)
        .join("")}`
    : "";

  const fallbackRoot = `<div id="root">
      <main style="max-width:960px;margin:0 auto;padding:48px 20px;font-family:Inter,system-ui,sans-serif;line-height:1.6;color:#0f172a">
        <p style="font-size:12px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:#4f46e5">Digital In App Pvt. Ltd. · ${escapeHtml(meta.canonicalPath)}</p>
        <h1 style="font-size:32px;line-height:1.15;margin:12px 0 16px;color:#09090b">${escapeHtml(headingText)}</h1>
        <p>${escapeHtml(subText)}</p>
        ${extraList}
        ${faqHtml}
        <p style="margin-top:24px"><a href="/">Home</a> · <a href="/dinex-pos">DineX POS</a> · <a href="/divine-bhakti">Divine Bhakti AI</a> · <a href="/diva-ai">DIVA AI</a> · <a href="/services">Services</a> · <a href="/calculator">Cost Estimator</a> · <a href="/contact">Contact</a></p>
        <p><strong>Contact:</strong> +91 74190 64919 · digitalinapp511@gmail.com · Patel Nagar, Dehradun, Uttarakhand 248001</p>
      </main>
    </div>`;

  html = html.replace(/<div id="root">[\s\S]*?<\/div>/, fallbackRoot);
  return html;
}

const templatePath = path.join(distDir, "index.html");
if (!fs.existsSync(templatePath)) {
  console.error("dist/index.html not found — skipping prerender.");
  process.exit(0);
}
const template = fs.readFileSync(templatePath, "utf8");
const routeMap = parseSeoConfig();

const SKIP_ROUTES = new Set(["/", "/restaurant-pos", "/admin-login", "/erp-login", "/portal", "/track"]);
let count = 0;

for (const [route, meta] of Object.entries(routeMap)) {
  if (SKIP_ROUTES.has(route) || !meta.title) continue;
  const relDir = route.replace(/^\/+/, "");
  const outDir = path.join(distDir, relDir);
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, "index.html"), injectMeta(template, meta), "utf8");
  count++;
}

// Generate dist/404.html for real HTTP 404 via Apache ErrorDocument while still rendering React NotFound
const notFoundHtml = injectMeta(template, {
  title: "Page Not Found | Digital In App",
  description: "The requested page could not be found on Digital In App.",
  keywords: "",
  canonicalPath: "/404",
  image: DEFAULT_OG,
  type: "website",
  robots: "noindex, nofollow",
});
fs.writeFileSync(path.join(distDir, "404.html"), notFoundHtml, "utf8");

console.log(`Prerendered ${count} route HTML files + dist/404.html for non-JS SEO & social previews.`);
