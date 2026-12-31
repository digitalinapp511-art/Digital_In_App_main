const express = require("express");
const dns = require("dns").promises;
const net = require("net");
const router = express.Router();

// Simple IP rate limiter (20 checks / 10 minutes)
const hits = new Map();
function seoRateLimit(req, res, next) {
  const ip = String(req.headers["x-forwarded-for"] || req.ip || "unknown").split(",")[0].trim();
  const now = Date.now();
  const rec = hits.get(ip) || { count: 0, resetAt: now + 10 * 60 * 1000 };
  if (now > rec.resetAt) {
    rec.count = 0;
    rec.resetAt = now + 10 * 60 * 1000;
  }
  rec.count += 1;
  hits.set(ip, rec);
  if (rec.count > 20) {
    return res.status(429).json({ success: false, message: "Too many checks. Please wait a few minutes." });
  }
  next();
}

function isPrivateIp(ip = "") {
  if (!ip) return true;
  if (net.isIPv4(ip)) {
    const parts = ip.split(".").map(Number);
    if (parts[0] === 10 || parts[0] === 127 || parts[0] === 0) return true;
    if (parts[0] === 169 && parts[1] === 254) return true;
    if (parts[0] === 172 && parts[1] >= 16 && parts[1] <= 31) return true;
    if (parts[0] === 192 && parts[1] === 168) return true;
    if (parts[0] >= 224) return true;
    return false;
  }
  const low = ip.toLowerCase();
  return low === "::1" || low.startsWith("fe80:") || low.startsWith("fc") || low.startsWith("fd");
}

function getTagMatch(html, regex) {
  const m = regex.exec(html);
  return m ? m[1].replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim() : "";
}

