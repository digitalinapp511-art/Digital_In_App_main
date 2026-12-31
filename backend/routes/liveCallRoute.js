const express = require("express");
const crypto = require("crypto");
const router = express.Router();
const DivaCall = require("../model_and_schema/divaCallModel");
const Enquiry = require("../model_and_schema/enquiryModel");
const AnalyticsEvent = require("../model_and_schema/analyticsEventModel");
const { ErpEmployee } = require("../model_and_schema/erpModels");
const transporter = require("../config/nodemailerConfig");
const { verifyAdminToken, verifyStaffToken } = require("../middleware/authMiddleware");

const escapeHtml = (str = "") =>
  String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

function cleanWaDigits(phone = "") {
  const digits = String(phone).replace(/\D/g, "");
  if (!digits) return "";
  return digits.length === 10 ? `91${digits}` : digits;
}

// Middleware allowing either Founder Admin JWT OR Staff ERP JWT to answer live calls
function requireAdminOrStaff(req, res, next) {
  const authHeader = req.headers.authorization || "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";
  if (!token) return res.status(401).json({ success: false, message: "Authentication required." });

  const admin = verifyAdminToken(token);
  if (admin) {
    req.operator = {
      name: admin.fullName || admin.name || "Founder Admin",
      email: admin.email || transporter.COMPANY_EMAIL,
      role: "Admin",
    };
    return next();
  }
  const staff = verifyStaffToken(token);
  if (staff) {
    req.operator = {
      name: staff.name || "Expert",
      email: staff.email || "",
      role: staff.erpRole || "Employee",
    };
    return next();
  }
  return res.status(401).json({ success: false, message: "Session expired." });
}

// Lightweight rate limit (10 call requests / 10 min per IP)
const callHits = new Map();
function callRateLimit(req, res, next) {
  const ip = String(req.headers["x-forwarded-for"] || req.ip || "unknown").split(",")[0].trim();
  const now = Date.now();
  const rec = callHits.get(ip) || { count: 0, resetAt: now + 10 * 60 * 1000 };
  if (now > rec.resetAt) {
    rec.count = 0;
    rec.resetAt = now + 10 * 60 * 1000;
  }
  rec.count += 1;
  callHits.set(ip, rec);
  if (rec.count > 10) {
    return res.status(429).json({ success: false, message: "Too many call requests. Please wait a minute or call +91 74190 64919." });
  }
  next();
}

// ===================================================
// PUBLIC CALLER ENDPOINTS
// ===================================================
router.post("/live-calls/request", callRateLimit, async (req, res) => {
  try {
    const body = req.body || {};
    const callerName = String(body.name || "").trim().slice(0, 100);
    const callerPhone = String(body.phone || "").trim().slice(0, 24);
    const topic = String(body.topic || "General Inquiry").trim().slice(0, 200);
    const initialHistory = Array.isArray(body.history) ? body.history.slice(-10) : [];

    if (callerName.length < 2) {
      return res.status(400).json({ success: false, message: "Please enter your name." });
    }
    if (callerPhone.replace(/\D/g, "").length < 10) {
      return res.status(400).json({ success: false, message: "Please enter a valid 10-digit Phone / WhatsApp number." });
    }

    const callerToken = crypto.randomBytes(18).toString("hex");
    const shortCode = crypto.randomBytes(3).toString("hex").toUpperCase();
    const refCode = `CALL-${shortCode}`;
    const roomUrl = "";

    const transcript = initialHistory
      .filter((m) => m && m.text)
      .map((m) => ({
        sender: m.role === "user" ? "client" : "ai",
        name: m.role === "user" ? callerName : "DIVA AI",
        text: String(m.text).slice(0, 1000),
      }));

    transcript.push({
      sender: "client",
      name: callerName,
      text: `📞 Requested live call with expert — Topic: ${topic}`,
    });

    const call = await DivaCall.create({
      refCode,
      callerToken,
      callerName,
      callerPhone,
      topic,
      status: "Waiting",
      roomUrl,
      transcript,
    });

    // Save into Leads CRM automatically so no caller is ever lost
    Enquiry.create({
      username: callerName,
      phoneNumber: callerPhone,
      email: "live-call@digitalinapp.in",
      serviceInterest: `Live Expert Call — ${topic}`,
      indicativeBudget: "Discuss on Call",
      message: `Live Call Request (${refCode})\nTopic: ${topic}\nAdmin Desk: https://digitalinapp.in/admin/live-calls`,
      source: "DIVA Live Call Queue",
      status: "New",
      salesStage: "New Lead",
    }).catch(() => {});

    AnalyticsEvent.create({ event: "live_call_request", path: "/ai", meta: topic }).catch(() => {});

    // Instant urgent email alert to Founder + active Sales & Support team
    try {
      const team = await ErpEmployee.find({
        status: "Active",
        department: { $in: ["Sales & CRM", "Sales", "Customer Support"] },
        email: { $ne: "" },
      })
        .select("email")
        .lean();
      const recipients = Array.from(
        new Set([transporter.COMPANY_EMAIL, ...team.map((t) => t.email)])
      ).join(", ");
      const wa = cleanWaDigits(callerPhone);

      await transporter.sendMail({
        from: transporter.getFrom("DIVA Live Call Desk"),
        to: recipients,
        subject: `🔴 LIVE CALL RINGING [${refCode}] — ${callerName} (${topic})`,
        html: `
          <div style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto;border:2px solid #ef4444;border-radius:12px;overflow:hidden;">
            <div style="background:#09090b;color:#fff;padding:18px 22px;">
              <h2 style="margin:0;font-size:18px;">Incoming Live Call Request (${escapeHtml(refCode)})</h2>
              <p style="margin:4px 0 0;color:#fca5a5;font-size:13px;">Client is waiting in the DIVA AI Live Call queue right now!</p>
            </div>
            <div style="padding:20px 22px;font-size:14px;color:#0f172a;line-height:1.6;">
              <p><strong>Caller:</strong> ${escapeHtml(callerName)}</p>
              <p><strong>Phone / WhatsApp:</strong> <a href="tel:${escapeHtml(callerPhone)}">${escapeHtml(callerPhone)}</a></p>
              <p><strong>Topic:</strong> ${escapeHtml(topic)}</p>
              <div style="margin-top:18px;">
                <a href="https://digitalinapp.in/admin/live-calls" style="display:inline-block;background:#dc2626;color:#fff;padding:10px 18px;border-radius:8px;text-decoration:none;font-weight:bold;">Open Admin Live Calls &amp; Answer</a>
              </div>
              ${wa ? `<p style="margin-top:12px;"><a href="https://wa.me/${wa}?text=${encodeURIComponent(`Hi ${callerName}, Digital In App expert calling regarding ${topic} (${refCode}).`)}" style="color:#16a34a;font-weight:bold;">Or WhatsApp Caller →</a></p>` : ""}
            </div>
          </div>
        `,
      });
    } catch (mailErr) {
      console.warn("Live call alert email skipped:", mailErr.message);
    }

    return res.status(200).json({
      success: true,
      callId: call._id,
      refCode,
      callerToken,
      status: call.status,
      roomUrl,
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: "Could not start live call request." });
  }
});

