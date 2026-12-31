const express = require("express");
const bcrypt = require("bcrypt");
const router = express.Router();

const {
  ErpEmployee,
  ErpAttendance,
  ErpClient,
  ErpProject,
  ErpTask,
  ErpInvoice,
  ErpAsset,
  ErpTicket,
  ErpLeave,
  ErpCampaign,
  PROJECT_STAGES,
} = require("../model_and_schema/erpModels");
const Enquiry = require("../model_and_schema/enquiryModel");
const transporter = require("../config/nodemailerConfig");
const {
  requireAdmin,
  signStaffToken,
  requireStaff,
  loginRateLimiter,
  recordFailedLogin,
  clearLoginAttempts,
} = require("../middleware/authMiddleware");
const { logAudit } = require("../utils/logAudit");

const CORE_DEPARTMENTS = [
  "Sales & CRM",
  "HR & Admin",
  "Development",
  "Design & UI/UX",
  "Digital Marketing",
  "SEO Department",
  "Finance & Accounts",
  "Project Management",
  "Customer Support",
  "IT & DevOps",
];

// Map legacy department names into the 10-department view
function normalizeDept(dept = "") {
  const d = String(dept || "").trim();
  const map = {
    Engineering: "Development",
    QA: "Development",
    Design: "Design & UI/UX",
    Sales: "Sales & CRM",
    HR: "HR & Admin",
    Operations: "IT & DevOps",
    Management: "Project Management",
  };
  return map[d] || (CORE_DEPARTMENTS.includes(d) ? d : "Development");
}

// Default auto-created tasks when a project enters a workflow stage
const STAGE_AUTO_TASKS = {
  "Planning & PM": [
    { title: "Prepare scope, timeline & milestones", department: "Project Management", taskType: "Admin" },
  ],
  "UI/UX Design": [
    { title: "Create wireframes & UI mockups for client approval", department: "Design & UI/UX", taskType: "Design" },
  ],
  Development: [
    { title: "Build frontend, backend APIs & database schema", department: "Development", taskType: "Feature" },
  ],
  "QA & Testing": [
    { title: "Execute QA checklist, responsiveness & bug testing", department: "Development", taskType: "Bug" },
  ],
  "SEO & Marketing": [
    { title: "Setup meta tags, sitemap, schema & AI SEO checklist", department: "SEO Department", taskType: "SEO" },
    { title: "Prepare launch creatives & ad campaign plan", department: "Digital Marketing", taskType: "Campaign" },
  ],
  "Finance & Billing": [
    { title: "Generate final GST tax invoice & collect balance", department: "Finance & Accounts", taskType: "Admin" },
  ],
  Delivered: [
    { title: "Handover credentials, run backup & collect client CSAT", department: "Customer Support", taskType: "Support" },
  ],
};

// ===================================================
// STAFF / TEAM RBAC LOGIN (Role-Based Access Control)
// ===================================================
router.post("/staff/login", loginRateLimiter, async (req, res) => {
  try {
    const email = String(req.body?.email || "").trim().toLowerCase();
    const password = String(req.body?.password || "");
    if (!email || !password) {
      return res.status(400).json({ success: false, message: "Email and password are required." });
    }

    const emp = await ErpEmployee.findOne({ email }).select("+passwordHash");
    if (!emp || !emp.portalEnabled || !emp.passwordHash || emp.status === "Inactive") {
      recordFailedLogin(req);
      return res.status(401).json({ success: false, message: "Invalid credentials or portal access disabled." });
    }

    const ok = await bcrypt.compare(password, emp.passwordHash);
    if (!ok) {
      recordFailedLogin(req);
      return res.status(401).json({ success: false, message: "Invalid credentials or portal access disabled." });
    }

    clearLoginAttempts(req);
    emp.lastLoginAt = new Date();
    await emp.save();

    const { token, expiresAt } = signStaffToken(emp);
    logAudit({ actor: emp.email, action: "STAFF_LOGIN", details: `${emp.erpRole} (${emp.department})`, req });

    return res.status(200).json({
      success: true,
      token,
      expiresAt,
      employee: {
        id: emp._id,
        empCode: emp.empCode,
        name: emp.name,
        email: emp.email,
        role: emp.role,
        erpRole: emp.erpRole || "Employee",
        department: normalizeDept(emp.department),
        isDeptHead: Boolean(emp.isDeptHead),
      },
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: "Unable to sign in right now." });
  }
});

