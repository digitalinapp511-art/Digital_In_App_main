const express = require("express");
const router = express.Router();

const {
  HrVacancy,
  HrCandidate,
  HrDocument,
  HrTraining,
  HrDisciplinary,
  HrGrievance,
  HrExit,
  HrHoliday,
  HrAnnouncement,
} = require("../model_and_schema/hrModels");
const { ErpEmployee, ErpAttendance, ErpLeave, ErpAsset } = require("../model_and_schema/erpModels");
const transporter = require("../config/nodemailerConfig");
const {
  verifyAdminToken,
  verifyStaffToken,
} = require("../middleware/authMiddleware");
const { logAudit } = require("../utils/logAudit");
const { sendEmployeeWelcomeEmail } = require("../utils/sendEmployeeMail");

// Allow approved Admin JWT OR Staff JWT with HR Manager / CEO / HR Head role
function requireAdminOrHr(req, res, next) {
  const authHeader = req.headers.authorization || "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";

  const adminDecoded = verifyAdminToken(token);
  if (adminDecoded) {
    req.admin = {
      id: adminDecoded.sub,
      email: adminDecoded.email,
      fullName: adminDecoded.fullName,
      role: "admin",
    };
    return next();
  }

  const staffDecoded = verifyStaffToken(token);
  if (staffDecoded) {
    const role = staffDecoded.erpRole || "Employee";
    const isHrHead = Boolean(staffDecoded.isDeptHead) && ["HR & Admin", "HR"].includes(staffDecoded.department);
    if (role === "HR Manager" || role === "CEO / Founder" || isHrHead) {
      req.admin = {
        id: staffDecoded.sub,
        email: staffDecoded.email,
        fullName: staffDecoded.name,
        role: "hr-staff",
      };
      return next();
    }
    return res.status(403).json({
      success: false,
      message: "Access restricted to HR Manager or Founder Admin.",
    });
  }

  return res.status(401).json({
    success: false,
    message: "Unauthorized. Please sign in as Admin or HR Manager.",
  });
}

// ===================================================
// PUBLIC CAREERS ENDPOINTS (Synced live with HRMS)
// ===================================================
const careerHits = new Map();
function careerRateLimit(req, res, next) {
  const ip = String(req.headers["x-forwarded-for"] || req.ip || "unknown").split(",")[0].trim();
  const now = Date.now();
  const rec = careerHits.get(ip) || { count: 0, resetAt: now + 15 * 60 * 1000 };
  if (now > rec.resetAt) {
    rec.count = 0;
    rec.resetAt = now + 15 * 60 * 1000;
  }
  rec.count += 1;
  careerHits.set(ip, rec);
  if (rec.count > 10) {
    return res.status(429).json({ success: false, message: "Too many applications submitted. Try again shortly." });
  }
  next();
}

router.get("/careers/vacancies", async (req, res) => {
  try {
    const items = await HrVacancy.find({ status: "Open" })
      .sort({ createdAt: -1 })
      .select("title department openings salaryRange location employmentType description createdAt")
      .lean();
    return res.status(200).json({ success: true, items });
  } catch {
    return res.status(500).json({ success: false, message: "Unable to load open roles." });
  }
});

