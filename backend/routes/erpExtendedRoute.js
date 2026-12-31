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
  DEPARTMENT_REPORTING_FLOW,
  APPROVAL_STAGES,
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
const { sendEmployeeWelcomeEmail } = require("../utils/sendEmployeeMail");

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

    const assignedProjects = allProjects
      .filter((p) => {
        if (role === "CEO / Founder" || role === "Project Manager") return true;
        if (isLeader && normalizeDept(p.department) === dept) return true;
        if (p.manager && p.manager.toLowerCase().includes(nameLower)) return true;
        if (
          Array.isArray(p.assignedTeam) &&
          p.assignedTeam.some((member) => {
            const m = String(member || "").trim().toLowerCase();
            return m && (m === emailLower || m === nameLower);
          })
        ) {
          return true;
        }
        return myTasks.some((t) => t.projectTitle && t.projectTitle === p.title);
      })
      .map((p) => {
        const pid = String(p._id);
        const pTasks = allTasks.filter((t) => String(t.projectId) === pid || (t.projectTitle && t.projectTitle === p.title));
        return {
          ...p,
          tasks: pTasks,
          taskStats: {
            total: pTasks.length,
            backlog: pTasks.filter((t) => (t.status || "Backlog") === "Backlog").length,
            inProgress: pTasks.filter((t) => t.status === "In Progress").length,
            review: pTasks.filter((t) => t.status === "Review").length,
            done: pTasks.filter((t) => t.status === "Done").length,
          },
        };
      });

    // Strict RBAC sections — salary/finance hidden from regular employees
    const isHrAllowed =
      role === "HR Manager" ||
      role === "CEO / Founder" ||
      (Boolean(emp.isDeptHead) && dept === "HR & Admin");

    let hrSection = null;
    if (isHrAllowed) {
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

function parseHHMMToMinutes(str = "") {
  const m = /^(\d{1,2}):(\d{2})$/.exec(String(str || "").trim());
  if (!m) return null;
  return Number(m[1]) * 60 + Number(m[2]);
}

function formatDuration(mins = 0) {
  const m = Math.max(0, Math.round(mins));
  return `${Math.floor(m / 60)}h ${m % 60}m`;
}

router.post("/staff/attendance/check-in", requireStaff, async (req, res) => {
  try {
    const today = new Date().toISOString().slice(0, 10);
    const nowTime = new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: false });
    const mode = String(req.body?.mode || "checkin");

    let existing = await ErpAttendance.findOne({ employeeId: req.staff.id, date: today });
    if (!existing) {
      existing = await ErpAttendance.create({
        employeeId: req.staff.id,
        employeeName: req.staff.name,
        date: today,
        status: "Present",
        workStatus: "Checked In",
        checkIn: nowTime,
        checkOut: "",
        breakMinutes: 0,
      });
    } else if (mode === "break") {
      existing.breakStart = nowTime;
      existing.workStatus = "On Break";
      await existing.save();
    } else if (mode === "resume") {
      const b1 = parseHHMMToMinutes(existing.breakStart);
      const b2 = parseHHMMToMinutes(nowTime);
      if (b1 !== null && b2 !== null && b2 >= b1) {
        existing.breakMinutes = (existing.breakMinutes || 0) + (b2 - b1);
      }
      existing.breakEnd = nowTime;
      existing.workStatus = "Checked In";
      await existing.save();
    } else if (mode === "checkout") {
      if (existing.workStatus === "On Break") {
        const b1 = parseHHMMToMinutes(existing.breakStart);
        const b2 = parseHHMMToMinutes(nowTime);
        if (b1 !== null && b2 !== null && b2 >= b1) {
          existing.breakMinutes = (existing.breakMinutes || 0) + (b2 - b1);
        }
        existing.breakEnd = nowTime;
      }
      existing.checkOut = nowTime;
      existing.workStatus = "Checked Out";
      const inMin = parseHHMMToMinutes(existing.checkIn);
      const outMin = parseHHMMToMinutes(nowTime);
      if (inMin !== null && outMin !== null && outMin >= inMin) {
        const worked = Math.max(0, outMin - inMin - (existing.breakMinutes || 0));
        existing.totalWorkMinutes = worked;
        existing.totalWorkLabel = formatDuration(worked);
        // Auto-classify Present (>= 6h) vs Half-Day (< 6h)
        existing.status = worked >= 360 ? "Present" : "Half-Day";
      }
      await existing.save();
    }
    return res.status(200).json({ success: true, item: existing });
  } catch (err) {
    return res.status(500).json({ success: false, message: "Unable to record attendance." });
  }
});

