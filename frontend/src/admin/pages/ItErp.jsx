import { useEffect, useState } from "react";
import axios from "axios";
import {
  AlertTriangle,
  ArrowRight,
  BellRing,
  Briefcase,
  Building2,
  CheckCircle2,
  CreditCard,
  FileText,
  GitBranch,
  HardDrive,
  Kanban,
  KeyRound,
  LayoutDashboard,
  LifeBuoy,
  Megaphone,
  MessageSquare,
  Plus,
  Printer,
  RefreshCw,
  Send,
  Sparkles,
  Star,
  Trash2,
  TrendingUp,
  Users,
  Wallet,
  X,
} from "lucide-react";
import { FaWhatsapp } from "react-icons/fa";
import API from "../../api/api";
import { getAuthHeaders } from "../auth";
import { formatInr, printGstInvoice } from "./erp/printInvoice";
import { printQuotation, printSalarySlip } from "./erp/printDocs";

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

const ERP_ROLES = [
  "CEO / Founder",
  "Department Head",
  "Project Manager",
  "Team Leader",
  "Employee",
  "HR Manager",
  "Accountant",
];

const WORKFLOW_STAGES = [
  "Sales",
  "Planning & PM",
  "UI/UX Design",
  "Development",
  "QA & Testing",
  "SEO & Marketing",
  "Finance & Billing",
  "Delivered",
];

const makeWaLink = (phone = "", text = "") => {
  const digits = String(phone || "").replace(/\D/g, "");
  const target = digits.length === 10 ? `91${digits}` : digits;
  return `https://wa.me/${target || "917419064919"}?text=${encodeURIComponent(text)}`;
};

const CANNED_REPLIES = [
  { label: "Investigating", text: "Hi, thank you for reporting this. Our engineering team is actively investigating the issue and will share an update shortly." },
  { label: "Need Info", text: "Could you please share a screenshot or exact steps to reproduce (device/browser/branch) so we can fix this quickly?" },
  { label: "Fix Deployed", text: "Good news! We have deployed the fix to production. Please refresh/restart and confirm if everything works smoothly now." },
  { label: "Billing Resolved", text: "Your billing/renewal query has been resolved and updated on our end. You can download your GST invoice anytime at digitalinapp.in/portal." },
];

function getTicketSla(t) {
  if (!t) return null;
  if (t.status === "Resolved" || t.status === "Closed") return { label: "SLA Done", cls: "bg-emerald-50 text-emerald-700" };
  if (t.firstResponseAt) return { label: "Replied", cls: "bg-indigo-50 text-indigo-700" };
  const hoursMap = { Critical: 2, High: 4, Medium: 12, Low: 24 };
  const due = t.slaDueAt
    ? new Date(t.slaDueAt).getTime()
    : new Date(t.createdAt || Date.now()).getTime() + (hoursMap[t.priority] || 12) * 3600000;
  const diff = due - Date.now();
  if (diff <= 0) return { label: "SLA Breached", cls: "bg-rose-100 text-rose-800 ring-1 ring-rose-300" };
  const mins = Math.max(1, Math.round(diff / 60000));
  const txt = mins >= 60 ? `${Math.floor(mins / 60)}h ${mins % 60}m` : `${mins}m`;
  return { label: `SLA ${txt}`, cls: "bg-amber-50 text-amber-800 ring-1 ring-amber-200" };
}

const SALES_STAGES = [
  "New Lead",
  "CRM Entry",
  "Assigned",
  "Follow Up",
  "Future Follow Up",
  "Meeting",
  "Quotation",
  "Revision",
  "Agreement",
  "Advance Payment",
  "Project Created",
];

const TABS = [
  { id: "overview", label: "CEO Dashboard", icon: LayoutDashboard },
  { id: "salesflow", label: "Sales Lead Flow", icon: TrendingUp },
  { id: "workflow", label: "Workflow Pipeline", icon: GitBranch },
  { id: "clients", label: "Clients", icon: Building2 },
  { id: "projects", label: "Projects", icon: Briefcase },
  { id: "tasks", label: "Approvals & Tasks", icon: Kanban },
  { id: "marketing", label: "Marketing & SEO", icon: Megaphone },
  { id: "hr", label: "HR, Leaves & Payroll", icon: Users },
  { id: "ai", label: "AI Performance", icon: Sparkles },
  { id: "invoices", label: "GST Invoices", icon: FileText },
  { id: "expenses", label: "Expenses", icon: Wallet },
  { id: "assets", label: "IT & DevOps", icon: HardDrive },
  { id: "tickets", label: "Support SLA", icon: LifeBuoy },
];

const BADGE_CLS = {
  Active: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200",
  Completed: "bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200",
  Paid: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200",
  Partial: "bg-amber-50 text-amber-700 ring-1 ring-amber-200",
  Overdue: "bg-rose-50 text-rose-700 ring-1 ring-rose-200",
  Sent: "bg-sky-50 text-sky-700 ring-1 ring-sky-200",
  Draft: "bg-slate-100 text-slate-600 ring-1 ring-slate-200",
  Open: "bg-rose-50 text-rose-700 ring-1 ring-rose-200",
  "In Progress": "bg-amber-50 text-amber-700 ring-1 ring-amber-200",
  Resolved: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200",
  Closed: "bg-slate-100 text-slate-600 ring-1 ring-slate-200",
  Urgent: "bg-rose-100 text-rose-800",
  Critical: "bg-rose-100 text-rose-800",
  High: "bg-amber-100 text-amber-800",
  Medium: "bg-sky-100 text-sky-800",
  Low: "bg-slate-100 text-slate-600",
  Present: "bg-emerald-100 text-emerald-800",
  "Half-Day": "bg-amber-100 text-amber-800",
  Leave: "bg-sky-100 text-sky-800",
  Absent: "bg-rose-100 text-rose-800",
};

function Badge({ label }) {
  return (
    <span className={`inline-flex rounded-full px-2.5 py-0.5 font-mono-tech text-[10px] font-semibold ${BADGE_CLS[label] || "bg-slate-100 text-slate-600"}`}>
      {label}
    </span>
  );
}

function Modal({ title, onClose, children }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-2xl">
        <div className="sticky top-0 flex items-center justify-between border-b border-slate-100 bg-white px-6 py-4">
          <h3 className="font-display text-lg font-bold text-slate-950">{title}</h3>
          <button type="button" onClick={onClose} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700">
            <X size={18} />
          </button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}

const inputCls =
  "h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:bg-white";
const labelCls = "mb-1 block text-xs font-semibold text-slate-700";