router.post("/careers/apply", careerRateLimit, async (req, res) => {
  try {
    // Silent honeypot
    if (String(req.body?.website || "").trim() !== "") {
      return res.status(201).json({ success: true, message: "Application received!" });
    }
    const name = String(req.body?.name || "").trim().slice(0, 120);
    const email = String(req.body?.email || "").trim().toLowerCase().slice(0, 160);
    const phone = String(req.body?.phone || "").trim().slice(0, 30);
    const vacancyId = String(req.body?.vacancyId || "").trim();
    const vacancyTitle = String(req.body?.vacancyTitle || "General Application").trim().slice(0, 140);
    const experience = String(req.body?.experience || "").trim().slice(0, 80);
    const expectedSalary = Math.max(0, Number(req.body?.expectedSalary || 0));
    const resumeUrl = String(req.body?.resumeUrl || "").trim().slice(0, 400);
    const notes = String(req.body?.notes || "").trim().slice(0, 1500);

    if (!name || !email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ success: false, message: "Valid name and email are required." });
    }
    if (resumeUrl && !/^https?:\/\//i.test(resumeUrl)) {
      return res.status(400).json({ success: false, message: "Resume link must start with https:// or http://" });
    }

    const candidate = await HrCandidate.create({
      vacancyId,
      vacancyTitle,
      name,
      email,
      phone,
      experience,
      expectedSalary,
      resumeUrl,
      stage: "Applied",
      notes,
    });

    const esc = (s = "") => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    transporter
      .sendMail({
        from: transporter.getFrom("Digital In App Careers"),
        to: transporter.COMPANY_EMAIL,
        replyTo: email,
        subject: `[New Job Application] ${name} — ${vacancyTitle}`,
        html: `<div style="font-family:Inter,Arial,sans-serif;max-width:520px;margin:0 auto;padding:24px;border:1px solid #e2e8f0;border-radius:12px;">
          <h2 style="margin:0 0 8px;color:#09090b;">New Candidate Application</h2>
          <p style="font-size:13px;color:#334155;line-height:1.8;">
            <strong>Role:</strong> ${esc(vacancyTitle)}<br/>
            <strong>Name:</strong> ${esc(name)}<br/>
            <strong>Email:</strong> ${esc(email)}<br/>
            <strong>Phone:</strong> ${esc(phone || "—")}<br/>
            <strong>Experience:</strong> ${esc(experience || "—")}<br/>
            <strong>Expected Salary:</strong> ${expectedSalary ? `₹${expectedSalary.toLocaleString("en-IN")}/mo` : "—"}<br/>
            <strong>Resume:</strong> ${resumeUrl ? `<a href="${esc(resumeUrl)}">${esc(resumeUrl)}</a>` : "—"}
          </p>
          ${notes ? `<p style="font-size:13px;color:#475569;"><strong>Note:</strong> ${esc(notes)}</p>` : ""}
          <p style="margin-top:16px;"><a href="https://digitalinapp.in/admin/hr" style="display:inline-block;background:#4f46e5;color:#fff;text-decoration:none;padding:10px 16px;border-radius:8px;font-size:13px;font-weight:600;">Review in HR Recruitment</a></p>
        </div>`,
      })
      .catch(() => {});

    transporter
      .sendMail({
        from: transporter.getFrom("Digital In App Careers"),
        to: email,
        replyTo: transporter.COMPANY_EMAIL,
        subject: `Application Received — ${vacancyTitle} | Digital In App`,
        text: `Hi ${name},\n\nThank you for applying for "${vacancyTitle}" at Digital In App Pvt. Ltd. Our HR team will review your profile and get back to you shortly.\n\nRegards,\nHR Team, Digital In App`,
      })
      .catch(() => {});

    return res.status(201).json({
      success: true,
      message: "Application submitted! Our HR team will reach out soon.",
      id: candidate._id,
    });
  } catch {
    return res.status(500).json({ success: false, message: "Unable to submit application right now." });
  }
});

// All HR management endpoints require Admin or HR Manager JWT
router.use("/hr", requireAdminOrHr);

