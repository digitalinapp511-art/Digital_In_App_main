import { useEffect, useState } from "react";
import axios from "axios";
import {
  AlertOctagon,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  ClipboardCheck,
  FileText,
  GraduationCap,
  LogOut,
  Megaphone,
  Plus,
  Printer,
  RefreshCw,
  Send,
  Trash2,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import API from "../../api/api";
import { getAuthHeaders } from "../auth";
import { formatInr } from "./erp/printInvoice";
import {
  printExperienceLetter,
  printOfferLetter,
  printWarningNotice,
} from "./erp/printHrDocs";

const CHECKLIST_KEY = "dia_hr_daily_checklist";
const DAILY_CHECKLIST_ITEMS = [
  "आज की सभी Attendance verify करना",
  "Late और absent employees की समीक्षा",
  "Leave requests approve/reject करना",
  "Recruitment और interviews update करना",
  "Employee queries resolve करना",
  "Department Heads से team updates लेना",
  "Employee documents और records update करना",
  "Pending performance reviews देखना",
  "HR automation alerts check करना",
  "Daily HR report CEO को submit करना",
];

const HR_TABS = [
  { id: "dashboard", label: "HR Dashboard", icon: ClipboardCheck },
  { id: "recruitment", label: "Recruitment & Hiring", icon: UserPlus },
  { id: "documents", label: "Documents (KYC)", icon: FileText },
  { id: "training", label: "Training & Skills", icon: GraduationCap },
  { id: "discipline", label: "Discipline & Grievances", icon: AlertOctagon },
  { id: "exit", label: "Resignation & Exit", icon: LogOut },
  { id: "holidays", label: "Holidays & Notices", icon: CalendarDays },
];

const inputCls =
  "h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:bg-white";
const labelCls = "mb-1 block text-xs font-semibold text-slate-700";

function Modal({ title, onClose, children }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
      <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-2xl">
        <div className="sticky top-0 flex items-center justify-between border-b border-slate-100 bg-white px-6 py-4">
          <h3 className="font-display text-lg font-bold text-slate-950">{title}</h3>
          <button type="button" onClick={onClose} className="rounded-lg p-1 text-slate-400 hover:bg-slate-100">
            <X size={18} />
          </button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}

function HrSuite({ authToken = "" } = {}) {
  const [tab, setTab] = useState("dashboard");
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState("");
  const [overview, setOverview] = useState(null);
  const [vacancies, setVacancies] = useState([]);
  const [candidates, setCandidates] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [trainings, setTrainings] = useState([]);
  const [disciplinary, setDisciplinary] = useState([]);
  const [grievances, setGrievances] = useState([]);
  const [exits, setExits] = useState([]);
  const [holidays, setHolidays] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState({});
  const [sendingReport, setSendingReport] = useState(false);

  const [checked, setChecked] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(CHECKLIST_KEY) || "[]");
    } catch {
      return [];
    }
  });

  const headers = () => ({
    headers: authToken ? { Authorization: `Bearer ${authToken}` } : getAuthHeaders(),
  });
  const flash = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3000);
  };

  const toggleChecklist = (idx) => {
    const next = checked.includes(idx) ? checked.filter((i) => i !== idx) : [...checked, idx];
    setChecked(next);
    localStorage.setItem(CHECKLIST_KEY, JSON.stringify(next));
  };

  const resetChecklist = () => {
    setChecked([]);
    localStorage.setItem(CHECKLIST_KEY, "[]");
  };

  const loadAll = async () => {
    if (!API) return setLoading(false);
    setLoading(true);
    try {
      const [ov, va, ca, dc, tr, ds, gr, ex, ho, an] = await Promise.all([
        axios.get(`${API}/hr/overview`, headers()),
        axios.get(`${API}/hr/vacancies`, headers()),
        axios.get(`${API}/hr/candidates`, headers()),
        axios.get(`${API}/hr/documents`, headers()),
        axios.get(`${API}/hr/trainings`, headers()),
        axios.get(`${API}/hr/disciplinary`, headers()),
        axios.get(`${API}/hr/grievances`, headers()),
        axios.get(`${API}/hr/exits`, headers()),
        axios.get(`${API}/hr/holidays`, headers()),
        axios.get(`${API}/hr/announcements`, headers()),
      ]);
      setOverview(ov.data);
      setVacancies(va.data.items || []);
      setCandidates(ca.data.items || []);
      setDocuments(dc.data.items || []);
      setTrainings(tr.data.items || []);
      setDisciplinary(ds.data.items || []);
      setGrievances(gr.data.items || []);
      setExits(ex.data.items || []);
      setHolidays(ho.data.items || []);
      setAnnouncements(an.data.items || []);
    } catch (err) {
      alert(err?.response?.data?.message || "Failed to load HR data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const saveHr = async (resource, payload, msg = "Saved!") => {
    try {
      if (payload._id) {
        await axios.put(`${API}/hr/${resource}/${payload._id}`, payload, headers());
      } else {
        await axios.post(`${API}/hr/${resource}`, payload, headers());
      }
      setModal(null);
      flash(msg);
      loadAll();
    } catch (err) {
      alert(err?.response?.data?.message || "Operation failed.");
    }
  };

  const delHr = async (resource, id) => {
    if (!window.confirm("Delete this record?")) return;
    try {
      await axios.delete(`${API}/hr/${resource}/${id}`, headers());
      flash("Deleted.");
      loadAll();
    } catch (err) {
      alert(err?.response?.data?.message || "Delete failed.");
    }
  };

  const hireCandidate = async (candidate) => {
    if (!window.confirm(`Convert ${candidate.name} into an active Employee Profile and send Welcome Email?`)) return;
    try {
      const res = await axios.post(`${API}/hr/candidates/${candidate._id}/hire`, {}, headers());
      flash(`Hired! Employee ID: ${res.data?.employee?.empCode}`);
      loadAll();
    } catch (err) {
      alert(err?.response?.data?.message || "Hiring failed.");
    }
  };

  const sendDailyReport = async () => {
    setSendingReport(true);
    try {
      const res = await axios.post(`${API}/hr/automations/daily-report`, {}, headers());
      flash(res.data?.emailed ? "Daily HR Report emailed to CEO (digitalinapp511@gmail.com)!" : "HR report generated.");
    } catch (err) {
      alert(err?.response?.data?.message || "Failed to send HR report.");
    } finally {
      setSendingReport(false);
    }
  };

  const s = overview?.summary || {};

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-800 bg-[#09090B] p-6 text-white md:flex-row md:items-center">
        <div>
          <p className="font-mono-tech text-[10px] font-medium uppercase tracking-[0.2em] text-indigo-400">
            Digital In App · 20-Module HRMS
          </p>
          <h1 className="mt-1 font-display text-2xl font-extrabold">HR Management Suite</h1>
          <p className="mt-1 text-xs text-slate-400">
            Recruitment · Onboarding · Documents · Training · Discipline · Grievances · Exit · Holidays · Daily Checklist
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={sendingReport}
            onClick={sendDailyReport}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-500 disabled:opacity-50"
          >
            <Send size={13} /> {sendingReport ? "Sending..." : "Send Daily HR Report"}
          </button>
          <button
            type="button"
            onClick={loadAll}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.06] px-3.5 py-2 text-xs font-semibold text-white hover:bg-white/[0.12]"
          >
            <RefreshCw size={13} /> Sync HR
          </button>
        </div>
      </div>

      {toast && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-semibold text-emerald-800">
          <CheckCircle2 size={14} /> {toast}
        </div>
      )}

      {/* TABS */}
      <div className="flex flex-wrap gap-1.5">
        {HR_TABS.map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition ${
                tab === t.id ? "bg-slate-950 text-white" : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
              }`}
            >
              <Icon size={13} /> {t.label}
            </button>
          );
        })}
      </div>

      {loading ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
          Loading HR Suite...
        </div>
      ) : (
        <>
          {/* 1. HR DASHBOARD + DAILY CHECKLIST */}
          {tab === "dashboard" && (
            <div className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {[
                  ["Total Employees", s.totalEmployees ?? 0, Users],
                  ["Present Today", s.presentToday ?? 0, CheckCircle2],
                  ["Pending Leaves", s.pendingLeaves ?? 0, CalendarDays],
                  ["Open Vacancies", s.openVacancies ?? 0, UserPlus],
                  ["Not Marked Today", s.notMarkedToday ?? 0, BookOpen],
                  ["Open Grievances", s.openGrievances ?? 0, AlertOctagon],
                  ["Active Exits", s.activeExits ?? 0, LogOut],
                  ["Ongoing Trainings", s.ongoingTrainings ?? 0, GraduationCap],
                ].map(([label, val, Icon]) => (
                  <div key={label} className="rounded-2xl border border-slate-200 bg-white p-5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-slate-500">{label}</span>
                      <Icon size={16} className="text-indigo-600" />
                    </div>
                    <p className="mt-2 font-display text-2xl font-extrabold text-slate-950">{val}</p>
                  </div>
                ))}
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="font-display text-base font-bold text-slate-950">Daily HR Manager Checklist</h2>
                    <p className="text-xs text-slate-500">{checked.length}/{DAILY_CHECKLIST_ITEMS.length} completed today</p>
                  </div>
                  <button type="button" onClick={resetChecklist} className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                    Reset Checklist
                  </button>
                </div>
                <div className="mt-4 grid gap-2 sm:grid-cols-2">
                  {DAILY_CHECKLIST_ITEMS.map((item, idx) => (
                    <label key={item} className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-slate-100 bg-slate-50 px-3.5 py-2.5 text-xs hover:bg-indigo-50/40">
                      <input type="checkbox" checked={checked.includes(idx)} onChange={() => toggleChecklist(idx)} />
                      <span className={checked.includes(idx) ? "line-through text-slate-400" : "font-medium text-slate-800"}>{item}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 2. RECRUITMENT & HIRING */}
          {tab === "recruitment" && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-lg font-bold">Job Vacancies ({vacancies.length})</h2>
                <div className="flex gap-2">
                  <button type="button" onClick={() => { setForm({ title: "", department: "Development", openings: 1, salaryRange: "", status: "Open" }); setModal({ type: "vacancy" }); }} className="inline-flex items-center gap-1 rounded-lg bg-slate-950 px-3.5 py-2 text-xs font-semibold text-white">
                    <Plus size={13} /> Post Vacancy
                  </button>
                  <button type="button" onClick={() => { setForm({ name: "", email: "", phone: "", vacancyTitle: vacancies[0]?.title || "", offeredSalary: 0, stage: "Applied" }); setModal({ type: "candidate" }); }} className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white">
                    <Plus size={13} /> Add Candidate
                  </button>
                </div>
              </div>

              <div className="grid gap-3 md:grid-cols-3">
                {vacancies.map((v) => (
                  <div key={v._id} className="rounded-2xl border border-slate-200 bg-white p-4">
                    <div className="flex justify-between gap-2">
                      <span className="font-mono-tech text-[10px] font-bold text-indigo-600">{v.department}</span>
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold">{v.status}</span>
                    </div>
                    <h3 className="mt-1 font-display text-base font-bold">{v.title}</h3>
                    <p className="text-xs text-slate-500">{v.openings} opening(s) · {v.salaryRange || "Negotiable"}</p>
                    <button type="button" onClick={() => delHr("vacancies", v._id)} className="mt-3 text-rose-600"><Trash2 size={13} /></button>
                  </div>
                ))}
              </div>

              <div>
                <h2 className="mb-3 font-display text-lg font-bold">Candidates Pipeline ({candidates.length})</h2>
                <div className="space-y-2.5">
                  {candidates.map((c) => (
                    <div key={c._id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 text-xs">
                      <div>
                        <p className="font-display text-sm font-bold text-slate-950">{c.name} <span className="font-normal text-slate-500">({c.vacancyTitle || "General"})</span></p>
                        <p className="text-slate-500">{c.email} · {c.phone} · Offer: {formatInr(c.offeredSalary || c.expectedSalary)}</p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <select
                          value={c.stage}
                          onChange={(e) => saveHr("candidates", { ...c, stage: e.target.value }, `Stage → ${e.target.value}`)}
                          className="h-8 rounded-lg border border-slate-200 bg-slate-50 px-2 font-semibold"
                        >
                          {["Applied", "Screening", "Technical Interview", "HR Interview", "Salary Discussion", "Offer Sent", "Selected", "Joined", "Hold", "Rejected"].map((st) => <option key={st}>{st}</option>)}
                        </select>
                        <button type="button" onClick={() => printOfferLetter(c)} className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 font-semibold text-slate-700">
                          <Printer size={12} /> Offer Letter
                        </button>
                        {c.stage !== "Joined" && (
                          <button type="button" onClick={() => hireCandidate(c)} className="rounded-lg bg-emerald-600 px-2.5 py-1.5 font-semibold text-white">
                            Hire → Employee
                          </button>
                        )}
                        <button type="button" onClick={() => delHr("candidates", c._id)} className="text-rose-600"><Trash2 size={13} /></button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 3. DOCUMENTS (RESTRICTED KYC) */}
          {tab === "documents" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-bold">Employee Documents (Restricted)</h2>
                <button type="button" onClick={() => { setForm({ employeeName: "", docType: "Offer Letter", title: "", fileUrl: "", restricted: true }); setModal({ type: "document" }); }} className="inline-flex items-center gap-1 rounded-lg bg-slate-950 px-3.5 py-2 text-xs font-semibold text-white"><Plus size={13} /> Add Document</button>
              </div>
              <div className="space-y-2">
                {documents.map((d) => (
                  <div key={d._id} className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-200 bg-white p-4 text-xs">
                    <div>
                      <p className="font-bold text-slate-950">{d.title} <span className="rounded bg-indigo-50 px-2 py-0.5 text-[10px] text-indigo-700">{d.docType}</span></p>
                      <p className="text-slate-500">Employee: {d.employeeName} {d.restricted ? "· 🔒 Restricted" : ""}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      {d.fileUrl && <a href={d.fileUrl} target="_blank" rel="noreferrer" className="font-semibold text-indigo-600 underline">Open File</a>}
                      <button type="button" onClick={() => delHr("documents", d._id)} className="text-rose-600"><Trash2 size={13} /></button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 4. TRAINING & DEVELOPMENT */}
          {tab === "training" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-bold">Training &amp; Development ({trainings.length})</h2>
                <button type="button" onClick={() => { setForm({ title: "", category: "AI Tools", trainer: "", department: "All", startDate: "", status: "Planned" }); setModal({ type: "training" }); }} className="inline-flex items-center gap-1 rounded-lg bg-slate-950 px-3.5 py-2 text-xs font-semibold text-white"><Plus size={13} /> Add Training</button>
              </div>
              <div className="grid gap-3 md:grid-cols-2">
                {trainings.map((tr) => (
                  <div key={tr._id} className="rounded-2xl border border-slate-200 bg-white p-5 text-xs">
                    <div className="flex justify-between"><span className="rounded-full bg-indigo-50 px-2 py-0.5 font-semibold text-indigo-700">{tr.category}</span><span className="font-semibold">{tr.status}</span></div>
                    <h3 className="mt-2 font-display text-base font-bold text-slate-950">{tr.title}</h3>
                    <p className="text-slate-500">Trainer: {tr.trainer || "—"} · Dept: {tr.department} · Start: {tr.startDate || "TBD"}</p>
                    <button type="button" onClick={() => delHr("trainings", tr._id)} className="mt-3 text-rose-600"><Trash2 size={13} /></button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 5. DISCIPLINE & GRIEVANCES */}
          {tab === "discipline" && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-lg font-bold">Disciplinary Records ({disciplinary.length})</h2>
                <button type="button" onClick={() => { setForm({ employeeName: "", type: "Warning Notice", date: new Date().toISOString().slice(0, 10), reason: "", evidence: "", status: "Open" }); setModal({ type: "disciplinary" }); }} className="inline-flex items-center gap-1 rounded-lg bg-rose-600 px-3.5 py-2 text-xs font-semibold text-white"><Plus size={13} /> Issue Notice</button>
              </div>
              <div className="space-y-2">
                {disciplinary.map((ds) => (
                  <div key={ds._id} className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-200 bg-white p-4 text-xs">
                    <div>
                      <p className="font-bold text-slate-950">{ds.employeeName} — {ds.type}</p>
                      <p className="text-slate-600">{ds.reason}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button type="button" onClick={() => printWarningNotice(ds)} className="inline-flex items-center gap-1 rounded border border-slate-200 px-2.5 py-1 font-semibold"><Printer size={12} /> Warning PDF</button>
                      <button type="button" onClick={() => delHr("disciplinary", ds._id)} className="text-rose-600"><Trash2 size={13} /></button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-between pt-2">
                <h2 className="font-display text-lg font-bold">Employee Grievances / Complaints ({grievances.length})</h2>
                <button type="button" onClick={() => { setForm({ employeeName: "", department: "", category: "Workplace", description: "", status: "Open" }); setModal({ type: "grievance" }); }} className="inline-flex items-center gap-1 rounded-lg bg-slate-950 px-3.5 py-2 text-xs font-semibold text-white"><Plus size={13} /> Log Grievance</button>
              </div>
              <div className="space-y-2">
                {grievances.map((g) => (
                  <div key={g._id} className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-200 bg-white p-4 text-xs">
                    <div><p className="font-bold">{g.employeeName} ({g.category})</p><p className="text-slate-600">{g.description}</p></div>
                    <div className="flex items-center gap-2">
                      <select value={g.status} onChange={(e) => saveHr("grievances", { ...g, status: e.target.value })} className="h-8 rounded border border-slate-200 px-2 font-semibold">
                        {["Open", "Investigating", "Resolved"].map((st) => <option key={st}>{st}</option>)}
                      </select>
                      <button type="button" onClick={() => delHr("grievances", g._id)} className="text-rose-600"><Trash2 size={13} /></button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 6. RESIGNATION & EXIT */}
          {tab === "exit" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-bold">Resignation &amp; Exit Workflows ({exits.length})</h2>
                <button type="button" onClick={() => { setForm({ employeeName: "", department: "", resignationDate: new Date().toISOString().slice(0, 10), lastWorkingDate: "", noticePeriodDays: 30, status: "Initiated" }); setModal({ type: "exit" }); }} className="inline-flex items-center gap-1 rounded-lg bg-slate-950 px-3.5 py-2 text-xs font-semibold text-white"><Plus size={13} /> Start Exit</button>
              </div>
              <div className="space-y-3">
                {exits.map((ex) => (
                  <div key={ex._id} className="rounded-2xl border border-slate-200 bg-white p-5 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="font-display text-sm font-bold text-slate-950">{ex.employeeName} ({ex.department || "—"})</p>
                        <p className="text-slate-500">Resigned: {ex.resignationDate} · LWD: {ex.lastWorkingDate || "TBD"} · Settlement: {formatInr(ex.settlementAmount)}</p>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <button type="button" onClick={() => printExperienceLetter(ex)} className="inline-flex items-center gap-1 rounded border border-slate-200 px-2.5 py-1.5 font-semibold"><Printer size={12} /> Experience Letter PDF</button>
                        <button type="button" onClick={() => delHr("exits", ex._id)} className="text-rose-600"><Trash2 size={13} /></button>
                      </div>
                    </div>
                    <div className="mt-3 flex flex-wrap gap-4 border-t border-slate-100 pt-3">
                      {[["ktDone", "KT / Handover Done"], ["assetReturned", "Assets Returned"], ["accessRevoked", "Access Revoked"]].map(([key, lbl]) => (
                        <label key={key} className="flex cursor-pointer items-center gap-1.5 font-semibold">
                          <input type="checkbox" checked={Boolean(ex[key])} onChange={() => saveHr("exits", { ...ex, [key]: !ex[key] }, "Exit checklist updated!")} />
                          {lbl}
                        </label>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 7. HOLIDAYS & COMPANY NOTICES */}
          {tab === "holidays" && (
            <div className="grid gap-6 lg:grid-cols-2">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-lg font-bold">Holiday Calendar</h2>
                  <button type="button" onClick={() => { setForm({ name: "", date: "", type: "Festival" }); setModal({ type: "holiday" }); }} className="rounded-lg bg-slate-950 px-3 py-1.5 text-xs font-semibold text-white">+ Holiday</button>
                </div>
                {holidays.map((h) => (
                  <div key={h._id} className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs">
                    <span><strong>{h.name}</strong> ({h.type}) — {h.date}</span>
                    <button type="button" onClick={() => delHr("holidays", h._id)} className="text-rose-600"><Trash2 size={13} /></button>
                  </div>
                ))}
              </div>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-lg font-bold flex items-center gap-1.5"><Megaphone size={16} /> Announcements &amp; Surveys</h2>
                  <button type="button" onClick={() => { setForm({ title: "", message: "", kind: "Notice", date: new Date().toISOString().slice(0, 10) }); setModal({ type: "announcement" }); }} className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white">+ Post Notice</button>
                </div>
                {announcements.map((a) => (
                  <div key={a._id} className="rounded-xl border border-slate-200 bg-white p-4 text-xs">
                    <div className="flex justify-between"><strong>{a.title}</strong><button type="button" onClick={() => delHr("announcements", a._id)} className="text-rose-600"><Trash2 size={12} /></button></div>
                    <p className="mt-1 text-slate-600">{a.message}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}

      {/* MODALS */}
      {modal?.type === "vacancy" && (
        <Modal title="Post Job Vacancy" onClose={() => setModal(null)}>
          <div className="space-y-3">
            <div><label className={labelCls}>Job Title *</label><input className={inputCls} value={form.title || ""} onChange={(e) => setForm({ ...form, title: e.target.value })} /></div>
            <div><label className={labelCls}>Department</label><input className={inputCls} value={form.department || ""} onChange={(e) => setForm({ ...form, department: e.target.value })} /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><label className={labelCls}>Openings</label><input type="number" className={inputCls} value={form.openings ?? 1} onChange={(e) => setForm({ ...form, openings: Number(e.target.value) })} /></div>
              <div><label className={labelCls}>Salary Range</label><input className={inputCls} placeholder="e.g., ₹25k–₹45k" value={form.salaryRange || ""} onChange={(e) => setForm({ ...form, salaryRange: e.target.value })} /></div>
            </div>
            <button type="button" onClick={() => saveHr("vacancies", form, "Vacancy posted!")} className="rounded-lg bg-slate-950 px-5 py-2.5 text-sm font-semibold text-white">Save Vacancy</button>
          </div>
        </Modal>
      )}
      {modal?.type === "candidate" && (
        <Modal title="Add Candidate" onClose={() => setModal(null)}>
          <div className="grid gap-3 sm:grid-cols-2">
            <div><label className={labelCls}>Full Name *</label><input className={inputCls} value={form.name || ""} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
            <div><label className={labelCls}>Role / Vacancy</label><input className={inputCls} value={form.vacancyTitle || ""} onChange={(e) => setForm({ ...form, vacancyTitle: e.target.value })} /></div>
            <div><label className={labelCls}>Email</label><input type="email" className={inputCls} value={form.email || ""} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
            <div><label className={labelCls}>Phone</label><input className={inputCls} value={form.phone || ""} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
            <div><label className={labelCls}>Offered Salary (₹/mo)</label><input type="number" className={inputCls} value={form.offeredSalary ?? 0} onChange={(e) => setForm({ ...form, offeredSalary: Number(e.target.value) })} /></div>
            <div><label className={labelCls}>Interview Date</label><input type="date" className={inputCls} value={form.interviewDate || ""} onChange={(e) => setForm({ ...form, interviewDate: e.target.value })} /></div>
          </div>
          <button type="button" onClick={() => saveHr("candidates", form, "Candidate added!")} className="mt-4 rounded-lg bg-slate-950 px-5 py-2.5 text-sm font-semibold text-white">Save Candidate</button>
        </Modal>
      )}
      {modal?.type === "document" && (
        <Modal title="Add Restricted Employee Document" onClose={() => setModal(null)}>
          <div className="space-y-3">
            <div><label className={labelCls}>Employee Name *</label><input className={inputCls} value={form.employeeName || ""} onChange={(e) => setForm({ ...form, employeeName: e.target.value })} /></div>
            <div><label className={labelCls}>Document Type</label><select className={inputCls} value={form.docType || "Offer Letter"} onChange={(e) => setForm({ ...form, docType: e.target.value })}>{["Resume", "Aadhaar / PAN", "Education Certificate", "Offer Letter", "Appointment Letter", "NDA", "Experience Letter", "Warning Letter", "Salary Slip", "Other"].map((x) => <option key={x}>{x}</option>)}</select></div>
            <div><label className={labelCls}>Title *</label><input className={inputCls} value={form.title || ""} onChange={(e) => setForm({ ...form, title: e.target.value })} /></div>
            <div><label className={labelCls}>File Link (Drive / Cloudinary URL)</label><input className={inputCls} value={form.fileUrl || ""} onChange={(e) => setForm({ ...form, fileUrl: e.target.value })} /></div>
            <button type="button" onClick={() => saveHr("documents", form, "Document saved!")} className="rounded-lg bg-slate-950 px-5 py-2.5 text-sm font-semibold text-white">Save Document</button>
          </div>
        </Modal>
      )}
      {modal?.type === "training" && (
        <Modal title="Add Training Program" onClose={() => setModal(null)}>
          <div className="space-y-3">
            <div><label className={labelCls}>Title *</label><input className={inputCls} value={form.title || ""} onChange={(e) => setForm({ ...form, title: e.target.value })} /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><label className={labelCls}>Category</label><select className={inputCls} value={form.category || "AI Tools"} onChange={(e) => setForm({ ...form, category: e.target.value })}>{["Technical", "Soft Skills", "AI Tools", "Department", "Compliance"].map((x) => <option key={x}>{x}</option>)}</select></div>
              <div><label className={labelCls}>Start Date</label><input type="date" className={inputCls} value={form.startDate || ""} onChange={(e) => setForm({ ...form, startDate: e.target.value })} /></div>
            </div>
            <div><label className={labelCls}>Trainer</label><input className={inputCls} value={form.trainer || ""} onChange={(e) => setForm({ ...form, trainer: e.target.value })} /></div>
            <button type="button" onClick={() => saveHr("trainings", form, "Training added!")} className="rounded-lg bg-slate-950 px-5 py-2.5 text-sm font-semibold text-white">Save Training</button>
          </div>
        </Modal>
      )}
      {modal?.type === "disciplinary" && (
        <Modal title="Issue Warning / Show Cause Notice" onClose={() => setModal(null)}>
          <div className="space-y-3">
            <div><label className={labelCls}>Employee Name *</label><input className={inputCls} value={form.employeeName || ""} onChange={(e) => setForm({ ...form, employeeName: e.target.value })} /></div>
            <div><label className={labelCls}>Notice Type</label><select className={inputCls} value={form.type || "Warning Notice"} onChange={(e) => setForm({ ...form, type: e.target.value })}>{["Attendance Violation", "Policy Violation", "Warning Notice", "Show Cause Notice"].map((x) => <option key={x}>{x}</option>)}</select></div>
            <div><label className={labelCls}>Reason *</label><textarea rows={3} className="w-full rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm" value={form.reason || ""} onChange={(e) => setForm({ ...form, reason: e.target.value })} /></div>
            <div><label className={labelCls}>Documented Evidence</label><input className={inputCls} value={form.evidence || ""} onChange={(e) => setForm({ ...form, evidence: e.target.value })} /></div>
            <button type="button" onClick={() => saveHr("disciplinary", form, "Notice recorded!")} className="rounded-lg bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white">Issue Notice</button>
          </div>
        </Modal>
      )}
      {modal?.type === "grievance" && (
        <Modal title="Log Employee Grievance" onClose={() => setModal(null)}>
          <div className="space-y-3">
            <div><label className={labelCls}>Employee Name *</label><input className={inputCls} value={form.employeeName || ""} onChange={(e) => setForm({ ...form, employeeName: e.target.value })} /></div>
            <div><label className={labelCls}>Category</label><select className={inputCls} value={form.category || "Workplace"} onChange={(e) => setForm({ ...form, category: e.target.value })}>{["Workplace", "Payroll", "Harassment", "Technical / IT", "Other"].map((x) => <option key={x}>{x}</option>)}</select></div>
            <div><label className={labelCls}>Description *</label><textarea rows={3} className="w-full rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm" value={form.description || ""} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
            <button type="button" onClick={() => saveHr("grievances", form, "Grievance logged!")} className="rounded-lg bg-slate-950 px-5 py-2.5 text-sm font-semibold text-white">Save</button>
          </div>
        </Modal>
      )}
      {modal?.type === "exit" && (
        <Modal title="Initiate Resignation & Exit" onClose={() => setModal(null)}>
          <div className="grid gap-3 sm:grid-cols-2">
            <div><label className={labelCls}>Employee Name *</label><input className={inputCls} value={form.employeeName || ""} onChange={(e) => setForm({ ...form, employeeName: e.target.value })} /></div>
            <div><label className={labelCls}>Department</label><input className={inputCls} value={form.department || ""} onChange={(e) => setForm({ ...form, department: e.target.value })} /></div>
            <div><label className={labelCls}>Resignation Date</label><input type="date" className={inputCls} value={form.resignationDate || ""} onChange={(e) => setForm({ ...form, resignationDate: e.target.value })} /></div>
            <div><label className={labelCls}>Last Working Date</label><input type="date" className={inputCls} value={form.lastWorkingDate || ""} onChange={(e) => setForm({ ...form, lastWorkingDate: e.target.value })} /></div>
            <div><label className={labelCls}>Final Settlement (₹)</label><input type="number" className={inputCls} value={form.settlementAmount ?? 0} onChange={(e) => setForm({ ...form, settlementAmount: Number(e.target.value) })} /></div>
          </div>
          <button type="button" onClick={() => saveHr("exits", form, "Exit workflow started!")} className="mt-4 rounded-lg bg-slate-950 px-5 py-2.5 text-sm font-semibold text-white">Save Exit</button>
        </Modal>
      )}
      {modal?.type === "holiday" && (
        <Modal title="Add Company Holiday" onClose={() => setModal(null)}>
          <div className="space-y-3">
            <div><label className={labelCls}>Holiday Name *</label><input className={inputCls} value={form.name || ""} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
            <div><label className={labelCls}>Date *</label><input type="date" className={inputCls} value={form.date || ""} onChange={(e) => setForm({ ...form, date: e.target.value })} /></div>
            <div><label className={labelCls}>Type</label><select className={inputCls} value={form.type || "Festival"} onChange={(e) => setForm({ ...form, type: e.target.value })}>{["National", "Festival", "Company", "Optional"].map((x) => <option key={x}>{x}</option>)}</select></div>
            <button type="button" onClick={() => saveHr("holidays", form, "Holiday added!")} className="rounded-lg bg-slate-950 px-5 py-2.5 text-sm font-semibold text-white">Save Holiday</button>
          </div>
        </Modal>
      )}
      {modal?.type === "announcement" && (
        <Modal title="Post Company Announcement" onClose={() => setModal(null)}>
          <div className="space-y-3">
            <div><label className={labelCls}>Title *</label><input className={inputCls} value={form.title || ""} onChange={(e) => setForm({ ...form, title: e.target.value })} /></div>
            <div><label className={labelCls}>Message *</label><textarea rows={3} className="w-full rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm" value={form.message || ""} onChange={(e) => setForm({ ...form, message: e.target.value })} /></div>
            <button type="button" onClick={() => saveHr("announcements", form, "Announcement posted!")} className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white">Publish</button>
          </div>
        </Modal>
      )}
    </div>
  );
}

export default HrSuite;