// ===================================================
// ROLE-SCOPED STAFF PORTAL ROUTES (Strict Privacy)
// ===================================================
router.get("/staff/me", requireStaff, async (req, res) => {
  try {
    const emp = await ErpEmployee.findById(req.staff.id).select("-passwordHash").lean();
    if (!emp) return res.status(404).json({ success: false, message: "Employee not found." });

    const role = emp.erpRole || "Employee";
    const dept = normalizeDept(emp.department);
    const today = new Date().toISOString().slice(0, 10);
    const monthPrefix = today.slice(0, 7);

    // Every employee gets ONLY their own attendance, leaves, and tasks
    const [myAttendance, myLeaves, allTasks, allProjects] = await Promise.all([
      ErpAttendance.find({ employeeId: String(emp._id), date: { $regex: `^${monthPrefix}` } })
        .sort({ date: -1 })
        .lean(),
      ErpLeave.find({ employeeId: String(emp._id) }).sort({ createdAt: -1 }).lean(),
      ErpTask.find().sort({ createdAt: -1 }).lean(),
      ErpProject.find().sort({ createdAt: -1 }).lean(),
    ]);

    const nameLower = String(emp.name || "").toLowerCase();
    const emailLower = String(emp.email || "").toLowerCase();

    const myTasks = allTasks.filter(
      (t) =>
        (t.assigneeEmail && t.assigneeEmail.toLowerCase() === emailLower) ||
        (t.assignee && t.assignee.toLowerCase().includes(nameLower))
    );

    const isLeader = ["CEO / Founder", "Department Head", "Project Manager", "Team Leader"].includes(role) || emp.isDeptHead;
    const deptTasks = isLeader
      ? allTasks.filter((t) => role === "CEO / Founder" || normalizeDept(t.department) === dept)
      : [];

    const assignedProjects = allProjects.filter((p) => {
      if (role === "CEO / Founder" || role === "Project Manager") return true;
      if (isLeader && normalizeDept(p.department) === dept) return true;
      if (p.manager && p.manager.toLowerCase().includes(nameLower)) return true;
      return myTasks.some((t) => t.projectTitle && t.projectTitle === p.title);
    });

    // Strict RBAC sections — salary/finance hidden from regular employees
    let hrSection = null;
    if (role === "HR Manager" || role === "CEO / Founder") {
      const [employees, pendingLeaves, todayAtt] = await Promise.all([
        ErpEmployee.find({ status: { $ne: "Inactive" } }).select("-passwordHash").lean(),
        ErpLeave.find({ status: "Pending" }).sort({ createdAt: -1 }).lean(),
        ErpAttendance.find({ date: today }).lean(),
      ]);
      hrSection = {
        totalActive: employees.length,
        todayMarked: todayAtt.length,
        pendingLeaves,
        employees: employees.map((e) => ({
          _id: e._id,
          name: e.name,
          empCode: e.empCode,
          department: normalizeDept(e.department),
          role: e.role,
          erpRole: e.erpRole,
          status: e.status,
        })),
      };
    }

    let financeSection = null;
    if (role === "Accountant" || role === "CEO / Founder") {
      const invoices = await ErpInvoice.find().sort({ createdAt: -1 }).limit(20).lean();
      financeSection = {
        invoices,
        totalInvoiced: invoices.reduce((s, i) => s + (i.grandTotal || 0), 0),
        totalCollected: invoices.reduce((s, i) => s + (i.paidAmount || 0), 0),
      };
    }

    return res.status(200).json({
      success: true,
      profile: {
        id: emp._id,
        empCode: emp.empCode,
        name: emp.name,
        email: emp.email,
        role: emp.role,
        erpRole: role,
        department: dept,
        isDeptHead: Boolean(emp.isDeptHead),
      },
      today,
      todayAttendance: myAttendance.find((a) => a.date === today) || null,
      myAttendance,
      myLeaves,
      myTasks,
      deptTasks,
      assignedProjects,
      hrSection,
      financeSection,
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: "Failed to load workspace." });
  }
});