// Employee submits task into the Approval Chain (Employee → Team Leader Review)
router.post("/staff/tasks/:id/submit-approval", requireStaff, async (req, res) => {
  try {
    const task = await ErpTask.findById(req.params.id);
    if (!task) return res.status(404).json({ success: false, message: "Task not found." });
    const note = String(req.body?.note || "Submitted for review").trim().slice(0, 400);

    task.status = "Review";
    task.approvalStage = "Team Leader Review";
    task.approvalNote = note;
    task.approvalHistory.push({
      stage: "Team Leader Review",
      action: "Submitted",
      by: req.staff.name,
      note,
    });
    await task.save();

    return res.status(200).json({ success: true, item: task });
  } catch {
    return res.status(500).json({ success: false, message: "Unable to submit task for approval." });
  }
});

// Helper: verify employee is assigned to (or leads) a project
async function checkStaffProjectAccess(staff, projectId) {
  const project = await ErpProject.findById(projectId);
  if (!project) return null;
  const role = staff.erpRole || "Employee";
  const nameLower = String(staff.name || "").toLowerCase();
  const emailLower = String(staff.email || "").toLowerCase();
  const isLeader = ["CEO / Founder", "Department Head", "Project Manager", "Team Leader"].includes(role) || staff.isDeptHead;

  if (role === "CEO / Founder" || role === "Project Manager") return project;
  if (isLeader && normalizeDept(project.department) === normalizeDept(staff.department)) return project;
  if (project.manager && project.manager.toLowerCase().includes(nameLower)) return project;
  if (
    Array.isArray(project.assignedTeam) &&
    project.assignedTeam.some((member) => {
      const m = String(member || "").trim().toLowerCase();
      return m && (m === emailLower || m === nameLower);
    })
  ) {
    return project;
  }
  const hasTask = await ErpTask.findOne({
    projectTitle: project.title,
    $or: [{ assigneeEmail: emailLower }, { assignee: new RegExp(staff.name, "i") }],
  }).lean();
  return hasTask ? project : false;
}

// Employee / Dept Manager creates & assigns a task inside their assigned project (auto-emails assignee!)
router.post("/staff/projects/:id/tasks", requireStaff, async (req, res) => {
  try {
    const project = await checkStaffProjectAccess(req.staff, req.params.id);
    if (project === null) return res.status(404).json({ success: false, message: "Project not found." });
    if (project === false) return res.status(403).json({ success: false, message: "You are not assigned to this project." });

    const title = String(req.body?.title || "").trim().slice(0, 180);
    if (!title) return res.status(400).json({ success: false, message: "Task title is required." });

    const allowedPriority = ["Low", "Medium", "High", "Urgent"];
    const priority = allowedPriority.includes(req.body?.priority) ? req.body.priority : "Medium";
    const dueDate = String(req.body?.dueDate || "").trim();
    const description = String(req.body?.description || "").trim().slice(0, 1500);
    const assignee = String(req.body?.assignee || req.staff.name).trim().slice(0, 120);
    const assigneeEmail = String(req.body?.assigneeEmail || req.staff.email).trim().toLowerCase().slice(0, 160);
    const department = String(req.body?.department || normalizeDept(req.staff.department)).trim();

    const task = await ErpTask.create({
      title,
      projectId: String(project._id),
      projectTitle: project.title,
      department: normalizeDept(department),
      taskType: "Feature",
      assignee,
      assigneeEmail,
      priority,
      status: "Backlog",
      dueDate,
      description,
      approvalStage: "Employee Work",
    });

    // Ensure assigned employee email is tracked on project.assignedTeam
    if (assigneeEmail && !(project.assignedTeam || []).includes(assigneeEmail)) {
      project.assignedTeam = [...(project.assignedTeam || []), assigneeEmail];
      await project.save();
    }

    // Employee Notification Email
    if (assigneeEmail) {
      transporter
        .sendMail({
          from: transporter.getFrom("Digital In App ERP"),
          replyTo: transporter.COMPANY_EMAIL,
          to: assigneeEmail,
          subject: `[New Task Assigned] ${title} (${priority}) — ${project.title}`,
          text: `Hi ${assignee},\n\nYou have been assigned a new task on project "${project.title}":\nTask: ${title}\nPriority: ${priority}\nDeadline: ${dueDate || "TBD"}\n\nOpen your workspace: https://digitalinapp.in/erp-login`,
        })
        .catch(() => {});
    }

    logAudit({
      actor: req.staff.email,
      action: "STAFF_TASK_CREATED",
      details: `${project.title}: ${title} → ${assigneeEmail}`,
      req,
    });
    return res.status(201).json({ success: true, item: task });
  } catch (err) {
    return res.status(500).json({ success: false, message: "Unable to create task." });
  }
});

