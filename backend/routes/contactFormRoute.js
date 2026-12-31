const express = require("express");
const fs = require("fs");
const path = require("path");
const router = express.Router();
const Enquiry = require("../model_and_schema/enquiryModel");
const AnalyticsEvent = require("../model_and_schema/analyticsEventModel");
const { ErpEmployee } = require("../model_and_schema/erpModels");
const transporter = require("../config/nodemailerConfig");
const { requireAdmin } = require("../middleware/authMiddleware");
const { logAudit } = require("../utils/logAudit");

const escapeHtml = (str = "") =>
  String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

// Public contact & demo enquiry endpoint
router.post("/send-mail", async (req, res) => {
  try {
    const form = req.body || {};
    const name = String(form.name || "").trim();
    const email = String(form.email || "").trim().toLowerCase();
    const phone = String(form.phone || form.Phone || "").trim();
    const company = String(form.company || "").trim();
    const service = String(form.service || "General Inquiry").trim();
    const budget = String(form.budget || "Not specified").trim();
    const message = String(form.details || form.message || "").trim();
    const preferredDate = form.date ? new Date(form.date) : null;
    const preferredTime = String(form.time || "").trim();
    const source = String(form.source || "Website Contact Form").trim();

    if (!name || !email) {
      return res.status(400).json({
        success: false,
        message: "Please enter your name and email address.",
      });
    }

    // Save lead in MongoDB first so no inquiry is ever lost even if email has a hiccup
    const saved = await Enquiry.create({
      username: name,
      phoneNumber: phone,
      email,
      company,
      preferredDate: preferredDate && !Number.isNaN(preferredDate.getTime()) ? preferredDate : null,
      preferredTime,
      serviceInterest: service || "General Inquiry",
      indicativeBudget: budget || "Not specified",
      message: message || `Inquiry from ${name}`,
      source,
      status: "New",
    });

    // Track conversion event asynchronously
    AnalyticsEvent.create({ event: "contact_submit", path: source, meta: service }).catch(() => {});

    // Send email notification to company owner & SMTP sender (non-blocking fail-safe)
    try {
      let htmlTemplate = fs.readFileSync(
        path.join(__dirname, "..", "templates", "contact-email.html"),
        "utf8"
      );
      htmlTemplate = htmlTemplate
        .replace(/{{username}}/g, escapeHtml(name))
        .replace(/{{phone}}/g, escapeHtml(phone || "Not provided"))
        .replace(/{{email}}/g, escapeHtml(email))
        .replace(/{{preferred_date}}/g, escapeHtml(form.date || "Flexible"))
        .replace(/{{preferred_time}}/g, escapeHtml(preferredTime || "Flexible"))
        .replace(/{{service}}/g, escapeHtml(service))
        .replace(/{{message}}/g, escapeHtml(message || "—"))
        .replace(/{{budget}}/g, escapeHtml(budget));

      const salesManagers = await ErpEmployee.find({
        status: "Active",
        department: { $in: ["Sales & CRM", "Sales"] },
        email: { $ne: "" },
      })
        .select("email")
        .lean();
      const recipients = Array.from(
        new Set([transporter.COMPANY_EMAIL, ...salesManagers.map((s) => s.email)])
      ).join(", ");

      await transporter.sendMail({
        from: transporter.getFrom("Digital In App Sales CRM"),
        to: recipients,
        replyTo: email,
        subject: `New Enquiry: ${name} — ${service}`,
        html: htmlTemplate,
      });
    } catch (mailErr) {
      console.warn("Enquiry saved, email delivery skipped:", mailErr.message);
    }

    return res.status(200).json({
      success: true,
      message: "Thank you! Your inquiry has been received. We will reply within one business day.",
      enquiryId: saved._id,
    });
  } catch (error) {
    console.error("Enquiry Error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Unable to submit inquiry right now. Please contact us on WhatsApp.",
    });
  }
});

// Admin CRM endpoints (protected by requireAdmin JWT)
router.get("/enquiries", requireAdmin, async (req, res) => {
  try {
    const statusFilter = req.query?.status;
    const query =
      statusFilter && statusFilter !== "All" ? { status: statusFilter } : {};
    const enquiries = await Enquiry.find(query).sort({ createdAt: -1 }).limit(500).lean();
    return res.status(200).json({ success: true, enquiries });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

router.put("/enquiries/:id", requireAdmin, async (req, res) => {
  try {
    const allowedStatuses = ["New", "Contacted", "Proposal", "Won", "Lost"];
    const patch = {};
    if (req.body?.status !== undefined) {
      if (!allowedStatuses.includes(req.body.status)) {
        return res.status(400).json({ success: false, message: "Invalid lead status." });
      }
      patch.status = req.body.status;
    }
    if (typeof req.body?.notes === "string") patch.notes = req.body.notes.trim();
    if (typeof req.body?.followUpDate === "string") patch.followUpDate = req.body.followUpDate;

    const updated = await Enquiry.findByIdAndUpdate(req.params.id, patch, {
      new: true,
    }).lean();

    if (!updated) {
      return res.status(404).json({ success: false, message: "Lead not found." });
    }

    await logAudit({
      actor: req.admin.email,
      action: "LEAD_UPDATED",
      details: `${updated.username} → ${updated.status}`,
      req,
    });

    return res.status(200).json({ success: true, enquiry: updated });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

router.get("/enquiries/:id/ai-website", requireAdmin, async (req, res) => {
  try {
    const enquiry = await Enquiry.findById(req.params.id)
      .select("+aiWebsiteHtml aiWebsiteTitle hasAiWebsite username")
      .lean();
    if (!enquiry || !enquiry.aiWebsiteHtml) {
      return res.status(404).json({ success: false, message: "No AI-generated website HTML attached to this lead." });
    }
    const slug =
      String(enquiry.aiWebsiteTitle || enquiry.username || "diva-ai-website")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "")
        .slice(0, 48) || "diva-ai-website";
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    res.setHeader("Content-Disposition", `attachment; filename="${slug}.html"`);
    return res.status(200).send(enquiry.aiWebsiteHtml);
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

router.delete("/enquiries/:id", requireAdmin, async (req, res) => {
  try {
    const removed = await Enquiry.findByIdAndDelete(req.params.id);
    if (!removed) {
      return res.status(404).json({ success: false, message: "Lead not found." });
    }
    await logAudit({
      actor: req.admin.email,
      action: "LEAD_DELETED",
      details: `${removed.username} (${removed.email})`,
      req,
    });
    return res.status(200).json({ success: true, message: "Lead deleted." });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