router.post("/staff/attendance/check-in", requireStaff, async (req, res) => {
  try {
    const today = new Date().toISOString().slice(0, 10);
    const nowTime = new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: false });
    const mode = req.body?.mode === "checkout" ? "checkout" : "checkin";

    let existing = await ErpAttendance.findOne({ employeeId: req.staff.id, date: today });
    if (!existing) {
      existing = await ErpAttendance.create({
        employeeId: req.staff.id,
        employeeName: req.staff.name,
        date: today,
        status: "Present",
        checkIn: nowTime,
        checkOut: "",
      });
    } else if (mode === "checkout") {
      existing.checkOut = nowTime;
      await existing.save();
    }
    return res.status(200).json({ success: true, item: existing });
  } catch (err) {
    return res.status(500).json({ success: false, message: "Unable to record attendance." });
  }
});

router.post("/staff/tasks/:id/status", requireStaff, async (req, res) => {
  try {
    const allowed = ["Backlog", "In Progress", "Review", "Done"];
    const status = String(req.body?.status || "");
    if (!allowed.includes(status)) {
      return res.status(400).json({ success: false, message: "Invalid task status." });
    }
    const task = await ErpTask.findById(req.params.id);
    if (!task) return res.status(404).json({ success: false, message: "Task not found." });

    const isOwner =
      (task.assigneeEmail && task.assigneeEmail.toLowerCase() === req.staff.email) ||
      (task.assignee && task.assignee.toLowerCase().includes(req.staff.name.toLowerCase()));
    const canDept =
      ["CEO / Founder", "Department Head", "Project Manager", "Team Leader"].includes(req.staff.erpRole) &&
      (req.staff.erpRole === "CEO / Founder" || normalizeDept(task.department) === normalizeDept(req.staff.department));

    if (!isOwner && !canDept) {
      return res.status(403).json({ success: false, message: "You can only update your own or department tasks." });
    }

    task.status = status;
    await task.save();
    return res.status(200).json({ success: true, item: task });
  } catch {
    return res.status(500).json({ success: false, message: "Unable to update task." });
  }
});

router.post("/staff/leaves", requireStaff, async (req, res) => {
  try {
    const fromDate = String(req.body?.fromDate || "").trim();
    const toDate = String(req.body?.toDate || fromDate).trim();
    const type = ["Casual", "Sick", "Earned", "WFH"].includes(req.body?.type) ? req.body.type : "Casual";
    const reason = String(req.body?.reason || "").trim().slice(0, 500);
    if (!fromDate || !reason) {
      return res.status(400).json({ success: false, message: "Start date and reason are required." });
    }
    const d1 = new Date(fromDate);
    const d2 = new Date(toDate);
    const days = Number.isNaN(d1.getTime()) || Number.isNaN(d2.getTime())
      ? 1
      : Math.max(1, Math.round((d2 - d1) / 86400000) + 1);

    const leave = await ErpLeave.create({
      employeeId: req.staff.id,
      employeeName: req.staff.name,
      employeeEmail: req.staff.email,
      department: normalizeDept(req.staff.department),
      fromDate,
      toDate,
      days,
      type,
      reason,
      status: "Pending",
    });

    // Email automation: notify Founder / HR
    const ownerEmail = transporter.COMPANY_EMAIL;
    transporter
      .sendMail({
        from: transporter.getFrom("Digital In App ERP"),
        replyTo: req.staff.email || transporter.COMPANY_EMAIL,
        to: ownerEmail,
        subject: `[Leave Request] ${req.staff.name} (${type}, ${days}d)`,
        text: `Employee: ${req.staff.name} (${req.staff.department})\nDates: ${fromDate} to ${toDate} (${days} day(s))\nType: ${type}\nReason: ${reason}\n\nReview in /admin/erp → HR & Payroll.`,
      })
      .catch(() => {});

    return res.status(201).json({ success: true, item: leave });
  } catch {
    return res.status(500).json({ success: false, message: "Unable to submit leave request." });
  }
});

