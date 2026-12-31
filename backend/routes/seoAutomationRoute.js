const express = require("express");
const router = express.Router();
const { SeoAutomationConfig, SeoReport } = require("../model_and_schema/seoReportModel");
const Blog = require("../model_and_schema/blogModel");
const transporter = require("../config/nodemailerConfig");
const { requireAdmin } = require("../middleware/authMiddleware");
const { logAudit } = require("../utils/logAudit");

const DEFAULT_REPORT_EMAIL = "digitalinapp511@gmail.com";
const KEY_CITY_PATHS = [
  "/",
  "/website-development-dehradun",
  "/seo-agency-dehradun",
  "/it-company-noida-ncr",
  "/website-development-haridwar",
  "/website-development-mussoorie",
  "/website-development-rishikesh",
  "/tools",
  "/diva-ai",
];

const escapeHtml = (str = "") =>
  String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

function nextWeekDate(from = new Date()) {
  return new Date(from.getTime() + 7 * 24 * 60 * 60 * 1000);
}

async function getOrCreateConfig() {
  let cfg = await SeoAutomationConfig.findOne({ key: "default" });
  if (!cfg) {
    cfg = await SeoAutomationConfig.create({
      key: "default",
      reportEmail: transporter.COMPANY_EMAIL || DEFAULT_REPORT_EMAIL,
      nextRunAt: nextWeekDate(),
    });
  }
  return cfg;
}

async function fetchTextSafe(url, timeoutMs = 8000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  const start = Date.now();
  try {
    const resp = await fetch(url, {
      method: "GET",
      redirect: "follow",
      signal: controller.signal,
      headers: { "User-Agent": "DigitalInApp-SEO-Automation/1.0" },
    });
    const text = (await resp.text()).slice(0, 250000);
    return { ok: resp.ok, status: resp.status, ms: Date.now() - start, text };
  } catch (err) {
    return { ok: false, status: 0, ms: Date.now() - start, text: "", error: err.message };
  } finally {
    clearTimeout(timer);
  }
}