// Check Team Availability & Skills (for Department Manager / PM / TL)
router.get("/staff/team-availability", requireStaff, async (req, res) => {
  try {
    const today = new Date().toISOString().slice(0, 10);
    const [employees, tasks, attendance] = await Promise.all([
      ErpEmployee.find({ status: "Active" }).select("-passwordHash").lean(),
      ErpTask.find({ status: { $ne: "Done" } }).select("assignee assigneeEmail status").lean(),
      ErpAttendance.find({ date: today }).select("employeeId status workStatus").lean(),
    ]);
    const list = employees.map((e) => {
      const em = String(e.email || "").toLowerCase();
      const nm = String(e.name || "").toLowerCase();
      const openTasks = tasks.filter(
        (t) =>
          (t.assigneeEmail && t.assigneeEmail.toLowerCase() === em) ||
          (t.assignee && t.assignee.toLowerCase().includes(nm))
      ).length;
      const att = attendance.find((a) => String(a.employeeId) === String(e._id));
      return {
        _id: e._id,
        name: e.name,
        email: e.email,
        role: e.role,
        erpRole: e.erpRole || "Employee",
        department: normalizeDept(e.department),
        skills: e.skills || [],
        openTasks,
        todayStatus: att ? `${att.status} (${att.workStatus || "Marked"})` : "Not Marked",
      };
    });
    return res.status(200).json({ success: true, team: list });
  } catch {
    return res.status(500).json({ success: false, message: "Unable to load team availability." });
  }
});

// Team Leader / Dept Manager Review & Approval inside /erp-login
router.post("/staff/tasks/:id/review", requireStaff, async (req, res) => {
  try {
    const role = req.staff.erpRole || "Employee";
    const allowedRoles = ["CEO / Founder", "Department Head", "Project Manager", "Team Leader"];
    if (!allowedRoles.includes(role) && !req.staff.isDeptHead) {
      return res.status(403).json({ success: false, message: "Only Team Leaders / Managers can approve or reject tasks." });
    }
    const task = await ErpTask.findById(req.params.id);
    if (!task) return res.status(404).json({ success: false, message: "Task not found." });

    const action = req.body?.action === "reject" ? "reject" : "approve";
    const note = String(req.body?.note || "").trim().slice(0, 400);

    if (action === "reject") {
      task.approvalStage = "Correction Required";
      task.status = "In Progress";
      task.approvalNote = note || "Needs correction before approval.";
    } else {
      const nextMap = {
        "Employee Work": "Team Leader Review",
        "Correction Required": "Team Leader Review",
        "Team Leader Review": "Dept Head Review",
        "Dept Head Review": "Approved",
        "PM Review": "Approved",
        "Client Approval": "Approved",
        Approved: "Approved",
      };
      const next = nextMap[task.approvalStage || "Team Leader Review"] || "Approved";
      task.approvalStage = next;
      task.status = next === "Approved" ? "Done" : "Review";
      task.approvalNote = note || `Approved by ${req.staff.name}`;
    }

    task.approvalHistory.push({
      stage: task.approvalStage,
      action: action === "reject" ? "Rejected — Send for Correction" : "Approved",
      by: `${req.staff.name} (${role})`,
      note: task.approvalNote,
    });
    await task.save();

    if (action === "reject" && task.assigneeEmail) {
      transporter
        .sendMail({
          from: transporter.getFrom("Digital In App ERP"),
          to: task.assigneeEmail,
          subject: `[Send for Correction] ${task.title}`,
          text: `Hi ${task.assignee || "Team"},\n\nTask "${task.title}" needs correction.\nReviewed by: ${req.staff.name}\nNote: ${task.approvalNote}\n\nOpen workspace: https://digitalinapp.in/erp-login`,
        })
        .catch(() => {});
    }

    return res.status(200).json({ success: true, item: task });
  } catch {
    return res.status(500).json({ success: false, message: "Review action failed." });
  }
});

