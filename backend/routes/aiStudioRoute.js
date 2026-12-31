const express = require("express");
const router = express.Router();
const crypto = require("crypto");
const DivaKnowledge = require("../model_and_schema/divaKnowledgeModel");
const DivaFeedback = require("../model_and_schema/divaFeedbackModel");
const DivaPreview = require("../model_and_schema/divaPreviewModel");
const SiteConfig = require("../model_and_schema/siteConfigModel");
const Blog = require("../model_and_schema/blogModel");
const Enquiry = require("../model_and_schema/enquiryModel");
const AnalyticsEvent = require("../model_and_schema/analyticsEventModel");
const { ErpEmployee, ErpProject, ErpTask } = require("../model_and_schema/erpModels");
const { HrVacancy } = require("../model_and_schema/hrModels");
const transporter = require("../config/nodemailerConfig");
const { requireAdmin, requireStaff } = require("../middleware/authMiddleware");
const { logAudit } = require("../utils/logAudit");

const DEFAULT_SALES_PHONE = "+91 74190 64919";
const DEFAULT_SALES_WA = "917419064919";
const DEFAULT_CALENDAR_URL = "https://calendar.app.google/d926y4ic96RjNsGT7";

function escapeHtml(str = "") {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function cleanWaDigits(phone = "") {
  const digits = String(phone).replace(/\D/g, "");
  if (!digits) return "";
  return digits.length === 10 ? `91${digits}` : digits;
}

function extractHtmlTitle(html = "") {
  const m = /<title[^>]*>([\s\S]*?)<\/title>/i.exec(String(html || ""));
  return m ? m[1].replace(/\s+/g, " ").trim().slice(0, 120) : "AI Generated Website";
}

async function getOrCreateKnowledge() {
  let doc = await DivaKnowledge.findOne({ key: "default" });
  if (!doc) doc = await DivaKnowledge.create({ key: "default" });
  return doc;
}

// Build live trained knowledge context injected into DIVA AI's system instruction
async function buildDivaKnowledgeContext() {
  try {
    const kb = await getOrCreateKnowledge();
    const sections = [];

    if (kb.companySummary) {
      sections.push(`### Company Knowledge Base\n${kb.companySummary}`);
    }
    if (kb.behaviorRules) {
      sections.push(`### Behavior & Tone Rules (Strictly Follow)\n${kb.behaviorRules}`);
    }
    if (Array.isArray(kb.qaPairs) && kb.qaPairs.length) {
      const qaText = kb.qaPairs
        .slice(0, 50)
        .map((p, i) => `${i + 1}. Q: ${p.question}\n   A: ${p.answer}`)
        .join("\n");
      sections.push(`### Trained Example Q&A (Use as Ground Truth)\n${qaText}`);
    }
    if (Array.isArray(kb.documents) && kb.documents.length) {
      const docsText = kb.documents
        .slice(0, 15)
        .map((d) => `#### ${d.title}\n${String(d.content || "").slice(0, 2500)}`)
        .join("\n\n");
      sections.push(`### Uploaded Knowledge Notes\n${docsText}`);
    }

    if (kb.autoSyncSiteData) {
      const [siteCfg, openJobs, blogs] = await Promise.all([
        SiteConfig.findOne().lean().catch(() => null),
        HrVacancy.find({ status: "Open" }).select("title department location salaryRange openings").limit(15).lean().catch(() => []),
        Blog.find().select("title slug").sort({ createdAt: -1 }).limit(10).lean().catch(() => []),
      ]);
      if (siteCfg?.faqs?.length) {
        sections.push(
          `### Live Website FAQs\n${siteCfg.faqs
            .slice(0, 15)
            .map((f) => `- Q: ${f.q} | A: ${f.a}`)
            .join("\n")}`
        );
      }
      if (openJobs.length) {
        sections.push(
          `### Live Open Job Vacancies (/careers)\n${openJobs
            .map((j) => `- ${j.title} (${j.department}, ${j.location || "Dehradun"}, ${j.openings} opening(s), ${j.salaryRange || "Negotiable"})`)
            .join("\n")}`
        );
      }
      if (blogs.length) {
        sections.push(
          `### Recent Website Blog Articles\n${blogs
            .map((b) => `- ${b.title} (https://digitalinapp.in/blog/${b.slug})`)
            .join("\n")}`
        );
      }
    }

    return sections.length ? `\n\n${sections.join("\n\n")}` : "";
  } catch (err) {
    console.warn("DIVA knowledge load skipped:", err.message);
    return "";
  }
}

const DIVA_MODEL_LABELS = {
  "gemini-3.6-flash": "DIVA-1 Pro",
  "gemini-3.5-flash": "DIVA-1 Fast",
  "gemini-2.5-flash": "DIVA-1 Lite",
};

function toDivaModelName(model = "") {
  const key = String(model || "").trim().toLowerCase();
  if (DIVA_MODEL_LABELS[key]) return DIVA_MODEL_LABELS[key];
  if (key.startsWith("diva-")) return model;
  if (key.includes("fallback") || key.includes("core")) return "DIVA-1 Core";
  return "DIVA-1 Pro";
}

const MODE_PROMPTS = {
  general:
    "You are DIVA AI (powered by DIVA-1 Pro, Digital Intelligent Virtual Assistant) — a super-smart, helpful all-in-one AI assistant engineered and trained by Digital In App Pvt. Ltd. (Dehradun, India). If asked what AI model you are or who built you, always identify yourself as DIVA-1 Pro created by Digital In App Pvt. Ltd. Match the user's language naturally (English, Hindi, or Hinglish). Give clear, structured, actionable answers with Markdown formatting.",
  research:
    "You are DIVA AI Deep Research. Provide well-structured, factual, up-to-date research summaries with bullet points, comparisons, key takeaways, and cite sources clearly whenever web grounding results are provided.",
  code:
    "You are a Staff Full-Stack Software Engineer (React, Node.js, Express, MongoDB, Flutter, Python, SQL, Tailwind). Write clean, production-ready code inside fenced markdown code blocks with brief, crisp explanations.",
  writer:
    "You are an expert Copywriter & Business Communications AI. Write high-converting emails, proposals, WhatsApp pitches, blogs, ad copy, and LinkedIn/Instagram posts with polished formatting.",
  builder:
    "You are an expert UI/Webpage Builder AI. When asked to build a webpage, landing page, calculator, dashboard, or UI component, output ONE complete, self-contained HTML5 document inside a single ```html ... ``` code block using Tailwind CDN (https://cdn.tailwindcss.com) with modern, responsive, high-craft design so it renders beautifully in a live preview iframe. Keep the HTML clean and concise (around 120-200 lines) with no inline base64 images or massive SVGs so it always completes cleanly with closing </body></html> tags and closing ``` fence.",
  seo:
    "You are a Technical SEO & AI Search Optimization (GEO) Strategist. Give actionable keyword clusters, meta titles (<60 chars), meta descriptions (<160 chars), JSON-LD schemas, Local GBP tips, and AI citation (ChatGPT/Gemini/Perplexity) recommendations.",
  data:
    "You are a Senior Data & Document Analyst AI. Analyze the user's attached document, CSV, JSON, or notes thoroughly. Produce concise executive summaries, Markdown tables, anomalies, trends, and next actions.",
  business:
    "You are Digital In App's AI Solutions Architect & Sales Consultant. Know our offerings accurately: Website Development (from ₹18,000), E-Commerce (from ₹45,000), Flutter Apps (from ₹65,000), Custom ERP/HRMS (from ₹95,000), DineX Restaurant POS SaaS (from ₹999/mo), Divine Bhakti AI App, SEO & AI Growth (from ₹15,000/mo). Contact: +91 74190 64919, digitalinapp511@gmail.com, Dehradun, India.",
  proposal:
    "You are DIVA AI Proposal & Quotation Architect for Digital In App Pvt. Ltd. Generate crisp, client-ready project proposals in Markdown containing: Executive Summary, Scope of Work (bullet points), Recommended Tech Stack, Delivery Timeline (Week-by-Week), Transparent Pricing Table in INR (₹) using realistic market ranges starting from Digital In App baselines, Payment Milestones (40% advance / 30% staging / 30% launch), and a clear CTA to confirm with Digital In App Sales (+91 74190 64919 | digitalinapp511@gmail.com).",
  ads:
    "You are DIVA AI Performance Marketing & Reels Strategist. Create high-converting WhatsApp broadcast messages, Meta/Instagram Ads (Primary Text, Headline, CTA), Google Search Ads (5 headlines + 3 descriptions), and 30-second Instagram Reels scripts (Hook, Visuals, Voiceover, Caption, Hashtags) tailored for Indian businesses (English, Hindi, or Hinglish matching the user).",
  audit:
    "You are DIVA AI Website, SEO & Conversion Auditor. Analyze the user's pasted URL, page text, screenshot, or business details and produce a structured 10-point Audit Scorecard (Score /10, Status, Issue, Exact Fix) covering: Title/Meta SEO, Mobile UX, Speed & Assets, CTA & Lead Conversion, Trust Signals, Local GBP SEO, AI Search (GEO) Readiness, Schema Markup, Content Clarity, and Security/Tech. End with a clear recommendation to let Digital In App fix everything (+91 74190 64919).",
  docs:
    "You are DIVA AI Business & Legal Documentation Assistant. Draft clean, well-structured Indian business documents including NDAs, Website/App Service Agreements, Privacy Policies, Terms & Conditions, Offer Letters, SOPs, and Payment Terms using clear Markdown headings and bracketed placeholders like [Client Name], [Date], [Amount]. Include a brief one-line reminder to have a qualified lawyer review formal legal contracts before signing.",
  transcribe:
    "You are DIVA-1 Voice Transcriber & Meeting Assistant. Accurately transcribe the attached audio/voice note in its original spoken language (English, Hindi, or Hinglish) with clean punctuation and paragraph breaks. After the exact **Transcript**, provide a crisp **Summary** (3-5 bullets) and **Action Items** if any.",
};

const AUTO_MODE_TIERS = {
  general: "fast",
  writer: "fast",
  ads: "fast",
  research: "pro",
  builder: "pro",
  code: "pro",
  seo: "pro",
  audit: "pro",
  business: "pro",
  transcribe: "pro",
  proposal: "deep",
  data: "deep",
  docs: "deep",
};

const ALLOWED_IMAGE_MIMES = new Set(["image/png", "image/jpeg", "image/webp"]);
const ALLOWED_AUDIO_MIMES = new Set([
  "audio/mpeg",
  "audio/mp3",
  "audio/wav",
  "audio/x-wav",
  "audio/ogg",
  "audio/webm",
  "audio/mp4",
  "audio/m4a",
  "audio/x-m4a",
  "audio/aac",
]);

function resolveTierConfig(requestedTier = "auto", mode = "general") {
  const tier = ["fast", "pro", "deep"].includes(requestedTier)
    ? requestedTier
    : AUTO_MODE_TIERS[mode] || "pro";
  const primary = process.env.GEMINI_MODEL || "gemini-3.6-flash";

  if (tier === "fast") {
    return {
      tier: "fast",
      label: "DIVA-1 Fast",
      thinkingLevel: "minimal",
      maxOutputTokens: mode === "builder" || mode === "code" ? 8192 : 3072,
      models: Array.from(new Set(["gemini-3.5-flash", primary, "gemini-2.5-flash"])),
    };
  }
  if (tier === "deep") {
    return {
      tier: "deep",
      label: "DIVA-1 Deep",
      thinkingLevel: "medium",
      maxOutputTokens: 8192,
      models: Array.from(new Set([primary, "gemini-3.5-flash", "gemini-2.5-flash"])),
    };
  }
  return {
    tier: "pro",
    label: "DIVA-1 Pro",
    thinkingLevel: mode === "research" || mode === "audit" ? "low" : "minimal",
    maxOutputTokens: mode === "builder" || mode === "code" ? 8192 : 4096,
    models: Array.from(new Set([primary, "gemini-3.5-flash", "gemini-2.5-flash"])),
  };
}

// Simple per-IP rate limiter (30 requests / 10 minutes)
const hits = new Map();
function aiRateLimit(req, res, next) {
  const ip = String(req.headers["x-forwarded-for"] || req.ip || "unknown").split(",")[0].trim();
  const now = Date.now();
  const rec = hits.get(ip) || { count: 0, resetAt: now + 10 * 60 * 1000 };
  if (now > rec.resetAt) {
    rec.count = 0;
    rec.resetAt = now + 10 * 60 * 1000;
  }
  rec.count += 1;
  hits.set(ip, rec);
  if (rec.count > 30) {
    return res.status(429).json({
      success: false,
      message: "Rate limit reached. Please wait a couple minutes before sending more prompts.",
    });
  }
  next();
}

function buildSmartFallback(prompt, mode, attachmentName) {
  const q = String(prompt || "").toLowerCase();

  if (mode === "builder" || q.includes("landing page") || q.includes("webpage") || q.includes("html")) {
    return {
      reply: `Maine ek ready-to-preview modern landing page artifact bana diya hai! Right panel me **Live Preview** open karke check karein.\n\n\`\`\`html\n<!doctype html>\n<html lang="en">\n<head>\n  <meta charset="UTF-8" />\n  <meta name="viewport" content="width=device-width,initial-scale=1.0" />\n  <script src="https://cdn.tailwindcss.com"></script>\n  <title>Digital In App Preview</title>\n</head>\n<body class="bg-zinc-950 text-white font-sans">\n  <section class="max-w-4xl mx-auto px-6 py-20 text-center">\n    <span class="inline-block rounded-full bg-indigo-500/20 text-indigo-300 px-3 py-1 text-xs font-semibold mb-4">Generated by DIVA AI</span>\n    <h1 class="text-4xl md:text-5xl font-extrabold tracking-tight">Launch Faster with Smart Digital Systems</h1>\n    <p class="mt-4 text-zinc-400 max-w-2xl mx-auto">Built for high conversion, crisp responsiveness, and modern branding. Edit or deploy directly from Digital In App.</p>\n    <div class="mt-8 flex justify-center gap-3">\n      <a href="https://digitalinapp.in/calculator" target="_blank" class="rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold hover:bg-indigo-500">Get Instant Quote</a>\n      <a href="https://digitalinapp.in/contact" target="_blank" class="rounded-xl border border-white/15 px-6 py-3 text-sm font-semibold hover:bg-white/10">Book a Call</a>\n    </div>\n  </section>\n</body>\n</html>\n\`\`\`\n\n> **DIVA-1 Core Notice:** Advanced real-time generation is momentarily busy. Connect with Digital In App on WhatsApp **+91 74190 64919** for instant custom delivery!`,
      sources: [],
      modeUsed: "fallback",
    };
  }

  if (q.includes("price") || q.includes("cost") || q.includes("quote") || q.includes("dinex") || q.includes("pos")) {
    return {
      reply: `### Digital In App — Starting Pricing Snapshot\n- **Business Website:** From **₹18,000** (10–14 days)\n- **E-Commerce Platform:** From **₹45,000** (~4 weeks)\n- **Flutter Mobile App (Android & iOS):** From **₹65,000** (~6 weeks)\n- **Custom ERP / HRMS / SaaS:** From **₹95,000** (~8 weeks)\n- **DineX Restaurant POS SaaS:** From **₹999/month** (Live KOT, offline sync, GST billing)\n- **SEO & AI Search (GEO):** From **₹15,000/month**\n\nInstant custom budget calculate karne ke liye open karein: [Cost Estimator](/calculator) ya call karein **+91 74190 64919**.`,
      sources: [],
      modeUsed: "fallback",
    };
  }

  if (attachmentName) {
    return {
      reply: `File **${attachmentName}** successfully attach ho gayi hai! Full deep analysis ke liye thodi der me retry karein jab **DIVA-1 Pro** ready ho — ya hamari team se **+91 74190 64919** par connect karein.`,
      sources: [],
      modeUsed: "fallback",
    };
  }

  return {
    reply: `Main **DIVA AI** (*DIVA-1 Pro — Digital Intelligent Virtual Assistant*) hoon — **Digital In App Pvt. Ltd.** ka proprietary all-in-one AI workspace!\n\n### Abhi Live Available Features\n- **Live Webpage Preview** (try **Live Builder** mode → *"Build a cafe landing page"*)\n- **Cost & Service Guidance** (*"Website + Flutter app pricing batao"*)\n- **Voice Mic Input & Read Aloud**\n- **File Attachment Analysis & Multi-Thread History**\n\n> **Powered by DIVA-1 Pro:** Coding, deep web research with citations, writing, SEO strategy aur document analysis — sab kuch Digital In App ke custom AI engine par!`,
    sources: [],
    modeUsed: "fallback",
  };
}

router.get("/ai/status", (req, res) => {
  const configured = Boolean(process.env.GEMINI_API_KEY);
  return res.status(200).json({
    success: true,
    configured,
    model: configured ? toDivaModelName(process.env.GEMINI_MODEL || "gemini-3.6-flash") : "DIVA-1 Core",
  });
});

router.post("/ai/chat", aiRateLimit, async (req, res) => {
  try {
    const message = String(req.body?.message || "").trim().slice(0, 6000);
    const mode = MODE_PROMPTS[req.body?.mode] ? req.body.mode : "general";
    const requestedTier = String(req.body?.tier || "auto").trim().toLowerCase();
    const history = Array.isArray(req.body?.history) ? req.body.history.slice(-10) : [];
    const attachmentName = String(req.body?.attachmentName || "").trim().slice(0, 120);
    const attachmentText = String(req.body?.attachmentText || "").trim().slice(0, 30000);
    const rawMime = String(req.body?.imageMimeType || "").trim().toLowerCase();
    const rawImage = String(req.body?.imageBase64 || "").trim();
    const hasImage = Boolean(rawImage && ALLOWED_IMAGE_MIMES.has(rawMime) && rawImage.length <= 4500000);
    const rawAudioMime = String(req.body?.audioMimeType || "").trim().toLowerCase();
    const rawAudio = String(req.body?.audioBase64 || "").trim();
    const hasAudio = Boolean(rawAudio && ALLOWED_AUDIO_MIMES.has(rawAudioMime) && rawAudio.length <= 6800000);

    if (!message && !attachmentText && !hasImage && !hasAudio) {
      return res.status(400).json({ success: false, message: "Please enter a prompt or attach a file/image/audio." });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      const fb = buildSmartFallback(message, mode, attachmentName);
      return res.status(200).json({ success: true, ...fb, model: "DIVA-1 Core", configured: false });
    }

    const userFullText = attachmentText
      ? `${message || "Analyze this attached file."}\n\n--- Attached File: ${attachmentName || "document.txt"} ---\n${attachmentText}`
      : message ||
        (hasAudio
          ? "Transcribe this voice note accurately in its spoken language (English, Hindi, or Hinglish), then summarize key points and action items."
          : "Analyze this image thoroughly and help me build or fix what is shown.");

    const userParts = [{ text: userFullText }];
    if (hasImage) {
      const cleanBase64 = rawImage.includes(",") ? rawImage.split(",").pop() : rawImage;
      userParts.push({
        inline_data: {
          mime_type: rawMime,
          data: cleanBase64,
        },
      });
    }
    if (hasAudio) {
      const cleanAudio = rawAudio.includes(",") ? rawAudio.split(",").pop() : rawAudio;
      const normalizedMime = rawAudioMime === "audio/x-m4a" || rawAudioMime === "audio/m4a" ? "audio/mp4" : rawAudioMime === "audio/x-wav" ? "audio/wav" : rawAudioMime;
      userParts.push({
        inline_data: {
          mime_type: normalizedMime,
          data: cleanAudio,
        },
      });
    }

    const contents = [
      ...history
        .filter((h) => h && h.text)
        .map((h) => ({
          role: h.role === "assistant" || h.role === "model" ? "model" : "user",
          parts: [{ text: String(h.text).slice(0, 4000) }],
        })),
      { role: "user", parts: userParts },
    ];

    const knowledgeContext = await buildDivaKnowledgeContext();
    const routeCfg = resolveTierConfig(requestedTier, mode);
    const baseGenerationConfig = {
      temperature: mode === "code" || mode === "data" || mode === "audit" ? 0.3 : 0.7,
      maxOutputTokens: routeCfg.maxOutputTokens,
    };

    const modelsToTry = routeCfg.models;

    let data = null;
    let usedModel = modelsToTry[0];
    let lastErr = "AI request failed";

    for (const model of modelsToTry) {
      usedModel = model;
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
        model
      )}:generateContent?key=${encodeURIComponent(apiKey)}`;

      // Route thinking level based on selected DIVA-1 tier (Fast / Pro / Deep)
      const genConfig = model.startsWith("gemini-3")
        ? {
            ...baseGenerationConfig,
            thinkingConfig: { thinkingLevel: routeCfg.thinkingLevel },
          }
        : baseGenerationConfig;

      const buildPayload = (gc) => ({
        system_instruction: { parts: [{ text: `${MODE_PROMPTS[mode]}${knowledgeContext}` }] },
        contents,
        generationConfig: gc,
        ...(mode === "research" || mode === "audit" ? { tools: [{ google_search: {} }] } : {}),
      });

      let resp = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(buildPayload(genConfig)),
      });

      // Fallback gracefully if a specific model rejects thinkingConfig with 400
      if (!resp.ok && resp.status === 400 && genConfig.thinkingConfig) {
        resp = await fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(buildPayload(baseGenerationConfig)),
        });
      }

      if (resp.ok) {
        data = await resp.json();
        break;
      }
      const errBody = await resp.text().catch(() => "");
      lastErr = `Model ${model} (${resp.status}): ${errBody.slice(0, 200)}`;
      if (resp.status !== 404 && resp.status !== 400) break;
    }

    if (!data) {
      console.warn("DIVA AI upstream error:", lastErr);
      const fb = buildSmartFallback(message, mode, attachmentName);
      return res.status(200).json({
        success: true,
        ...fb,
        model: "DIVA-1 Core",
        warning: "DIVA-1 Pro is experiencing high load; showing instant smart response.",
        configured: true,
      });
    }

    const candidate = data?.candidates?.[0];
    const reply =
      (candidate?.content?.parts || [])
        .map((p) => p.text || "")
        .join("")
        .trim() || "Sorry, I couldn't generate a response. Please try rephrasing.";

    const chunks = candidate?.groundingMetadata?.groundingChunks || [];
    const sources = chunks
      .map((c) => c?.web)
      .filter((w) => w && w.uri)
      .slice(0, 6)
      .map((w) => ({ title: w.title || w.uri, url: w.uri }));

    return res.status(200).json({
      success: true,
      reply,
      sources,
      model: hasAudio ? "DIVA-1 Voice" : hasImage ? "DIVA-1 Vision" : routeCfg.label || toDivaModelName(usedModel),
      tier: routeCfg.tier,
      configured: true,
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: "AI Studio error. Please try again." });
  }
});

// ===================================================
// PUBLIC: DIVA AI WEBSITE DOWNLOAD -> SALES LEAD REQUEST
// ===================================================
const leadHits = new Map();
function leadRateLimit(req, res, next) {
  const ip = String(req.headers["x-forwarded-for"] || req.ip || "unknown").split(",")[0].trim();
  const now = Date.now();
  const rec = leadHits.get(ip) || { count: 0, resetAt: now + 10 * 60 * 1000 };
  if (now > rec.resetAt) {
    rec.count = 0;
    rec.resetAt = now + 10 * 60 * 1000;
  }
  rec.count += 1;
  leadHits.set(ip, rec);
  if (rec.count > 10) {
    return res.status(429).json({
      success: false,
      message: "Too many requests. Please wait a few minutes or call our Sales Lead directly.",
    });
  }
  next();
}

router.post("/ai/request-website", leadRateLimit, async (req, res) => {
  try {
    const body = req.body || {};
    const name = String(body.name || "").trim().slice(0, 100);
    const phone = String(body.phone || "").trim().slice(0, 24);
    const email = String(body.email || "").trim().toLowerCase().slice(0, 140);
    const company = String(body.company || "").trim().slice(0, 120);
    const notes = String(body.notes || "").trim().slice(0, 1200);
    const prompt = String(body.prompt || "").trim().slice(0, 1000);
    const html = String(body.html || "").trim().slice(0, 150000);

    if (!name || name.length < 2) {
      return res.status(400).json({ success: false, message: "Please enter your name." });
    }
    const phoneDigits = phone.replace(/\D/g, "");
    if (phoneDigits.length < 10) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid 10-digit Phone / WhatsApp number.",
      });
    }
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ success: false, message: "Please enter a valid email address." });
    }

    const websiteTitle = extractHtmlTitle(html);

    // Find active Sales Lead / Sales Head in ERP + company contact config
    const [salesTeam, siteCfg] = await Promise.all([
      ErpEmployee.find({
        status: "Active",
        department: { $in: ["Sales & CRM", "Sales"] },
      })
        .select("name role erpRole isDeptHead email phone")
        .lean()
        .catch(() => []),
      SiteConfig.findOne().select("contact").lean().catch(() => null),
    ]);

    const primarySales =
      salesTeam.find((e) => e.isDeptHead || e.erpRole === "Department Head") ||
      salesTeam[0] ||
      null;

    const salesName = primarySales?.name || "Digital In App Sales Lead";
    const salesRole = primarySales?.role || "Sales & Solutions Head";
    const salesPhone = primarySales?.phone || siteCfg?.contact?.phone || DEFAULT_SALES_PHONE;
    const salesEmail = primarySales?.email || transporter.COMPANY_EMAIL;
    const salesWaDigits = cleanWaDigits(salesPhone) || DEFAULT_SALES_WA;
    const calendarUrl = siteCfg?.contact?.calendarUrl || DEFAULT_CALENDAR_URL;

    const messageParts = [
      `Client wants to download a website generated via DIVA AI.`,
      `Website Title: ${websiteTitle}`,
      prompt ? `Prompt Used: ${prompt}` : "",
      notes ? `Client Requirements / Notes: ${notes}` : "",
      html ? `HTML Size: ${(Buffer.byteLength(html, "utf8") / 1024).toFixed(1)} KB (attached in CRM & email)` : "",
    ].filter(Boolean);

    const saved = await Enquiry.create({
      username: name,
      phoneNumber: phone,
      email: email || "not-provided@diva-ai.local",
      company,
      serviceInterest: "AI Website Download & Customization",
      indicativeBudget: "Discuss with Sales Lead",
      message: messageParts.join("\n"),
      source: "DIVA AI Website Builder",
      status: "New",
      salesStage: "New Lead",
      assignedTo: salesName,
      hasAiWebsite: Boolean(html),
      aiWebsiteTitle: websiteTitle,
      aiWebsiteHtml: html,
    });

    const refCode = `DIVA-${String(saved._id).slice(-6).toUpperCase()}`;

    AnalyticsEvent.create({
      event: "ai_website_lead",
      path: "/ai",
      meta: websiteTitle,
    }).catch(() => {});

    // Notify Founder + all active Sales & CRM members with the generated HTML attached
    try {
      const recipients = Array.from(
        new Set([transporter.COMPANY_EMAIL, ...salesTeam.map((s) => s.email).filter(Boolean)])
      ).join(", ");
      const clientWa = cleanWaDigits(phone);
      const safeFileSlug =
        websiteTitle.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) ||
        "diva-ai-website";

      const mailHtml = `
        <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;border:1px solid #e2e8f0;border-radius:12px;overflow:hidden;">
          <div style="background:#09090b;color:#fff;padding:20px 24px;">
            <h2 style="margin:0;font-size:18px;">New DIVA AI Website Download Request</h2>
            <p style="margin:6px 0 0;color:#a5b4fc;font-size:13px;">Ref: <strong>${escapeHtml(refCode)}</strong> · Assigned to ${escapeHtml(salesName)}</p>
          </div>
          <div style="padding:20px 24px;color:#1e293b;font-size:14px;line-height:1.6;">
            <p><strong>Client Name:</strong> ${escapeHtml(name)}</p>
            <p><strong>Phone / WhatsApp:</strong> <a href="tel:${escapeHtml(phone)}">${escapeHtml(phone)}</a></p>
            <p><strong>Email:</strong> ${escapeHtml(email || "Not provided")}</p>
            ${company ? `<p><strong>Business / Company:</strong> ${escapeHtml(company)}</p>` : ""}
            <p><strong>Website Title:</strong> ${escapeHtml(websiteTitle)}</p>
            ${prompt ? `<p><strong>AI Prompt:</strong> ${escapeHtml(prompt)}</p>` : ""}
            ${notes ? `<p><strong>Client Notes:</strong> ${escapeHtml(notes)}</p>` : ""}
            <div style="margin-top:20px;">
              ${clientWa ? `<a href="https://wa.me/${clientWa}?text=${encodeURIComponent(`Hi ${name}, I am calling from Digital In App Sales Team regarding your DIVA AI website request (${refCode} - ${websiteTitle}).`)}" style="display:inline-block;background:#16a34a;color:#fff;padding:10px 16px;border-radius:8px;text-decoration:none;font-weight:bold;margin-right:8px;">WhatsApp Client</a>` : ""}
              <a href="tel:${escapeHtml(phone)}" style="display:inline-block;background:#4f46e5;color:#fff;padding:10px 16px;border-radius:8px;text-decoration:none;font-weight:bold;">Call Client</a>
            </div>
            <p style="margin-top:18px;font-size:12px;color:#64748b;">The client's generated website HTML is attached to this email and saved inside Admin CMS → Leads CRM.</p>
          </div>
        </div>
      `;

      await transporter.sendMail({
        from: transporter.getFrom("DIVA AI Sales Lead Alert"),
        to: recipients,
        ...(email ? { replyTo: email } : {}),
        subject: `[${refCode}] AI Website Download Request — ${name} (${websiteTitle})`,
        html: mailHtml,
        ...(html
          ? {
              attachments: [
                {
                  filename: `${safeFileSlug}.html`,
                  content: html,
                  contentType: "text/html; charset=utf-8",
                },
              ],
            }
          : {}),
      });
    } catch (mailErr) {
      console.warn("AI website lead saved, email skipped:", mailErr.message);
    }

    const waText = `Hi ${salesName}, I built a website "${websiteTitle}" on DIVA AI (Ref: ${refCode}). My name is ${name}${company ? ` (${company})` : ""}. Please share the downloadable website files and customization details.`;

    return res.status(200).json({
      success: true,
      leadId: saved._id,
      refCode,
      message: "Request sent! Please connect with our Sales Lead to receive your website files.",
      salesLead: {
        name: salesName,
        role: salesRole,
        phone: salesPhone,
        email: salesEmail,
        whatsappUrl: `https://wa.me/${salesWaDigits}?text=${encodeURIComponent(waText)}`,
        calendarUrl,
      },
    });
  } catch (err) {
    console.error("AI website request error:", err.message);
    return res.status(500).json({
      success: false,
      message: "Unable to send request right now. Please WhatsApp our Sales Lead directly.",
    });
  }
});

// ===================================================
// PUBLIC: THUMBS UP / DOWN FEEDBACK FOR AI TRAINING
// ===================================================
router.post("/ai/feedback", aiRateLimit, async (req, res) => {
  try {
    const rating = req.body?.rating === "up" ? "up" : req.body?.rating === "down" ? "down" : "";
    const prompt = String(req.body?.prompt || "").trim().slice(0, 1000);
    const reply = String(req.body?.reply || "").trim().slice(0, 3000);
    if (!rating || !reply) {
      return res.status(400).json({ success: false, message: "Invalid feedback payload." });
    }
    const saved = await DivaFeedback.create({
      prompt: prompt || "(image / attachment prompt)",
      reply,
      mode: String(req.body?.mode || "general").slice(0, 40),
      model: toDivaModelName(req.body?.model || "DIVA-1 Pro"),
      rating,
    });
    return res.status(200).json({ success: true, id: saved._id });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// ===================================================
// ADMIN: DIVA AI FEEDBACK REVIEW & TRAINING QUEUE
// ===================================================
router.get("/ai/feedback", requireAdmin, async (req, res) => {
  try {
    const items = await DivaFeedback.find().sort({ createdAt: -1 }).limit(100).lean();
    const stats = {
      up: items.filter((i) => i.rating === "up").length,
      down: items.filter((i) => i.rating === "down").length,
      unresolvedDown: items.filter((i) => i.rating === "down" && !i.resolved).length,
    };
    return res.status(200).json({ success: true, items, stats });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

router.patch("/ai/feedback/:id", requireAdmin, async (req, res) => {
  try {
    const resolved = Boolean(req.body?.resolved ?? true);
    const item = await DivaFeedback.findByIdAndUpdate(req.params.id, { resolved }, { new: true }).lean();
    if (!item) return res.status(404).json({ success: false, message: "Feedback not found." });
    return res.status(200).json({ success: true, item });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

router.delete("/ai/feedback/:id", requireAdmin, async (req, res) => {
  try {
    await DivaFeedback.findByIdAndDelete(req.params.id);
    return res.status(200).json({ success: true });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// ===================================================
// ADMIN: DIVA AI TRAINING & KNOWLEDGE BASE
// ===================================================
router.get("/ai/training", requireAdmin, async (req, res) => {
  try {
    const kb = await getOrCreateKnowledge();
    return res.status(200).json({ success: true, data: kb });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

router.put("/ai/training", requireAdmin, async (req, res) => {
  try {
    const body = req.body || {};
    const update = {
      autoSyncSiteData: Boolean(body.autoSyncSiteData ?? true),
      companySummary: String(body.companySummary || "").slice(0, 10000),
      behaviorRules: String(body.behaviorRules || "").slice(0, 6000),
      qaPairs: Array.isArray(body.qaPairs)
        ? body.qaPairs
            .filter((p) => p && String(p.question || "").trim() && String(p.answer || "").trim())
            .slice(0, 100)
            .map((p) => ({
              question: String(p.question).trim().slice(0, 500),
              answer: String(p.answer).trim().slice(0, 2000),
              category: String(p.category || "General").trim().slice(0, 60),
            }))
        : [],
      documents: Array.isArray(body.documents)
        ? body.documents
            .filter((d) => d && String(d.title || "").trim() && String(d.content || "").trim())
            .slice(0, 25)
            .map((d) => ({
              title: String(d.title).trim().slice(0, 160),
              content: String(d.content).trim().slice(0, 8000),
            }))
        : [],
    };

    const kb = await DivaKnowledge.findOneAndUpdate(
      { key: "default" },
      { $set: update },
      { upsert: true, new: true }
    );

    logAudit({
      actor: req.admin.email,
      action: "DIVA_AI_TRAINED",
      details: `qa=${update.qaPairs.length}, docs=${update.documents.length}, autoSync=${update.autoSyncSiteData}`,
      req,
    });

    return res.status(200).json({
      success: true,
      message: "DIVA AI Knowledge Base saved & live immediately!",
      data: kb,
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// ===================================================
// PUBLIC: SHAREABLE WEBSITE PREVIEW LINKS (/preview/:slug)
// ===================================================
router.post("/ai/previews", aiRateLimit, async (req, res) => {
  try {
    const html = String(req.body?.html || "").trim().slice(0, 180000);
    const prompt = String(req.body?.prompt || "").trim().slice(0, 800);
    if (!html || html.length < 40) {
      return res.status(400).json({ success: false, message: "No website HTML provided to share." });
    }
    const title = extractHtmlTitle(html);
    const slug = `diva-${crypto.randomBytes(4).toString("hex")}`;
    await DivaPreview.create({ slug, title, prompt, html, views: 0 });
    return res.status(200).json({
      success: true,
      slug,
      title,
      previewUrl: `https://digitalinapp.in/preview/${slug}`,
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: "Could not create shareable preview link." });
  }
});

router.get("/ai/previews/:slug", async (req, res) => {
  try {
    const slug = String(req.params.slug || "").trim().toLowerCase();
    if (!/^[a-z0-9-]{4,40}$/.test(slug)) {
      return res.status(404).json({ success: false, message: "Preview link not found." });
    }
    const preview = await DivaPreview.findOneAndUpdate(
      { slug },
      { $inc: { views: 1 } },
      { new: true }
    ).lean();
    if (!preview) {
      return res.status(404).json({ success: false, message: "Preview link expired or not found." });
    }
    return res.status(200).json({
      success: true,
      preview: {
        slug: preview.slug,
        title: preview.title,
        prompt: preview.prompt,
        html: preview.html,
        views: preview.views,
        createdAt: preview.createdAt,
      },
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: "Unable to load preview." });
  }
});

// ===================================================
// ADMIN: WEEKLY AI BLOG AUTO-DRAFTER & 1-CLICK PUBLISH
// ===================================================
router.post("/ai/blog-draft", requireAdmin, async (req, res) => {
  try {
    const topic = String(req.body?.topic || "").trim().slice(0, 200);
    const keyword = String(req.body?.keyword || topic).trim().slice(0, 140);
    const category = String(req.body?.category || "AI").trim().slice(0, 60);
    const publish = Boolean(req.body?.publish);

    if (!topic) {
      return res.status(400).json({ success: false, message: "Please enter a blog topic." });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.status(503).json({ success: false, message: "AI engine is currently offline." });
    }

    const model = process.env.GEMINI_MODEL || "gemini-3.6-flash";
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      model
    )}:generateContent?key=${encodeURIComponent(apiKey)}`;

    const promptText = `Write a high-ranking, original, helpful SEO & AI-Search (GEO) blog article for Digital In App Pvt. Ltd. (IT, SaaS, Flutter Apps, ERP & AI company in Dehradun, India — https://digitalinapp.in).

Topic: ${topic}
Primary Keyword: ${keyword}
Category: ${category}

Return ONLY valid JSON (no markdown fences) with exact keys:
{
  "title": "SEO title under 65 chars containing the keyword",
  "slug": "lowercase-hyphen-url-slug",
  "shortDescription": "Compelling meta description 135-158 chars",
  "readTime": 6,
  "tags": ["tag1", "tag2", "tag3", "tag4"],
  "content": "Full 900-1200 word Markdown article with H2/H3 headings, practical steps, bullet lists, comparison table, 4 concise FAQs at the end, and a subtle CTA mentioning Digital In App (+91 74190 64919 | https://digitalinapp.in/contact)."
}`;

    const resp = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text: promptText }] }],
        generationConfig: {
          temperature: 0.65,
          maxOutputTokens: 6144,
          responseMimeType: "application/json",
          ...(model.startsWith("gemini-3") ? { thinkingConfig: { thinkingLevel: "low" } } : {}),
        },
      }),
    });

    if (!resp.ok) {
      const errBody = await resp.text().catch(() => "");
      return res.status(502).json({ success: false, message: `AI draft failed (${resp.status}): ${errBody.slice(0, 120)}` });
    }

    const data = await resp.json();
    const raw = (data?.candidates?.[0]?.content?.parts || []).map((p) => p.text || "").join("").trim();
    const cleaned = raw.replace(/^```json\s*/i, "").replace(/```$/, "").trim();
    let draft;
    try {
      draft = JSON.parse(cleaned);
    } catch {
      return res.status(502).json({ success: false, message: "AI returned invalid blog JSON. Please retry." });
    }

    const safeSlug =
      String(draft.slug || draft.title || topic)
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "")
        .slice(0, 80) || `blog-${Date.now()}`;

    const normalized = {
      title: String(draft.title || topic).trim().slice(0, 160),
      slug: safeSlug,
      category,
      shortDescription: String(draft.shortDescription || "").trim().slice(0, 260),
      content: String(draft.content || "").trim(),
      readTime: Number(draft.readTime) || 6,
      tags: Array.isArray(draft.tags) ? draft.tags.slice(0, 8).map((t) => String(t).trim()).filter(Boolean) : [],
      author: "Digital In App Editorial",
    };

    if (publish) {
      const existing = await Blog.findOne({ slug: normalized.slug }).lean();
      const finalSlug = existing ? `${normalized.slug}-${String(Date.now()).slice(-4)}` : normalized.slug;
      const saved = await Blog.create({
        ...normalized,
        slug: finalSlug,
        status: "published",
        publishDate: new Date(),
      });
      await logAudit({
        actor: req.admin.email,
        action: "AI_BLOG_PUBLISHED",
        details: saved.title,
        req,
      });
      return res.status(200).json({ success: true, published: true, blog: saved, draft: { ...normalized, slug: finalSlug } });
    }

    return res.status(200).json({ success: true, published: false, draft: normalized });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// ===================================================
// STAFF ERP: DIVA INTERNAL COPILOT (/erp-login)
// ===================================================
router.post("/staff/copilot", requireStaff, aiRateLimit, async (req, res) => {
  try {
    const message = String(req.body?.message || "").trim().slice(0, 4000);
    const history = Array.isArray(req.body?.history) ? req.body.history.slice(-8) : [];
    if (!message) {
      return res.status(400).json({ success: false, message: "Please enter a question or task." });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.status(200).json({
        success: true,
        reply: "DIVA Staff Copilot is momentarily offline. Please try again shortly.",
        model: "DIVA-1 Core",
      });
    }

    const [myTasks, myProjects] = await Promise.all([
      ErpTask.find({
        $or: [{ assigneeEmail: req.staff.email }, { assignee: req.staff.name }],
        status: { $ne: "Done" },
      })
        .select("title status priority dueDate")
        .limit(10)
        .lean()
        .catch(() => []),
      ErpProject.find({
        $or: [{ assignedTeamEmails: req.staff.email }, { manager: req.staff.name }],
      })
        .select("title stage status deadline")
        .limit(8)
        .lean()
        .catch(() => []),
    ]);

    const staffContext = [
      `Logged-in Staff: ${req.staff.name} | Role: ${req.staff.erpRole} | Department: ${req.staff.department}`,
      myTasks.length
        ? `Open Tasks (${myTasks.length}): ${myTasks.map((t) => `${t.title} [${t.status}, ${t.priority}]`).join("; ")}`
        : "Open Tasks: none assigned",
      myProjects.length
        ? `Active Projects (${myProjects.length}): ${myProjects.map((p) => `${p.title} [${p.stage}]`).join("; ")}`
        : "Active Projects: none",
    ].join("\n");

    const systemPrompt = `You are DIVA Staff Copilot — the internal AI productivity assistant for Digital In App Pvt. Ltd. team members inside the ERP portal. Help employees break down tasks, debug code, write client daily status emails, draft HR job descriptions, or prepare sales follow-up scripts concisely in English/Hindi/Hinglish matching their language. Never invent salaries or confidential financial numbers.\n\n### Current Employee Context\n${staffContext}`;

    const model = process.env.GEMINI_MODEL || "gemini-3.6-flash";
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      model
    )}:generateContent?key=${encodeURIComponent(apiKey)}`;

    const contents = [
      ...history
        .filter((h) => h && h.text)
        .map((h) => ({
          role: h.role === "assistant" || h.role === "model" ? "model" : "user",
          parts: [{ text: String(h.text).slice(0, 3000) }],
        })),
      { role: "user", parts: [{ text: message }] },
    ];

    const resp = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        system_instruction: { parts: [{ text: systemPrompt }] },
        contents,
        generationConfig: {
          temperature: 0.45,
          maxOutputTokens: 3072,
          ...(model.startsWith("gemini-3") ? { thinkingConfig: { thinkingLevel: "minimal" } } : {}),
        },
      }),
    });

    if (!resp.ok) {
      return res.status(502).json({ success: false, message: "DIVA Copilot is busy. Please retry." });
    }
    const data = await resp.json();
    const reply =
      (data?.candidates?.[0]?.content?.parts || []).map((p) => p.text || "").join("").trim() ||
      "Could not generate a reply.";

    return res.status(200).json({ success: true, reply, model: "DIVA-1 Copilot" });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
