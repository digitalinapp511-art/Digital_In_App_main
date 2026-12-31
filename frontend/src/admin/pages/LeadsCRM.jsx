import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import {
  Download,
  Mail,
  Phone,
  RefreshCw,
  Search,
  Trash2,
} from "lucide-react";
import { FaWhatsapp } from "react-icons/fa";
import API from "../../api/api";
import { getAuthHeaders } from "../auth";

const STATUSES = ["All", "New", "Contacted", "Proposal", "Won", "Lost"];

const STATUS_BADGE = {
  New: "bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200",
  Contacted: "bg-amber-50 text-amber-700 ring-1 ring-amber-200",
  Proposal: "bg-sky-50 text-sky-700 ring-1 ring-sky-200",
  Won: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200",
  Lost: "bg-slate-100 text-slate-500 ring-1 ring-slate-200",
};

function cleanPhone(phone = "") {
  const digits = String(phone).replace(/\D/g, "");
  if (!digits) return "";
  return digits.length === 10 ? `91${digits}` : digits;
}

function LeadsCRM() {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [editingNoteId, setEditingNoteId] = useState(null);
  const [noteDraft, setNoteDraft] = useState("");

  const fetchLeads = async () => {
    if (!API) {
      setLoading(false);
      setError("Backend API is not connected.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const res = await axios.get(`${API}/enquiries`, { headers: getAuthHeaders() });
      setLeads(res.data?.enquiries || []);
    } catch (err) {
      setError(err?.response?.data?.message || "Unable to load leads.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeads();
  }, []);

  const filtered = useMemo(() => {
    return leads.filter((l) => {
      if (statusFilter !== "All" && (l.status || "New") !== statusFilter) return false;
      const q = search.trim().toLowerCase();
      if (!q) return true;
      return (
        String(l.username || "").toLowerCase().includes(q) ||
        String(l.email || "").toLowerCase().includes(q) ||
        String(l.company || "").toLowerCase().includes(q) ||
        String(l.serviceInterest || "").toLowerCase().includes(q) ||
        String(l.phoneNumber || "").toLowerCase().includes(q)
      );
    });
  }, [leads, statusFilter, search]);

  const counts = useMemo(() => {
    const map = { All: leads.length, New: 0, Contacted: 0, Proposal: 0, Won: 0, Lost: 0 };
    leads.forEach((l) => {
      const s = l.status || "New";
      map[s] = (map[s] || 0) + 1;
    });
    return map;
  }, [leads]);

  const updateLead = async (id, patch) => {
    try {
      const res = await axios.put(`${API}/enquiries/${id}`, patch, {
        headers: getAuthHeaders(),
      });
      setLeads((prev) =>
        prev.map((l) => (l._id === id ? res.data.enquiry : l))
      );
    } catch (err) {
      alert(err?.response?.data?.message || "Failed to update lead.");
    }
  };

  const convertToClient = async (lead) => {
    if (!window.confirm(`Convert "${lead.username}" into an active ERP Client and mark lead Won?`)) return;
    try {
      await axios.post(`${API}/erp/clients/from-lead/${lead._id}`, {}, { headers: getAuthHeaders() });
      setLeads((prev) => prev.map((l) => (l._id === lead._id ? { ...l, status: "Won" } : l)));
      alert("Converted to ERP Client! View in IT Company ERP → Clients.");
    } catch (err) {
      alert(err?.response?.data?.message || "Failed to convert lead.");
    }
  };

  const downloadAiWebsite = async (lead) => {
    try {
      const res = await axios.get(`${API}/enquiries/${lead._id}/ai-website`, {
        headers: getAuthHeaders(),
        responseType: "blob",
      });
      const url = URL.createObjectURL(res.data);
      const slug =
        String(lead.aiWebsiteTitle || lead.username || "diva-ai-website")
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-|-$/g, "")
          .slice(0, 48) || "diva-ai-website";
      const a = document.createElement("a");
      a.href = url;
      a.download = `${slug}.html`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      alert(err?.response?.data?.message || "Unable to download AI website HTML.");
    }
  };

  const deleteLead = async (id) => {
    if (!window.confirm("Delete this lead permanently?")) return;
    try {
      await axios.delete(`${API}/enquiries/${id}`, { headers: getAuthHeaders() });
      setLeads((prev) => prev.filter((l) => l._id !== id));
    } catch (err) {
      alert(err?.response?.data?.message || "Failed to delete lead.");
    }
  };

  const exportCsv = () => {
    const header = ["Name", "Email", "Phone", "Company", "Service", "Budget", "Status", "Message", "Notes", "Date"];
    const esc = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const rows = filtered.map((l) => [
      esc(l.username),
      esc(l.email),
      esc(l.phoneNumber),
      esc(l.company),
      esc(l.serviceInterest),
      esc(l.indicativeBudget),
      esc(l.status || "New"),
      esc(l.message),
      esc(l.notes),
      esc(l.createdAt ? new Date(l.createdAt).toLocaleString() : ""),
    ].join(","));
    const csv = [header.join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "digitalinapp-leads.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 md:flex-row md:items-center">
        <div>
          <h1 className="font-display text-2xl font-extrabold tracking-tight text-slate-950">
            Leads &amp; Enquiry CRM
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Every live website contact form &amp; demo request saved directly from MongoDB.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={fetchLeads}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <RefreshCw size={13} /> Refresh
          </button>
          <button
            type="button"
            onClick={exportCsv}
            disabled={!filtered.length}
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-950 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-600 disabled:opacity-50"
          >
            <Download size={13} /> Export CSV
          </button>
        </div>
      </div>

      {/* STATUS FILTERS */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {STATUSES.map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                statusFilter === st
                  ? "bg-slate-950 text-white"
                  : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
              }`}
            >
              {st} ({counts[st] || 0})
            </button>
          ))}
        </div>

        <div className="flex w-full items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 sm:w-64">
          <Search size={14} className="text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search leads..."
            className="w-full bg-transparent text-xs outline-none"
          />
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      {/* LEADS LIST */}
      {loading ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-500">
          Loading enquiries...
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
          <p className="font-display text-lg font-bold text-slate-950">No leads found</p>
          <p className="mt-1 text-sm text-slate-500">
            New contact form and DineX/Divine Bhakti demo inquiries will appear here automatically.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((lead) => {
            const wa = cleanPhone(lead.phoneNumber);
            const status = lead.status || "New";
            return (
              <div
                key={lead._id}
                className="rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-slate-300"
              >
                <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h3 className="font-display text-lg font-bold text-slate-950">
                        {lead.username}
                      </h3>
                      <span
                        className={`rounded-full px-2.5 py-0.5 font-mono-tech text-[10px] font-semibold ${
                          STATUS_BADGE[status] || STATUS_BADGE.New
                        }`}
                      >
                        {status}
                      </span>
                      {lead.hasAiWebsite && (
                        <span className="rounded-full bg-violet-50 px-2.5 py-0.5 font-mono-tech text-[10px] font-semibold text-violet-700 ring-1 ring-violet-200">
                          DIVA AI Website
                        </span>
                      )}
                      {lead.company && (
                        <span className="text-xs font-medium text-slate-500">
                          · {lead.company}
                        </span>
                      )}
                    </div>

                    <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-600">
                      <span><strong>Service:</strong> {lead.serviceInterest || "General"}</span>
                      <span><strong>Budget:</strong> {lead.indicativeBudget || "—"}</span>
                      {lead.createdAt && (
                        <span className="text-slate-400">
                          {new Date(lead.createdAt).toLocaleString()}
                        </span>
                      )}
                    </div>

                    {lead.message && (
                      <p className="mt-3 rounded-xl bg-slate-50 p-3 text-sm leading-6 text-slate-700">
                        {lead.message}
                      </p>
                    )}

                    {/* Internal Notes */}
                    {editingNoteId === lead._id ? (
                      <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                        <input
                          value={noteDraft}
                          onChange={(e) => setNoteDraft(e.target.value)}
                          placeholder="Add internal follow-up note..."
                          className="h-9 flex-1 rounded-lg border border-slate-200 px-3 text-xs outline-none focus:border-indigo-500"
                        />
                        <button
                          type="button"
                          onClick={async () => {
                            await updateLead(lead._id, { notes: noteDraft });
                            setEditingNoteId(null);
                          }}
                          className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white"
                        >
                          Save Note
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingNoteId(null)}
                          className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <div className="mt-2.5 flex flex-wrap items-center gap-2 text-xs">
                        {lead.notes && (
                          <span className="text-indigo-700">
                            <strong>Note:</strong> {lead.notes}
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            setEditingNoteId(lead._id);
                            setNoteDraft(lead.notes || "");
                          }}
                          className="font-semibold text-slate-500 underline hover:text-indigo-600"
                        >
                          {lead.notes ? "Edit note" : "+ Add note"}
                        </button>
                      </div>
                    )}
                  </div>

                  {/* ACTIONS */}
                  <div className="flex shrink-0 flex-wrap items-center gap-2">
                    {lead.hasAiWebsite && (
                      <button
                        type="button"
                        onClick={() => downloadAiWebsite(lead)}
                        className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-slate-950 px-3 text-xs font-semibold text-white hover:bg-indigo-600"
                        title="Download client's DIVA AI-generated HTML"
                      >
                        <Download size={13} /> AI HTML
                      </button>
                    )}

                    {status !== "Won" && (
                      <button
                        type="button"
                        onClick={() => convertToClient(lead)}
                        className="inline-flex h-9 items-center rounded-lg bg-indigo-600 px-3 text-xs font-semibold text-white hover:bg-indigo-500"
                        title="Convert lead to ERP Client"
                      >
                        → ERP Client
                      </button>
                    )}

                    <select
                      value={status}
                      onChange={(e) => updateLead(lead._id, { status: e.target.value })}
                      className="h-9 rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs font-semibold text-slate-800 outline-none focus:border-indigo-500"
                    >
                      {STATUSES.filter((s) => s !== "All").map((st) => (
                        <option key={st} value={st}>{st}</option>
                      ))}
                    </select>

                    {wa && (
                      <a
                        href={`https://wa.me/${wa}?text=${encodeURIComponent(
                          `Hi ${lead.username}, thanks for contacting Digital In App regarding ${lead.serviceInterest || "your inquiry"}.`
                        )}`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-emerald-600 px-3 text-xs font-semibold text-white hover:bg-emerald-500"
                      >
                        <FaWhatsapp size={14} /> WhatsApp
                      </a>
                    )}

                    {lead.phoneNumber && (
                      <a
                        href={`tel:${lead.phoneNumber}`}
                        className="inline-flex h-9 items-center justify-center rounded-lg border border-slate-200 px-2.5 text-slate-700 hover:bg-slate-50"
                        title="Call"
                      >
                        <Phone size={14} />
                      </a>
                    )}

                    {lead.email && !String(lead.email).endsWith("@diva-ai.local") && (
                      <a
                        href={`mailto:${lead.email}`}
                        className="inline-flex h-9 items-center justify-center rounded-lg border border-slate-200 px-2.5 text-slate-700 hover:bg-slate-50"
                        title="Email"
                      >
                        <Mail size={14} />
                      </a>
                    )}

                    <button
                      type="button"
                      onClick={() => deleteLead(lead._id)}
                      className="inline-flex h-9 items-center justify-center rounded-lg border border-rose-200 px-2.5 text-rose-600 hover:bg-rose-50"
                      title="Delete lead"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default LeadsCRM;