// All Tasks Completed? → Submit Project to PM & Client Review & Approval
router.post("/staff/projects/:id/submit-pm", requireStaff, async (req, res) => {
  try {
    const project = await checkStaffProjectAccess(req.staff, req.params.id);
    if (project === null) return res.status(404).json({ success: false, message: "Project not found." });
    if (project === false) return res.status(403).json({ success: false, message: "You are not assigned to this project." });

    const pTasks = await ErpTask.find({
      $or: [{ projectId: String(project._id) }, { projectTitle: project.title }],
    }).lean();
    const pending = pTasks.filter((t) => t.status !== "Done").length;
    if (!pTasks.length || pending > 0) {
      return res.status(400).json({
        success: false,
        message: `Cannot submit yet: ${pending} task(s) still incomplete (Total: ${pTasks.length}).`,
      });
    }

    project.clientApprovalStatus = "In Review";
    project.status = "Review";
    project.stage = "QA & Testing";
    project.workflowHistory.push({
      stage: "Submitted to PM & Client Review",
      movedBy: req.staff.name,
      note: `All ${pTasks.length} tasks completed!`,
    });
    await project.save();

    const targets = [transporter.COMPANY_EMAIL, project.clientEmail].filter(Boolean).join(", ");
    transporter
      .sendMail({
        from: transporter.getFrom("Digital In App"),
        to: targets,
        replyTo: transporter.COMPANY_EMAIL,
        subject: `[Ready for Client Review] ${project.title}`,
        html: `<div style="font-family:Inter,Arial,sans-serif;max-width:520px;margin:0 auto;padding:24px;border:1px solid #e2e8f0;border-radius:12px;">
          <h2 style="margin:0 0 8px;color:#09090b;">Project Ready for Review &amp; Approval</h2>
          <p style="font-size:14px;color:#475569;">All <strong>${pTasks.length}</strong> tasks on <strong>${project.title}</strong> are completed and submitted by ${req.staff.name}.</p>
          <p style="margin-top:16px;"><a href="https://digitalinapp.in/portal" style="display:inline-block;background:#4f46e5;color:#fff;text-decoration:none;padding:10px 16px;border-radius:8px;font-size:13px;font-weight:600;">Review &amp; Approve in Client Portal</a></p>
        </div>`,
      })
      .catch(() => {});

    return res.status(200).json({ success: true, item: project, message: "Submitted to PM & Client Review!" });
  } catch {
    return res.status(500).json({ success: false, message: "Unable to submit project." });
  }
});

