const express = require("express");
const router = express.Router();
const {
  ErpEmployee,
  ErpAttendance,
  ErpClient,
  ErpProject,
  ErpTask,
  ErpInvoice,
  ErpExpense,
  ErpAsset,
  ErpTicket,
} = require("../model_and_schema/erpModels");
const Enquiry = require("../model_and_schema/enquiryModel");
const transporter = require("../config/nodemailerConfig");
const { requireAdmin } = require("../middleware/authMiddleware");
const { logAudit } = require("../utils/logAudit");

const escapeHtml = (s = "") =>
  String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

async function generateNextTicketNumber() {
  const latest = await ErpTicket.find({ ticketNumber: /^TKT-\d+$/ })
    .select("ticketNumber")
    .lean();
  let maxNum = 0;
  for (const t of latest) {
    const n = Number(String(t.ticketNumber).replace("TKT-", ""));
    if (Number.isFinite(n) && n > maxNum) maxNum = n;
  }
  return `TKT-${String(maxNum + 1).padStart(4, "0")}`;
}

// ===================================================
// PUBLIC CLIENT SUPPORT DESK ENDPOINTS (No Admin JWT)
// ===================================================
router.post("/support/tickets", async (req, res) => {
  try {
    const clientName = String(req.body?.clientName || "").trim().slice(0, 120);
    const clientEmail = String(req.body?.clientEmail || "").trim().toLowerCase().slice(0, 160);
    const projectTitle = String(req.body?.projectTitle || "").trim().slice(0, 140);
    const subject = String(req.body?.subject || "").trim().slice(0, 180);
    const description = String(req.body?.description || "").trim().slice(0, 4000);
    const allowedPriorities = ["Low", "Medium", "High", "Critical"];
    const priority = allowedPriorities.includes(req.body?.priority) ? req.body.priority : "Medium";

    if (!clientName || !clientEmail || !subject || !description) {
      return res.status(400).json({
        success: false,
        message: "Name, email, subject, and issue description are required.",
      });
    }
    if (!EMAIL_RE.test(clientEmail)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email address.",
      });
    }

    const ticketNumber = await generateNextTicketNumber();

    const ticket = await ErpTicket.create({
      ticketNumber,
      clientName,
      clientEmail,
      projectTitle,
      subject,
      priority,
      status: "Open",
      description,
      replies: [{ sender: clientName, role: "client", message: description }],
    });

    logAudit({
      actor: clientEmail,
      action: "SUPPORT_TICKET_CREATED",
      details: `${ticketNumber}: ${subject} (${priority})`,
      req,
    });

    // Send confirmation emails (fail-safe so ticket creation always succeeds)
    try {
      const ownerEmail = process.env.ADMIN_OWNER_EMAIL || "digitalinapp511@gmail.com";
      await transporter.sendMail({
        from: `"Digital In App Support" <${process.env.EMAILID}>`,
        to: clientEmail,
        subject: `[${ticketNumber}] Support Ticket Received — ${subject}`,
        html: `<div style="font-family:Inter,Arial,sans-serif;max-width:520px;margin:0 auto;padding:24px;border:1px solid #e2e8f0;border-radius:12px;">
          <h2 style="margin:0 0 8px;color:#09090b;">Support Ticket Created</h2>
          <p style="color:#475569;font-size:14px;">Hi ${escapeHtml(clientName)}, we received your support request.</p>
          <p style="background:#f8fafc;padding:12px;border-radius:8px;font-size:13px;">
            <strong>Ticket ID:</strong> ${ticketNumber}<br/>
            <strong>Subject:</strong> ${escapeHtml(subject)}<br/>
            <strong>Priority:</strong> ${priority}<br/>
            <strong>Status:</strong> Open
          </p>
          <p style="color:#64748b;font-size:12px;">Track anytime at https://digitalinapp.in/support using your Ticket ID and email.</p>
        </div>`,
      });
      await transporter.sendMail({
        from: `"Digital In App Support" <${process.env.EMAILID}>`,
        to: ownerEmail,
        replyTo: clientEmail,
        subject: `[${ticketNumber}] New ${priority} Ticket: ${subject}`,
        text: `Client: ${clientName} (${clientEmail})\nProject: ${projectTitle || "-"}\nPriority: ${priority}\n\n${description}`,
      });
    } catch (mailErr) {
      console.warn("Support email skipped:", mailErr.message);
    }

    return res.status(201).json({
      success: true,
      message: `Ticket ${ticketNumber} created! Check your email for confirmation.`,
      ticket: {
        ticketNumber: ticket.ticketNumber,
        clientName: ticket.clientName,
        projectTitle: ticket.projectTitle,
        subject: ticket.subject,
        priority: ticket.priority,
        status: ticket.status,
        createdAt: ticket.createdAt,
        replies: ticket.replies,
      },
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Unable to create ticket right now." });
  }
});