// ===================================================
// ADMIN / FOUNDER EXTENDED ERP ROUTES (requireAdmin)
// ===================================================
router.use("/erp", requireAdmin);

// Grant / reset Staff ERP Portal login & RBAC role
router.post("/erp/employees/:id/access", async (req, res) => {
  try {
    const emp = await ErpEmployee.findById(req.params.id);
    if (!emp) return res.status(404).json({ success: false, message: "Employee not found." });
    if (!emp.email) return res.status(400).json({ success: false, message: "Add employee email first." });

    const { password, erpRole, isDeptHead, portalEnabled } = req.body || {};
    if (erpRole) emp.erpRole = erpRole;
    if (typeof isDeptHead === "boolean") emp.isDeptHead = isDeptHead;
    if (typeof portalEnabled === "boolean") emp.portalEnabled = portalEnabled;

    if (password) {
      if (String(password).length < 6) {
        return res.status(400).json({ success: false, message: "Password must be at least 6 characters." });
      }
      emp.passwordHash = await bcrypt.hash(String(password), 10);
      emp.portalEnabled = true;
    }

    await emp.save();
    logAudit({
      actor: req.admin.email,
      action: "STAFF_ACCESS_UPDATED",
      details: `${emp.name} (${emp.erpRole}, portal=${emp.portalEnabled})`,
      req,
    });
    return res.status(200).json({
      success: true,
      message: `ERP access updated for ${emp.name}.`,
      item: {
        _id: emp._id,
        name: emp.name,
        email: emp.email,
        erpRole: emp.erpRole,
        portalEnabled: emp.portalEnabled,
        isDeptHead: emp.isDeptHead,
      },
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// 10-Department Live Performance Analytics (CEO / Founder Dashboard)
router.get("/erp/department-analytics", async (req, res) => {
  try {
    const [employees, tasks, projects, campaigns, tickets, assets, leads, invoices] = await Promise.all([
      ErpEmployee.find().lean(),
      ErpTask.find().lean(),
      ErpProject.find().lean(),
      ErpCampaign.find().lean(),
      ErpTicket.find().lean(),
      ErpAsset.find().lean(),
      Enquiry.find().lean(),
      ErpInvoice.find().lean(),
    ]);

    const departments = CORE_DEPARTMENTS.map((dept) => {
      const deptEmps = employees.filter((e) => e.status === "Active" && normalizeDept(e.department) === dept);
      const deptTasks = tasks.filter((t) => normalizeDept(t.department) === dept);
      const done = deptTasks.filter((t) => t.status === "Done").length;
      const open = deptTasks.length - done;
      let completionPct = deptTasks.length ? Math.round((done / deptTasks.length) * 100) : 0;

      // Enrich KPI metric per department type
      let metricLabel = `${done}/${deptTasks.length} tasks`;
      if (dept === "Sales & CRM") {
        const won = leads.filter((l) => l.status === "Won").length;
        metricLabel = `${leads.length} leads · ${won} won`;
        if (!deptTasks.length && leads.length) completionPct = Math.round((won / leads.length) * 100);
      } else if (dept === "Digital Marketing" || dept === "SEO Department") {
        const c = campaigns.filter((x) => x.department === dept);
        const doneC = c.filter((x) => x.status === "Completed").length;
        metricLabel = `${c.length} campaigns`;
        if (!deptTasks.length && c.length) completionPct = Math.round((doneC / c.length) * 100);
      } else if (dept === "Customer Support") {
        const resolved = tickets.filter((t) => t.status === "Resolved" || t.status === "Closed").length;
        metricLabel = `${resolved}/${tickets.length} tickets`;
        if (!deptTasks.length && tickets.length) completionPct = Math.round((resolved / tickets.length) * 100);
      } else if (dept === "Finance & Accounts") {
        const paid = invoices.filter((i) => i.status === "Paid").length;
        metricLabel = `${paid}/${invoices.length} paid`;
        if (!deptTasks.length && invoices.length) completionPct = Math.round((paid / invoices.length) * 100);
      } else if (dept === "IT & DevOps") {
        metricLabel = `${assets.length} assets`;
      } else if (dept === "Project Management") {
        const comp = projects.filter((p) => p.status === "Completed").length;
        metricLabel = `${comp}/${projects.length} delivered`;
        if (!deptTasks.length && projects.length) completionPct = Math.round((comp / projects.length) * 100);
      }

      return {
        department: dept,
        employees: deptEmps.length,
        openTasks: open,
        doneTasks: done,
        completionPct,
        metricLabel,
      };
    });

    const totalTasks = tasks.length;
    const totalDone = tasks.filter((t) => t.status === "Done").length;
    const overallCompletion = totalTasks ? Math.round((totalDone / totalTasks) * 100) : 0;

    return res.status(200).json({
      success: true,
      overallCompletion,
      totalLeads: leads.length,
      wonLeads: leads.filter((l) => l.status === "Won").length,
      departments,
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// Workflow Automation: Advance project stage & auto-spawn next department tasks
router.post("/erp/projects/:id/advance-stage", async (req, res) => {
  try {
    const project = await ErpProject.findById(req.params.id);
    if (!project) return res.status(404).json({ success: false, message: "Project not found." });

    const currentIdx = Math.max(0, PROJECT_STAGES.indexOf(project.stage || "Planning & PM"));
    const targetStage =
      req.body?.stage && PROJECT_STAGES.includes(req.body.stage)
        ? req.body.stage
        : PROJECT_STAGES[Math.min(PROJECT_STAGES.length - 1, currentIdx + 1)];

    project.stage = targetStage;
    project.status = targetStage === "Delivered" ? "Completed" : targetStage === "QA & Testing" ? "Review" : "Active";
    project.progress = Math.round((PROJECT_STAGES.indexOf(targetStage) / (PROJECT_STAGES.length - 1)) * 100);
    project.workflowHistory.push({
      stage: targetStage,
      movedBy: req.admin.fullName || req.admin.email,
      note: String(req.body?.note || "Auto workflow transition"),
    });
    await project.save();

    // Auto-create next department tasks if requested (default true)
    const createdTasks = [];
    if (req.body?.spawnTasks !== false) {
      const templates = STAGE_AUTO_TASKS[targetStage] || [];
      for (const tpl of templates) {
        const exists = await ErpTask.findOne({ projectId: String(project._id), title: tpl.title });
        if (!exists) {
          const t = await ErpTask.create({
            title: tpl.title,
            projectId: String(project._id),
            projectTitle: project.title,
            department: tpl.department,
            taskType: tpl.taskType,
            priority: targetStage === "QA & Testing" ? "High" : "Medium",
            status: "Backlog",
          });
          createdTasks.push(t);
        }
      }
    }

    logAudit({
      actor: req.admin.email,
      action: "PROJECT_STAGE_ADVANCED",
      details: `${project.title} → ${targetStage} (${createdTasks.length} auto-tasks)`,
      req,
    });

    return res.status(200).json({ success: true, item: project, createdTasks });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// AI Employee Performance & KPI Analysis (Live scoring engine)
router.get("/erp/ai-performance", async (req, res) => {
  try {
    const monthPrefix = String(req.query?.month || new Date().toISOString().slice(0, 7));
    const [employees, attendance, tasks, leaves] = await Promise.all([
      ErpEmployee.find({ status: "Active" }).select("-passwordHash").lean(),
      ErpAttendance.find({ date: { $regex: `^${monthPrefix}` } }).lean(),
      ErpTask.find().lean(),
      ErpLeave.find().lean(),
    ]);

    const analysis = employees.map((emp) => {
      const att = attendance.filter((a) => String(a.employeeId) === String(emp._id));
      const present = att.filter((a) => a.status === "Present").length;
      const half = att.filter((a) => a.status === "Half-Day").length;
      const absent = att.filter((a) => a.status === "Absent").length;
      const marked = att.length;
      const attendancePct = marked ? Math.round(((present + half * 0.5) / marked) * 100) : 100;

      const nameLower = String(emp.name || "").toLowerCase();
      const emailLower = String(emp.email || "").toLowerCase();
      const myTasks = tasks.filter(
        (t) =>
          (t.assigneeEmail && t.assigneeEmail.toLowerCase() === emailLower) ||
          (t.assignee && t.assignee.toLowerCase().includes(nameLower))
      );
      const doneTasks = myTasks.filter((t) => t.status === "Done").length;
      const taskPct = myTasks.length ? Math.round((doneTasks / myTasks.length) * 100) : 70;
      const approvedLeaves = leaves.filter((l) => String(l.employeeId) === String(emp._id) && l.status === "Approved").length;

      // Weighted score: 45% Task Completion + 45% Attendance + 10% Reliability (low absences)
      const reliability = Math.max(0, 100 - absent * 15 - approvedLeaves * 5);
      const score = Math.round(taskPct * 0.45 + attendancePct * 0.45 + reliability * 0.1);

      let grade = "Good";
      let insight = "Steady contribution across assigned deliverables.";
      if (score >= 88) {
        grade = "Star Performer";
        insight = "High output and strong consistency. Ready to mentor or lead next sprint.";
      } else if (score >= 72) {
        grade = "On Track";
        insight = myTasks.length && doneTasks < myTasks.length
          ? `${myTasks.length - doneTasks} task(s) still open — review priorities in weekly sync.`
          : "Balanced attendance and delivery.";
      } else if (attendancePct < 75) {
        grade = "Attendance Alert";
        insight = `Attendance is ${attendancePct}% this month. Schedule a quick 1-on-1 check-in.`;
      } else {
        grade = "Needs Support";
        insight = `Task velocity is ${taskPct}%. Check blockers or redistribute sprint workload.`;
      }

      return {
        employeeId: emp._id,
        name: emp.name,
        department: normalizeDept(emp.department),
        role: emp.role,
        erpRole: emp.erpRole || "Employee",
        attendancePct,
        taskPct,
        doneTasks,
        totalTasks: myTasks.length,
        score,
        grade,
        insight,
      };
    });

    analysis.sort((a, b) => b.score - a.score);
    return res.status(200).json({ success: true, month: monthPrefix, analysis });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// Email Automation Digest: renewals, overdue invoices, SLA breaches, pending leaves
router.post("/erp/automations/run-alerts", async (req, res) => {
  try {
    const soon = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
    const todayStr = new Date().toISOString().slice(0, 10);

    const [assets, invoices, tickets, pendingLeaves] = await Promise.all([
      ErpAsset.find().lean(),
      ErpInvoice.find().lean(),
      ErpTicket.find().lean(),
      ErpLeave.find({ status: "Pending" }).lean(),
    ]);

    const expiringAssets = assets.filter((a) => {
      if (!a.expiryDate) return false;
      const d = new Date(a.expiryDate);
      return !Number.isNaN(d.getTime()) && d <= soon;
    });
    const overdueInvoices = invoices.filter(
      (i) => i.status !== "Paid" && i.dueDate && i.dueDate < todayStr
    );
    const openTickets = tickets.filter((t) => t.status === "Open" || t.status === "In Progress");

    const ownerEmail = transporter.COMPANY_EMAIL;
    let emailed = false;
    try {
      await transporter.sendMail({
        from: transporter.getFrom("Digital In App ERP"),
        replyTo: transporter.COMPANY_EMAIL,
        to: ownerEmail,
        subject: `[ERP Daily Digest] ${expiringAssets.length} Renewals · ${overdueInvoices.length} Overdue · ${pendingLeaves.length} Leaves`,
        html: `<div style="font-family:Inter,Arial,sans-serif;max-width:540px;margin:0 auto;padding:24px;border:1px solid #e2e8f0;border-radius:12px;">
          <h2 style="margin:0 0 12px;color:#09090b;">Digital In App — ERP Automation Digest</h2>
          <ul style="font-size:14px;line-height:1.8;color:#334155;">
            <li><strong>IT Renewals / Expiring Assets (30d):</strong> ${expiringAssets.length}</li>
            <li><strong>Overdue GST Invoices:</strong> ${overdueInvoices.length}</li>
            <li><strong>Open Support Tickets:</strong> ${openTickets.length}</li>
            <li><strong>Pending Leave Requests:</strong> ${pendingLeaves.length}</li>
          </ul>
          <p style="margin-top:16px;"><a href="https://digitalinapp.in/admin/erp" style="display:inline-block;background:#4f46e5;color:#fff;text-decoration:none;padding:10px 16px;border-radius:8px;font-size:13px;font-weight:600;">Open IT Company ERP</a></p>
        </div>`,
      });
      emailed = true;
    } catch (mailErr) {
      console.warn("Digest email skipped:", mailErr.message);
    }

    logAudit({
      actor: req.admin.email,
      action: "ERP_AUTOMATION_DIGEST",
      details: `renewals=${expiringAssets.length}, overdue=${overdueInvoices.length}, leaves=${pendingLeaves.length}, emailed=${emailed}`,
      req,
    });

    return res.status(200).json({
      success: true,
      emailed,
      counts: {
        expiringAssets: expiringAssets.length,
        overdueInvoices: overdueInvoices.length,
        openTickets: openTickets.length,
        pendingLeaves: pendingLeaves.length,
      },
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// Leaves CRUD (with auto email to employee on Approve/Reject)
router.get("/erp/leaves", async (req, res) => {
  const items = await ErpLeave.find().sort({ createdAt: -1 }).lean();
  return res.status(200).json({ success: true, items });
});

router.put("/erp/leaves/:id", async (req, res) => {
  try {
    const status = String(req.body?.status || "");
    const leave = await ErpLeave.findByIdAndUpdate(
      req.params.id,
      { status, reviewedBy: req.admin.fullName || req.admin.email },
      { new: true }
    );
    if (!leave) return res.status(404).json({ success: false, message: "Leave request not found." });

    if (leave.employeeEmail) {
      transporter
        .sendMail({
          from: transporter.getFrom("Digital In App HR"),
          replyTo: transporter.COMPANY_EMAIL,
          to: leave.employeeEmail,
          subject: `[Leave ${status}] ${leave.type} (${leave.fromDate} → ${leave.toDate})`,
          text: `Hi ${leave.employeeName},\n\nYour ${leave.type} leave request (${leave.fromDate} to ${leave.toDate}) has been ${status} by ${leave.reviewedBy}.`,
        })
        .catch(() => {});
    }
    return res.status(200).json({ success: true, item: leave });
  } catch (err) {
    return res.status(400).json({ success: false, message: err.message });
  }
});

router.delete("/erp/leaves/:id", async (req, res) => {
  await ErpLeave.findByIdAndDelete(req.params.id);
  return res.status(200).json({ success: true });
});

// Digital Marketing & SEO Campaigns CRUD
router.get("/erp/campaigns", async (req, res) => {
  const items = await ErpCampaign.find().sort({ createdAt: -1 }).lean();
  return res.status(200).json({ success: true, items });
});

router.post("/erp/campaigns", async (req, res) => {
  try {
    const item = await ErpCampaign.create(req.body || {});
    return res.status(201).json({ success: true, item });
  } catch (err) {
    return res.status(400).json({ success: false, message: err.message });
  }
});

router.put("/erp/campaigns/:id", async (req, res) => {
  try {
    const body = { ...(req.body || {}) };
    delete body._id;
    const item = await ErpCampaign.findByIdAndUpdate(req.params.id, body, { new: true });
    if (!item) return res.status(404).json({ success: false, message: "Campaign not found." });
    return res.status(200).json({ success: true, item });
  } catch (err) {
    return res.status(400).json({ success: false, message: err.message });
  }
});

router.delete("/erp/campaigns/:id", async (req, res) => {
  await ErpCampaign.findByIdAndDelete(req.params.id);
  return res.status(200).json({ success: true });
});

module.exports = router;