// Employee sends a project progress report email directly to the client (CC Founder)
router.post("/staff/projects/:id/report-client", requireStaff, async (req, res) => {
  try {
    const project = await checkStaffProjectAccess(req.staff, req.params.id);
    if (project === null) return res.status(404).json({ success: false, message: "Project not found." });
    if (project === false) return res.status(403).json({ success: false, message: "You are not assigned to this project." });

    const clientEmail = String(req.body?.clientEmail || project.clientEmail || "").trim().toLowerCase();
    const summary = String(req.body?.summary || "").trim().slice(0, 3000);
    const nextStep = String(req.body?.nextStep || "").trim().slice(0, 500);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clientEmail)) {
      return res.status(400).json({ success: false, message: "Enter a valid client email address." });
    }
    if (!summary) {
      return res.status(400).json({ success: false, message: "Report summary is required." });
    }

    if (!project.clientEmail) project.clientEmail = clientEmail;

    const projTasks = await ErpTask.find({ projectTitle: project.title }).lean();
    const doneCount = projTasks.filter((t) => t.status === "Done").length;
    const esc = (s = "") =>
      String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

    await transporter.sendMail({
      from: transporter.getFrom("Digital In App Project Updates"),
      to: clientEmail,
      cc: transporter.COMPANY_EMAIL,
      replyTo: transporter.COMPANY_EMAIL,
      subject: `[Progress Report] ${project.title} — ${project.progress || 0}% Complete`,
      html: `<div style="font-family:Inter,Arial,sans-serif;max-width:560px;margin:0 auto;padding:24px;border:1px solid #e2e8f0;border-radius:12px;">
        <p style="font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:#4f46e5;font-weight:700;margin:0;">Project Progress Report</p>
        <h2 style="margin:6px 0 12px;color:#09090b;">${esc(project.title)}</h2>
        <p style="font-size:13px;color:#475569;margin:0 0 12px;">
          Stage: <strong>${esc(project.stage || project.status)}</strong> · Progress: <strong>${project.progress || 0}%</strong> · Tasks Done: <strong>${doneCount}/${projTasks.length}</strong><br/>
          Reported by: <strong>${esc(req.staff.name)}</strong> (${esc(normalizeDept(req.staff.department))})
        </p>
        <div style="background:#f8fafc;border-left:3px solid #4f46e5;padding:14px;border-radius:6px;font-size:14px;line-height:1.6;color:#1e293b;white-space:pre-wrap;">${esc(summary)}</div>
        ${nextStep ? `<p style="margin-top:14px;font-size:13px;color:#334155;"><strong>Next Step:</strong> ${esc(nextStep)}</p>` : ""}
        <p style="margin-top:18px;"><a href="https://digitalinapp.in/portal" style="display:inline-block;background:#09090b;color:#fff;text-decoration:none;padding:10px 16px;border-radius:8px;font-size:13px;font-weight:600;">View Full Project in Client Portal</a></p>
      </div>`,
    });

    project.workflowHistory.push({
      stage: "Client Report Sent",
      movedBy: req.staff.name,
      note: `To ${clientEmail}: ${summary.slice(0, 140)}`,
    });
    await project.save();

    logAudit({
      actor: req.staff.email,
      action: "STAFF_CLIENT_REPORT_SENT",
      details: `${project.title} → ${clientEmail}`,
      req,
    });

    return res.status(200).json({ success: true, message: `Progress report emailed to ${clientEmail}!` });
  } catch (err) {
    return res.status(500).json({ success: false, message: "Unable to send client report email right now." });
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

    let emailed = false;
    if (password && emp.email) {
      emailed = await sendEmployeeWelcomeEmail(emp, {
        tempPassword: String(password),
        kind: "access",
      });
    }

    logAudit({
      actor: req.admin.email,
      action: "STAFF_ACCESS_UPDATED",
      details: `${emp.name} (${emp.erpRole}, portal=${emp.portalEnabled}, emailed=${emailed})`,
      req,
    });
    return res.status(200).json({
      success: true,
      emailed,
      message: emailed
        ? `ERP access updated & login email sent to ${emp.email}!`
        : `ERP access updated for ${emp.name}.`,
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

    // If project moved to Delivered, send Client Feedback Request email automatically
    if (targetStage === "Delivered" && project.clientEmail && !project.feedbackSent) {
      project.feedbackSent = true;
      await project.save();
      transporter
        .sendMail({
          from: transporter.getFrom("Digital In App"),
          replyTo: transporter.COMPANY_EMAIL,
          to: project.clientEmail,
          subject: `Project Delivered: ${project.title} — Share Your Feedback!`,
          html: `<div style="font-family:Inter,Arial,sans-serif;max-width:520px;margin:0 auto;padding:24px;border:1px solid #e2e8f0;border-radius:12px;">
            <h2 style="margin:0 0 8px;color:#09090b;">Thank You for Working with Digital In App!</h2>
            <p style="font-size:14px;color:#475569;">We're excited to mark <strong>${project.title}</strong> as completed &amp; delivered.</p>
            <p style="font-size:14px;color:#475569;">We'd love your quick feedback or review so we can keep improving:</p>
            <p style="margin-top:16px;"><a href="https://digitalinapp.in/support" style="display:inline-block;background:#4f46e5;color:#fff;text-decoration:none;padding:10px 16px;border-radius:8px;font-size:13px;font-weight:600;">Share Feedback / Support Desk</a></p>
          </div>`,
        })
        .catch(() => {});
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

// All 8 ERP Automations + CEO Daily Business Report
router.post("/erp/automations/run-alerts", async (req, res) => {
  try {
    const now = Date.now();
    const soon = new Date(now + 30 * 24 * 60 * 60 * 1000);
    const deadlineSoon = new Date(now + 2 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
    const todayStr = new Date().toISOString().slice(0, 10);
    const yesterday = new Date(now - 24 * 60 * 60 * 1000);

    const [assets, invoices, tickets, pendingLeaves, tasks, leads, projects, employees] = await Promise.all([
      ErpAsset.find().lean(),
      ErpInvoice.find().lean(),
      ErpTicket.find().lean(),
      ErpLeave.find({ status: "Pending" }).lean(),
      ErpTask.find().lean(),
      Enquiry.find().lean(),
      ErpProject.find().lean(),
      ErpEmployee.find({ status: "Active" }).lean(),
    ]);

    const newLeads24h = leads.filter((l) => new Date(l.createdAt) >= yesterday);
    const expiringAssets = assets.filter((a) => {
      if (!a.expiryDate) return false;
      const d = new Date(a.expiryDate);
      return !Number.isNaN(d.getTime()) && d <= soon;
    });
    const overdueInvoices = invoices.filter((i) => i.status !== "Paid" && i.dueDate && i.dueDate < todayStr);
    const openTickets = tickets.filter((t) => t.status === "Open" || t.status === "In Progress");
    const delayedTasks = tasks.filter((t) => t.status !== "Done" && t.dueDate && t.dueDate < todayStr);
    const upcomingDeadlines = tasks.filter(
      (t) => t.status !== "Done" && t.dueDate && t.dueDate >= todayStr && t.dueDate <= deadlineSoon
    );
    const pendingCollected = invoices.reduce((s, i) => s + Math.max(0, (i.grandTotal || 0) - (i.paidAmount || 0)), 0);

    const ownerEmail = transporter.COMPANY_EMAIL;
    let emailed = false;
    try {
      await transporter.sendMail({
        from: transporter.getFrom("Digital In App CEO Report"),
        replyTo: transporter.COMPANY_EMAIL,
        to: ownerEmail,
        subject: `[CEO Daily Report] ${todayStr} · ${newLeads24h.length} Leads · ${delayedTasks.length} Delayed · ${overdueInvoices.length} Overdue`,
        html: `<div style="font-family:Inter,Arial,sans-serif;max-width:560px;margin:0 auto;padding:24px;border:1px solid #e2e8f0;border-radius:12px;">
          <h2 style="margin:0 0 8px;color:#09090b;">Digital In App — CEO Daily Automated Report</h2>
          <p style="font-size:12px;color:#64748b;margin:0 0 16px;">Generated ${todayStr} · Active Staff: ${employees.length} · Active Projects: ${projects.filter((p) => p.status !== "Completed").length}</p>
          <ul style="font-size:14px;line-height:1.9;color:#334155;">
            <li><strong>New Leads (24h):</strong> ${newLeads24h.length} (Total: ${leads.length})</li>
            <li><strong>Upcoming Deadlines (48h):</strong> ${upcomingDeadlines.length}</li>
            <li><strong>Delayed Tasks (Alert to TL):</strong> <span style="color:#b91c1c;">${delayedTasks.length}</span></li>
            <li><strong>Overdue GST Invoices:</strong> ${overdueInvoices.length} (Total Pending: ₹${Math.round(pendingCollected).toLocaleString("en-IN")})</li>
            <li><strong>IT Renewals / Assets (30d):</strong> ${expiringAssets.length}</li>
            <li><strong>Open Support Tickets:</strong> ${openTickets.length}</li>
            <li><strong>Pending Leave Requests:</strong> ${pendingLeaves.length}</li>
          </ul>
          <p style="margin-top:16px;"><a href="https://digitalinapp.in/admin/erp" style="display:inline-block;background:#4f46e5;color:#fff;text-decoration:none;padding:10px 16px;border-radius:8px;font-size:13px;font-weight:600;">Open CEO ERP Dashboard</a></p>
        </div>`,
      });
      emailed = true;

      // Also notify Team Leaders if tasks are delayed
      if (delayedTasks.length > 0) {
        const leaders = employees
          .filter((e) => ["Team Leader", "Department Head", "Project Manager"].includes(e.erpRole) && e.email)
          .map((e) => e.email);
        if (leaders.length) {
          transporter
            .sendMail({
              from: transporter.getFrom("Digital In App ERP"),
              to: leaders.join(", "),
              subject: `[Task Delay Alert] ${delayedTasks.length} overdue task(s) need attention`,
              text: delayedTasks.map((t) => `- ${t.title} (${t.department}, Due: ${t.dueDate}, Assignee: ${t.assignee || "-"})`).join("\n"),
            })
            .catch(() => {});
        }
      }
    } catch (mailErr) {
      console.warn("Digest email skipped:", mailErr.message);
    }

    logAudit({
      actor: req.admin.email,
      action: "ERP_AUTOMATION_DIGEST",
      details: `leads24h=${newLeads24h.length}, delayed=${delayedTasks.length}, deadlines=${upcomingDeadlines.length}, overdue=${overdueInvoices.length}, emailed=${emailed}`,
      req,
    });

    return res.status(200).json({
      success: true,
      emailed,
      counts: {
        newLeads24h: newLeads24h.length,
        upcomingDeadlines: upcomingDeadlines.length,
        delayedTasks: delayedTasks.length,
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

// Department Reporting Flow (Org Chart)
router.get("/erp/reporting-flow", async (req, res) => {
  try {
    const employees = await ErpEmployee.find({ status: "Active" }).select("-passwordHash").lean();
    const chart = DEPARTMENT_REPORTING_FLOW.map((row) => {
      const members = employees.filter((e) => normalizeDept(e.department) === row.department);
      const head = members.find((e) => e.isDeptHead || ["Department Head", "Project Manager", "HR Manager"].includes(e.erpRole)) || members[0];
      return {
        ...row,
        headName: head ? head.name : "Unassigned",
        memberCount: members.length,
        members: members.map((m) => ({ name: m.name, role: m.role, erpRole: m.erpRole })),
      };
    });
    return res.status(200).json({ success: true, chart });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// HR Review Attendance + Monthly Attendance Report
router.post("/erp/attendance/:id/review", async (req, res) => {
  try {
    const rec = await ErpAttendance.findByIdAndUpdate(
      req.params.id,
      { hrReviewed: true, hrReviewedBy: req.admin.fullName || req.admin.email },
      { new: true }
    );
    if (!rec) return res.status(404).json({ success: false, message: "Attendance record not found." });
    return res.status(200).json({ success: true, item: rec });
  } catch (err) {
    return res.status(400).json({ success: false, message: err.message });
  }
});

router.get("/erp/attendance/monthly-report", async (req, res) => {
  try {
    const month = String(req.query?.month || new Date().toISOString().slice(0, 7));
    const [employees, records] = await Promise.all([
      ErpEmployee.find({ status: "Active" }).select("name department empCode").lean(),
      ErpAttendance.find({ date: { $regex: `^${month}` } }).lean(),
    ]);
    const report = employees.map((emp) => {
      const rows = records.filter((r) => String(r.employeeId) === String(emp._id));
      const totalMins = rows.reduce((s, r) => s + (r.totalWorkMinutes || 0), 0);
      return {
        employeeId: emp._id,
        empCode: emp.empCode,
        name: emp.name,
        department: normalizeDept(emp.department),
        present: rows.filter((r) => r.status === "Present").length,
        halfDays: rows.filter((r) => r.status === "Half-Day").length,
        absent: rows.filter((r) => r.status === "Absent").length,
        leaves: rows.filter((r) => r.status === "Leave").length,
        totalHours: formatDuration(totalMins),
        hrReviewedCount: rows.filter((r) => r.hrReviewed).length,
      };
    });
    return res.status(200).json({ success: true, month, report });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// Task Approval Chain: Approve → Next Level OR Send for Correction → Employee
router.post("/erp/tasks/:id/approve", async (req, res) => {
  try {
    const task = await ErpTask.findById(req.params.id);
    if (!task) return res.status(404).json({ success: false, message: "Task not found." });

    const action = req.body?.action === "reject" ? "reject" : "approve";
    const note = String(req.body?.note || "").trim().slice(0, 400);
    const by = req.admin.fullName || req.admin.email;

    if (action === "reject") {
      task.approvalStage = "Correction Required";
      task.status = "In Progress";
      task.approvalNote = note || "Needs correction before approval.";
    } else {
      const nextMap = {
        "Employee Work": "Team Leader Review",
        "Correction Required": "Team Leader Review",
        "Team Leader Review": "Dept Head Review",
        "Dept Head Review": "PM Review",
        "PM Review": "Client Approval",
        "Client Approval": "Approved",
        Approved: "Approved",
      };
      const next = nextMap[task.approvalStage || "Employee Work"] || "Approved";
      task.approvalStage = next;
      task.status = next === "Approved" ? "Done" : "Review";
      task.approvalNote = note || `Approved by ${by}`;
    }

    task.approvalHistory.push({
      stage: task.approvalStage,
      action: action === "reject" ? "Sent for Correction" : "Approved",
      by,
      note: task.approvalNote,
    });
    await task.save();

    if (task.assigneeEmail && action === "reject") {
      transporter
        .sendMail({
          from: transporter.getFrom("Digital In App ERP"),
          to: task.assigneeEmail,
          subject: `[Correction Required] ${task.title}`,
          text: `Hi ${task.assignee || "Team"},\n\nYour task "${task.title}" was sent for correction by ${by}.\nNote: ${task.approvalNote}\n\nPlease update in https://digitalinapp.in/erp-login`,
        })
        .catch(() => {});
    }

    return res.status(200).json({ success: true, item: task });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// Sales CRM Flowchart Pipeline (Lead → Meeting → Quotation → Agreement → Advance → Create Project)
router.get("/erp/sales-pipeline", async (req, res) => {
  try {
    const leads = await Enquiry.find().sort({ createdAt: -1 }).limit(300).lean();
    return res.status(200).json({ success: true, leads });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

router.post("/erp/sales-pipeline/:id/stage", async (req, res) => {
  try {
    const lead = await Enquiry.findById(req.params.id);
    if (!lead) return res.status(404).json({ success: false, message: "Lead not found." });

    const { salesStage, assignedTo, advanceAmount, notes } = req.body || {};
    if (salesStage) lead.salesStage = salesStage;
    if (assignedTo !== undefined) lead.assignedTo = String(assignedTo).trim();
    if (advanceAmount !== undefined) lead.advanceAmount = Number(advanceAmount) || 0;
    if (notes !== undefined) lead.notes = String(notes).trim();

    if (["Meeting", "Follow Up", "Future Follow Up"].includes(lead.salesStage)) lead.status = "Contacted";
    if (["Quotation", "Revision", "Agreement"].includes(lead.salesStage)) lead.status = "Proposal";

    let createdProject = null;
    if (lead.salesStage === "Project Created") {
      lead.status = "Won";
      const client = await ErpClient.create({
        companyName: lead.company || lead.username,
        contactName: lead.username,
        email: lead.email,
        phone: lead.phoneNumber || "",
        source: lead.source || "Sales CRM",
        status: "Active",
      });
      createdProject = await ErpProject.create({
        code: `PRJ-${String((await ErpProject.countDocuments()) + 1).padStart(3, "0")}`,
        title: `${lead.company || lead.username} — ${lead.serviceInterest || "Project"}`,
        clientId: String(client._id),
        clientName: client.companyName,
        clientEmail: lead.email,
        category: "Web App",
        status: "Active",
        stage: "Planning & PM",
        department: "Project Management",
        paidAmount: lead.advanceAmount || 0,
      });
    }
    await lead.save();

    return res.status(200).json({ success: true, lead, createdProject });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// Project Assignment → Email Notification to All Assigned Team Members
router.post("/erp/projects/:id/notify-team", async (req, res) => {
  try {
    const project = await ErpProject.findById(req.params.id);
    if (!project) return res.status(404).json({ success: false, message: "Project not found." });
    const emails = Array.isArray(req.body?.emails) ? req.body.emails.filter(Boolean) : [];
    if (emails.length) {
      project.assignedTeam = Array.from(new Set([...(project.assignedTeam || []), ...emails]));
      await project.save();
    }
    const recipients = project.assignedTeam || [];
    if (!recipients.length) {
      return res.status(400).json({ success: false, message: "Add at least one team member email." });
    }
    await transporter.sendMail({
      from: transporter.getFrom("Digital In App ERP"),
      replyTo: transporter.COMPANY_EMAIL,
      to: recipients.join(", "),
      subject: `[Project Assigned] ${project.title} (${project.stage || "Active"})`,
      text: `You have been assigned to project "${project.title}" for ${project.clientName || "Digital In App"}.\nDeadline: ${project.deadline || "TBD"}\nOpen your Team ERP Workspace: https://digitalinapp.in/erp-login`,
    });
    return res.status(200).json({ success: true, notified: recipients.length });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// Admin records Client Review Decision (Approve → Project Completed & CEO Report | Revision → Auto-create Revision Task)
router.post("/erp/projects/:id/client-review", async (req, res) => {
  try {
    const project = await ErpProject.findById(req.params.id);
    if (!project) return res.status(404).json({ success: false, message: "Project not found." });
    const decision = req.body?.decision === "revision" ? "revision" : "approve";
    const feedback = String(req.body?.feedback || "").trim().slice(0, 1000);

    if (decision === "approve") {
      project.clientApprovalStatus = "Approved";
      project.clientFeedback = feedback || "Approved";
      project.status = "Completed";
      project.stage = "Delivered";
      project.progress = 100;
      project.workflowHistory.push({
        stage: "Project Completed (CEO Dashboard Report)",
        movedBy: req.admin.fullName || req.admin.email,
        note: project.clientFeedback,
      });
      await project.save();

      transporter
        .sendMail({
          from: transporter.getFrom("Digital In App CEO Report"),
          to: transporter.COMPANY_EMAIL,
          subject: `[Project Completed] ${project.title}`,
          text: `Project "${project.title}" has been approved by client and marked Completed.\nFeedback: ${project.clientFeedback}`,
        })
        .catch(() => {});

      return res.status(200).json({ success: true, message: "Project Completed & CEO report logged!", project });
    }

    project.clientApprovalStatus = "Revision Requested";
    project.clientFeedback = feedback || "Revisions requested";
    project.status = "Active";
    project.stage = "Development";
    project.workflowHistory.push({
      stage: "Create Revision Tasks",
      movedBy: req.admin.fullName || req.admin.email,
      note: project.clientFeedback,
    });
    await project.save();

    const revTask = await ErpTask.create({
      title: `Revision: ${feedback ? feedback.slice(0, 90) : "Client revision updates"}`,
      projectId: String(project._id),
      projectTitle: project.title,
      department: project.department || "Development",
      taskType: "Feature",
      priority: "High",
      status: "Backlog",
      approvalStage: "Employee Work",
      description: project.clientFeedback,
    });

    return res.status(200).json({ success: true, message: "Revision task created!", project, revTask });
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