router.get("/support/tickets/track", async (req, res) => {
  try {
    const ticketNumber = String(req.query?.ticketNumber || "").trim().toUpperCase();
    const clientEmail = String(req.query?.email || "").trim().toLowerCase();

    if (!ticketNumber || !clientEmail) {
      return res.status(400).json({
        success: false,
        message: "Both Ticket ID and Email are required.",
      });
    }

    const ticket = await ErpTicket.findOne({ ticketNumber, clientEmail }).lean();
    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: "No ticket found matching that Ticket ID and Email.",
      });
    }

    return res.status(200).json({
      success: true,
      ticket: {
        ticketNumber: ticket.ticketNumber,
        clientName: ticket.clientName,
        projectTitle: ticket.projectTitle,
        subject: ticket.subject,
        priority: ticket.priority,
        status: ticket.status,
        assignee: ticket.assignee || "Support Team",
        description: ticket.description,
        replies: ticket.replies || [],
        createdAt: ticket.createdAt,
        updatedAt: ticket.updatedAt,
      },
    });
  } catch {
    return res.status(500).json({ success: false, message: "Unable to look up ticket." });
  }
});

router.post("/support/tickets/reply", async (req, res) => {
  try {
    const ticketNumber = String(req.body?.ticketNumber || "").trim().toUpperCase();
    const clientEmail = String(req.body?.email || "").trim().toLowerCase();
    const message = String(req.body?.message || "").trim().slice(0, 3000);

    if (!ticketNumber || !clientEmail || !message) {
      return res.status(400).json({
        success: false,
        message: "Ticket ID, Email, and reply message are required.",
      });
    }

    const ticket = await ErpTicket.findOne({ ticketNumber, clientEmail });
    if (!ticket) {
      return res.status(404).json({ success: false, message: "Ticket not found." });
    }

    ticket.replies.push({ sender: ticket.clientName, role: "client", message });
    if (ticket.status === "Resolved" || ticket.status === "Closed") {
      ticket.status = "Open";
    }
    await ticket.save();

    logAudit({
      actor: clientEmail,
      action: "SUPPORT_TICKET_CLIENT_REPLIED",
      details: `${ticketNumber} (${ticket.status})`,
      req,
    });

    return res.status(200).json({
      success: true,
      message: "Reply added.",
      ticket: {
        ticketNumber: ticket.ticketNumber,
        clientName: ticket.clientName,
        projectTitle: ticket.projectTitle,
        subject: ticket.subject,
        priority: ticket.priority,
        status: ticket.status,
        assignee: ticket.assignee || "Support Team",
        description: ticket.description,
        replies: ticket.replies,
        createdAt: ticket.createdAt,
        updatedAt: ticket.updatedAt,
      },
    });
  } catch {
    return res.status(500).json({ success: false, message: "Unable to send reply." });
  }
});

// All /erp/* endpoints require approved Admin JWT
router.use("/erp", requireAdmin);

const round2 = (n) => Math.round((Number(n) || 0) * 100) / 100;