// Live HR Manager Dashboard Overview
router.get("/hr/overview", async (req, res) => {
  try {
    const today = new Date().toISOString().slice(0, 10);
    const [employees, attendance, leaves, vacancies, candidates, grievances, exits, trainings] = await Promise.all([
      ErpEmployee.find().select("-passwordHash").lean(),
      ErpAttendance.find({ date: today }).lean(),
      ErpLeave.find().lean(),
      HrVacancy.find().lean(),
      HrCandidate.find().lean(),
      HrGrievance.find().lean(),
      HrExit.find().lean(),
      HrTraining.find().lean(),
    ]);

    const active = employees.filter((e) => e.status === "Active");
    const presentToday = attendance.filter((a) => a.status === "Present").length;
    const halfDayToday = attendance.filter((a) => a.status === "Half-Day").length;
    const leaveToday = attendance.filter((a) => a.status === "Leave").length;
    const absentToday = attendance.filter((a) => a.status === "Absent").length;
    const pendingLeaves = leaves.filter((l) => l.status === "Pending").length;
    const openVacancies = vacancies.filter((v) => v.status === "Open").length;

    return res.status(200).json({
      success: true,
      today,
      summary: {
        totalEmployees: active.length,
        presentToday,
        halfDayToday,
        leaveToday,
        absentToday,
        notMarkedToday: Math.max(0, active.length - attendance.length),
        pendingLeaves,
        openVacancies,
        totalCandidates: candidates.length,
        openGrievances: grievances.filter((g) => g.status !== "Resolved").length,
        activeExits: exits.filter((x) => x.status !== "Completed" && x.status !== "Withdrawn").length,
        ongoingTrainings: trainings.filter((t) => t.status !== "Completed").length,
      },
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// Helper CRUD factory for HR modules
function mountHrCrud(pathName, Model, auditLabel) {
  router.get(`/hr/${pathName}`, async (req, res) => {
    try {
      const items = await Model.find().sort({ createdAt: -1 }).limit(400).lean();
      return res.status(200).json({ success: true, items });
    } catch (err) {
      return res.status(500).json({ success: false, message: err.message });
    }
  });

  router.post(`/hr/${pathName}`, async (req, res) => {
    try {
      const item = await Model.create(req.body || {});
      logAudit({ actor: req.admin.email, action: `HR_${auditLabel}_CREATED`, details: item.title || item.name || item.employeeName || "", req });
      return res.status(201).json({ success: true, item });
    } catch (err) {
      return res.status(400).json({ success: false, message: err.message });
    }
  });

  router.put(`/hr/${pathName}/:id`, async (req, res) => {
    try {
      const body = { ...(req.body || {}) };
      delete body._id;
      const item = await Model.findByIdAndUpdate(req.params.id, body, { new: true });
      if (!item) return res.status(404).json({ success: false, message: `${auditLabel} not found` });
      return res.status(200).json({ success: true, item });
    } catch (err) {
      return res.status(400).json({ success: false, message: err.message });
    }
  });

  router.delete(`/hr/${pathName}/:id`, async (req, res) => {
    try {
      await Model.findByIdAndDelete(req.params.id);
      return res.status(200).json({ success: true });
    } catch (err) {
      return res.status(500).json({ success: false, message: err.message });
    }
  });
}

mountHrCrud("vacancies", HrVacancy, "VACANCY");
mountHrCrud("candidates", HrCandidate, "CANDIDATE");
mountHrCrud("documents", HrDocument, "DOCUMENT");
mountHrCrud("trainings", HrTraining, "TRAINING");
mountHrCrud("disciplinary", HrDisciplinary, "DISCIPLINARY");
mountHrCrud("grievances", HrGrievance, "GRIEVANCE");
mountHrCrud("exits", HrExit, "EXIT");
mountHrCrud("holidays", HrHoliday, "HOLIDAY");
mountHrCrud("announcements", HrAnnouncement, "ANNOUNCEMENT");

// Convert Selected Candidate -> Employee Profile + Welcome Email
router.post("/hr/candidates/:id/hire", async (req, res) => {
  try {
    const candidate = await HrCandidate.findById(req.params.id);
    if (!candidate) return res.status(404).json({ success: false, message: "Candidate not found." });

    const count = await ErpEmployee.countDocuments();
    const emp = await ErpEmployee.create({
      empCode: `DIA-EMP-${String(count + 1).padStart(3, "0")}`,
      name: candidate.name,
      email: candidate.email,
      phone: candidate.phone,
      role: candidate.vacancyTitle || "Executive",
      department: req.body?.department || "Development",
      salaryMonthly: Number(candidate.offeredSalary || req.body?.salaryMonthly || 0),
      joinDate: req.body?.joinDate || new Date().toISOString().slice(0, 10),
      status: "Active",
    });

    candidate.stage = "Joined";
    await candidate.save();

    if (emp.email) {
      await sendEmployeeWelcomeEmail(emp, { kind: "joining" });
    }

    logAudit({ actor: req.admin.email, action: "HR_CANDIDATE_HIRED", details: `${candidate.name} → ${emp.empCode}`, req });
    return res.status(201).json({ success: true, employee: emp, candidate });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// Send HR Daily Report to CEO (digitalinapp511@gmail.com)
router.post("/hr/automations/daily-report", async (req, res) => {
  try {
    const today = new Date().toISOString().slice(0, 10);
    const [employees, attendance, pendingLeaves, openVacancies, openGrievances, activeExits, assets] = await Promise.all([
      ErpEmployee.find({ status: "Active" }).lean(),
      ErpAttendance.find({ date: today }).lean(),
      ErpLeave.countDocuments({ status: "Pending" }),
      HrVacancy.countDocuments({ status: "Open" }),
      HrGrievance.countDocuments({ status: { $ne: "Resolved" } }),
      HrExit.countDocuments({ status: { $nin: ["Completed", "Withdrawn"] } }),
      ErpAsset.countDocuments(),
    ]);

    const present = attendance.filter((a) => a.status === "Present").length;
    const absent = attendance.filter((a) => a.status === "Absent").length;
    const leave = attendance.filter((a) => a.status === "Leave").length;
    const notMarked = Math.max(0, employees.length - attendance.length);

    let emailed = false;
    try {
      await transporter.sendMail({
        from: transporter.getFrom("Digital In App HR Report"),
        replyTo: transporter.COMPANY_EMAIL,
        to: transporter.COMPANY_EMAIL,
        subject: `[HR Daily Report] ${today} · Present ${present}/${employees.length} · ${pendingLeaves} Pending Leaves`,
        html: `<div style="font-family:Inter,Arial,sans-serif;max-width:540px;margin:0 auto;padding:24px;border:1px solid #e2e8f0;border-radius:12px;">
          <h2 style="margin:0 0 8px;color:#09090b;">Daily HR Report — ${today}</h2>
          <ul style="font-size:14px;line-height:1.9;color:#334155;">
            <li><strong>Active Employees:</strong> ${employees.length}</li>
            <li><strong>Attendance Today:</strong> Present ${present} · Absent ${absent} · On Leave ${leave} · Not Checked In ${notMarked}</li>
            <li><strong>Pending Leave Requests:</strong> ${pendingLeaves}</li>
            <li><strong>Open Job Vacancies:</strong> ${openVacancies}</li>
            <li><strong>Open Grievances:</strong> ${openGrievances}</li>
            <li><strong>Active Exit Workflows:</strong> ${activeExits}</li>
            <li><strong>Tracked Company Assets:</strong> ${assets}</li>
          </ul>
          <p style="margin-top:16px;"><a href="https://digitalinapp.in/admin/hr" style="display:inline-block;background:#4f46e5;color:#fff;text-decoration:none;padding:10px 16px;border-radius:8px;font-size:13px;font-weight:600;">Open HR Management Dashboard</a></p>
        </div>`,
      });
      emailed = true;
    } catch (mailErr) {
      console.warn("HR Daily Report skipped:", mailErr.message);
    }

    return res.status(200).json({
      success: true,
      emailed,
      summary: { total: employees.length, present, absent, leave, notMarked, pendingLeaves, openVacancies },
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
