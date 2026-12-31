import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import {
  Briefcase,
  CalendarDays,
  CheckCircle2,
  Clock,
  FileText,
  Kanban,
  Lock,
  LogOut,
  Plus,
  Send,
  ShieldCheck,
  Users,
  X,
} from "lucide-react";
import API from "../api/api";
import { formatInr } from "../admin/pages/erp/printInvoice";

const STAFF_TOKEN_KEY = "dia_staff_erp_token";

function TeamErpPortal() {
  const [token, setToken] = useState(() => sessionStorage.getItem(STAFF_TOKEN_KEY) || "");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [tab, setTab] = useState("tasks");
  const [leaveForm, setLeaveForm] = useState({
    fromDate: new Date().toISOString().slice(0, 10),
    toDate: new Date().toISOString().slice(0, 10),
    type: "Casual",
    reason: "",
  });
  const [projModal, setProjModal] = useState(null); // { type: 'details' | 'task' | 'report', project }
  const [taskForm, setTaskForm] = useState({ title: "", priority: "Medium", dueDate: "", description: "", assignee: "", assigneeEmail: "" });
  const [reportForm, setReportForm] = useState({ clientEmail: "", summary: "", nextStep: "" });
  const [teamList, setTeamList] = useState([]);
  const [modalBusy, setModalBusy] = useState(false);

  const flash = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3000);
  };

  const authHeaders = () => ({ headers: { Authorization: `Bearer ${token}` } });

  const loadWorkspace = async (jwt) => {
    if (!API || !jwt) return;
    setLoading(true);
    setError("");
    try {
      const res = await axios.get(`${API}/staff/me`, {
        headers: { Authorization: `Bearer ${jwt}` },
      });
      setData(res.data);
      const avail = await axios
        .get(`${API}/staff/team-availability`, { headers: { Authorization: `Bearer ${jwt}` } })
        .catch(() => ({ data: { team: [] } }));
      setTeamList(avail.data?.team || []);
    } catch {
      sessionStorage.removeItem(STAFF_TOKEN_KEY);
      setToken("");
      setData(null);
      setError("Session expired. Please sign in again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) loadWorkspace(token);
  }, [token]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    if (!API) return setError("Backend API not configured.");
    setBusy(true);
    try {
      const res = await axios.post(`${API}/staff/login`, {
        email: email.trim(),
        password,
      });
      const jwt = res.data?.token;
      sessionStorage.setItem(STAFF_TOKEN_KEY, jwt);
      setToken(jwt);
      setPassword("");
    } catch (err) {
      setError(err?.response?.data?.message || "Invalid email or password.");
    } finally {
      setBusy(false);
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem(STAFF_TOKEN_KEY);
    setToken("");
    setData(null);
  };

  const markAttendance = async (mode) => {
    try {
      const res = await axios.post(`${API}/staff/attendance/check-in`, { mode }, authHeaders());
      const item = res.data?.item;
      if (mode === "break") flash("Break started. Click Resume Work when back.");
      else if (mode === "resume") flash(`Work resumed! Break logged: ${item?.breakMinutes || 0} min.`);
      else if (mode === "checkout") flash(`Checked out! Worked ${item?.totalWorkLabel || "today"} (${item?.status}).`);
      else flash("Checked in! Work started.");
      loadWorkspace(token);
    } catch (err) {
      alert(err?.response?.data?.message || "Could not record attendance.");
    }
  };

  const submitTaskForApproval = async (taskId) => {
    const note = window.prompt("Add a short completion note for your Team Leader (optional):", "Ready for review");
    if (note === null) return;
    try {
      await axios.post(`${API}/staff/tasks/${taskId}/submit-approval`, { note }, authHeaders());
      flash("Submitted to Team Leader for approval!");
      loadWorkspace(token);
    } catch (err) {
      alert(err?.response?.data?.message || "Could not submit for approval.");
    }
  };

  const updateTaskStatus = async (taskId, status) => {
    try {
      await axios.post(`${API}/staff/tasks/${taskId}/status`, { status }, authHeaders());
      flash(`Task updated → ${status}`);
      loadWorkspace(token);
    } catch (err) {
      alert(err?.response?.data?.message || "Could not update task.");
    }
  };

  const applyLeave = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API}/staff/leaves`, leaveForm, authHeaders());
      setLeaveForm({ ...leaveForm, reason: "" });
      flash("Leave request submitted & HR notified via email!");
      loadWorkspace(token);
    } catch (err) {
      alert(err?.response?.data?.message || "Could not apply leave.");
    }
  };

  const createProjectTask = async (e) => {
    e.preventDefault();
    if (!projModal?.project) return;
    setModalBusy(true);
    try {
      await axios.post(`${API}/staff/projects/${projModal.project._id}/tasks`, taskForm, authHeaders());
      setProjModal(null);
      setTaskForm({ title: "", priority: "Medium", dueDate: "", description: "", assignee: "", assigneeEmail: "" });
      flash("Task created & assigned employee notified by email!");
      loadWorkspace(token);
    } catch (err) {
      alert(err?.response?.data?.message || "Could not create task.");
    } finally {
      setModalBusy(false);
    }
  };

  const reviewTeamTask = async (taskId, action) => {
    let note = "";
    if (action === "reject") {
      note = window.prompt("Correction feedback for employee (emailed automatically):", "Please fix and resubmit.");
      if (note === null) return;
    }
    try {
      const res = await axios.post(`${API}/staff/tasks/${taskId}/review`, { action, note }, authHeaders());
      flash(action === "reject" ? "Sent for Correction & employee emailed!" : `Approved → ${res.data?.item?.approvalStage}`);
      loadWorkspace(token);
    } catch (err) {
      alert(err?.response?.data?.message || "Review failed.");
    }
  };

  const submitProjectToPm = async (projectId) => {
    try {
      const res = await axios.post(`${API}/staff/projects/${projectId}/submit-pm`, {}, authHeaders());
      flash(res.data?.message || "Submitted to PM & Client Review!");
      loadWorkspace(token);
    } catch (err) {
      alert(err?.response?.data?.message || "Cannot submit yet.");
    }
  };

  const sendClientReport = async (e) => {
    e.preventDefault();
    if (!projModal?.project) return;
    setModalBusy(true);
    try {
      const res = await axios.post(
        `${API}/staff/projects/${projModal.project._id}/report-client`,
        reportForm,
        authHeaders()
      );
      setProjModal(null);
      setReportForm({ clientEmail: "", summary: "", nextStep: "" });
      flash(res.data?.message || "Progress report sent to client!");
      loadWorkspace(token);
    } catch (err) {
      alert(err?.response?.data?.message || "Could not send client report.");
    } finally {
      setModalBusy(false);
    }
  };

  if (!token || !data) {
    return (
      <main className="min-h-screen bg-[#09090B] px-4 py-20 text-white">
        <div className="mx-auto max-w-md rounded-2xl border border-white/10 bg-white/[0.04] p-8">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-500/20 text-indigo-300">
            <Lock size={22} />
          </div>
          <h1 className="mt-5 font-display text-2xl font-extrabold tracking-tight">
            Team ERP Login
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            Role-based workspace for Digital In App employees, leads, HR, and finance.
          </p>

          {error && (
            <div className="mt-4 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-200">
              {error}
            </div>
          )}

          {loading ? (
            <p className="mt-6 text-center text-sm text-slate-400">Loading your department workspace...</p>
          ) : (
            <form onSubmit={handleLogin} className="mt-6 space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-300">Work Email</label>
                <input
                  required
                  type="email"
                  className="h-11 w-full rounded-xl border border-white/15 bg-black/40 px-3.5 text-sm text-white outline-none focus:border-indigo-400"
                  placeholder="name@digitalinapp.in"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-300">Password</label>
                <input
                  required
                  type="password"
                  className="h-11 w-full rounded-xl border border-white/15 bg-black/40 px-3.5 text-sm text-white outline-none focus:border-indigo-400"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
              <button
                type="submit"
                disabled={busy}
                className="h-11 w-full rounded-xl bg-white text-sm font-semibold text-slate-950 transition hover:bg-indigo-100 disabled:opacity-60"
              >
                {busy ? "Signing in..." : "Sign in to Workspace →"}
              </button>
            </form>
          )}

          <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-4 text-xs text-slate-400">
            <Link to="/" className="hover:text-white">← Website</Link>
            <Link to="/admin-login" className="hover:text-white">Founder Admin</Link>
            <Link to="/portal" className="text-indigo-300 hover:underline">Client Portal</Link>
          </div>
        </div>
      </main>
    );
  }

  const p = data.profile;
  const att = data.todayAttendance;
  const tabs = [
    { id: "tasks", label: "My Tasks", icon: Kanban },
    { id: "projects", label: "Projects", icon: Briefcase },
    { id: "leaves", label: "Attendance & Leaves", icon: CalendarDays },
    ...(data.deptTasks?.length ? [{ id: "dept", label: "Department Tasks", icon: Users }] : []),
    ...(data.hrSection ? [{ id: "hr", label: "HR Desk", icon: Users }] : []),
    ...(data.financeSection ? [{ id: "finance", label: "Finance Desk", icon: FileText }] : []),
  ];

  return (
    <main className="min-h-screen bg-[#FAFAFA] pb-16">
      <section className="border-b border-white/10 bg-[#09090B] py-8 text-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-indigo-500/20 px-2.5 py-0.5 font-mono-tech text-[10px] font-semibold text-indigo-300">
                {p.erpRole}
              </span>
              <span className="rounded-full bg-white/10 px-2.5 py-0.5 font-mono-tech text-[10px] text-slate-300">
                {p.department}
              </span>
            </div>
            <h1 className="mt-2 font-display text-2xl font-extrabold">{p.name}</h1>
            <p className="text-xs text-slate-400">{p.role} · {p.empCode || p.email}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {!att ? (
              <button
                type="button"
                onClick={() => markAttendance("checkin")}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-500"
              >
                <Clock size={14} /> Check In (Work Start)
              </button>
            ) : att.workStatus === "On Break" ? (
              <>
                <span className="rounded-xl bg-amber-500/20 px-3 py-2 text-xs font-semibold text-amber-200">
                  On Break since {att.breakStart}
                </span>
                <button
                  type="button"
                  onClick={() => markAttendance("resume")}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500"
                >
                  Resume Work
                </button>
                <button
                  type="button"
                  onClick={() => markAttendance("checkout")}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-500"
                >
                  Check Out
                </button>
              </>
            ) : !att.checkOut ? (
              <>
                <span className="rounded-xl bg-white/10 px-3 py-2 text-xs font-semibold text-emerald-300">
                  In: {att.checkIn} {att.breakMinutes ? `· Break: ${att.breakMinutes}m` : ""}
                </span>
                <button
                  type="button"
                  onClick={() => markAttendance("break")}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-amber-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-amber-500"
                >
                  Break
                </button>
                <button
                  type="button"
                  onClick={() => markAttendance("checkout")}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-rose-500"
                >
                  Check Out
                </button>
              </>
            ) : (
              <span className="rounded-xl border border-emerald-400/30 bg-emerald-500/10 px-3 py-2 text-xs font-semibold text-emerald-300">
                ✓ {att.checkIn}–{att.checkOut} · {att.totalWorkLabel || att.status} {att.hrReviewed ? "(HR ✓)" : ""}
              </span>
            )}
            {p.erpRole === "CEO / Founder" && (
              <Link
                to="/admin/erp"
                className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white"
              >
                <ShieldCheck size={14} /> Full Admin ERP
              </Link>
            )}
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.06] px-4 py-2 text-xs font-semibold text-white hover:bg-white/[0.12]"
            >
              <LogOut size={14} /> Logout
            </button>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl space-y-6 px-4 pt-6 sm:px-6 lg:px-8">
        {toast && (
          <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-semibold text-emerald-800">
            <CheckCircle2 size={14} /> {toast}
          </div>
        )}

        <div className="flex flex-wrap gap-1.5">
          {tabs.map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
                  tab === t.id
                    ? "bg-slate-950 text-white"
                    : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                }`}
              >
                <Icon size={13} /> {t.label}
              </button>
            );
          })}
        </div>

        {tab === "tasks" && (
          <div className="space-y-3">
            <h2 className="font-display text-lg font-bold">My Assigned Tasks ({data.myTasks?.length || 0})</h2>
            {(data.myTasks || []).length === 0 ? (
              <p className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
                No tasks assigned directly to you yet.
              </p>
            ) : (
              data.myTasks.map((t) => (
                <div key={t._id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-display text-sm font-bold text-slate-950">{t.title}</p>
                      <span className={`rounded-full px-2 py-0.5 font-mono-tech text-[10px] font-semibold ${t.approvalStage === "Correction Required" ? "bg-rose-100 text-rose-800" : t.approvalStage === "Approved" ? "bg-emerald-100 text-emerald-800" : "bg-indigo-50 text-indigo-700"}`}>
                        {t.approvalStage || "Employee Work"}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500">{t.projectTitle || "General"} · {t.department} · Priority: {t.priority}</p>
                    {t.approvalStage === "Correction Required" && t.approvalNote && (
                      <p className="mt-1 rounded bg-rose-50 px-2 py-1 text-[11px] font-medium text-rose-700">
                        Correction Note: {t.approvalNote}
                      </p>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => submitTaskForApproval(t._id)}
                      className="rounded-lg bg-indigo-600 px-3 py-2 text-[11px] font-semibold text-white hover:bg-indigo-500"
                    >
                      Submit for Approval →
                    </button>
                    <select
                      value={t.status}
                      onChange={(e) => updateTaskStatus(t._id, e.target.value)}
                      className="h-9 rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs font-semibold"
                    >
                      {["Backlog", "In Progress", "Review", "Done"].map((st) => <option key={st}>{st}</option>)}
                    </select>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {tab === "projects" && (
          <div className="grid gap-4 md:grid-cols-2">
            {(data.assignedProjects || []).map((pr) => {
              const st = pr.taskStats || { total: (pr.tasks || []).length, done: 0, inProgress: 0, review: 0, backlog: 0 };
              return (
                <div key={pr._id} className="rounded-2xl border border-slate-200 bg-white p-5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono-tech text-[10px] font-semibold text-indigo-600">
                      {pr.code ? `${pr.code} · ` : ""}{pr.stage || pr.status}
                    </span>
                    <span className="font-mono-tech text-xs font-bold">{pr.progress || 0}%</span>
                  </div>
                  <h3 className="mt-1 font-display text-base font-bold text-slate-950">{pr.title}</h3>
                  <p className="text-xs text-slate-500">
                    {pr.clientName || "Internal"} · {pr.category || "Project"} · Due {pr.deadline || "TBD"}
                  </p>
                  {pr.description && (
                    <p className="mt-1.5 line-clamp-2 text-xs text-slate-600">{pr.description}</p>
                  )}
                  <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div className="h-full rounded-full bg-indigo-600" style={{ width: `${pr.progress || 0}%` }} />
                  </div>
                  {/* Task count badges */}
                  <div className="mt-3 flex flex-wrap gap-1.5 font-mono-tech text-[10px] font-semibold">
                    <span className="rounded-full bg-slate-100 px-2 py-0.5 text-slate-700">Tasks: {st.total}</span>
                    <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-emerald-700">Done: {st.done}</span>
                    <span className="rounded-full bg-amber-50 px-2 py-0.5 text-amber-700">In Prog: {st.inProgress}</span>
                    <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-indigo-700">Review: {st.review}</span>
                    {st.backlog > 0 && <span className="rounded-full bg-rose-50 px-2 py-0.5 text-rose-700">Todo: {st.backlog}</span>}
                  </div>
                  <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-100 pt-3">
                    <button
                      type="button"
                      onClick={() => setProjModal({ type: "details", project: pr })}
                      className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px] font-semibold text-slate-800 hover:bg-slate-100"
                    >
                      Details &amp; Tasks ({st.total})
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setTaskForm({ title: "", priority: "Medium", dueDate: "", description: "" });
                        setProjModal({ type: "task", project: pr });
                      }}
                      className="inline-flex items-center gap-1 rounded-lg bg-slate-950 px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-indigo-600"
                    >
                      <Plus size={12} /> Create Task
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setReportForm({ clientEmail: pr.clientEmail || "", summary: "", nextStep: "" });
                        setProjModal({ type: "report", project: pr });
                      }}
                      className="inline-flex items-center gap-1 rounded-lg bg-indigo-50 px-3 py-1.5 text-[11px] font-semibold text-indigo-700 hover:bg-indigo-100"
                    >
                      <Send size={12} /> Send Client Report
                    </button>
                  </div>
                </div>
              );
            })}
            {!(data.assignedProjects || []).length && (
              <p className="col-span-full rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
                No projects assigned yet.
              </p>
            )}
          </div>
        )}

        {tab === "dept" && (
          <div className="space-y-3">
            <h2 className="font-display text-lg font-bold">{p.department} Team Tasks ({data.deptTasks?.length || 0})</h2>
            {(data.deptTasks || []).map((t) => (
              <div key={t._id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4">
                <div>
                  <p className="text-sm font-bold text-slate-950">{t.title}</p>
                  <p className="text-xs text-slate-500">{t.assignee || "Unassigned"} · {t.projectTitle || "—"}</p>
                </div>
                <select
                  value={t.status}
                  onChange={(e) => updateTaskStatus(t._id, e.target.value)}
                  className="h-9 rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs font-semibold"
                >
                  {["Backlog", "In Progress", "Review", "Done"].map((st) => <option key={st}>{st}</option>)}
                </select>
              </div>
            ))}
          </div>
        )}

        {tab === "leaves" && (
          <div className="grid gap-6 lg:grid-cols-2">
            <form onSubmit={applyLeave} className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6">
              <h2 className="font-display text-base font-bold">Apply for Leave / WFH</h2>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">From Date</label>
                  <input type="date" required className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm" value={leaveForm.fromDate} onChange={(e) => setLeaveForm({ ...leaveForm, fromDate: e.target.value })} />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">To Date</label>
                  <input type="date" required className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm" value={leaveForm.toDate} onChange={(e) => setLeaveForm({ ...leaveForm, toDate: e.target.value })} />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Type</label>
                <select className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm" value={leaveForm.type} onChange={(e) => setLeaveForm({ ...leaveForm, type: e.target.value })}>
                  {["Casual", "Sick", "Earned", "WFH"].map((x) => <option key={x}>{x}</option>)}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Reason *</label>
                <textarea required rows={3} className="w-full rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm" value={leaveForm.reason} onChange={(e) => setLeaveForm({ ...leaveForm, reason: e.target.value })} />
              </div>
              <button type="submit" className="rounded-xl bg-slate-950 px-5 py-2.5 text-xs font-semibold text-white hover:bg-indigo-600">
                Submit Leave Request
              </button>
            </form>

            <div className="space-y-4">
              <div className="rounded-2xl border border-slate-200 bg-white p-6">
                <h3 className="font-display text-base font-bold">My Leave Requests</h3>
                <div className="mt-3 space-y-2">
                  {(data.myLeaves || []).length === 0 ? (
                    <p className="text-xs text-slate-500">No leave requests yet.</p>
                  ) : (
                    data.myLeaves.map((l) => (
                      <div key={l._id} className="flex items-center justify-between rounded-xl bg-slate-50 px-3.5 py-2.5 text-xs">
                        <div>
                          <p className="font-bold text-slate-900">{l.type} ({l.days}d)</p>
                          <p className="text-slate-500">{l.fromDate} → {l.toDate}</p>
                        </div>
                        <span className="rounded-full bg-white px-2.5 py-0.5 font-mono-tech text-[10px] font-semibold ring-1 ring-slate-200">{l.status}</span>
                      </div>
                    ))
                  )}
                </div>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-6">
                <h3 className="font-display text-base font-bold">This Month Attendance ({data.myAttendance?.length || 0})</h3>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {(data.myAttendance || []).map((a) => (
                    <span key={a._id} className="rounded-md bg-slate-100 px-2 py-1 font-mono-tech text-[10px] font-semibold text-slate-700">
                      {a.date}: {a.status}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {tab === "hr" && data.hrSection && (
          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="font-display text-lg font-bold">HR Overview</h2>
            <p className="mt-1 text-xs text-slate-500">
              Active Staff: {data.hrSection.totalActive} · Marked Today: {data.hrSection.todayMarked} · Pending Leaves: {data.hrSection.pendingLeaves?.length || 0}
            </p>
            <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {data.hrSection.employees.map((e) => (
                <div key={e._id} className="rounded-xl border border-slate-100 bg-slate-50 p-3 text-xs">
                  <p className="font-bold text-slate-900">{e.name}</p>
                  <p className="text-slate-500">{e.department} · {e.erpRole}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === "finance" && data.financeSection && (
          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="font-display text-lg font-bold">Finance Overview (Restricted)</h2>
            <p className="mt-1 text-xs text-slate-500">
              Invoiced: <strong>{formatInr(data.financeSection.totalInvoiced)}</strong> · Collected:{" "}
              <strong className="text-emerald-700">{formatInr(data.financeSection.totalCollected)}</strong>
            </p>
            <div className="mt-4 space-y-2">
              {data.financeSection.invoices.map((inv) => (
                <div key={inv._id} className="flex justify-between rounded-xl bg-slate-50 px-3.5 py-2.5 text-xs">
                  <span className="font-bold">{inv.invoiceNumber} · {inv.clientName}</span>
                  <span>{formatInr(inv.grandTotal)} ({inv.status})</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* MODALS: PROJECT DETAILS & TASKS */}
      {projModal?.type === "details" && (() => {
        const pr = (data.assignedProjects || []).find((x) => x._id === projModal.project._id) || projModal.project;
        const pTasks = pr.tasks || [];
        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
            <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
              <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
                <div>
                  <span className="font-mono-tech text-[10px] font-bold uppercase text-indigo-600">
                    {pr.code || "PROJECT"} · {pr.category || "Web App"} · {pr.stage || pr.status}
                  </span>
                  <h3 className="mt-1 font-display text-xl font-extrabold text-slate-950">{pr.title}</h3>
                </div>
                <button type="button" onClick={() => setProjModal(null)} className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"><X size={18} /></button>
              </div>

              <div className="mt-4 grid gap-3 rounded-xl bg-slate-50 p-4 text-xs sm:grid-cols-2">
                <p><strong>Client:</strong> {pr.clientName || "Internal"}</p>
                <p><strong>Client Email:</strong> {pr.clientEmail || "—"}</p>
                <p><strong>Manager:</strong> {pr.manager || "—"}</p>
                <p><strong>Deadline:</strong> {pr.deadline || "TBD"}</p>
                <p><strong>Progress:</strong> {pr.progress || 0}% ({pr.status})</p>
                <p><strong>Assigned Team:</strong> {(pr.assignedTeam || []).join(", ") || "—"}</p>
                {(pr.techStack || []).length > 0 && (
                  <p className="sm:col-span-2"><strong>Tech Stack:</strong> {pr.techStack.join(", ")}</p>
                )}
                {pr.description && (
                  <p className="sm:col-span-2 whitespace-pre-wrap text-slate-700"><strong>Details:</strong> {pr.description}</p>
                )}
              </div>

              {(pr.milestones || []).length > 0 && (
                <div className="mt-5">
                  <h4 className="font-display text-sm font-bold text-slate-950">Milestones</h4>
                  <ul className="mt-2 space-y-1">
                    {pr.milestones.map((m, i) => (
                      <li key={i} className="flex items-center gap-2 text-xs text-slate-700">
                        <CheckCircle2 size={14} className={m.done ? "text-emerald-600" : "text-slate-300"} />
                        <span className={m.done ? "line-through text-slate-400" : ""}>{m.title}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="mt-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h4 className="font-display text-sm font-bold text-slate-950">All Tasks on This Project ({pTasks.length})</h4>
                    <p className="text-[11px] text-slate-500">
                      All Tasks Completed?{" "}
                      <strong className={pTasks.length > 0 && pTasks.every((t) => t.status === "Done") ? "text-emerald-700" : "text-amber-700"}>
                        {pTasks.length > 0 && pTasks.every((t) => t.status === "Done")
                          ? "Yes ✓ Ready to Submit to PM"
                          : `No (${pTasks.filter((t) => t.status !== "Done").length} pending)`}
                      </strong>
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => { setTaskForm({ title: "", priority: "Medium", dueDate: "", description: "", assignee: "", assigneeEmail: "" }); setProjModal({ type: "task", project: pr }); }}
                      className="inline-flex items-center gap-1 rounded-lg bg-slate-950 px-3 py-1.5 text-[11px] font-semibold text-white"
                    >
                      <Plus size={12} /> Add / Assign Task
                    </button>
                    {pTasks.length > 0 && pTasks.every((t) => t.status === "Done") && (
                      <button
                        type="button"
                        onClick={() => submitProjectToPm(pr._id)}
                        className="rounded-lg bg-emerald-600 px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-emerald-500"
                      >
                        Submit to PM &amp; Client →
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => { setReportForm({ clientEmail: pr.clientEmail || "", summary: "", nextStep: "" }); setProjModal({ type: "report", project: pr }); }}
                      className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-3 py-1.5 text-[11px] font-semibold text-white"
                    >
                      <Send size={12} /> Send Report
                    </button>
                  </div>
                </div>
                <div className="mt-2 space-y-2">
                  {pTasks.length === 0 ? (
                    <p className="rounded-xl border border-dashed border-slate-200 p-5 text-center text-xs text-slate-400">No tasks created yet on this project.</p>
                  ) : (
                    pTasks.map((t) => {
                      const canReview = ["CEO / Founder", "Department Head", "Project Manager", "Team Leader"].includes(p.erpRole) || p.isDeptHead;
                      return (
                        <div key={t._id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white p-3 text-xs">
                          <div>
                            <p className="font-bold text-slate-900">{t.title}</p>
                            <p className="text-[11px] text-slate-500">
                              {t.assignee || "Unassigned"} · {t.priority} · {t.approvalStage || "Employee Work"} {t.dueDate ? `· Due ${t.dueDate}` : ""}
                            </p>
                          </div>
                          <div className="flex flex-wrap items-center gap-1.5">
                            {canReview && t.status !== "Done" && (
                              <>
                                <button type="button" onClick={() => reviewTeamTask(t._id, "approve")} className="rounded bg-emerald-600 px-2 py-1 text-[10px] font-semibold text-white">Approve</button>
                                <button type="button" onClick={() => reviewTeamTask(t._id, "reject")} className="rounded bg-rose-50 px-2 py-1 text-[10px] font-semibold text-rose-700">Correction</button>
                              </>
                            )}
                            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-mono-tech text-[10px] font-semibold text-slate-700">{t.status}</span>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              {(pr.workflowHistory || []).length > 0 && (
                <div className="mt-5">
                  <h4 className="font-display text-sm font-bold text-slate-950">Activity &amp; Report History</h4>
                  <div className="mt-2 space-y-1.5">
                    {pr.workflowHistory.slice().reverse().map((h, i) => (
                      <div key={i} className="rounded-lg bg-slate-50 px-3 py-2 text-[11px] text-slate-600">
                        <strong className="text-slate-900">{h.stage}</strong> · {h.movedBy} {h.note ? `— ${h.note}` : ""}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        );
      })()}

      {/* MODALS: CREATE PROJECT TASK & SEND CLIENT REPORT */}
      {projModal?.type === "task" && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <form onSubmit={createProjectTask} className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h3 className="font-display text-lg font-bold text-slate-950">Create Task in Project</h3>
                <p className="text-xs text-slate-500">{projModal.project.title}</p>
              </div>
              <button type="button" onClick={() => setProjModal(null)} className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"><X size={18} /></button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Task Title *</label>
                <input required className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm" placeholder="e.g., Integrate payment webhook" value={taskForm.title} onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })} />
              </div>
              {teamList.length > 0 && (
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Assign To (Team Availability &amp; Skills)</label>
                  <select
                    className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs font-medium"
                    value={taskForm.assigneeEmail || ""}
                    onChange={(e) => {
                      const picked = teamList.find((m) => m.email === e.target.value);
                      setTaskForm({
                        ...taskForm,
                        assignee: picked ? picked.name : "",
                        assigneeEmail: picked ? picked.email : "",
                      });
                    }}
                  >
                    <option value="">Assign to myself ({p.name})</option>
                    {teamList.map((m) => (
                      <option key={m._id} value={m.email}>
                        {m.name} ({m.department}) · {m.openTasks} open · {m.todayStatus} {m.skills?.length ? `· [${m.skills.join(", ")}]` : ""}
                      </option>
                    ))}
                  </select>
                </div>
              )}
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Priority</label>
                  <select className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm" value={taskForm.priority} onChange={(e) => setTaskForm({ ...taskForm, priority: e.target.value })}>
                    {["Low", "Medium", "High", "Urgent"].map((x) => <option key={x}>{x}</option>)}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Due Date</label>
                  <input type="date" className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm" value={taskForm.dueDate} onChange={(e) => setTaskForm({ ...taskForm, dueDate: e.target.value })} />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Details</label>
                <textarea rows={3} className="w-full rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm" placeholder="Optional task notes..." value={taskForm.description} onChange={(e) => setTaskForm({ ...taskForm, description: e.target.value })} />
              </div>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button type="button" onClick={() => setProjModal(null)} className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700">Cancel</button>
              <button type="submit" disabled={modalBusy} className="rounded-lg bg-slate-950 px-5 py-2 text-xs font-semibold text-white hover:bg-indigo-600 disabled:opacity-50">
                {modalBusy ? "Creating..." : "Create Task"}
              </button>
            </div>
          </form>
        </div>
      )}

      {projModal?.type === "report" && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <form onSubmit={sendClientReport} className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h3 className="font-display text-lg font-bold text-slate-950">Send Progress Report to Client</h3>
                <p className="text-xs text-slate-500">{projModal.project.title} · Sent from digitalinapp511@gmail.com</p>
              </div>
              <button type="button" onClick={() => setProjModal(null)} className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"><X size={18} /></button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Client Email *</label>
                <input required type="email" className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm" placeholder="client@company.com" value={reportForm.clientEmail} onChange={(e) => setReportForm({ ...reportForm, clientEmail: e.target.value })} />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Progress Update Summary *</label>
                <textarea required rows={4} className="w-full rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm" placeholder="Share what was completed today/this week, links, or demo notes..." value={reportForm.summary} onChange={(e) => setReportForm({ ...reportForm, summary: e.target.value })} />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Next Milestone / ETA</label>
                <input className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm" placeholder="e.g., QA testing & staging link tomorrow" value={reportForm.nextStep} onChange={(e) => setReportForm({ ...reportForm, nextStep: e.target.value })} />
              </div>
            </div>
            <p className="mt-3 text-[11px] text-slate-500">Founder (`digitalinapp511@gmail.com`) is automatically CC&apos;d &amp; logged in project history.</p>
            <div className="mt-5 flex justify-end gap-2">
              <button type="button" onClick={() => setProjModal(null)} className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700">Cancel</button>
              <button type="submit" disabled={modalBusy} className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-5 py-2 text-xs font-semibold text-white hover:bg-indigo-500 disabled:opacity-50">
                <Send size={13} /> {modalBusy ? "Sending..." : "Send Report Email"}
              </button>
            </div>
          </form>
        </div>
      )}
    </main>
  );
}

export default TeamErpPortal;