router.get("/live-calls/:id/status", async (req, res) => {
  try {
    const token = String(req.query?.token || "").trim();
    const call = await DivaCall.findById(req.params.id).select("+callerToken").lean();
    if (!call || !token || call.callerToken !== token) {
      return res.status(404).json({ success: false, message: "Call not found." });
    }
    return res.status(200).json({
      success: true,
      status: call.status,
      refCode: call.refCode,
      handledBy: call.handledBy,
      roomUrl: call.status === "Active" ? call.roomUrl : "",
      transcript: call.transcript || [],
    });
  } catch {
    return res.status(404).json({ success: false, message: "Call not found." });
  }
});

router.post("/live-calls/:id/message", async (req, res) => {
  try {
    const token = String(req.body?.token || req.query?.token || "").trim();
    const text = String(req.body?.text || "").trim().slice(0, 1200);
    if (!text) return res.status(400).json({ success: false, message: "Empty message." });
    const call = await DivaCall.findById(req.params.id).select("+callerToken");
    if (!call || !token || call.callerToken !== token) {
      return res.status(404).json({ success: false, message: "Call not found." });
    }
    call.transcript.push({ sender: "client", name: call.callerName, text });
    await call.save();
    return res.status(200).json({ success: true, transcript: call.transcript });
  } catch {
    return res.status(500).json({ success: false, message: "Could not send message." });
  }
});

router.post("/live-calls/:id/caller-end", async (req, res) => {
  try {
    const token = String(req.body?.token || "").trim();
    const call = await DivaCall.findById(req.params.id).select("+callerToken");
    if (!call || !token || call.callerToken !== token) {
      return res.status(404).json({ success: false, message: "Call not found." });
    }
    if (call.status === "Waiting") call.status = "Missed";
    else if (call.status === "Active") call.status = "Completed";
    call.endedAt = new Date();
    call.transcript.push({ sender: "client", name: call.callerName, text: "Caller ended the call." });
    await call.save();
    return res.status(200).json({ success: true });
  } catch {
    return res.status(500).json({ success: false, message: "Error ending call." });
  }
});

