const express = require("express");
const router = express.Router();
const AnalyticsEvent = require("../model_and_schema/analyticsEventModel");
const AuditLog = require("../model_and_schema/auditLogModel");
const Enquiry = require("../model_and_schema/enquiryModel");
const { requireAdmin } = require("../middleware/authMiddleware");

const ALLOWED_EVENTS = new Set([
  "page_view",
  "whatsapp_click",
  "book_call_click",
  "phone_click",
  "demo_click",
  "contact_submit",
]);

// Lightweight public event collector (no cookies, no PII)
router.post("/analytics/track", async (req, res) => {
  try {
    const event = String(req.body?.event || "page_view").trim();
    if (!ALLOWED_EVENTS.has(event)) {
      return res.status(400).json({ success: false, message: "Invalid event" });
    }
    const rawPath = String(req.body?.path || "/").slice(0, 200);
    // Do not track admin routes
    if (rawPath.startsWith("/admin")) {
      return res.status(200).json({ success: true });
    }
    const meta = String(req.body?.meta || "").slice(0, 120);
    await AnalyticsEvent.create({ event, path: rawPath, meta });
    return res.status(201).json({ success: true });
  } catch {
    return res.status(200).json({ success: false });
  }
});

// Protected analytics summary for /admin/analytics
router.get("/analytics/summary", requireAdmin, async (req, res) => {
  try {
    const days = Math.min(Math.max(Number(req.query?.days || 30), 1), 90);
    const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

    const [eventCounts, topPages, totalLeads, newLeads] = await Promise.all([
      AnalyticsEvent.aggregate([
        { $match: { createdAt: { $gte: since } } },
        { $group: { _id: "$event", count: { $sum: 1 } } },
      ]),
      AnalyticsEvent.aggregate([
        { $match: { createdAt: { $gte: since }, event: "page_view" } },
        { $group: { _id: "$path", views: { $sum: 1 } } },
        { $sort: { views: -1 } },
        { $limit: 10 },
      ]),
      Enquiry.countDocuments(),
      Enquiry.countDocuments({ status: "New" }),
    ]);

    const counts = Object.fromEntries(eventCounts.map((e) => [e._id, e.count]));

    return res.status(200).json({
      success: true,
      days,
      totals: {
        pageViews: counts.page_view || 0,
        whatsappClicks: counts.whatsapp_click || 0,
        bookCallClicks: counts.book_call_click || 0,
        phoneClicks: counts.phone_click || 0,
        contactSubmits: counts.contact_submit || 0,
        totalLeads,
        newLeads,
      },
      topPages: topPages.map((p) => ({ path: p._id, views: p.views })),
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

// Protected audit logs for /admin/security
router.get("/admin/audit-logs", requireAdmin, async (req, res) => {
  try {
    const logs = await AuditLog.find().sort({ createdAt: -1 }).limit(100).lean();
    return res.status(200).json({ success: true, logs });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