async function runLiveSiteAudit(siteUrl) {
  const base = String(siteUrl || "https://digitalinapp.in").replace(/\/+$/, "");
  const [home, robots, sitemap, llms] = await Promise.all([
    fetchTextSafe(`${base}/`),
    fetchTextSafe(`${base}/robots.txt`),
    fetchTextSafe(`${base}/sitemap.xml`),
    fetchTextSafe(`${base}/llms.txt`),
  ]);

  const html = home.text || "";
  const titleMatch = /<title[^>]*>([\s\S]*?)<\/title>/i.exec(html);
  const title = titleMatch ? titleMatch[1].replace(/\s+/g, " ").trim() : "";
  const hasMetaDesc = /<meta[^>]*name=["']description["']/i.test(html);
  const hasCanonical = /rel=["']canonical["']/i.test(html);
  const hasSchema = /application\/ld\+json/i.test(html);
  const hasOg = /property=["']og:title["']/i.test(html);
  const hasViewport = /name=["']viewport["']/i.test(html);
  const oaiAllowed = /OAI-SearchBot/i.test(robots.text) || !/User-agent:\s*OAI-SearchBot[\s\S]*?Disallow:\s*\/\s*$/im.test(robots.text);
  const sitemapUrls = (sitemap.text.match(/<loc>/gi) || []).length;

  const siteAudit = [
    { label: "Homepage Live & HTTPS", ok: home.ok && base.startsWith("https://"), points: 15, detail: `HTTP ${home.status} · ${home.ms} ms` },
    { label: "SEO Title Tag", ok: title.length >= 25 && title.length <= 75, points: 12, detail: title ? `"${title.slice(0, 70)}" (${title.length} chars)` : "Missing" },
    { label: "Meta Description", ok: hasMetaDesc, points: 12, detail: hasMetaDesc ? "Present" : "Missing" },
    { label: "Canonical + Mobile Viewport", ok: hasCanonical && hasViewport, points: 10, detail: `canonical=${hasCanonical}, viewport=${hasViewport}` },
    { label: "Open Graph Social Tags", ok: hasOg, points: 8, detail: hasOg ? "Configured" : "Missing" },
    { label: "JSON-LD Schema (Org + LocalBusiness)", ok: hasSchema, points: 12, detail: hasSchema ? "Structured schema active" : "Missing" },
    { label: "robots.txt & OAI-SearchBot Access", ok: robots.ok && oaiAllowed, points: 11, detail: `HTTP ${robots.status} · OAI-SearchBot=${oaiAllowed}` },
    { label: "XML Sitemap Coverage", ok: sitemap.ok && sitemapUrls >= 25, points: 12, detail: `${sitemapUrls} URLs indexed in sitemap.xml` },
    { label: "AI SEO llms.txt File", ok: llms.ok && llms.text.length > 100, points: 8, detail: llms.ok ? `${llms.text.length} bytes live` : "Missing llms.txt" },
  ];

  const score = siteAudit.reduce((sum, c) => sum + (c.ok ? c.points : 0), 0);

  const pageChecks = await Promise.all(
    KEY_CITY_PATHS.map(async (p) => {
      const r = await fetchTextSafe(`${base}${p}`, 6000);
      return { path: p, ok: r.ok, status: r.status, ms: r.ms };
    })
  );

  return { score, siteAudit, pagesChecked: pageChecks };
}

async function runCompetitorResearch(cfg, auditSummary) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return {
      executiveSummary: "Live AI competitor research skipped (API key not configured). Technical audit completed successfully.",
      competitors: [],
      keywordGaps: cfg.targetKeywords || [],
      actionPlan: [
        "Publish 2 geo-targeted SEO blogs weekly covering Noida NCR, Dehradun, Haridwar, Mussoorie & Rishikesh.",
        "Collect verified Google Business Profile reviews mentioning target cities + services.",
        "Cross-link all city landing pages from blog articles and footer.",
      ],
      sources: [],
    };
  }

  const cities = (cfg.targetCities || []).join(", ");
  const keywords = (cfg.targetKeywords || []).slice(0, 10).join("; ");
  const model = process.env.GEMINI_MODEL || "gemini-3.6-flash";
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model
  )}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const prompt = `You are a Senior Local SEO, Technical SEO & AI-Search (GEO) Strategist for Digital In App Pvt. Ltd. (https://digitalinapp.in — IT, Websites, Flutter Apps, ERP/HRMS, DineX Restaurant POS, Divine Bhakti AI, DIVA AI).

Target Locations: ${cities}
Target Keywords: ${keywords}
Current Site Technical Score: ${auditSummary.score}/100

Use Google Search to research REAL competing IT/software/website/SEO agencies currently ranking in ${cities}. Analyze what they do well (landing pages, pricing transparency, reviews, content, hospitality/industrial niches) and find concrete gaps Digital In App can beat them on this week.

Return ONLY valid JSON (no markdown fences) with keys:
{
  "executiveSummary": "3-4 crisp sentences summarizing competitor landscape in Noida NCR & Uttarakhand and biggest win opportunities this week.",
  "competitors": [
    { "name": "Competitor Name", "city": "City/Region", "strength": "What they are ranking with", "howToBeat": "Specific action for Digital In App" }
  ],
  "keywordGaps": ["6-8 specific high-intent long-tail keywords to target next in Noida NCR, Dehradun, Haridwar, Mussoorie, Rishikesh"],
  "actionPlan": ["6-7 prioritized concrete SEO + GEO tasks for this week"]
}`;

  try {
    const resp = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        tools: [{ google_search: {} }],
        generationConfig: {
          temperature: 0.4,
          maxOutputTokens: 4096,
          ...(model.startsWith("gemini-3") ? { thinkingConfig: { thinkingLevel: "low" } } : {}),
        },
      }),
    });
    if (!resp.ok) throw new Error(`Status ${resp.status}`);
    const data = await resp.json();
    const candidate = data?.candidates?.[0];
    const raw = (candidate?.content?.parts || []).map((p) => p.text || "").join("").trim();
    const jsonMatch = /\{[\s\S]*\}/.exec(raw);
    const parsed = jsonMatch ? JSON.parse(jsonMatch[0]) : {};

    const chunks = candidate?.groundingMetadata?.groundingChunks || [];
    const sources = chunks
      .map((c) => c?.web)
      .filter((w) => w && w.uri)
      .slice(0, 8)
      .map((w) => ({ title: w.title || w.uri, url: w.uri }));

    return {
      executiveSummary: String(parsed.executiveSummary || raw.slice(0, 500)),
      competitors: Array.isArray(parsed.competitors) ? parsed.competitors.slice(0, 8) : [],
      keywordGaps: Array.isArray(parsed.keywordGaps) ? parsed.keywordGaps.slice(0, 10) : [],
      actionPlan: Array.isArray(parsed.actionPlan) ? parsed.actionPlan.slice(0, 10) : [],
      sources,
    };
  } catch (err) {
    console.warn("SEO competitor scan fallback:", err.message);
    return {
      executiveSummary: `Site health is ${auditSummary.score}/100. Live competitor search hit a temporary retry (${err.message}); use the keyword targets below for this week's sprint.`,
      competitors: [],
      keywordGaps: cfg.targetKeywords || [],
      actionPlan: [
        "Publish 1 blog targeting Noida NCR startup app/ERP buyers and 1 targeting Mussoorie/Rishikesh hotels & cafes (DineX POS).",
        "Update Google Business Profile weekly with posts targeting Dehradun, Haridwar, Mussoorie, and Rishikesh.",
        "Build internal links from homepage/blogs to /it-company-noida-ncr, /website-development-haridwar, /website-development-mussoorie, /website-development-rishikesh.",
      ],
      sources: [],
    };
  }
}