// ===================================================
// ADMIN / EXPERT STAFF ENDPOINTS
// ===================================================
router.get("/live-calls/queue", requireAdminOrStaff, async (req, res) => {
  try {
    const calls = await DivaCall.find().sort({ createdAt: -1 }).limit(60).lean();
    const waitingCount = calls.filter((c) => c.status === "Waiting").length;
    const activeCount = calls.filter((c) => c.status === "Active").length;
    return res.status(200).json({ success: true, calls, waitingCount, activeCount });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

router.post("/live-calls/:id/accept", requireAdminOrStaff, async (req, res) => {
  try {
    const call = await DivaCall.findById(req.params.id);
    if (!call) return res.status(404).json({ success: false, message: "Call not found." });
    call.status = "Active";
    call.handledBy = req.operator.name;
    call.handledByEmail = req.operator.email;
    call.answeredAt = new Date();
    call.transcript.push({
      sender: "expert",
      name: req.operator.name,
      text: `Namaste ${call.callerName}! Main ${req.operator.name} (Digital In App Expert) bol raha/rahi hoon. Aap Live Voice/Video Room join kar sakte hain ya yahin baat kar sakte hain!`,
    });
    await call.save();
    return res.status(200).json({ success: true, call });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

router.post("/live-calls/:id/reply", requireAdminOrStaff, async (req, res) => {
  try {
    const text = String(req.body?.text || "").trim().slice(0, 1200);
    if (!text) return res.status(400).json({ success: false, message: "Enter a message." });
    const call = await DivaCall.findById(req.params.id);
    if (!call) return res.status(404).json({ success: false, message: "Call not found." });
    if (call.status === "Waiting") {
      call.status = "Active";
      call.handledBy = req.operator.name;
      call.handledByEmail = req.operator.email;
      call.answeredAt = new Date();
    }
    call.transcript.push({ sender: "expert", name: req.operator.name, text });
    await call.save();
    return res.status(200).json({ success: true, call });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

router.post("/live-calls/:id/end", requireAdminOrStaff, async (req, res) => {
  try {
    const status = req.body?.status === "Missed" ? "Missed" : "Completed";
    const notes = String(req.body?.notes || "").trim().slice(0, 500);
    const call = await DivaCall.findById(req.params.id);
    if (!call) return res.status(404).json({ success: false, message: "Call not found." });
    call.status = status;
    if (notes) call.notes = notes;
    call.endedAt = new Date();
    await call.save();
    return res.status(200).json({ success: true, call });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// ===================================================
// NATIVE WEBRTC SIGNALING (NO EXTERNAL LOGIN WALL!)
// ===================================================
async function resolveSignalPeer(req) {
  const authHeader = req.headers.authorization || "";
  const bearer = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";
  if (bearer && (verifyAdminToken(bearer) || verifyStaffToken(bearer))) {
    const call = await DivaCall.findById(req.params.id);
    if (!call) return { error: "Call not found", status: 404 };
    return { call, role: "expert" };
  }
  const callerToken = String(req.body?.token || req.query?.token || "").trim();
  const call = await DivaCall.findById(req.params.id).select("+callerToken");
  if (!call || !callerToken || call.callerToken !== callerToken) {
    return { error: "Unauthorized call access", status: 401 };
  }
  return { call, role: "caller" };
}

router.post("/live-calls/:id/signal", async (req, res) => {
  try {
    const { call, role, error, status } = await resolveSignalPeer(req);
    if (error) return res.status(status).json({ success: false, message: error });
    if (!call.rtc) call.rtc = { offer: null, answer: null, callerCandidates: [], expertCandidates: [] };

    const { type, data } = req.body || {};
    if (type === "reset") {
      call.rtc = { offer: null, answer: null, callerCandidates: [], expertCandidates: [] };
      call.markModified("rtc");
      await call.save();
      return res.status(200).json({ success: true });
    }
    if (type === "offer" && role === "caller" && data) {
      call.rtc.offer = data;
      call.rtc.answer = null;
      call.rtc.expertCandidates = [];
      call.markModified("rtc");
    } else if (type === "answer" && role === "expert" && data) {
      call.rtc.answer = data;
      call.markModified("rtc");
    } else if (type === "candidate" && data) {
      if (role === "caller" && call.rtc.callerCandidates.length < 60) {
        call.rtc.callerCandidates.push(data);
        call.markModified("rtc");
      } else if (role === "expert" && call.rtc.expertCandidates.length < 60) {
        call.rtc.expertCandidates.push(data);
        call.markModified("rtc");
      }
    }
    await call.save();
    return res.status(200).json({ success: true });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

router.get("/live-calls/:id/signal", async (req, res) => {
  try {
    const { call, role, error, status } = await resolveSignalPeer(req);
    if (error) return res.status(status).json({ success: false, message: error });
    const rtc = call.rtc || {};
    return res.status(200).json({
      success: true,
      callStatus: call.status,
      role,
      offer: role === "expert" ? rtc.offer || null : null,
      answer: role === "caller" ? rtc.answer || null : null,
      candidates: role === "expert" ? rtc.callerCandidates || [] : rtc.expertCandidates || [],
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