function ItErp() {
  const [tab, setTab] = useState("overview");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");

  const [overview, setOverview] = useState(null);
  const [clients, setClients] = useState([]);
  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [attDate, setAttDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [invoices, setInvoices] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [assets, setAssets] = useState([]);
  const [tickets, setTickets] = useState([]);
  const [deptAnalytics, setDeptAnalytics] = useState(null);
  const [aiPerf, setAiPerf] = useState([]);
  const [leaves, setLeaves] = useState([]);
  const [campaigns, setCampaigns] = useState([]);
  const [deptFilter, setDeptFilter] = useState("All");
  const [digestBusy, setDigestBusy] = useState(false);
  const [reportingChart, setReportingChart] = useState([]);
  const [salesLeads, setSalesLeads] = useState([]);
  const [attReport, setAttReport] = useState([]);
  const [payroll, setPayroll] = useState(null);
  const [payrollMonth, setPayrollMonth] = useState(() => new Date().toISOString().slice(0, 7));

  const [modal, setModal] = useState(null); // { type, data }
  const [form, setForm] = useState({});
  const [replyText, setReplyText] = useState("");
  const [replyStatus, setReplyStatus] = useState("");
  const [replySending, setReplySending] = useState(false);

  const flash = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3000);
  };

  const headers = () => ({ headers: getAuthHeaders() });

  const loadAll = async () => {
    if (!API) {
      setLoading(false);
      setError("Backend API not configured.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const [ov, cl, pr, tk, em, at, inv, ex, as, ti, da, ai, lv, cm, rc, sl, mr] = await Promise.all([
        axios.get(`${API}/erp/overview`, headers()),
        axios.get(`${API}/erp/clients`, headers()),
        axios.get(`${API}/erp/projects`, headers()),
        axios.get(`${API}/erp/tasks`, headers()),
        axios.get(`${API}/erp/employees`, headers()),
        axios.get(`${API}/erp/attendance?date=${attDate}`, headers()),
        axios.get(`${API}/erp/invoices`, headers()),
        axios.get(`${API}/erp/expenses`, headers()),
        axios.get(`${API}/erp/assets`, headers()),
        axios.get(`${API}/erp/tickets`, headers()),
        axios.get(`${API}/erp/department-analytics`, headers()),
        axios.get(`${API}/erp/ai-performance`, headers()),
        axios.get(`${API}/erp/leaves`, headers()),
        axios.get(`${API}/erp/campaigns`, headers()),
        axios.get(`${API}/erp/reporting-flow`, headers()),
        axios.get(`${API}/erp/sales-pipeline`, headers()),
        axios.get(`${API}/erp/attendance/monthly-report?month=${payrollMonth}`, headers()),
      ]);
      setOverview(ov.data);
      setClients(cl.data.items || []);
      setProjects(pr.data.items || []);
      setTasks(tk.data.items || []);
      setEmployees(em.data.items || []);
      setAttendance(at.data.items || []);
      setInvoices(inv.data.items || []);
      setExpenses(ex.data.items || []);
      setAssets(as.data.items || []);
      setTickets(ti.data.items || []);
      setDeptAnalytics(da.data);
      setAiPerf(ai.data.analysis || []);
      setLeaves(lv.data.items || []);
      setCampaigns(cm.data.items || []);
      setReportingChart(rc.data.chart || []);
      setSalesLeads(sl.data.leads || []);
      setAttReport(mr.data.report || []);
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to load ERP data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, [attDate]);

  const submitResource = async (endpoint, payload, closeMsg = "Saved!") => {
    try {
      if (payload._id) {
        await axios.put(`${API}/erp/${endpoint}/${payload._id}`, payload, headers());
      } else {
        await axios.post(`${API}/erp/${endpoint}`, payload, headers());
      }
      setModal(null);
      flash(closeMsg);
      await loadAll();
    } catch (err) {
      alert(err?.response?.data?.message || "Operation failed.");
    }
  };

  const removeResource = async (endpoint, id, label = "item") => {
    if (!window.confirm(`Delete this ${label}?`)) return;
    try {
      await axios.delete(`${API}/erp/${endpoint}/${id}`, headers());
      flash("Deleted.");
      await loadAll();
    } catch (err) {
      alert(err?.response?.data?.message || "Delete failed.");
    }
  };

  const markAttendance = async (emp, status) => {
    try {
      await axios.post(
        `${API}/erp/attendance`,
        { employeeId: emp._id, employeeName: emp.name, date: attDate, status },
        headers()
      );
      flash(`${emp.name}: ${status}`);
      const res = await axios.get(`${API}/erp/attendance?date=${attDate}`, headers());
      setAttendance(res.data.items || []);
    } catch (err) {
      alert(err?.response?.data?.message || "Failed to mark attendance.");
    }
  };

  const runPayroll = async (postToExpenses = false) => {
    if (postToExpenses && !window.confirm(`Post ${payrollMonth} net payroll as a Salary Expense?`)) return;
    try {
      const res = await axios.post(`${API}/erp/payroll/run`, { month: payrollMonth, postToExpenses }, headers());
      setPayroll(res.data);
      if (postToExpenses) {
        flash("Payroll posted to Expenses!");
        await loadAll();
      }
    } catch (err) {
      alert(err?.response?.data?.message || "Payroll calculation failed.");
    }
  };

  const recordPayment = async (inv) => {
    const due = Math.max(0, (inv.grandTotal || 0) - (inv.paidAmount || 0));
    const input = window.prompt(`Enter payment received for ${inv.invoiceNumber} (Due: ₹${due}):`, String(due));
    if (!input) return;
    const amt = Number(input);
    if (!amt || amt <= 0) return alert("Enter a valid positive amount.");
    try {
      await axios.post(`${API}/erp/invoices/${inv._id}/payment`, { amount: amt }, headers());
      flash(`Recorded ₹${amt} on ${inv.invoiceNumber}`);
      await loadAll();
    } catch (err) {
      alert(err?.response?.data?.message || "Payment update failed.");
    }
  };

  const toggleMilestone = async (project, mIdx) => {
    const nextMs = (project.milestones || []).map((m, i) => (i === mIdx ? { ...m, done: !m.done } : m));
    await submitResource("projects", { ...project, milestones: nextMs }, "Milestone updated!");
  };

  const openTicketThread = (ticket) => {
    setReplyText("");
    setReplyStatus(ticket.status === "Open" ? "In Progress" : ticket.status);
    setModal({ type: "ticketThread", data: ticket });
  };

  const sendAdminReply = async () => {
    const ticket = modal?.data;
    const message = replyText.trim();
    if (!ticket || !message) return;
    setReplySending(true);
    try {
      const res = await axios.post(
        `${API}/erp/tickets/${ticket._id}/reply`,
        { message, status: replyStatus || undefined },
        headers()
      );
      const updated = res.data?.item;
      setReplyText("");
      setModal({ type: "ticketThread", data: updated });
      setTickets((prev) => prev.map((t) => (t._id === updated._id ? updated : t)));
      flash(
        updated.clientEmail
          ? `Reply sent & emailed to ${updated.clientEmail}`
          : "Reply added to ticket thread!"
      );
    } catch (err) {
      alert(err?.response?.data?.message || "Failed to send reply.");
    } finally {
      setReplySending(false);
    }
  };

  const runEmailDigest = async () => {
    setDigestBusy(true);
    try {
      const res = await axios.post(`${API}/erp/automations/run-alerts`, {}, headers());
      const c = res.data?.counts || {};
      flash(
        `Digest ${res.data?.emailed ? "emailed" : "checked"}: ${c.expiringAssets} renewals, ${c.overdueInvoices} overdue, ${c.pendingLeaves} leaves.`
      );
    } catch (err) {
      alert(err?.response?.data?.message || "Failed to run automation alerts.");
    } finally {
      setDigestBusy(false);
    }
  };

  const advanceProjectStage = async (project, targetStage) => {
    try {
      const res = await axios.post(
        `${API}/erp/projects/${project._id}/advance-stage`,
        { stage: targetStage, spawnTasks: true },
        headers()
      );
      const added = res.data?.createdTasks?.length || 0;
      flash(`Moved "${project.title}" → ${targetStage}${added ? ` (+${added} auto-task)` : ""}`);
      await loadAll();
    } catch (err) {
      alert(err?.response?.data?.message || "Failed to advance workflow stage.");
    }
  };

  const reviewLeave = async (leaveId, status) => {
    try {
      await axios.put(`${API}/erp/leaves/${leaveId}`, { status }, headers());
      flash(`Leave ${status} & employee notified by email.`);
      await loadAll();
    } catch (err) {
      alert(err?.response?.data?.message || "Failed to update leave.");
    }
  };

  const saveStaffAccess = async () => {
    try {
      const res = await axios.post(
        `${API}/erp/employees/${form._id}/access`,
        {
          erpRole: form.erpRole,
          isDeptHead: Boolean(form.isDeptHead),
          portalEnabled: Boolean(form.portalEnabled),
          password: form.newPassword || undefined,
        },
        headers()
      );
      setModal(null);
      flash(res.data?.message || `Staff RBAC login updated for ${form.name}!`);
      await loadAll();
    } catch (err) {
      alert(err?.response?.data?.message || "Failed to update login access.");
    }
  };

  const approveOrRejectTask = async (task, action) => {
    let note = "";
    if (action === "reject") {
      note = window.prompt("Correction feedback for employee (sent by email):", "Please fix and resubmit.");
      if (note === null) return;
    }
    try {
      const res = await axios.post(`${API}/erp/tasks/${task._id}/approve`, { action, note }, headers());
      flash(
        action === "reject"
          ? "Sent for Correction & employee notified!"
          : `Approved → ${res.data?.item?.approvalStage}`
      );
      await loadAll();
    } catch (err) {
      alert(err?.response?.data?.message || "Approval action failed.");
    }
  };

  const updateSalesStage = async (lead, nextStage, extra = {}) => {
    try {
      const res = await axios.post(
        `${API}/erp/sales-pipeline/${lead._id}/stage`,
        { salesStage: nextStage, ...extra },
        headers()
      );
      flash(
        res.data?.createdProject
          ? `Project created: ${res.data.createdProject.title}!`
          : `Lead moved → ${nextStage}`
      );
      await loadAll();
    } catch (err) {
      alert(err?.response?.data?.message || "Sales stage update failed.");
    }
  };

  const reviewAttendance = async (recId) => {
    try {
      await axios.post(`${API}/erp/attendance/${recId}/review`, {}, headers());
      flash("Attendance HR reviewed ✓");
      await loadAll();
    } catch (err) {
      alert(err?.response?.data?.message || "Review failed.");
    }
  };

  const s = overview?.summary || {};

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-800 bg-[#09090B] p-6 text-white md:flex-row md:items-center">
        <div>
          <p className="font-mono-tech text-[10px] font-medium uppercase tracking-[0.2em] text-indigo-400">
            Digital In App · Operations Suite
          </p>
          <h1 className="mt-1 font-display text-2xl font-extrabold tracking-tight">
            IT Company ERP
          </h1>
          <p className="mt-1 text-xs text-slate-400">
            Clients · Projects · Sprint Board · HR &amp; Payroll · GST Invoices · Expenses · IT Assets · Support SLA
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <a
            href="/erp-login"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex w-fit items-center gap-1.5 rounded-lg border border-indigo-400/30 bg-indigo-500/15 px-3.5 py-2 text-xs font-semibold text-indigo-200 hover:bg-indigo-500/25"
          >
            <KeyRound size={13} /> Team ERP Login
          </a>
          <button
            type="button"
            disabled={digestBusy}
            onClick={runEmailDigest}
            className="inline-flex w-fit items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.06] px-3.5 py-2 text-xs font-semibold text-white hover:bg-white/[0.12] disabled:opacity-50"
          >
            <BellRing size={13} /> {digestBusy ? "Sending..." : "Run Email Alerts"}
          </button>
          <button
            type="button"
            onClick={loadAll}
            className="inline-flex w-fit items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.06] px-3.5 py-2 text-xs font-semibold text-white hover:bg-white/[0.12]"
          >
            <RefreshCw size={13} /> Sync ERP
          </button>
        </div>
      </div>

      {toast && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-semibold text-emerald-800">
          <CheckCircle2 size={15} /> {toast}
        </div>
      )}
      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      {/* TABS */}
      <div className="flex flex-wrap gap-1.5">
        {TABS.map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition ${
                active
                  ? "bg-slate-950 text-white"
                  : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-950"
              }`}
            >
              <Icon size={13} /> {t.label}
            </button>
          );
        })}
      </div>

      {loading && !overview ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-500">
          Loading IT Company ERP...
        </div>
      ) : (
        <>
          {/* 1. OVERVIEW DASHBOARD */}
          {tab === "overview" && (
            <div className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {[
                  ["Total Invoiced", formatInr(s.totalInvoiced), FileText, "text-indigo-600 bg-indigo-50"],
                  ["Collected Revenue", formatInr(s.totalCollected), TrendingUp, "text-emerald-600 bg-emerald-50"],
                  ["Pending Dues", formatInr(s.pendingDues), CreditCard, "text-amber-600 bg-amber-50"],
                  ["Net Profit", formatInr(s.netProfit), Wallet, s.netProfit >= 0 ? "text-emerald-600 bg-emerald-50" : "text-rose-600 bg-rose-50"],
                  ["Active Projects", s.activeProjects ?? 0, Briefcase, "text-sky-600 bg-sky-50"],
                  ["Open Sprint Tasks", s.openTasks ?? 0, Kanban, "text-purple-600 bg-purple-50"],
                  ["Active Employees", s.activeEmployees ?? 0, Users, "text-slate-700 bg-slate-100"],
                  ["Open Tickets / SLA Breached", `${s.openTickets ?? 0} / ${s.slaBreachedCount ?? 0}`, AlertTriangle, (s.slaBreachedCount ?? 0) > 0 ? "text-rose-700 bg-rose-100" : "text-rose-600 bg-rose-50"],
                ].map(([label, val, Icon, cls]) => (
                  <div key={label} className="rounded-2xl border border-slate-200 bg-white p-5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-slate-500">{label}</span>
                      <span className={`flex h-8 w-8 items-center justify-center rounded-lg ${cls}`}>
                        <Icon size={15} />
                      </span>
                    </div>
                    <p className="mt-3 font-display text-2xl font-extrabold text-slate-950">{val}</p>
                  </div>
                ))}
              </div>

              {/* 10-DEPARTMENT LIVE PERFORMANCE BARS */}
              <div className="rounded-2xl border border-slate-200 bg-white p-6">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="font-display text-base font-bold text-slate-950">
                      10-Department Live Performance
                    </h2>
                    <p className="text-xs text-slate-500">
                      Overall task completion: <strong>{deptAnalytics?.overallCompletion ?? 0}%</strong> · Click any department to filter its tasks.
                    </p>
                  </div>
                  <span className="rounded-full bg-indigo-50 px-3 py-1 font-mono-tech text-[10px] font-bold text-indigo-700">
                    Leads Won: {deptAnalytics?.wonLeads ?? 0}/{deptAnalytics?.totalLeads ?? 0}
                  </span>
                </div>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
                  {(deptAnalytics?.departments || []).map((d) => (
                    <button
                      key={d.department}
                      type="button"
                      onClick={() => { setDeptFilter(d.department); setTab("tasks"); }}
                      className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-left transition hover:border-indigo-300 hover:bg-indigo-50/40"
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="truncate text-xs font-bold text-slate-900">{d.department}</span>
                        <span className="font-mono-tech text-[11px] font-bold text-indigo-600">{d.completionPct}%</span>
                      </div>
                      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                        <div className="h-full rounded-full bg-indigo-600" style={{ width: `${d.completionPct}%` }} />
                      </div>
                      <p className="mt-2 text-[10px] text-slate-500">
                        {d.employees} staff · {d.metricLabel}
                      </p>
                    </button>
                  ))}
                </div>
              </div>

              {/* DEPARTMENT REPORTING FLOW (ORG CHART) */}
              <div className="rounded-2xl border border-slate-200 bg-white p-6">
                <h2 className="font-display text-base font-bold text-slate-950">
                  Department Reporting Flow (Org Hierarchy)
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  Official escalation chain from Team Lead / Head up to CTO, Project Manager, Marketing Head &amp; CEO.
                </p>
                <div className="mt-4 overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-slate-200 bg-slate-50 font-mono-tech text-[10px] uppercase tracking-wider text-slate-500">
                      <tr>
                        <th className="px-4 py-2.5">Department</th>
                        <th className="px-4 py-2.5">Lead / Head</th>
                        <th className="px-4 py-2.5">Reports To</th>
                        <th className="px-4 py-2.5">Assigned Staff</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {reportingChart.map((r) => (
                        <tr key={r.department}>
                          <td className="px-4 py-2.5 font-bold text-slate-900">{r.department}</td>
                          <td className="px-4 py-2.5 text-indigo-700 font-semibold">{r.headTitle} ({r.headName})</td>
                          <td className="px-4 py-2.5 font-semibold text-slate-700">→ {r.reportsTo}</td>
                          <td className="px-4 py-2.5 text-slate-500">{r.memberCount}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="grid gap-6 lg:grid-cols-2">
                <div className="rounded-2xl border border-slate-200 bg-white p-6">
                  <div className="mb-4 flex items-center justify-between">
                    <h2 className="font-display text-base font-bold text-slate-950">Active Projects</h2>
                    <button type="button" onClick={() => setTab("projects")} className="text-xs font-semibold text-indigo-600">View all</button>
                  </div>
                  {(overview?.activeProjectList || []).length === 0 ? (
                    <p className="text-xs text-slate-500">No active projects yet. Create one in Projects tab.</p>
                  ) : (
                    <div className="space-y-3">
                      {overview.activeProjectList.map((p) => (
                        <div key={p._id} className="rounded-xl border border-slate-100 bg-slate-50 p-3.5">
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-sm font-bold text-slate-900">{p.title}</p>
                            <Badge label={p.status} />
                          </div>
                          <p className="mt-0.5 text-xs text-slate-500">{p.clientName || "Internal"} · Due {p.deadline || "TBD"}</p>
                          <div className="mt-2.5 flex items-center gap-2">
                            <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-200">
                              <div className="h-full rounded-full bg-indigo-600" style={{ width: `${p.progress || 0}%` }} />
                            </div>
                            <span className="font-mono-tech text-[10px] font-semibold text-slate-600">{p.progress || 0}%</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-6">
                  <div className="mb-4 flex items-center justify-between">
                    <h2 className="font-display text-base font-bold text-slate-950">Recent Invoices &amp; Alerts</h2>
                    <button type="button" onClick={() => setTab("invoices")} className="text-xs font-semibold text-indigo-600">Open Billing</button>
                  </div>
                  <div className="space-y-2.5">
                    {(overview?.recentInvoices || []).map((inv) => (
                      <div key={inv._id} className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 px-3.5 py-2.5 text-xs">
                        <div>
                          <p className="font-bold text-slate-900">{inv.invoiceNumber} · {inv.clientName}</p>
                          <p className="text-slate-500">Paid {formatInr(inv.paidAmount)} / {formatInr(inv.grandTotal)}</p>
                        </div>
                        <Badge label={inv.status} />
                      </div>
                    ))}
                    {(overview?.expiringAssets || []).map((a) => (
                      <div key={a._id} className="flex items-center justify-between rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs">
                        <span className="font-semibold text-amber-900">Renewal Alert: {a.name} ({a.type})</span>
                        <span className="font-mono-tech text-amber-700">{a.expiryDate}</span>
                      </div>
                    ))}
                    {!(overview?.recentInvoices?.length || overview?.expiringAssets?.length) && (
                      <p className="text-xs text-slate-500">No invoices or renewal alerts yet.</p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* SALES CRM LEAD-TO-PROJECT FLOWCHART */}
          {tab === "salesflow" && (
            <div className="space-y-4">
              <div>
                <h2 className="font-display text-lg font-bold">Sales CRM Lead-to-Project Flow ({salesLeads.length})</h2>
                <p className="text-xs text-slate-500">
                  New Lead → CRM Entry → Assign Exec → Follow Up → Interested? (Future Follow Up / Meeting) → Quotation → Revision / Agreement → Advance Payment → Create Project.
                </p>
              </div>
              <div className="space-y-3">
                {salesLeads.map((l) => (
                  <div key={l._id} className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 lg:flex-row lg:items-center">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-display text-sm font-bold text-slate-950">{l.username}</span>
                        {l.company && <span className="text-xs text-slate-500">({l.company})</span>}
                        <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 font-mono-tech text-[10px] font-semibold text-indigo-700">
                          {l.salesStage || "New Lead"}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-slate-500">
                        {l.serviceInterest} · {l.email} {l.phoneNumber ? `· ${l.phoneNumber}` : ""} {l.assignedTo ? `· Exec: ${l.assignedTo}` : ""}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        value={l.salesStage || "New Lead"}
                        onChange={(e) => {
                          const stage = e.target.value;
                          if (stage === "Advance Payment") {
                            const amt = Number(window.prompt("Advance payment received (₹):", String(l.advanceAmount || 0)) || 0);
                            updateSalesStage(l, stage, { advanceAmount: amt });
                          } else {
                            updateSalesStage(l, stage);
                          }
                        }}
                        className="h-8 rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs font-semibold"
                      >
                        {SALES_STAGES.map((st) => <option key={st} value={st}>{st}</option>)}
                      </select>
                      <button
                        type="button"
                        onClick={() => {
                          const exec = window.prompt("Assign Sales Executive:", l.assignedTo || "");
                          if (exec !== null) updateSalesStage(l, "Assigned", { assignedTo: exec });
                        }}
                        className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        Assign Exec
                      </button>
                      {l.salesStage !== "Project Created" && (
                        <button
                          type="button"
                          onClick={() => updateSalesStage(l, "Project Created")}
                          className="rounded-lg bg-emerald-600 px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-emerald-500"
                        >
                          Create Project →
                        </button>
                      )}
                    </div>
                  </div>
                ))}
                {salesLeads.length === 0 && (
                  <p className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
                    No website leads yet. New enquiries automatically appear here &amp; email Sales Manager!
                  </p>
                )}
              </div>
            </div>
          )}

          {/* WORKFLOW PIPELINE (8-STAGE AUTOMATION) */}
          {tab === "workflow" && (
            <div className="space-y-4">
              <div>
                <h2 className="font-display text-lg font-bold">Cross-Department Project Workflow</h2>
                <p className="text-xs text-slate-500">
                  Sales → PM → UI/UX → Development → QA → SEO &amp; Marketing → Finance → Delivered. Advancing a stage auto-spawns the next department&apos;s tasks!
                </p>
              </div>
              <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
                {WORKFLOW_STAGES.map((stage, idx) => {
                  const stageProjects = projects.filter((p) => (p.stage || "Planning & PM") === stage);
                  const nextStage = WORKFLOW_STAGES[idx + 1];
                  return (
                    <div key={stage} className="rounded-2xl border border-slate-200 bg-slate-50/70 p-3.5">
                      <div className="mb-3 flex items-center justify-between">
                        <span className="font-display text-xs font-bold text-slate-800">{idx + 1}. {stage}</span>
                        <span className="rounded-full bg-white px-2 py-0.5 font-mono-tech text-[10px] font-bold text-slate-600">{stageProjects.length}</span>
                      </div>
                      <div className="space-y-2.5">
                        {stageProjects.map((p) => (
                          <div key={p._id} className="rounded-xl border border-slate-200 bg-white p-3.5">
                            <p className="text-xs font-bold text-slate-950">{p.title}</p>
                            <p className="mt-0.5 text-[11px] text-slate-500">{p.clientName || "Internal"} · {p.progress || 0}%</p>
                            {nextStage && (
                              <button
                                type="button"
                                onClick={() => advanceProjectStage(p, nextStage)}
                                className="mt-2.5 inline-flex w-full items-center justify-center gap-1 rounded-lg bg-indigo-600 px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-indigo-500"
                              >
                                Move to {nextStage} <ArrowRight size={11} />
                              </button>
                            )}
                          </div>
                        ))}
                        {stageProjects.length === 0 && (
                          <p className="rounded-lg border border-dashed border-slate-200 py-5 text-center text-[11px] text-slate-400">Empty</p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* 2. CLIENTS */}
          {tab === "clients" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-bold">Clients ({clients.length})</h2>
                <button
                  type="button"
                  onClick={() => {
                    setForm({ companyName: "", contactName: "", email: "", phone: "", gstin: "", address: "", status: "Active" });
                    setModal({ type: "client" });
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-slate-950 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-600"
                >
                  <Plus size={14} /> Add Client
                </button>
              </div>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {clients.map((c) => (
                  <div key={c._id} className="rounded-2xl border border-slate-200 bg-white p-5">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-display text-base font-bold text-slate-950">{c.companyName}</h3>
                        <p className="text-xs text-slate-500">{c.contactName || "—"}</p>
                      </div>
                      <Badge label={c.status} />
                    </div>
                    <div className="mt-3 space-y-1 text-xs text-slate-600">
                      {c.email && <p>{c.email}</p>}
                      {c.phone && <p>{c.phone}</p>}
                      {c.gstin && <p className="font-mono-tech text-[11px]">GSTIN: {c.gstin}</p>}
                    </div>
                    <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-100 pt-3">
                      <button
                        type="button"
                        onClick={() => {
                          setForm({ title: "", clientId: c._id, clientName: c.companyName, category: "Web App", status: "Active", budget: 0, deadline: "", techStack: "", milestones: [] });
                          setModal({ type: "project" });
                        }}
                        className="rounded-md bg-indigo-50 px-2.5 py-1 text-[11px] font-semibold text-indigo-700"
                      >
                        + Project
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setForm({ clientId: c._id, clientName: c.companyName, clientEmail: c.email, clientGstin: c.gstin, clientAddress: c.address, gstPercent: 18, items: [{ description: "Development Service", qty: 1, rate: 0 }] });
                          setModal({ type: "invoice" });
                        }}
                        className="rounded-md bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700"
                      >
                        + Invoice
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setForm({ clientName: c.companyName, projectTitle: "", validTill: "15 Days", gstPercent: 18, notes: "Includes UI/UX, development, QA testing & 30-day launch support.", items: [{ description: "Custom Software Development", qty: 1, rate: 0 }] });
                          setModal({ type: "quotation" });
                        }}
                        className="rounded-md bg-sky-50 px-2.5 py-1 text-[11px] font-semibold text-sky-700"
                      >
                        + Quote
                      </button>
                      <a
                        href={makeWaLink(c.phone, `Hi ${c.contactName || c.companyName}, greetings from Digital In App Pvt. Ltd.! Following up on your project.`)}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700"
                        title="WhatsApp Follow-up"
                      >
                        <FaWhatsapp size={11} /> WA
                      </a>
                      <button type="button" onClick={() => { setForm(c); setModal({ type: "client" }); }} className="rounded-md border border-slate-200 px-2.5 py-1 text-[11px] font-semibold text-slate-600">Edit</button>
                      <button type="button" onClick={() => removeResource("clients", c._id, "client")} className="ml-auto text-rose-600"><Trash2 size={14} /></button>
                    </div>
                  </div>
                ))}
                {clients.length === 0 && <p className="col-span-full rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">No clients yet. Add your first client or convert a lead from Leads CRM.</p>}
              </div>
            </div>
          )}

          {/* 3. PROJECTS */}
          {tab === "projects" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-bold">IT Projects ({projects.length})</h2>
                <button
                  type="button"
                  onClick={() => {
                    setForm({ title: "", clientName: "", category: "Web App", status: "Active", budget: 0, paidAmount: 0, deadline: "", manager: "", techStack: "", milestonesText: "Discovery & UI\nDevelopment\nQA & Launch" });
                    setModal({ type: "project" });
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-slate-950 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-600"
                >
                  <Plus size={14} /> New Project
                </button>
              </div>
              <div className="grid gap-4 lg:grid-cols-2">
                {projects.map((p) => {
                  const pTasks = tasks.filter(
                    (t) => String(t.projectId) === String(p._id) || (t.projectTitle && t.projectTitle === p.title)
                  );
                  const doneCnt = pTasks.filter((t) => t.status === "Done").length;
                  const progCnt = pTasks.filter((t) => t.status === "In Progress").length;
                  const revCnt = pTasks.filter((t) => t.status === "Review").length;
                  const todoCnt = pTasks.filter((t) => (t.status || "Backlog") === "Backlog").length;
                  return (
                  <div key={p._id} className="rounded-2xl border border-slate-200 bg-white p-5">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="font-mono-tech text-[10px] font-semibold text-indigo-600">{p.code} · {p.category} · {p.stage || "Planning & PM"}</span>
                        <h3 className="font-display text-lg font-bold text-slate-950">{p.title}</h3>
                        <p className="text-xs text-slate-500">{p.clientName || "Internal"} · Deadline: {p.deadline || "TBD"}</p>
                      </div>
                      <Badge label={p.status} />
                    </div>
                    {p.description && <p className="mt-2 line-clamp-2 text-xs text-slate-600">{p.description}</p>}
                    <div className="mt-4 flex items-center gap-3">
                      <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100">
                        <div className="h-full rounded-full bg-indigo-600" style={{ width: `${p.progress || 0}%` }} />
                      </div>
                      <span className="font-mono-tech text-xs font-bold text-slate-700">{p.progress || 0}%</span>
                    </div>
                    <div className="mt-3 flex flex-wrap gap-1.5 font-mono-tech text-[10px] font-semibold">
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 text-slate-800">Tasks: {pTasks.length}</span>
                      <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-emerald-700">Done: {doneCnt}</span>
                      <span className="rounded-full bg-amber-50 px-2 py-0.5 text-amber-700">In Prog: {progCnt}</span>
                      <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-indigo-700">Review: {revCnt}</span>
                      {todoCnt > 0 && <span className="rounded-full bg-rose-50 px-2 py-0.5 text-rose-700">Todo: {todoCnt}</span>}
                    </div>
                    <div className="mt-3 flex flex-wrap gap-3 text-xs text-slate-600">
                      <span>Budget: <strong>{formatInr(p.budget)}</strong></span>
                      <span>Received: <strong className="text-emerald-700">{formatInr(p.paidAmount)}</strong></span>
                      {p.manager && <span>Lead: {p.manager}</span>}
                    </div>
                    {(p.milestones || []).length > 0 && (
                      <div className="mt-4 space-y-1.5 border-t border-slate-100 pt-3">
                        <p className="font-mono-tech text-[10px] uppercase tracking-wider text-slate-400">Milestones (click to toggle)</p>
                        {p.milestones.map((m, idx) => (
                          <button key={idx} type="button" onClick={() => toggleMilestone(p, idx)} className="flex w-full items-center gap-2 rounded-lg px-2 py-1 text-left text-xs hover:bg-slate-50">
                            <CheckCircle2 size={14} className={m.done ? "text-emerald-600" : "text-slate-300"} />
                            <span className={m.done ? "text-slate-400 line-through" : "text-slate-800"}>{m.title}</span>
                          </button>
                        ))}
                      </div>
                    )}
                    <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-100 pt-3">
                      <button
                        type="button"
                        onClick={() => setModal({ type: "projectDetails", data: p })}
                        className="rounded-md bg-slate-950 px-3 py-1 text-xs font-semibold text-white hover:bg-indigo-600"
                      >
                        Details &amp; Tasks ({pTasks.length})
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setForm({
                            ...p,
                            techStack: Array.isArray(p.techStack) ? p.techStack.join(", ") : "",
                            assignedTeamText: Array.isArray(p.assignedTeam) ? p.assignedTeam.join(", ") : "",
                            milestonesText: (p.milestones || []).map((m) => m.title).join("\n"),
                          });
                          setModal({ type: "project" });
                        }}
                        className="rounded-md border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-700"
                      >
                        Edit
                      </button>
                      {(p.assignedTeam || []).length > 0 && (
                        <button
                          type="button"
                          onClick={async () => {
                            try {
                              await axios.post(`${API}/erp/projects/${p._id}/notify-team`, { emails: p.assignedTeam }, headers());
                              flash(`Notified ${p.assignedTeam.length} team member(s)!`);
                            } catch (err) {
                              alert(err?.response?.data?.message || "Failed to notify team.");
                            }
                          }}
                          className="rounded-md bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
                        >
                          Notify Team
                        </button>
                      )}
                      <button type="button" onClick={() => removeResource("projects", p._id, "project")} className="ml-auto text-rose-600"><Trash2 size={14} /></button>
                    </div>
                  </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* 4. SPRINT TASK BOARD (KANBAN) */}
          {tab === "tasks" && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-lg font-bold">
                  Department Sprint Board ({deptFilter === "All" ? tasks.length : tasks.filter((t) => (t.department || "Development") === deptFilter).length})
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    setForm({ title: "", projectTitle: "", department: deptFilter === "All" ? "Development" : deptFilter, taskType: "Feature", assignee: "", assigneeEmail: "", priority: "Medium", status: "Backlog", dueDate: "", estHours: 4 });
                    setModal({ type: "task" });
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-slate-950 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-600"
                >
                  <Plus size={14} /> Add Task
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {["All", ...CORE_DEPARTMENTS].map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setDeptFilter(d)}
                    className={`rounded-full px-3 py-1 text-[11px] font-semibold transition ${
                      deptFilter === d ? "bg-indigo-600 text-white" : "bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50"
                    }`}
                  >
                    {d}
                  </button>
                ))}
              </div>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                {["Backlog", "In Progress", "Review", "Done"].map((col) => {
                  const colTasks = tasks.filter(
                    (t) =>
                      (t.status || "Backlog") === col &&
                      (deptFilter === "All" || (t.department || "Development") === deptFilter)
                  );
                  return (
                    <div key={col} className="rounded-2xl border border-slate-200 bg-slate-50/70 p-3.5">
                      <div className="mb-3 flex items-center justify-between px-1">
                        <span className="font-display text-xs font-bold uppercase tracking-wider text-slate-700">{col}</span>
                        <span className="rounded-full bg-white px-2 py-0.5 font-mono-tech text-[10px] font-bold text-slate-600">{colTasks.length}</span>
                      </div>
                      <div className="space-y-2.5">
                        {colTasks.map((t) => (
                          <div key={t._id} className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-2xs">
                            <div className="flex items-start justify-between gap-2">
                              <div className="flex flex-wrap gap-1">
                                <Badge label={t.priority} />
                                {t.department && <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[9px] font-semibold text-slate-600">{t.department}</span>}
                              </div>
                              <button type="button" onClick={() => removeResource("tasks", t._id, "task")} className="text-slate-300 hover:text-rose-600"><Trash2 size={13} /></button>
                            </div>
                            <p className="mt-2 text-xs font-bold text-slate-950">{t.title}</p>
                            <p className="mt-1 inline-flex rounded bg-indigo-50 px-1.5 py-0.5 font-mono-tech text-[9px] font-bold text-indigo-700">
                              {t.approvalStage || "Employee Work"}
                            </p>
                            {t.projectTitle && <p className="mt-1 text-[11px] text-indigo-600">{t.projectTitle}</p>}
                            <p className="mt-1 text-[11px] text-slate-500">{t.assignee || "Unassigned"} {t.dueDate ? `· ${t.dueDate}` : ""}</p>
                            <div className="mt-2 flex gap-1">
                              <button
                                type="button"
                                onClick={() => approveOrRejectTask(t, "approve")}
                                className="flex-1 rounded bg-emerald-600 px-2 py-1 text-[10px] font-semibold text-white hover:bg-emerald-500"
                              >
                                Approve →
                              </button>
                              <button
                                type="button"
                                onClick={() => approveOrRejectTask(t, "reject")}
                                className="flex-1 rounded bg-rose-50 px-2 py-1 text-[10px] font-semibold text-rose-700 hover:bg-rose-100"
                              >
                                Correction
                              </button>
                            </div>
                            <select
                              value={t.status}
                              onChange={(e) => submitResource("tasks", { ...t, status: e.target.value }, `Moved to ${e.target.value}`)}
                              className="mt-2.5 h-7 w-full rounded-md border border-slate-200 bg-slate-50 px-2 text-[11px] font-semibold outline-none"
                            >
                              {["Backlog", "In Progress", "Review", "Done"].map((st) => (
                                <option key={st} value={st}>{st}</option>
                              ))}
                            </select>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* MARKETING & SEO CAMPAIGNS */}
          {tab === "marketing" && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-display text-lg font-bold">Digital Marketing &amp; SEO / AI SEO ({campaigns.length})</h2>
                  <p className="text-xs text-slate-500">Track Google Ads, Meta Ads, Social Media, On-Page, Local GBP &amp; AI SEO / GEO keywords.</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setForm({ department: "SEO Department", title: "", clientName: "", channel: "AI SEO / GEO", targetKeyword: "", rankingPos: 0, budget: 0, spent: 0, leadsGenerated: 0, owner: "", status: "Active" });
                    setModal({ type: "campaign" });
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-slate-950 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-600"
                >
                  <Plus size={14} /> Add Campaign / SEO Task
                </button>
              </div>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {campaigns.map((c) => (
                  <div key={c._id} className="rounded-2xl border border-slate-200 bg-white p-5">
                    <div className="flex items-start justify-between gap-2">
                      <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 font-mono-tech text-[10px] font-semibold text-indigo-700">{c.channel}</span>
                      <Badge label={c.status} />
                    </div>
                    <h3 className="mt-2 font-display text-base font-bold text-slate-950">{c.title}</h3>
                    <p className="text-xs text-slate-500">{c.department} {c.clientName ? `· ${c.clientName}` : ""}</p>
                    <div className="mt-3 space-y-1 text-xs text-slate-600">
                      {c.targetKeyword && <p>Keyword: <strong>{c.targetKeyword}</strong> {c.rankingPos ? `(Rank #${c.rankingPos})` : ""}</p>}
                      <p>Budget: {formatInr(c.budget)} · Spent: {formatInr(c.spent)} · Leads: <strong>{c.leadsGenerated || 0}</strong></p>
                    </div>
                    <div className="mt-3 flex gap-2 border-t border-slate-100 pt-3">
                      <button type="button" onClick={() => { setForm(c); setModal({ type: "campaign" }); }} className="text-xs font-semibold text-indigo-600">Edit</button>
                      <button type="button" onClick={() => removeResource("campaigns", c._id, "campaign")} className="ml-auto text-rose-600"><Trash2 size={14} /></button>
                    </div>
                  </div>
                ))}
                {campaigns.length === 0 && (
                  <p className="col-span-full rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
                    No SEO or Marketing campaigns added yet.
                  </p>
                )}
              </div>
            </div>
          )}

          {/* AI EMPLOYEE PERFORMANCE */}
          {tab === "ai" && (
            <div className="space-y-4">
              <div>
                <h2 className="font-display text-lg font-bold">AI Employee Performance &amp; KPI Analysis</h2>
                <p className="text-xs text-slate-500">Live score (0–100) calculated from Attendance (45%), Task Velocity (45%), and Reliability (10%).</p>
              </div>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {aiPerf.map((row) => (
                  <div key={row.employeeId} className="rounded-2xl border border-slate-200 bg-white p-5">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-display text-base font-bold text-slate-950">{row.name}</h3>
                        <p className="text-xs text-slate-500">{row.department} · {row.erpRole}</p>
                      </div>
                      <span className={`rounded-xl px-2.5 py-1 font-display text-lg font-extrabold ${row.score >= 85 ? "bg-emerald-50 text-emerald-700" : row.score >= 70 ? "bg-indigo-50 text-indigo-700" : "bg-amber-50 text-amber-800"}`}>
                        {row.score}
                      </span>
                    </div>
                    <p className="mt-2 inline-flex rounded-full bg-slate-100 px-2.5 py-0.5 font-mono-tech text-[10px] font-bold text-slate-700">
                      {row.grade}
                    </p>
                    <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
                      <div className="rounded-lg bg-slate-50 p-2">Attendance: <strong>{row.attendancePct}%</strong></div>
                      <div className="rounded-lg bg-slate-50 p-2">Tasks: <strong>{row.doneTasks}/{row.totalTasks}</strong></div>
                    </div>
                    <p className="mt-3 text-xs leading-5 text-slate-600">💡 {row.insight}</p>
                  </div>
                ))}
                {aiPerf.length === 0 && (
                  <p className="col-span-full rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
                    Add active employees in HR &amp; Payroll to generate live AI KPI insights.
                  </p>
                )}
              </div>
            </div>
          )}

          {/* 5. HR, ATTENDANCE & PAYROLL */}
          {tab === "hr" && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-display text-lg font-bold">Employees &amp; Daily Attendance ({employees.length})</h2>
                <div className="flex flex-wrap items-center gap-2">
                  <input type="date" value={attDate} onChange={(e) => setAttDate(e.target.value)} className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold" />
                  <button
                    type="button"
                    onClick={() => {
                      setForm({ name: "", role: "Developer", department: "Engineering", email: "", phone: "", salaryMonthly: 25000, status: "Active" });
                      setModal({ type: "employee" });
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-slate-950 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-600"
                  >
                    <Plus size={14} /> Add Employee
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-slate-200 bg-slate-50 font-mono-tech text-[10px] uppercase tracking-wider text-slate-500">
                    <tr>
                      <th className="px-4 py-3">Employee</th>
                      <th className="px-4 py-3">Role / Dept</th>
                      <th className="px-4 py-3">Monthly Salary</th>
                      <th className="px-4 py-3">Attendance ({attDate})</th>
                      <th className="px-4 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {employees.map((emp) => {
                      const rec = attendance.find((a) => String(a.employeeId) === String(emp._id));
                      return (
                        <tr key={emp._id}>
                          <td className="px-4 py-3">
                            <p className="font-bold text-slate-950">{emp.name}</p>
                            <p className="font-mono-tech text-[10px] text-slate-400">{emp.empCode}</p>
                          </td>
                          <td className="px-4 py-3 text-slate-600">{emp.role} · {emp.department}</td>
                          <td className="px-4 py-3 font-semibold text-slate-900">{formatInr(emp.salaryMonthly)}</td>
                          <td className="px-4 py-3">
                            <div className="flex flex-wrap gap-1">
                              {["Present", "Half-Day", "Leave", "Absent"].map((st) => (
                                <button
                                  key={st}
                                  type="button"
                                  onClick={() => markAttendance(emp, st)}
                                  className={`rounded-md px-2 py-1 text-[10px] font-bold transition ${
                                    rec?.status === st
                                      ? BADGE_CLS[st]
                                      : "bg-slate-100 text-slate-500 hover:bg-slate-200"
                                  }`}
                                >
                                  {st}
                                </button>
                              ))}
                            </div>
                            {rec && (
                              <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[10px] text-slate-500">
                                <span>{rec.workStatus || "Marked"} {rec.totalWorkLabel ? `· ${rec.totalWorkLabel}` : ""} {rec.breakMinutes ? `· Brk ${rec.breakMinutes}m` : ""}</span>
                                {rec.hrReviewed ? (
                                  <span className="font-bold text-emerald-700">HR ✓</span>
                                ) : (
                                  <button type="button" onClick={() => reviewAttendance(rec._id)} className="rounded bg-slate-900 px-1.5 py-0.5 font-semibold text-white">HR Review</button>
                                )}
                              </div>
                            )}
                          </td>
                          <td className="px-4 py-3 text-right">
                            <button
                              type="button"
                              onClick={() => { setForm({ ...emp, newPassword: "" }); setModal({ type: "staffAccess" }); }}
                              className="mr-2 inline-flex items-center gap-1 rounded bg-indigo-50 px-2 py-1 text-[10px] font-bold text-indigo-700"
                              title="Manage RBAC ERP Login"
                            >
                              <KeyRound size={11} /> {emp.portalEnabled ? "Access" : "Grant Login"}
                            </button>
                            <button type="button" onClick={() => { setForm(emp); setModal({ type: "employee" }); }} className="mr-2 font-semibold text-indigo-600">Edit</button>
                            <button type="button" onClick={() => removeResource("employees", emp._id, "employee")} className="text-rose-600"><Trash2 size={13} className="inline" /></button>
                          </td>
                        </tr>
                      );
                    })}
                    {employees.length === 0 && (
                      <tr><td colSpan={5} className="p-8 text-center text-slate-500">No employees added yet.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>

              {/* MONTHLY ATTENDANCE REPORT */}
              <div className="rounded-2xl border border-slate-200 bg-white p-6">
                <h3 className="font-display text-base font-bold text-slate-950">Monthly Attendance Report ({payrollMonth})</h3>
                <div className="mt-3 overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-slate-200 bg-slate-50 font-mono-tech text-[10px] uppercase text-slate-500">
                      <tr>
                        <th className="px-3 py-2">Employee</th>
                        <th className="px-3 py-2">Department</th>
                        <th className="px-3 py-2">P / H / L / A</th>
                        <th className="px-3 py-2">Total Hours</th>
                        <th className="px-3 py-2">HR Reviewed</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {attReport.map((r) => (
                        <tr key={r.employeeId}>
                          <td className="px-3 py-2 font-bold text-slate-900">{r.name}</td>
                          <td className="px-3 py-2 text-slate-600">{r.department}</td>
                          <td className="px-3 py-2">{r.present} / {r.halfDays} / {r.leaves} / {r.absent}</td>
                          <td className="px-3 py-2 font-semibold text-indigo-700">{r.totalHours}</td>
                          <td className="px-3 py-2">{r.hrReviewedCount} days</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* LEAVE APPROVALS */}
              <div className="rounded-2xl border border-slate-200 bg-white p-6">
                <h3 className="font-display text-base font-bold text-slate-950">Leave Requests ({leaves.length})</h3>
                <div className="mt-3 space-y-2">
                  {leaves.length === 0 ? (
                    <p className="text-xs text-slate-500">No leave requests yet. Staff can apply via /erp-login.</p>
                  ) : (
                    leaves.map((l) => (
                      <div key={l._id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-50 px-4 py-3 text-xs">
                        <div>
                          <p className="font-bold text-slate-900">{l.employeeName} · {l.type} ({l.days}d)</p>
                          <p className="text-slate-500">{l.fromDate} → {l.toDate} · {l.reason}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge label={l.status} />
                          {l.status === "Pending" && (
                            <>
                              <button type="button" onClick={() => reviewLeave(l._id, "Approved")} className="rounded-md bg-emerald-600 px-2.5 py-1 text-[11px] font-semibold text-white">Approve</button>
                              <button type="button" onClick={() => reviewLeave(l._id, "Rejected")} className="rounded-md bg-rose-600 px-2.5 py-1 text-[11px] font-semibold text-white">Reject</button>
                            </>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* PAYROLL */}
              <div className="rounded-2xl border border-slate-200 bg-white p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="font-display text-base font-bold text-slate-950">Monthly Payroll Generator</h3>
                    <p className="text-xs text-slate-500">Calculates net pay from attendance (26 working days) &amp; posts directly to Expenses.</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <input type="month" value={payrollMonth} onChange={(e) => setPayrollMonth(e.target.value)} className="h-9 rounded-lg border border-slate-200 px-3 text-xs font-semibold" />
                    <button type="button" onClick={() => runPayroll(false)} className="rounded-lg border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50">Preview Payroll</button>
                    <button type="button" onClick={() => runPayroll(true)} className="rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-500">Post to Expenses</button>
                  </div>
                </div>
                {payroll && (
                  <div className="mt-4 space-y-2 border-t border-slate-100 pt-4 text-xs">
                    {payroll.breakdown.map((row) => (
                      <div key={row.employeeId} className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-slate-50 px-3.5 py-2">
                        <span className="font-bold text-slate-900">{row.name} ({row.role})</span>
                        <span className="text-slate-500">P:{row.present} H:{row.halfDays} L:{row.leaves} A:{row.absent}</span>
                        <div className="flex items-center gap-3">
                          <span className="font-bold text-emerald-700">Net: {formatInr(row.netPay)}</span>
                          <button
                            type="button"
                            onClick={() => printSalarySlip(row, payroll.month)}
                            className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-100"
                          >
                            <Printer size={11} /> Payslip PDF
                          </button>
                        </div>
                      </div>
                    ))}
                    <p className="pt-2 text-right font-display text-sm font-extrabold text-slate-950">
                      Total Net Payroll ({payroll.month}): {formatInr(payroll.totalNet)}
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 6. GST INVOICES */}
          {tab === "invoices" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-bold">GST Invoices ({invoices.length})</h2>
                <button
                  type="button"
                  onClick={() => {
                    setForm({ clientName: "", clientEmail: "", clientGstin: "", projectTitle: "", gstPercent: 18, dueDate: "", notes: "", items: [{ description: "Software Development", qty: 1, rate: 0 }] });
                    setModal({ type: "invoice" });
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-slate-950 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-600"
                >
                  <Plus size={14} /> Create GST Invoice
                </button>
              </div>
              <div className="space-y-3">
                {invoices.map((inv) => (
                  <div key={inv._id} className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono-tech text-xs font-bold text-indigo-700">{inv.invoiceNumber}</span>
                        <Badge label={inv.status} />
                      </div>
                      <h3 className="mt-1 font-display text-base font-bold text-slate-950">{inv.clientName}</h3>
                      <p className="text-xs text-slate-500">
                        Total: <strong>{formatInr(inv.grandTotal)}</strong> (GST {inv.gstPercent}%) · Paid: <strong className="text-emerald-700">{formatInr(inv.paidAmount)}</strong> · Issue: {inv.issueDate}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {inv.status !== "Paid" && (
                        <button type="button" onClick={() => recordPayment(inv)} className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-500">+ Record Payment</button>
                      )}
                      <button type="button" onClick={() => printGstInvoice(inv)} className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-50">
                        <Printer size={13} /> Print GST PDF
                      </button>
                      <button type="button" onClick={() => removeResource("invoices", inv._id, "invoice")} className="rounded-lg border border-rose-200 px-2.5 py-1.5 text-rose-600 hover:bg-rose-50"><Trash2 size={13} /></button>
                    </div>
                  </div>
                ))}
                {invoices.length === 0 && <p className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">No invoices yet. Create your first GST Tax Invoice.</p>}
              </div>
            </div>
          )}

          {/* 7. EXPENSES */}
          {tab === "expenses" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-bold">Company Expenses ({expenses.length})</h2>
                <button
                  type="button"
                  onClick={() => {
                    setForm({ title: "", category: "Cloud & Hosting", amount: 0, date: new Date().toISOString().slice(0, 10), vendor: "", paymentMode: "Bank Transfer" });
                    setModal({ type: "expense" });
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-slate-950 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-600"
                >
                  <Plus size={14} /> Add Expense
                </button>
              </div>
              <div className="space-y-2.5">
                {expenses.map((ex) => (
                  <div key={ex._id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-4 text-xs">
                    <div>
                      <p className="text-sm font-bold text-slate-950">{ex.title}</p>
                      <p className="text-slate-500">{ex.category} · {ex.vendor || "—"} · {ex.paymentMode} · {ex.date}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-display text-base font-extrabold text-rose-600">−{formatInr(ex.amount)}</span>
                      <button type="button" onClick={() => removeResource("expenses", ex._id, "expense")} className="text-rose-500"><Trash2 size={14} /></button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 8. IT ASSETS */}
          {tab === "assets" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-bold">IT Assets, Domains &amp; Renewals ({assets.length})</h2>
                <button
                  type="button"
                  onClick={() => {
                    setForm({ name: "", type: "Domain", assignedTo: "", vendor: "Hostinger", cost: 0, expiryDate: "", status: "Active" });
                    setModal({ type: "asset" });
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-slate-950 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-600"
                >
                  <Plus size={14} /> Add Asset
                </button>
              </div>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {assets.map((a) => (
                  <div key={a._id} className="rounded-2xl border border-slate-200 bg-white p-5">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="font-mono-tech text-[10px] uppercase text-indigo-600">{a.type}</span>
                        <h3 className="font-display text-base font-bold text-slate-950">{a.name}</h3>
                      </div>
                      <Badge label={a.status} />
                    </div>
                    <div className="mt-3 space-y-1 text-xs text-slate-600">
                      <p>Vendor: {a.vendor || "—"} · Assigned: {a.assignedTo || "Company"}</p>
                      <p>Cost: {formatInr(a.cost)} · Renewal/Expiry: <strong>{a.expiryDate || "—"}</strong></p>
                    </div>
                    <div className="mt-4 flex gap-2 border-t border-slate-100 pt-3">
                      <button type="button" onClick={() => { setForm(a); setModal({ type: "asset" }); }} className="text-xs font-semibold text-indigo-600">Edit</button>
                      <button type="button" onClick={() => removeResource("assets", a._id, "asset")} className="ml-auto text-rose-600"><Trash2 size={14} /></button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 9. SUPPORT TICKETS */}
          {tab === "tickets" && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-display text-lg font-bold">Client Support SLA Tickets ({tickets.length})</h2>
                  <p className="text-xs text-slate-500">Synced live with digitalinapp.in/support · Replies email clients automatically.</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setForm({ clientName: "", clientEmail: "", projectTitle: "", subject: "", priority: "Medium", status: "Open", assignee: "", description: "" });
                    setModal({ type: "ticket" });
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-slate-950 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-600"
                >
                  <Plus size={14} /> New Ticket
                </button>
              </div>
              <div className="space-y-3">
                {tickets.map((t) => {
                  const replyCount = (t.replies || []).length;
                  const sla = getTicketSla(t);
                  return (
                    <div key={t._id} className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-start">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono-tech text-[11px] font-bold text-indigo-700">{t.ticketNumber}</span>
                          <Badge label={t.priority} />
                          <Badge label={t.status} />
                          {sla && (
                            <span className={`inline-flex rounded-full px-2 py-0.5 font-mono-tech text-[10px] font-semibold ${sla.cls}`}>
                              {sla.label}
                            </span>
                          )}
                          <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 font-mono-tech text-[10px] font-semibold text-slate-600">
                            <MessageSquare size={10} /> {replyCount}
                          </span>
                          {t.csatRating && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 font-mono-tech text-[10px] font-bold text-amber-800 ring-1 ring-amber-200">
                              <Star size={10} className="fill-amber-400 text-amber-400" /> {t.csatRating}/5
                            </span>
                          )}
                        </div>
                        <h3 className="mt-1.5 font-display text-base font-bold text-slate-950">{t.subject}</h3>
                        <p className="text-xs text-slate-500">
                          {t.clientName}
                          {t.clientEmail ? ` (${t.clientEmail})` : ""}
                          {t.projectTitle ? ` · ${t.projectTitle}` : ""}
                          {t.assignee ? ` · Assigned: ${t.assignee}` : ""}
                        </p>
                        {t.description && (
                          <p className="mt-2 line-clamp-2 text-xs text-slate-600">{t.description}</p>
                        )}
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openTicketThread(t)}
                          className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-indigo-600 px-3 text-xs font-semibold text-white hover:bg-indigo-500"
                        >
                          <MessageSquare size={12} /> Thread / Reply
                        </button>
                        <select
                          value={t.status}
                          onChange={(e) => submitResource("tickets", { ...t, status: e.target.value }, `Ticket ${e.target.value}`)}
                          className="h-8 rounded-lg border border-slate-200 bg-slate-50 px-2 text-xs font-semibold"
                        >
                          {["Open", "In Progress", "Resolved", "Closed"].map((st) => <option key={st} value={st}>{st}</option>)}
                        </select>
                        <button type="button" onClick={() => removeResource("tickets", t._id, "ticket")} className="p-1 text-rose-600 hover:bg-rose-50 rounded"><Trash2 size={14} /></button>
                      </div>
                    </div>
                  );
                })}
                {tickets.length === 0 && (
                  <p className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
                    No support tickets yet. Tickets submitted from /support will appear here automatically.
                  </p>
                )}
              </div>
            </div>
          )}
        </>
      )}

      {/* MODALS */}
      {modal?.type === "client" && (
        <Modal title={form._id ? "Edit Client" : "Add Client"} onClose={() => setModal(null)}>
          <div className="grid gap-3 sm:grid-cols-2">
            <div><label className={labelCls}>Company Name *</label><input className={inputCls} value={form.companyName || ""} onChange={(e) => setForm({ ...form, companyName: e.target.value })} /></div>
            <div><label className={labelCls}>Contact Person</label><input className={inputCls} value={form.contactName || ""} onChange={(e) => setForm({ ...form, contactName: e.target.value })} /></div>
            <div><label className={labelCls}>Email</label><input className={inputCls} value={form.email || ""} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
            <div><label className={labelCls}>Phone</label><input className={inputCls} value={form.phone || ""} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
            <div><label className={labelCls}>GSTIN</label><input className={inputCls} value={form.gstin || ""} onChange={(e) => setForm({ ...form, gstin: e.target.value })} /></div>
            <div><label className={labelCls}>Status</label><select className={inputCls} value={form.status || "Active"} onChange={(e) => setForm({ ...form, status: e.target.value })}>{["Active", "Prospect", "Paused", "Closed"].map((x) => <option key={x}>{x}</option>)}</select></div>
            <div className="sm:col-span-2"><label className={labelCls}>Address</label><input className={inputCls} value={form.address || ""} onChange={(e) => setForm({ ...form, address: e.target.value })} /></div>
          </div>
          <button type="button" onClick={() => submitResource("clients", form, "Client saved!")} className="mt-5 rounded-lg bg-slate-950 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-600">Save Client</button>
        </Modal>
      )}

      {modal?.type === "project" && (
        <Modal title={form._id ? "Edit Project" : "New IT Project"} onClose={() => setModal(null)}>
          <div className="grid gap-3 sm:grid-cols-2">
            <div><label className={labelCls}>Project Title *</label><input className={inputCls} value={form.title || ""} onChange={(e) => setForm({ ...form, title: e.target.value })} /></div>
            <div><label className={labelCls}>Client Name</label><input className={inputCls} value={form.clientName || ""} onChange={(e) => setForm({ ...form, clientName: e.target.value })} /></div>
            <div><label className={labelCls}>Category</label><select className={inputCls} value={form.category || "Web App"} onChange={(e) => setForm({ ...form, category: e.target.value })}>{["Web App", "Mobile App", "ERP / SaaS", "AI / Automation", "SEO / Growth", "Maintenance"].map((x) => <option key={x}>{x}</option>)}</select></div>
            <div><label className={labelCls}>Status</label><select className={inputCls} value={form.status || "Active"} onChange={(e) => setForm({ ...form, status: e.target.value })}>{["Planning", "Active", "Review", "On Hold", "Completed"].map((x) => <option key={x}>{x}</option>)}</select></div>
            <div><label className={labelCls}>Budget (₹)</label><input type="number" className={inputCls} value={form.budget ?? 0} onChange={(e) => setForm({ ...form, budget: Number(e.target.value) })} /></div>
            <div><label className={labelCls}>Paid Amount (₹)</label><input type="number" className={inputCls} value={form.paidAmount ?? 0} onChange={(e) => setForm({ ...form, paidAmount: Number(e.target.value) })} /></div>
            <div><label className={labelCls}>Deadline</label><input type="date" className={inputCls} value={form.deadline || ""} onChange={(e) => setForm({ ...form, deadline: e.target.value })} /></div>
            <div><label className={labelCls}>Project Manager</label><input className={inputCls} value={form.manager || ""} onChange={(e) => setForm({ ...form, manager: e.target.value })} /></div>
            <div><label className={labelCls}>Client Email (for Reports)</label><input type="email" className={inputCls} placeholder="client@company.com" value={form.clientEmail || ""} onChange={(e) => setForm({ ...form, clientEmail: e.target.value })} /></div>
            <div><label className={labelCls}>Assigned Team Emails (comma separated)</label><input className={inputCls} placeholder="dev@digitalinapp.in, designer@..." value={form.assignedTeamText || ""} onChange={(e) => setForm({ ...form, assignedTeamText: e.target.value })} /></div>
            <div className="sm:col-span-2"><label className={labelCls}>Project Description / Details</label><textarea rows={3} className="w-full rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm" placeholder="Scope, deliverables, links, staging URL..." value={form.description || ""} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
            <div className="sm:col-span-2"><label className={labelCls}>Tech Stack (comma separated)</label><input className={inputCls} value={form.techStack || ""} onChange={(e) => setForm({ ...form, techStack: e.target.value })} /></div>
            <div className="sm:col-span-2"><label className={labelCls}>Milestones (one per line)</label><textarea rows={3} className="w-full rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm" value={form.milestonesText || ""} onChange={(e) => setForm({ ...form, milestonesText: e.target.value })} /></div>
          </div>
          <button
            type="button"
            onClick={() => {
              const oldMap = new Map((form.milestones || []).map((m) => [m.title, m.done]));
              const milestones = String(form.milestonesText || "")
                .split("\n")
                .map((s) => s.trim())
                .filter(Boolean)
                .map((title) => ({ title, done: Boolean(oldMap.get(title)) }));
              const techStack = String(form.techStack || "").split(",").map((s) => s.trim()).filter(Boolean);
              const assignedTeam = String(form.assignedTeamText || "").split(",").map((s) => s.trim()).filter(Boolean);
              submitResource("projects", { ...form, techStack, assignedTeam, milestones }, "Project saved!");
            }}
            className="mt-5 rounded-lg bg-slate-950 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-600"
          >
            Save Project
          </button>
        </Modal>
      )}

      {modal?.type === "projectDetails" && modal.data && (() => {
        const p = projects.find((x) => x._id === modal.data._id) || modal.data;
        const pTasks = tasks.filter((t) => String(t.projectId) === String(p._id) || (t.projectTitle && t.projectTitle === p.title));
        const balance = Math.max(0, Number(p.budget || 0) - Number(p.paidAmount || 0));
        return (
          <Modal title={`${p.code || "PROJECT"} · ${p.title}`} onClose={() => setModal(null)}>
            <div className="space-y-5">
              <div className="grid gap-3 rounded-xl bg-slate-50 p-4 text-xs sm:grid-cols-2">
                <p><strong>Client:</strong> {p.clientName || "Internal"}</p>
                <p><strong>Client Email:</strong> {p.clientEmail || "—"}</p>
                <p><strong>Category:</strong> {p.category}</p>
                <p><strong>Workflow Stage:</strong> {p.stage || "Planning & PM"}</p>
                <p><strong>Manager:</strong> {p.manager || "—"}</p>
                <p><strong>Deadline:</strong> {p.deadline || "TBD"}</p>
                <p><strong>Client Approval:</strong> <span className="font-bold text-indigo-700">{p.clientApprovalStatus || "Pending"}</span></p>
                <p><strong>All Tasks Done?:</strong> <strong className={pTasks.length && pTasks.every((t) => t.status === "Done") ? "text-emerald-700" : "text-amber-700"}>{pTasks.length && pTasks.every((t) => t.status === "Done") ? "Yes ✓" : `No (${pTasks.filter((t) => t.status !== "Done").length} left)`}</strong></p>
                <p><strong>Budget:</strong> {formatInr(p.budget)} · <strong>Paid:</strong> <span className="text-emerald-700">{formatInr(p.paidAmount)}</span></p>
                <p><strong>Balance Due:</strong> <span className={balance > 0 ? "font-bold text-rose-600" : "text-emerald-700"}>{formatInr(balance)}</span></p>
                <p className="sm:col-span-2"><strong>Assigned Team:</strong> {(p.assignedTeam || []).join(", ") || "—"}</p>
                {(p.techStack || []).length > 0 && <p className="sm:col-span-2"><strong>Tech Stack:</strong> {p.techStack.join(", ")}</p>}
                {p.description && <p className="sm:col-span-2 whitespace-pre-wrap text-slate-700"><strong>Details:</strong> {p.description}</p>}
              </div>

              <div className="flex flex-wrap items-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50/60 p-3.5 text-xs">
                <span className="font-bold text-indigo-900">Client Review &amp; Approval:</span>
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      const res = await axios.post(`${API}/erp/projects/${p._id}/client-review`, { decision: "approve", feedback: "Client approved — Project Completed!" }, headers());
                      flash(res.data?.message || "Project Completed!");
                      await loadAll();
                    } catch (err) {
                      alert(err?.response?.data?.message || "Failed.");
                    }
                  }}
                  className="rounded-lg bg-emerald-600 px-3 py-1.5 font-semibold text-white hover:bg-emerald-500"
                >
                  Approve → Complete &amp; CEO Report
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    const fb = window.prompt("Client revision notes (auto-creates Revision Task):", "Adjust UI spacing & mobile view");
                    if (fb === null) return;
                    try {
                      const res = await axios.post(`${API}/erp/projects/${p._id}/client-review`, { decision: "revision", feedback: fb }, headers());
                      flash(res.data?.message || "Revision Task created!");
                      await loadAll();
                    } catch (err) {
                      alert(err?.response?.data?.message || "Failed.");
                    }
                  }}
                  className="rounded-lg bg-amber-600 px-3 py-1.5 font-semibold text-white hover:bg-amber-500"
                >
                  Not Approved → Create Revision Task
                </button>
              </div>

              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="font-display text-sm font-bold text-slate-950">All Tasks Created on This Project ({pTasks.length})</h4>
                  <button
                    type="button"
                    onClick={() => {
                      setForm({ title: "", projectId: p._id, projectTitle: p.title, department: "Development", taskType: "Feature", assignee: "", assigneeEmail: "", priority: "Medium", status: "Backlog", dueDate: "", estHours: 4 });
                      setModal({ type: "task" });
                    }}
                    className="inline-flex items-center gap-1 rounded-lg bg-slate-950 px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-indigo-600"
                  >
                    <Plus size={12} /> Add Task
                  </button>
                </div>
                <div className="mt-2 space-y-2">
                  {pTasks.length === 0 ? (
                    <p className="rounded-xl border border-dashed border-slate-200 p-5 text-center text-xs text-slate-400">No tasks created for this project yet.</p>
                  ) : (
                    pTasks.map((t) => (
                      <div key={t._id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white p-3 text-xs">
                        <div>
                          <p className="font-bold text-slate-900">{t.title}</p>
                          <p className="text-[11px] text-slate-500">
                            {t.assignee || "Unassigned"} · {t.department || "Development"} · {t.priority} · {t.approvalStage || "Employee Work"}
                          </p>
                        </div>
                        <select
                          value={t.status}
                          onChange={(e) => submitResource("tasks", { ...t, status: e.target.value }, `Task → ${e.target.value}`)}
                          className="h-7 rounded-md border border-slate-200 bg-slate-50 px-2 text-[11px] font-semibold"
                        >
                          {["Backlog", "In Progress", "Review", "Done"].map((st) => <option key={st}>{st}</option>)}
                        </select>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {(p.workflowHistory || []).length > 0 && (
                <div>
                  <h4 className="font-display text-sm font-bold text-slate-950">Workflow &amp; Client Report History</h4>
                  <div className="mt-2 space-y-1.5">
                    {p.workflowHistory.slice().reverse().map((h, i) => (
                      <div key={i} className="rounded-lg bg-slate-50 px-3 py-2 text-[11px] text-slate-600">
                        <strong className="text-slate-900">{h.stage}</strong> · {h.movedBy} {h.note ? `— ${h.note}` : ""}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </Modal>
        );
      })()}

      {modal?.type === "task" && (
        <Modal title="Add Sprint Task" onClose={() => setModal(null)}>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="sm:col-span-2"><label className={labelCls}>Task Title *</label><input className={inputCls} value={form.title || ""} onChange={(e) => setForm({ ...form, title: e.target.value })} /></div>
            <div><label className={labelCls}>Project</label><input className={inputCls} value={form.projectTitle || ""} onChange={(e) => setForm({ ...form, projectTitle: e.target.value })} /></div>
            <div><label className={labelCls}>Department</label><select className={inputCls} value={form.department || "Development"} onChange={(e) => setForm({ ...form, department: e.target.value })}>{CORE_DEPARTMENTS.map((x) => <option key={x}>{x}</option>)}</select></div>
            <div><label className={labelCls}>Assignee</label><input className={inputCls} value={form.assignee || ""} onChange={(e) => setForm({ ...form, assignee: e.target.value })} /></div>
            <div><label className={labelCls}>Assignee Email (for Staff Portal)</label><input type="email" className={inputCls} value={form.assigneeEmail || ""} onChange={(e) => setForm({ ...form, assigneeEmail: e.target.value })} /></div>
            <div><label className={labelCls}>Priority</label><select className={inputCls} value={form.priority || "Medium"} onChange={(e) => setForm({ ...form, priority: e.target.value })}>{["Low", "Medium", "High", "Urgent"].map((x) => <option key={x}>{x}</option>)}</select></div>
            <div><label className={labelCls}>Due Date</label><input type="date" className={inputCls} value={form.dueDate || ""} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} /></div>
          </div>
          <button type="button" onClick={() => submitResource("tasks", form, "Task created!")} className="mt-5 rounded-lg bg-slate-950 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-600">Save Task</button>
        </Modal>
      )}

      {modal?.type === "employee" && (
        <Modal title={form._id ? "Edit Employee" : "Add Employee"} onClose={() => setModal(null)}>
          <div className="grid gap-3 sm:grid-cols-2">
            <div><label className={labelCls}>Full Name *</label><input className={inputCls} value={form.name || ""} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
            <div><label className={labelCls}>Role / Title</label><input className={inputCls} value={form.role || ""} onChange={(e) => setForm({ ...form, role: e.target.value })} /></div>
            <div><label className={labelCls}>Department</label><select className={inputCls} value={form.department || "Development"} onChange={(e) => setForm({ ...form, department: e.target.value })}>{CORE_DEPARTMENTS.map((x) => <option key={x}>{x}</option>)}</select></div>
            <div><label className={labelCls}>ERP Role (RBAC)</label><select className={inputCls} value={form.erpRole || "Employee"} onChange={(e) => setForm({ ...form, erpRole: e.target.value })}>{ERP_ROLES.map((x) => <option key={x}>{x}</option>)}</select></div>
            <div><label className={labelCls}>Monthly Salary (₹)</label><input type="number" className={inputCls} value={form.salaryMonthly ?? 0} onChange={(e) => setForm({ ...form, salaryMonthly: Number(e.target.value) })} /></div>
            <div><label className={labelCls}>Email</label><input className={inputCls} value={form.email || ""} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
            <div><label className={labelCls}>Phone</label><input className={inputCls} value={form.phone || ""} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
            <div><label className={labelCls}>Status</label><select className={inputCls} value={form.status || "Active"} onChange={(e) => setForm({ ...form, status: e.target.value })}>{["Active", "Notice", "Inactive"].map((x) => <option key={x}>{x}</option>)}</select></div>
            <div><label className={labelCls}>UPI / Bank</label><input className={inputCls} value={form.upiOrBank || ""} onChange={(e) => setForm({ ...form, upiOrBank: e.target.value })} /></div>
            <div className="sm:col-span-2"><label className={labelCls}>Skills (comma separated, e.g., React, Flutter, SEO)</label><input className={inputCls} value={Array.isArray(form.skills) ? form.skills.join(", ") : (form.skills || "")} onChange={(e) => setForm({ ...form, skills: e.target.value })} /></div>
            {!form._id && (
              <div className="sm:col-span-2 rounded-xl border border-indigo-200 bg-indigo-50/60 p-3">
                <label className={labelCls}>Team ERP Login Password (optional — auto-emails Offer Letter &amp; Login ID!)</label>
                <input type="password" className={inputCls} placeholder="Min 6 chars (leaves login pending if blank)" value={form.portalPassword || ""} onChange={(e) => setForm({ ...form, portalPassword: e.target.value })} />
              </div>
            )}
          </div>
          <button type="button" onClick={() => submitResource("employees", { ...form, skills: Array.isArray(form.skills) ? form.skills : String(form.skills || "").split(",").map((s) => s.trim()).filter(Boolean) }, form._id ? "Employee updated!" : "Employee saved & Welcome Offer Email sent!")} className="mt-5 rounded-lg bg-slate-950 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-600">Save Employee</button>
        </Modal>
      )}

      {modal?.type === "invoice" && (
        <Modal title="Create GST Tax Invoice" onClose={() => setModal(null)}>
          <div className="grid gap-3 sm:grid-cols-2">
            <div><label className={labelCls}>Client Name *</label><input className={inputCls} value={form.clientName || ""} onChange={(e) => setForm({ ...form, clientName: e.target.value })} /></div>
            <div><label className={labelCls}>Client GSTIN</label><input className={inputCls} value={form.clientGstin || ""} onChange={(e) => setForm({ ...form, clientGstin: e.target.value })} /></div>
            <div><label className={labelCls}>Project</label><input className={inputCls} value={form.projectTitle || ""} onChange={(e) => setForm({ ...form, projectTitle: e.target.value })} /></div>
            <div><label className={labelCls}>GST %</label><select className={inputCls} value={form.gstPercent ?? 18} onChange={(e) => setForm({ ...form, gstPercent: Number(e.target.value) })}><option value={18}>18% GST</option><option value={12}>12% GST</option><option value={5}>5% GST</option><option value={0}>0% (Export / Exempt)</option></select></div>
            <div><label className={labelCls}>Due Date</label><input type="date" className={inputCls} value={form.dueDate || ""} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} /></div>
            <div><label className={labelCls}>Client Email</label><input className={inputCls} value={form.clientEmail || ""} onChange={(e) => setForm({ ...form, clientEmail: e.target.value })} /></div>
          </div>
          <div className="mt-4 space-y-2">
            <div className="flex items-center justify-between">
              <label className={labelCls}>Invoice Line Items</label>
              <button type="button" onClick={() => setForm({ ...form, items: [...(form.items || []), { description: "", qty: 1, rate: 0 }] })} className="text-xs font-semibold text-indigo-600">+ Add Row</button>
            </div>
            {(form.items || []).map((it, idx) => (
              <div key={idx} className="grid grid-cols-[1fr_70px_110px] gap-2">
                <input placeholder="Service description" className={inputCls} value={it.description} onChange={(e) => { const next = [...form.items]; next[idx] = { ...it, description: e.target.value }; setForm({ ...form, items: next }); }} />
                <input type="number" placeholder="Qty" className={inputCls} value={it.qty} onChange={(e) => { const next = [...form.items]; next[idx] = { ...it, qty: Number(e.target.value) }; setForm({ ...form, items: next }); }} />
                <input type="number" placeholder="Rate ₹" className={inputCls} value={it.rate} onChange={(e) => { const next = [...form.items]; next[idx] = { ...it, rate: Number(e.target.value) }; setForm({ ...form, items: next }); }} />
              </div>
            ))}
          </div>
          <button type="button" onClick={() => submitResource("invoices", form, "GST Invoice created!")} className="mt-5 rounded-lg bg-slate-950 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-600">Generate GST Invoice</button>
        </Modal>
      )}

      {modal?.type === "expense" && (
        <Modal title="Add Expense" onClose={() => setModal(null)}>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="sm:col-span-2"><label className={labelCls}>Title *</label><input className={inputCls} value={form.title || ""} onChange={(e) => setForm({ ...form, title: e.target.value })} /></div>
            <div><label className={labelCls}>Category</label><select className={inputCls} value={form.category || "Other"} onChange={(e) => setForm({ ...form, category: e.target.value })}>{["Salary", "Cloud & Hosting", "Software", "Marketing", "Office & Rent", "Travel", "Other"].map((x) => <option key={x}>{x}</option>)}</select></div>
            <div><label className={labelCls}>Amount (₹) *</label><input type="number" className={inputCls} value={form.amount ?? 0} onChange={(e) => setForm({ ...form, amount: Number(e.target.value) })} /></div>
            <div><label className={labelCls}>Vendor</label><input className={inputCls} value={form.vendor || ""} onChange={(e) => setForm({ ...form, vendor: e.target.value })} /></div>
            <div><label className={labelCls}>Payment Mode</label><select className={inputCls} value={form.paymentMode || "Bank Transfer"} onChange={(e) => setForm({ ...form, paymentMode: e.target.value })}>{["UPI", "Bank Transfer", "Card", "Cash"].map((x) => <option key={x}>{x}</option>)}</select></div>
            <div><label className={labelCls}>Date</label><input type="date" className={inputCls} value={form.date || ""} onChange={(e) => setForm({ ...form, date: e.target.value })} /></div>
          </div>
          <button type="button" onClick={() => submitResource("expenses", form, "Expense saved!")} className="mt-5 rounded-lg bg-slate-950 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-600">Save Expense</button>
        </Modal>
      )}

      {modal?.type === "asset" && (
        <Modal title={form._id ? "Edit IT Asset" : "Add IT Asset / Renewal"} onClose={() => setModal(null)}>
          <div className="grid gap-3 sm:grid-cols-2">
            <div><label className={labelCls}>Asset / Domain Name *</label><input className={inputCls} value={form.name || ""} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
            <div><label className={labelCls}>Type</label><select className={inputCls} value={form.type || "Domain"} onChange={(e) => setForm({ ...form, type: e.target.value })}>{["Laptop / Device", "Domain", "Hosting", "SSL Certificate", "SaaS License", "Other"].map((x) => <option key={x}>{x}</option>)}</select></div>
            <div><label className={labelCls}>Vendor</label><input className={inputCls} value={form.vendor || ""} onChange={(e) => setForm({ ...form, vendor: e.target.value })} /></div>
            <div><label className={labelCls}>Cost (₹)</label><input type="number" className={inputCls} value={form.cost ?? 0} onChange={(e) => setForm({ ...form, cost: Number(e.target.value) })} /></div>
            <div><label className={labelCls}>Assigned To</label><input className={inputCls} value={form.assignedTo || ""} onChange={(e) => setForm({ ...form, assignedTo: e.target.value })} /></div>
            <div><label className={labelCls}>Expiry / Renewal Date</label><input type="date" className={inputCls} value={form.expiryDate || ""} onChange={(e) => setForm({ ...form, expiryDate: e.target.value })} /></div>
          </div>
          <button type="button" onClick={() => submitResource("assets", form, "Asset saved!")} className="mt-5 rounded-lg bg-slate-950 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-600">Save Asset</button>
        </Modal>
      )}

      {modal?.type === "ticket" && (
        <Modal title="New Support Ticket" onClose={() => setModal(null)}>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="sm:col-span-2"><label className={labelCls}>Subject *</label><input className={inputCls} value={form.subject || ""} onChange={(e) => setForm({ ...form, subject: e.target.value })} /></div>
            <div><label className={labelCls}>Client Name *</label><input className={inputCls} value={form.clientName || ""} onChange={(e) => setForm({ ...form, clientName: e.target.value })} /></div>
            <div><label className={labelCls}>Client Email</label><input type="email" className={inputCls} placeholder="client@company.com" value={form.clientEmail || ""} onChange={(e) => setForm({ ...form, clientEmail: e.target.value })} /></div>
            <div><label className={labelCls}>Project</label><input className={inputCls} value={form.projectTitle || ""} onChange={(e) => setForm({ ...form, projectTitle: e.target.value })} /></div>
            <div><label className={labelCls}>Priority</label><select className={inputCls} value={form.priority || "Medium"} onChange={(e) => setForm({ ...form, priority: e.target.value })}>{["Low", "Medium", "High", "Critical"].map((x) => <option key={x}>{x}</option>)}</select></div>
            <div className="sm:col-span-2"><label className={labelCls}>Assignee</label><input className={inputCls} value={form.assignee || ""} onChange={(e) => setForm({ ...form, assignee: e.target.value })} /></div>
            <div className="sm:col-span-2"><label className={labelCls}>Issue Description</label><textarea rows={3} className="w-full rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm outline-none focus:border-indigo-500 focus:bg-white" value={form.description || ""} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
          </div>
          <button type="button" onClick={() => submitResource("tickets", form, "Ticket created!")} className="mt-5 rounded-lg bg-slate-950 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-600">Create Ticket</button>
        </Modal>
      )}

      {modal?.type === "ticketThread" && modal.data && (
        <Modal title={`${modal.data.ticketNumber} · ${modal.data.subject}`} onClose={() => setModal(null)}>
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
              <Badge label={modal.data.priority} />
              <Badge label={modal.data.status} />
              <span><strong>{modal.data.clientName}</strong>{modal.data.clientEmail ? ` (${modal.data.clientEmail})` : ""}</span>
              {modal.data.projectTitle && <span>· {modal.data.projectTitle}</span>}
            </div>

            {modal.data.description && !(modal.data.replies || []).length && (
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs leading-6 text-slate-700">
                {modal.data.description}
              </div>
            )}

            <div className="max-h-72 space-y-2.5 overflow-y-auto rounded-xl border border-slate-100 bg-slate-50 p-3">
              {(modal.data.replies || []).length === 0 ? (
                <p className="py-4 text-center text-xs text-slate-400">No replies yet. Write the first update below.</p>
              ) : (
                modal.data.replies.map((r, i) => {
                  const isAdmin = r.role === "admin";
                  return (
                    <div key={`${r.createdAt || i}-${i}`} className={`flex ${isAdmin ? "justify-end" : "justify-start"}`}>
                      <div className={`max-w-[85%] rounded-xl px-3.5 py-2.5 text-xs leading-5 ${isAdmin ? "bg-indigo-600 text-white" : "border border-slate-200 bg-white text-slate-800"}`}>
                        <p className={`mb-1 text-[10px] font-semibold ${isAdmin ? "text-indigo-100" : "text-slate-500"}`}>
                          {r.sender} {isAdmin ? "(Admin)" : "(Client)"}
                          {r.createdAt ? ` · ${new Date(r.createdAt).toLocaleString("en-IN")}` : ""}
                        </p>
                        <p className="whitespace-pre-wrap">{r.message}</p>
                        {(r.attachments || []).length > 0 && (
                          <div className="mt-2 flex flex-wrap gap-1.5">
                            {r.attachments.map((att, ai) => (
                              <a
                                key={`${att.url}-${ai}`}
                                href={att.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className={`rounded px-2 py-1 text-[10px] font-semibold underline ${isAdmin ? "bg-indigo-500 text-white" : "bg-slate-100 text-indigo-700"}`}
                              >
                                📎 {att.name || "Attachment"}
                              </a>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            <div className="space-y-3 border-t border-slate-100 pt-3">
              <div>
                <p className="mb-1.5 text-[11px] font-semibold text-slate-500">1-Click Canned Replies</p>
                <div className="flex flex-wrap gap-1.5">
                  {CANNED_REPLIES.map((cr) => (
                    <button
                      key={cr.label}
                      type="button"
                      onClick={() => setReplyText(cr.text)}
                      className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700"
                    >
                      + {cr.label}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className={labelCls}>Update Status with Reply</label>
                <select className={inputCls} value={replyStatus} onChange={(e) => setReplyStatus(e.target.value)}>
                  {["Open", "In Progress", "Resolved", "Closed"].map((st) => (
                    <option key={st} value={st}>{st}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className={labelCls}>
                  Admin Reply {modal.data.clientEmail ? `(emails ${modal.data.clientEmail} automatically)` : "(no client email on file)"}
                </label>
                <textarea
                  rows={3}
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm outline-none focus:border-indigo-500 focus:bg-white"
                  placeholder="Share fix details, ETA, or follow-up question..."
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                />
              </div>
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setModal(null)} className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                  Close
                </button>
                <button
                  type="button"
                  disabled={replySending || !replyText.trim()}
                  onClick={sendAdminReply}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-slate-950 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-600 disabled:opacity-50"
                >
                  <Send size={13} />
                  {replySending ? "Sending..." : "Send Reply"}
                </button>
              </div>
            </div>
          </div>
        </Modal>
      )}

      {modal?.type === "quotation" && (
        <Modal title="Generate Branded Quotation PDF" onClose={() => setModal(null)}>
          <div className="grid gap-3 sm:grid-cols-2">
            <div><label className={labelCls}>Client Name *</label><input className={inputCls} value={form.clientName || ""} onChange={(e) => setForm({ ...form, clientName: e.target.value })} /></div>
            <div><label className={labelCls}>Project / Scope</label><input className={inputCls} value={form.projectTitle || ""} onChange={(e) => setForm({ ...form, projectTitle: e.target.value })} /></div>
            <div><label className={labelCls}>Valid Till</label><input className={inputCls} value={form.validTill || "15 Days"} onChange={(e) => setForm({ ...form, validTill: e.target.value })} /></div>
            <div><label className={labelCls}>GST %</label><select className={inputCls} value={form.gstPercent ?? 18} onChange={(e) => setForm({ ...form, gstPercent: Number(e.target.value) })}><option value={18}>18% GST</option><option value={12}>12% GST</option><option value={0}>0% (Exempt)</option></select></div>
          </div>
          <div className="mt-4 space-y-2">
            <div className="flex items-center justify-between">
              <label className={labelCls}>Deliverables / Line Items</label>
              <button type="button" onClick={() => setForm({ ...form, items: [...(form.items || []), { description: "", qty: 1, rate: 0 }] })} className="text-xs font-semibold text-indigo-600">+ Add Row</button>
            </div>
            {(form.items || []).map((it, idx) => (
              <div key={idx} className="grid grid-cols-[1fr_70px_110px] gap-2">
                <input placeholder="Service / Deliverable" className={inputCls} value={it.description} onChange={(e) => { const next = [...form.items]; next[idx] = { ...it, description: e.target.value }; setForm({ ...form, items: next }); }} />
                <input type="number" placeholder="Qty" className={inputCls} value={it.qty} onChange={(e) => { const next = [...form.items]; next[idx] = { ...it, qty: Number(e.target.value) }; setForm({ ...form, items: next }); }} />
                <input type="number" placeholder="Rate ₹" className={inputCls} value={it.rate} onChange={(e) => { const next = [...form.items]; next[idx] = { ...it, rate: Number(e.target.value) }; setForm({ ...form, items: next }); }} />
              </div>
            ))}
          </div>
          <div className="mt-3">
            <label className={labelCls}>Terms &amp; Timeline</label>
            <textarea rows={2} className="w-full rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm" value={form.notes || ""} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
          </div>
          <button type="button" onClick={() => { printQuotation(form); setModal(null); }} className="mt-5 inline-flex items-center gap-1.5 rounded-lg bg-slate-950 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-600">
            <Printer size={14} /> Open Printable Quotation PDF
          </button>
        </Modal>
      )}

      {modal?.type === "staffAccess" && (
        <Modal title={`RBAC Portal Access — ${form.name}`} onClose={() => setModal(null)}>
          <div className="space-y-3">
            <p className="text-xs text-slate-500">
              Staff sign in at <strong>digitalinapp.in/erp-login</strong> with email <strong>{form.email || "(add email first)"}</strong>.
            </p>
            <div>
              <label className={labelCls}>ERP Role (Permissions)</label>
              <select className={inputCls} value={form.erpRole || "Employee"} onChange={(e) => setForm({ ...form, erpRole: e.target.value })}>
                {ERP_ROLES.map((r) => <option key={r}>{r}</option>)}
              </select>
            </div>
            <div>
              <label className={labelCls}>Set / Reset Password (min 6 chars)</label>
              <input type="password" className={inputCls} placeholder="Leave blank to keep existing password" value={form.newPassword || ""} onChange={(e) => setForm({ ...form, newPassword: e.target.value })} />
            </div>
            <label className="flex items-center gap-2 text-xs font-semibold text-slate-700">
              <input type="checkbox" checked={Boolean(form.portalEnabled)} onChange={(e) => setForm({ ...form, portalEnabled: e.target.checked })} />
              Enable Portal Login
            </label>
            <label className="flex items-center gap-2 text-xs font-semibold text-slate-700">
              <input type="checkbox" checked={Boolean(form.isDeptHead)} onChange={(e) => setForm({ ...form, isDeptHead: e.target.checked })} />
              Department Head (can see department tasks)
            </label>
          </div>
          <button type="button" onClick={saveStaffAccess} className="mt-5 rounded-lg bg-slate-950 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-600">
            Save Access
          </button>
        </Modal>
      )}

      {modal?.type === "campaign" && (
        <Modal title={form._id ? "Edit Campaign / SEO Task" : "Add Marketing / SEO Campaign"} onClose={() => setModal(null)}>
          <div className="grid gap-3 sm:grid-cols-2">
            <div><label className={labelCls}>Department</label><select className={inputCls} value={form.department || "SEO Department"} onChange={(e) => setForm({ ...form, department: e.target.value })}><option>SEO Department</option><option>Digital Marketing</option></select></div>
            <div><label className={labelCls}>Channel</label><select className={inputCls} value={form.channel || "AI SEO / GEO"} onChange={(e) => setForm({ ...form, channel: e.target.value })}>{["Google Ads", "Meta Ads", "Social Media", "On-Page SEO", "Off-Page SEO", "Technical SEO", "Local SEO / GBP", "AI SEO / GEO", "Content Calendar"].map((x) => <option key={x}>{x}</option>)}</select></div>
            <div className="sm:col-span-2"><label className={labelCls}>Title *</label><input className={inputCls} value={form.title || ""} onChange={(e) => setForm({ ...form, title: e.target.value })} /></div>
            <div><label className={labelCls}>Client</label><input className={inputCls} value={form.clientName || ""} onChange={(e) => setForm({ ...form, clientName: e.target.value })} /></div>
            <div><label className={labelCls}>Target Keyword</label><input className={inputCls} value={form.targetKeyword || ""} onChange={(e) => setForm({ ...form, targetKeyword: e.target.value })} /></div>
            <div><label className={labelCls}>Budget (₹)</label><input type="number" className={inputCls} value={form.budget ?? 0} onChange={(e) => setForm({ ...form, budget: Number(e.target.value) })} /></div>
            <div><label className={labelCls}>Spent (₹)</label><input type="number" className={inputCls} value={form.spent ?? 0} onChange={(e) => setForm({ ...form, spent: Number(e.target.value) })} /></div>
            <div><label className={labelCls}>Leads Generated</label><input type="number" className={inputCls} value={form.leadsGenerated ?? 0} onChange={(e) => setForm({ ...form, leadsGenerated: Number(e.target.value) })} /></div>
            <div><label className={labelCls}>Rank Position (#)</label><input type="number" className={inputCls} value={form.rankingPos ?? 0} onChange={(e) => setForm({ ...form, rankingPos: Number(e.target.value) })} /></div>
            <div><label className={labelCls}>Status</label><select className={inputCls} value={form.status || "Active"} onChange={(e) => setForm({ ...form, status: e.target.value })}>{["Planned", "Active", "Paused", "Completed"].map((x) => <option key={x}>{x}</option>)}</select></div>
          </div>
          <button type="button" onClick={() => submitResource("campaigns", form, "Campaign saved!")} className="mt-5 rounded-lg bg-slate-950 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-600">
            Save Campaign
          </button>
        </Modal>
      )}
    </div>
  );
}

export default ItErp;