async function autoDraftAndPublishSeoBlog(keyword, cities) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || !keyword) return { slug: "", title: "" };
  try {
    const model = process.env.GEMINI_MODEL || "gemini-3.6-flash";
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      model
    )}:generateContent?key=${encodeURIComponent(apiKey)}`;
    const prompt = `Write a helpful, original SEO & AI-Search (GEO) blog article for Digital In App Pvt. Ltd. (https://digitalinapp.in) targeting:
Primary Keyword: ${keyword}
Target Regions: ${cities.join(", ")}

Return ONLY valid JSON:
{
  "title": "SEO title under 65 chars",
  "slug": "lowercase-hyphen-slug",
  "shortDescription": "Meta description 135-155 chars",
  "readTime": 6,
  "tags": ["SEO", "tag2", "tag3"],
  "content": "850-1100 word Markdown guide with H2/H3 sections, local examples for Noida NCR/Uttarakhand, 4 FAQs, and CTA to https://digitalinapp.in/contact (+91 74190 64919)."
}`;
    const resp = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.6,
          maxOutputTokens: 5120,
          responseMimeType: "application/json",
          ...(model.startsWith("gemini-3") ? { thinkingConfig: { thinkingLevel: "low" } } : {}),
        },
      }),
    });
    if (!resp.ok) return { slug: "", title: "" };
    const data = await resp.json();
    const raw = (data?.candidates?.[0]?.content?.parts || []).map((p) => p.text || "").join("").trim();
    const draft = JSON.parse(raw.replace(/^```json\s*/i, "").replace(/```$/, "").trim());
    const baseSlug =
      String(draft.slug || keyword).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 75) ||
      `seo-${Date.now()}`;
    const exists = await Blog.findOne({ slug: baseSlug }).lean();
    const slug = exists ? `${baseSlug}-${String(Date.now()).slice(-4)}` : baseSlug;
    const saved = await Blog.create({
      title: String(draft.title || keyword).slice(0, 160),
      slug,
      category: "SEO",
      shortDescription: String(draft.shortDescription || "").slice(0, 260),
      content: String(draft.content || ""),
      readTime: Number(draft.readTime) || 6,
      tags: Array.isArray(draft.tags) ? draft.tags.slice(0, 6) : ["SEO"],
      author: "Digital In App SEO Automation",
      status: "published",
      publishDate: new Date(),
    });
    return { slug: saved.slug, title: saved.title };
  } catch (err) {
    console.warn("Auto SEO blog skipped:", err.message);
    return { slug: "", title: "" };
  }
}

async function sendSeoReportEmail(report, toEmail) {
  const recipient = String(toEmail || transporter.COMPANY_EMAIL || DEFAULT_REPORT_EMAIL).trim();
  const auditRows = (report.siteAudit || [])
    .map(
      (a) =>
        `<tr><td style="padding:6px 10px;border-bottom:1px solid #e2e8f0;">${a.ok ? "✅" : "⚠️"} <strong>${escapeHtml(a.label)}</strong></td><td style="padding:6px 10px;border-bottom:1px solid #e2e8f0;color:#475569;">${escapeHtml(a.detail)}</td></tr>`
    )
    .join("");
  const compRows = (report.competitors || [])
    .map(
      (c) =>
        `<div style="margin:8px 0;padding:10px 12px;background:#f8fafc;border-left:3px solid #4f46e5;border-radius:6px;">
          <strong>${escapeHtml(c.name)}</strong> <span style="color:#64748b;">(${escapeHtml(c.city || "")})</span><br/>
          <span style="font-size:12px;color:#334155;"><b>Strength:</b> ${escapeHtml(c.strength || "")}</span><br/>
          <span style="font-size:12px;color:#15803d;"><b>How to Beat:</b> ${escapeHtml(c.howToBeat || "")}</span>
        </div>`
    )
    .join("");
  const actionList = (report.actionPlan || [])
    .map((x) => `<li style="margin:4px 0;">${escapeHtml(x)}</li>`)
    .join("");
  const kwList = (report.keywordGaps || [])
    .map((k) => `<span style="display:inline-block;margin:2px 4px 2px 0;padding:3px 8px;background:#eef2ff;color:#3730a3;border-radius:999px;font-size:11px;">${escapeHtml(k)}</span>`)
    .join("");

  const html = `
    <div style="font-family:Arial,sans-serif;max-width:660px;margin:0 auto;border:1px solid #e2e8f0;border-radius:14px;overflow:hidden;color:#0f172a;">
      <div style="background:#09090b;color:#fff;padding:24px;">
        <p style="margin:0;font-size:11px;letter-spacing:1.5px;color:#a5b4fc;text-transform:uppercase;">Weekly SEO &amp; Competitor Intelligence Report</p>
        <h1 style="margin:6px 0 4px;font-size:24px;">Digital In App — Score: ${report.score}/100</h1>
        <p style="margin:0;font-size:13px;color:#cbd5e1;">Target Markets: ${escapeHtml((report.targetCities || []).join(" · "))}</p>
      </div>
      <div style="padding:22px;font-size:13px;line-height:1.6;">
        <h3 style="margin:0 0 6px;">Executive Summary</h3>
        <p style="margin:0 0 16px;color:#334155;">${escapeHtml(report.executiveSummary)}</p>

        ${report.autoPublishedBlogSlug ? `<div style="margin-bottom:16px;padding:12px;background:#ecfdf5;border:1px solid #a7f3d0;border-radius:8px;"><strong>📝 Auto-Published SEO Blog:</strong> <a href="https://digitalinapp.in/blog/${escapeHtml(report.autoPublishedBlogSlug)}">${escapeHtml(report.autoPublishedBlogTitle || report.autoPublishedBlogSlug)}</a></div>` : ""}

        <h3 style="margin:16px 0 8px;">1. Technical &amp; AI SEO Audit</h3>
        <table style="width:100%;border-collapse:collapse;font-size:12px;">${auditRows}</table>

        ${compRows ? `<h3 style="margin:20px 0 8px;">2. Competitor Intelligence (Live Google Search)</h3>${compRows}` : ""}

        <h3 style="margin:20px 0 8px;">3. Keyword Gaps to Target Next</h3>
        <div>${kwList}</div>

        <h3 style="margin:20px 0 8px;">4. Priority Action Plan (Next 7 Days)</h3>
        <ol style="margin:0;padding-left:18px;color:#1e293b;">${actionList}</ol>

        <div style="margin-top:24px;text-align:center;">
          <a href="https://digitalinapp.in/admin/seo-automation" style="display:inline-block;background:#4f46e5;color:#fff;padding:11px 22px;border-radius:8px;text-decoration:none;font-weight:bold;">Open Admin SEO Automation →</a>
        </div>
      </div>
    </div>
  `;

  await transporter.sendMail({
    from: transporter.getFrom("Digital In App SEO Automation"),
    to: recipient,
    subject: `Weekly SEO & Competitor Report — Score ${report.score}/100 (Noida NCR & Uttarakhand)`,
    html,
  });
  return recipient;
}

async function executeSeoAutomation({ trigger = "manual", autoPublishBlog = null, sendEmail = true } = {}) {
  const cfg = await getOrCreateConfig();
  const audit = await runLiveSiteAudit(cfg.siteUrl);
  const comp = await runCompetitorResearch(cfg, audit);

  const shouldPublishBlog = autoPublishBlog !== null ? Boolean(autoPublishBlog) : Boolean(cfg.autoPublishBlog);
  let pubBlog = { slug: "", title: "" };
  if (shouldPublishBlog) {
    const gapKw = comp.keywordGaps?.[0] || cfg.targetKeywords?.[0] || "Best IT Company in Noida & Dehradun";
    pubBlog = await autoDraftAndPublishSeoBlog(gapKw, cfg.targetCities || []);
  }

  const report = await SeoReport.create({
    trigger,
    score: audit.score,
    targetCities: cfg.targetCities,
    siteAudit: audit.siteAudit,
    pagesChecked: audit.pagesChecked,
    executiveSummary: comp.executiveSummary,
    competitors: comp.competitors,
    keywordGaps: comp.keywordGaps,
    actionPlan: comp.actionPlan,
    sources: comp.sources,
    autoPublishedBlogSlug: pubBlog.slug,
    autoPublishedBlogTitle: pubBlog.title,
    emailedTo: cfg.reportEmail || DEFAULT_REPORT_EMAIL,
    emailSent: false,
  });

  if (sendEmail) {
    try {
      const emailedTo = await sendSeoReportEmail(report, cfg.reportEmail || DEFAULT_REPORT_EMAIL);
      report.emailSent = true;
      report.emailedTo = emailedTo;
      await report.save();
    } catch (mailErr) {
      console.warn("SEO report saved, email skipped:", mailErr.message);
    }
  }

  cfg.lastRunAt = new Date();
  cfg.nextRunAt = nextWeekDate();
  await cfg.save();

  return report;
}

// Persistent weekly scheduler (checks hourly — zero duplicate sends across restarts!)
let schedulerStarted = false;
function startWeeklySeoScheduler() {
  if (schedulerStarted) return;
  schedulerStarted = true;
  setInterval(async () => {
    try {
      const cfg = await SeoAutomationConfig.findOne({ key: "default" });
      if (!cfg || !cfg.weeklyEnabled) return;
      if (cfg.nextRunAt && Date.now() >= new Date(cfg.nextRunAt).getTime()) {
        await executeSeoAutomation({ trigger: "weekly", sendEmail: true });
        console.log("Weekly SEO automation report completed & emailed.");
      }
    } catch (err) {
      console.warn("Weekly SEO scheduler tick failed:", err.message);
    }
  }, 60 * 60 * 1000).unref();
}

// ===================================================
// ADMIN ENDPOINTS
// ===================================================
router.get("/seo-automation/overview", requireAdmin, async (req, res) => {
  try {
    const [config, reports] = await Promise.all([
      getOrCreateConfig(),
      SeoReport.find().sort({ createdAt: -1 }).limit(15).lean(),
    ]);
    return res.status(200).json({ success: true, config, reports });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

router.put("/seo-automation/config", requireAdmin, async (req, res) => {
  try {
    const body = req.body || {};
    const cfg = await getOrCreateConfig();
    if (typeof body.weeklyEnabled === "boolean") cfg.weeklyEnabled = body.weeklyEnabled;
    if (typeof body.autoPublishBlog === "boolean") cfg.autoPublishBlog = body.autoPublishBlog;
    if (typeof body.reportEmail === "string" && body.reportEmail.includes("@")) {
      cfg.reportEmail = body.reportEmail.trim().toLowerCase();
    }
    if (Array.isArray(body.targetCities)) {
      cfg.targetCities = body.targetCities.map((c) => String(c).trim()).filter(Boolean).slice(0, 15);
    }
    if (Array.isArray(body.targetKeywords)) {
      cfg.targetKeywords = body.targetKeywords.map((k) => String(k).trim()).filter(Boolean).slice(0, 25);
    }
    if (!cfg.nextRunAt) cfg.nextRunAt = nextWeekDate();
    await cfg.save();

    logAudit({
      actor: req.admin.email,
      action: "SEO_AUTOMATION_UPDATED",
      details: `weekly=${cfg.weeklyEnabled}, autoBlog=${cfg.autoPublishBlog}, email=${cfg.reportEmail}`,
      req,
    });

    return res.status(200).json({ success: true, config: cfg });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

router.post("/seo-automation/run", requireAdmin, async (req, res) => {
  try {
    const sendEmail = req.body?.sendEmail !== false;
    const autoPublishBlog = typeof req.body?.autoPublishBlog === "boolean" ? req.body.autoPublishBlog : null;
    const report = await executeSeoAutomation({ trigger: "manual", autoPublishBlog, sendEmail });
    logAudit({
      actor: req.admin.email,
      action: "SEO_AUDIT_RUN",
      details: `score=${report.score}, emailed=${report.emailSent}`,
      req,
    });
    return res.status(200).json({ success: true, report });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

router.post("/seo-automation/reports/:id/send-email", requireAdmin, async (req, res) => {
  try {
    const cfg = await getOrCreateConfig();
    const report = await SeoReport.findById(req.params.id);
    if (!report) return res.status(404).json({ success: false, message: "Report not found." });
    const emailedTo = await sendSeoReportEmail(report, cfg.reportEmail || DEFAULT_REPORT_EMAIL);
    report.emailSent = true;
    report.emailedTo = emailedTo;
    await report.save();
    return res.status(200).json({ success: true, emailedTo });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// Optional external Hostinger Cron webhook (requires CRON_SECRET env var if called externally)
router.post("/seo-automation/cron-trigger", async (req, res) => {
  const secret = process.env.CRON_SECRET || "";
  if (!secret || req.headers["x-cron-secret"] !== secret) {
    return res.status(401).json({ success: false, message: "Unauthorized cron trigger." });
  }
  try {
    const report = await executeSeoAutomation({ trigger: "cron", sendEmail: true });
    return res.status(200).json({ success: true, score: report.score, emailed: report.emailSent });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

router.startWeeklySeoScheduler = startWeeklySeoScheduler;
module.exports = router;