// Executive ERP Overview (live P&L, projects, HR, assets, SLA)
router.get("/erp/overview", async (req, res) => {
  try {
    const [
      employees,
      clients,
      projects,
      tasks,
      invoices,
      expenses,
      assets,
      tickets,
      newLeads,
    ] = await Promise.all([
      ErpEmployee.find().lean(),
      ErpClient.find().lean(),
      ErpProject.find().lean(),
      ErpTask.find().lean(),
      ErpInvoice.find().lean(),
      ErpExpense.find().lean(),
      ErpAsset.find().lean(),
      ErpTicket.find().lean(),
      Enquiry.countDocuments({ status: "New" }),
    ]);

    const totalInvoiced = round2(invoices.reduce((s, i) => s + (i.grandTotal || 0), 0));
    const totalCollected = round2(invoices.reduce((s, i) => s + (i.paidAmount || 0), 0));
    const pendingDues = round2(Math.max(0, totalInvoiced - totalCollected));
    const totalExpenses = round2(expenses.reduce((s, e) => s + (e.amount || 0), 0));
    const netProfit = round2(totalCollected - totalExpenses);

    const today = new Date();
    const soon = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
    const expiringAssets = assets.filter((a) => {
      if (!a.expiryDate) return false;
      const d = new Date(a.expiryDate);
      return !Number.isNaN(d.getTime()) && d <= soon;
    });

    const monthlyPayroll = round2(
      employees
        .filter((e) => e.status === "Active")
        .reduce((s, e) => s + (e.salaryMonthly || 0), 0)
    );

    return res.status(200).json({
      success: true,
      summary: {
        totalInvoiced,
        totalCollected,
        pendingDues,
        totalExpenses,
        netProfit,
        monthlyPayroll,
        activeEmployees: employees.filter((e) => e.status === "Active").length,
        totalClients: clients.length,
        activeProjects: projects.filter((p) => p.status === "Active" || p.status === "Review").length,
        completedProjects: projects.filter((p) => p.status === "Completed").length,
        openTasks: tasks.filter((t) => t.status !== "Done").length,
        doneTasks: tasks.filter((t) => t.status === "Done").length,
        openTickets: tickets.filter((t) => t.status === "Open" || t.status === "In Progress").length,
        expiringAssetsCount: expiringAssets.length,
        newLeads,
      },
      expiringAssets: expiringAssets.slice(0, 6),
      recentInvoices: [...invoices].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 5),
      activeProjectList: projects
        .filter((p) => p.status !== "Completed")
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, 5),
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

// Helper factory for standard CRUD resources
function mountCrud(pathName, Model, auditLabel, hooks = {}) {
  router.get(`/erp/${pathName}`, async (req, res) => {
    try {
      const items = await Model.find().sort({ createdAt: -1 }).limit(500).lean();
      return res.status(200).json({ success: true, items });
    } catch (error) {
      return res.status(500).json({ success: false, message: error.message });
    }
  });

  router.post(`/erp/${pathName}`, async (req, res) => {
    try {
      let body = { ...(req.body || {}) };
      if (hooks.beforeCreate) body = await hooks.beforeCreate(body);
      const created = await Model.create(body);
      logAudit({
        actor: req.admin.email,
        action: `ERP_${auditLabel}_CREATED`,
        details: created.title || created.name || created.companyName || created.invoiceNumber || created.subject || "",
        req,
      });
      return res.status(201).json({ success: true, item: created });
    } catch (error) {
      return res.status(400).json({ success: false, message: error.message });
    }
  });

  router.put(`/erp/${pathName}/:id`, async (req, res) => {
    try {
      let body = { ...(req.body || {}) };
      delete body._id;
      if (hooks.beforeUpdate) body = await hooks.beforeUpdate(body);
      const updated = await Model.findByIdAndUpdate(req.params.id, body, { new: true }).lean();
      if (!updated) return res.status(404).json({ success: false, message: `${auditLabel} not found` });
      logAudit({
        actor: req.admin.email,
        action: `ERP_${auditLabel}_UPDATED`,
        details: updated.title || updated.name || updated.companyName || updated.invoiceNumber || updated.subject || "",
        req,
      });
      return res.status(200).json({ success: true, item: updated });
    } catch (error) {
      return res.status(400).json({ success: false, message: error.message });
    }
  });

  router.delete(`/erp/${pathName}/:id`, async (req, res) => {
    try {
      const removed = await Model.findByIdAndDelete(req.params.id);
      if (!removed) return res.status(404).json({ success: false, message: `${auditLabel} not found` });
      logAudit({
        actor: req.admin.email,
        action: `ERP_${auditLabel}_DELETED`,
        details: removed.title || removed.name || removed.companyName || removed.invoiceNumber || removed.subject || "",
        req,
      });
      return res.status(200).json({ success: true, message: "Deleted" });
    } catch (error) {
      return res.status(500).json({ success: false, message: error.message });
    }
  });
}

// Compute invoice totals safely on server
function computeInvoiceTotals(body) {
  const items = Array.isArray(body.items) ? body.items : [];
  const subtotal = round2(items.reduce((s, it) => s + (Number(it.qty) || 1) * (Number(it.rate) || 0), 0));
  const gstPercent = Number(body.gstPercent ?? 18);
  const gstAmount = round2((subtotal * gstPercent) / 100);
  const grandTotal = round2(subtotal + gstAmount);
  const paidAmount = round2(body.paidAmount || 0);
  let status = body.status || "Sent";
  if (paidAmount >= grandTotal && grandTotal > 0) status = "Paid";
  else if (paidAmount > 0 && paidAmount < grandTotal) status = "Partial";
  return { ...body, items, subtotal, gstPercent, gstAmount, grandTotal, paidAmount, status };
}

mountCrud("employees", ErpEmployee, "EMPLOYEE", {
  beforeCreate: async (body) => {
    if (!body.empCode) {
      const count = await ErpEmployee.countDocuments();
      body.empCode = `DIA-EMP-${String(count + 1).padStart(3, "0")}`;
    }
    return body;
  },
});

mountCrud("clients", ErpClient, "CLIENT");

mountCrud("projects", ErpProject, "PROJECT", {
  beforeCreate: async (body) => {
    if (!body.code) {
      const count = await ErpProject.countDocuments();
      body.code = `PRJ-${String(count + 1).padStart(3, "0")}`;
    }
    if (Array.isArray(body.milestones) && body.milestones.length > 0) {
      const done = body.milestones.filter((m) => m.done).length;
      body.progress = Math.round((done / body.milestones.length) * 100);
    }
    return body;
  },
  beforeUpdate: async (body) => {
    if (Array.isArray(body.milestones) && body.milestones.length > 0) {
      const done = body.milestones.filter((m) => m.done).length;
      body.progress = Math.round((done / body.milestones.length) * 100);
    }
    return body;
  },
});

mountCrud("tasks", ErpTask, "TASK");

mountCrud("invoices", ErpInvoice, "INVOICE", {
  beforeCreate: async (body) => {
    if (!body.invoiceNumber) {
      const year = new Date().getFullYear();
      const count = await ErpInvoice.countDocuments();
      body.invoiceNumber = `DIA-${year}-${String(count + 1).padStart(4, "0")}`;
    }
    if (!body.issueDate) body.issueDate = new Date().toISOString().slice(0, 10);
    return computeInvoiceTotals(body);
  },
  beforeUpdate: async (body) => computeInvoiceTotals(body),
});

mountCrud("expenses", ErpExpense, "EXPENSE", {
  beforeCreate: async (body) => {
    if (!body.date) body.date = new Date().toISOString().slice(0, 10);
    return body;
  },
});

mountCrud("assets", ErpAsset, "ASSET");

mountCrud("tickets", ErpTicket, "TICKET", {
  beforeCreate: async (body) => {
    if (!body.ticketNumber) {
      body.ticketNumber = await generateNextTicketNumber();
    }
    if (body.clientEmail) {
      body.clientEmail = String(body.clientEmail).trim().toLowerCase();
    }
    return body;
  },
});

// Record payment on invoice
router.post("/erp/invoices/:id/payment", async (req, res) => {
  try {
    const amount = Number(req.body?.amount || 0);
    if (amount <= 0) return res.status(400).json({ success: false, message: "Enter a valid payment amount." });
    const inv = await ErpInvoice.findById(req.params.id);
    if (!inv) return res.status(404).json({ success: false, message: "Invoice not found." });

    inv.paidAmount = round2((inv.paidAmount || 0) + amount);
    if (inv.paidAmount >= inv.grandTotal) {
      inv.paidAmount = inv.grandTotal;
      inv.status = "Paid";
    } else {
      inv.status = "Partial";
    }
    await inv.save();

    logAudit({
      actor: req.admin.email,
      action: "ERP_INVOICE_PAYMENT",
      details: `${inv.invoiceNumber}: +₹${amount} (${inv.status})`,
      req,
    });
    return res.status(200).json({ success: true, item: inv });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

// Attendance: list by date or month + upsert
router.get("/erp/attendance", async (req, res) => {
  try {
    const { date, month } = req.query;
    const query = date
      ? { date }
      : month
      ? { date: { $regex: `^${month}` } }
      : {};
    const items = await ErpAttendance.find(query).sort({ date: -1 }).lean();
    return res.status(200).json({ success: true, items });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

router.post("/erp/attendance", async (req, res) => {
  try {
    const { employeeId, employeeName, date, status, checkIn, checkOut, note } = req.body || {};
    if (!employeeId || !date || !status) {
      return res.status(400).json({ success: false, message: "employeeId, date, and status are required." });
    }
    const item = await ErpAttendance.findOneAndUpdate(
      { employeeId, date },
      { employeeId, employeeName, date, status, checkIn: checkIn || "09:30", checkOut: checkOut || "18:30", note: note || "" },
      { upsert: true, new: true }
    ).lean();
    return res.status(200).json({ success: true, item });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
});

// Monthly Payroll Calculation & optional Expense posting
router.post("/erp/payroll/run", async (req, res) => {
  try {
    const month = String(req.body?.month || new Date().toISOString().slice(0, 7)); // YYYY-MM
    const postToExpenses = Boolean(req.body?.postToExpenses);

    const [employees, attendance] = await Promise.all([
      ErpEmployee.find({ status: "Active" }).lean(),
      ErpAttendance.find({ date: { $regex: `^${month}` } }).lean(),
    ]);

    const WORKING_DAYS = 26;
    const breakdown = employees.map((emp) => {
      const records = attendance.filter((a) => String(a.employeeId) === String(emp._id));
      const present = records.filter((r) => r.status === "Present").length;
      const halfDays = records.filter((r) => r.status === "Half-Day").length;
      const leaves = records.filter((r) => r.status === "Leave").length;
      const absent = records.filter((r) => r.status === "Absent").length;
      const perDay = (emp.salaryMonthly || 0) / WORKING_DAYS;
      const deduction = round2((absent + halfDays * 0.5) * perDay);
      const netPay = round2(Math.max(0, (emp.salaryMonthly || 0) - deduction));
      return {
        employeeId: emp._id,
        empCode: emp.empCode,
        name: emp.name,
        role: emp.role,
        baseSalary: emp.salaryMonthly || 0,
        present,
        halfDays,
        leaves,
        absent,
        deduction,
        netPay,
      };
    });

    const totalNet = round2(breakdown.reduce((s, r) => s + r.netPay, 0));

    if (postToExpenses && totalNet > 0) {
      await ErpExpense.create({
        title: `Staff Payroll (${month})`,
        category: "Salary",
        amount: totalNet,
        date: new Date().toISOString().slice(0, 10),
        vendor: `${breakdown.length} Active Employee(s)`,
        paymentMode: "Bank Transfer",
        note: `Auto-generated from IT ERP Payroll (${month})`,
      });
      logAudit({
        actor: req.admin.email,
        action: "ERP_PAYROLL_POSTED",
        details: `${month} payroll posted: ₹${totalNet}`,
        req,
      });
    }

    return res.status(200).json({ success: true, month, totalNet, breakdown });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

// Admin reply to a support ticket (emails client automatically)
router.post("/erp/tickets/:id/reply", async (req, res) => {
  try {
    const message = String(req.body?.message || "").trim();
    if (!message) return res.status(400).json({ success: false, message: "Reply message is required." });
    const ticket = await ErpTicket.findById(req.params.id);
    if (!ticket) return res.status(404).json({ success: false, message: "Ticket not found." });

    const sender = req.admin?.fullName || "Digital In App Support";
    ticket.replies.push({ sender, role: "admin", message });
    if (req.body?.status && ["Open", "In Progress", "Resolved", "Closed"].includes(req.body.status)) {
      ticket.status = req.body.status;
    } else if (ticket.status === "Open") {
      ticket.status = "In Progress";
    }
    await ticket.save();

    if (ticket.clientEmail) {
      transporter
        .sendMail({
          from: `"Digital In App Support" <${process.env.EMAILID}>`,
          to: ticket.clientEmail,
          subject: `[${ticket.ticketNumber}] New Reply — ${ticket.subject}`,
          html: `<div style="font-family:Inter,Arial,sans-serif;max-width:520px;margin:0 auto;padding:24px;border:1px solid #e2e8f0;border-radius:12px;">
            <p style="font-size:12px;color:#64748b;margin:0;">Ticket <strong>${escapeHtml(ticket.ticketNumber)}</strong> · Status: <strong>${escapeHtml(ticket.status)}</strong></p>
            <h3 style="margin:8px 0 12px;color:#09090b;">${escapeHtml(ticket.subject)}</h3>
            <div style="background:#f8fafc;padding:14px;border-radius:8px;font-size:14px;line-height:1.6;color:#1e293b;">${escapeHtml(message)}</div>
            <p style="margin-top:16px;font-size:12px;color:#64748b;">Reply or check status anytime at https://digitalinapp.in/support</p>
          </div>`,
        })
        .catch(() => {});
    }

    logAudit({
      actor: req.admin.email,
      action: "TICKET_REPLIED",
      details: `${ticket.ticketNumber} (${ticket.status})`,
      req,
    });

    return res.status(200).json({ success: true, item: ticket });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

// Convert CRM Lead -> ERP Client
router.post("/erp/clients/from-lead/:leadId", async (req, res) => {
  try {
    const lead = await Enquiry.findById(req.params.leadId);
    if (!lead) return res.status(404).json({ success: false, message: "Lead not found." });

    const client = await ErpClient.create({
      companyName: lead.company || lead.username,
      contactName: lead.username,
      email: lead.email,
      phone: lead.phoneNumber || "",
      source: lead.source || "Website Lead",
      status: "Active",
      notes: `Converted from Lead (${lead.serviceInterest}). ${lead.message || ""}`.trim(),
    });

    lead.status = "Won";
    await lead.save();

    logAudit({
      actor: req.admin.email,
      action: "LEAD_CONVERTED_TO_CLIENT",
      details: `${lead.username} → ${client.companyName}`,
      req,
    });

    return res.status(201).json({ success: true, client });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