router.post("/tools/seo-check", seoRateLimit, async (req, res) => {
  try {
    let rawUrl = String(req.body?.url || "").trim();
    if (!rawUrl) {
      return res.status(400).json({ success: false, message: "Please enter a website URL." });
    }
    if (!/^https?:\/\//i.test(rawUrl)) rawUrl = `https://${rawUrl}`;

    let parsed;
    try {
      parsed = new URL(rawUrl);
    } catch {
      return res.status(400).json({ success: false, message: "Invalid URL format." });
    }
    if (!["http:", "https:"].includes(parsed.protocol)) {
      return res.status(400).json({ success: false, message: "Only HTTP/HTTPS URLs are supported." });
    }

    const hostname = parsed.hostname.toLowerCase();
    if (hostname === "localhost" || hostname.endsWith(".local") || hostname.endsWith(".internal")) {
      return res.status(400).json({ success: false, message: "Private/local addresses cannot be scanned." });
    }

    try {
      const lookup = await dns.lookup(hostname, { all: true });
      if (!lookup.length || lookup.some((a) => isPrivateIp(a.address))) {
        return res.status(400).json({ success: false, message: "Private/internal hosts cannot be scanned." });
      }
    } catch {
      return res.status(400).json({ success: false, message: "Could not resolve domain name. Please check the URL." });
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 9000);
    const start = Date.now();
    let resp;
    try {
      resp = await fetch(parsed.toString(), {
        method: "GET",
        redirect: "follow",
        signal: controller.signal,
        headers: {
          "User-Agent": "DigitalInApp-SEO-Checker/1.0 (+https://digitalinapp.in/tools)",
          Accept: "text/html,application/xhtml+xml",
        },
      });
    } finally {
      clearTimeout(timer);
    }
    const responseMs = Date.now() - start;
    const html = (await resp.text()).slice(0, 350000);

    const title = getTagMatch(html, /<title[^>]*>([\s\S]*?)<\/title>/i);
    const metaDesc =
      getTagMatch(html, /<meta[^>]*name=["']description["'][^>]*content=["']([^"']*)["']/i) ||
      getTagMatch(html, /<meta[^>]*content=["']([^"']*)["'][^>]*name=["']description["']/i);
    const canonical =
      getTagMatch(html, /<link[^>]*rel=["']canonical["'][^>]*href=["']([^"']*)["']/i) ||
      getTagMatch(html, /<link[^>]*href=["']([^"']*)["'][^>]*rel=["']canonical["']/i);
    const h1Count = (html.match(/<h1[\s>]/gi) || []).length;
    const hasOg = /property=["']og:title["']/i.test(html) || /property=["']og:image["']/i.test(html);
    const hasViewport = /name=["']viewport["']/i.test(html);
    const hasSchema = /application\/ld\+json/i.test(html);
    const isHttps = parsed.protocol === "https:";
    const imgTags = html.match(/<img\b[^>]*>/gi) || [];
    const imgsWithoutAlt = imgTags.filter((t) => !/\balt\s*=\s*["'][^"']+["']/i.test(t)).length;
    const textOnly = html
      .replace(/<script[\s\S]*?<\/script>/gi, " ")
      .replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<[^>]+>/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    const wordCount = textOnly ? textOnly.split(" ").length : 0;

    const checks = [
      {
        label: "HTTPS Security",
        ok: isHttps,
        points: 12,
        detail: isHttps ? "Site uses encrypted HTTPS." : "Switch immediately to HTTPS (SSL).",
      },
      {
        label: "Meta Title (30–65 chars)",
        ok: title.length >= 25 && title.length <= 70,
        points: 14,
        detail: title ? `"${title.slice(0, 75)}" (${title.length} chars)` : "Missing <title> tag!",
      },
      {
        label: "Meta Description (80–165 chars)",
        ok: metaDesc.length >= 70 && metaDesc.length <= 175,
        points: 14,
        detail: metaDesc ? `${metaDesc.length} chars found.` : "Missing meta description — hurts CTR!",
      },
      {
        label: "Single H1 Heading",
        ok: h1Count === 1,
        points: 10,
        detail: `Found ${h1Count} <h1> tag(s) (best practice: exactly 1).`,
      },
      {
        label: "Mobile Viewport Tag",
        ok: hasViewport,
        points: 10,
        detail: hasViewport ? "Mobile viewport configured." : "Missing viewport meta tag.",
      },
      {
        label: "Canonical URL Tag",
        ok: Boolean(canonical),
        points: 8,
        detail: canonical ? `Canonical set: ${canonical.slice(0, 80)}` : "Missing rel=canonical tag.",
      },
      {
        label: "Open Graph Social Tags",
        ok: hasOg,
        points: 8,
        detail: hasOg ? "OG tags detected for WhatsApp/Social previews." : "Missing og:title / og:image.",
      },
      {
        label: "JSON-LD Schema (AI SEO / GEO)",
        ok: hasSchema,
        points: 10,
        detail: hasSchema
          ? "Structured JSON-LD schema detected!"
          : "No JSON-LD schema found — hurts AI citations (ChatGPT/Gemini/Perplexity).",
      },
      {
        label: "Image Alt Attributes",
        ok: imgTags.length === 0 || imgsWithoutAlt <= Math.floor(imgTags.length * 0.2),
        points: 7,
        detail:
          imgTags.length === 0
            ? "No <img> tags detected."
            : `${imgTags.length - imgsWithoutAlt}/${imgTags.length} images have alt text.`,
      },
      {
        label: "Server Response Speed",
        ok: responseMs < 1800,
        points: 7,
        detail: `TTFB / HTML fetch: ${responseMs} ms (target < 1500 ms).`,
      },
    ];

    const score = checks.reduce((sum, c) => sum + (c.ok ? c.points : 0), 0);

    return res.status(200).json({
      success: true,
      url: parsed.toString(),
      httpStatus: resp.status,
      score,
      responseMs,
      wordCount,
      title,
      metaDesc,
      checks,
    });
  } catch (err) {
    return res.status(502).json({
      success: false,
      message:
        err.name === "AbortError"
          ? "Website took too long to respond (>9s)."
          : "Could not fetch website HTML. The site may block automated checks.",
    });
  }
});

module.exports = router;
