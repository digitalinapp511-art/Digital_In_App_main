import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import axios from "axios";
import {
  AlertCircle,
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  Copy,
  FileText,
  Headphones,
  LifeBuoy,
  Mail,
  MessageSquare,
  Paperclip,
  Phone,
  Search,
  Send,
  ShieldCheck,
  Star,
  Ticket,
  UserCheck,
  X,
} from "lucide-react";
import { FaWhatsapp } from "react-icons/fa";
import API from "../api/api";
import { useSiteConfig } from "../context/SiteConfigContext";

const PROJECT_OPTIONS = [
  "DineX POS",
  "Divine Bhakti App",
  "Custom Website / Web App",
  "Mobile App (Flutter / Android / iOS)",
  "School / Custom ERP",
  "E-Commerce Platform",
  "Cloud / Hosting / Maintenance",
  "Other",
];

const PRIORITY_OPTIONS = [
  { value: "Low", label: "Low", sla: "24 hrs", desc: "Minor edits, questions, enhancements" },
  { value: "Medium", label: "Medium", sla: "12 hrs", desc: "Standard bugs or workflow issues" },
  { value: "High", label: "High", sla: "4 hrs", desc: "Key feature blocked in production" },
  { value: "Critical", label: "Critical", sla: "2 hrs", desc: "Live outage or billing/data halt" },
];

const KB_ARTICLES = [
  {
    category: "DineX POS",
    q: "Thermal KOT printer not printing or showing offline",
    a: "Verify the printer has power/paper, confirm LAN/USB/Bluetooth pairing matches the DineX POS Settings → Printers screen, then tap 'Test Print'. Restart the browser/app if using QZ/local print bridge.",
  },
  {
    category: "DineX POS",
    q: "Offline orders not syncing after internet returns",
    a: "Keep the POS tab open while online for 30 seconds. Check the top sync badge — if pending bills remain, avoid clearing browser cache and raise a High ticket with your restaurant name and branch code.",
  },
  {
    category: "Divine Bhakti App",
    q: "Audio bhajans or live darshan buffering slowly",
    a: "Switch between Wi-Fi and mobile data, clear temporary app cache inside App Settings, and update to the latest Play Store build. Share your device model & Android version if buffering continues.",
  },
  {
    category: "Hosting & SSL",
    q: "Website showing 'Not Secure' or SSL renewal pending",
    a: "New domains and DNS changes can take up to 24 hours to propagate. Ensure your A/CNAME records match our deployment target, then open a ticket for instant SSL re-issuance.",
  },
  {
    category: "Billing & ERP",
    q: "Where can I download my GST invoices and project milestones?",
    a: "Sign in passwordlessly at digitalinapp.in/portal using your registered email address and a 6-digit email OTP to view all active projects, GST tax invoices, and support tickets in one place.",
  },
];

const STATUS_BADGE = {
  Open: "bg-rose-50 text-rose-700 ring-1 ring-rose-200",
  "In Progress": "bg-amber-50 text-amber-700 ring-1 ring-amber-200",
  Resolved: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200",
  Closed: "bg-slate-100 text-slate-600 ring-1 ring-slate-200",
};

const PRIORITY_BADGE = {
  Critical: "bg-rose-100 text-rose-800",
  High: "bg-amber-100 text-amber-800",
  Medium: "bg-sky-100 text-sky-800",
  Low: "bg-slate-100 text-slate-600",
};

const inputCls =
  "h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/15";
const labelCls = "mb-1.5 block text-xs font-semibold text-slate-700";

function formatDateTime(value) {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function getSlaBadge(ticket) {
  if (!ticket) return null;
  if (ticket.status === "Resolved" || ticket.status === "Closed") {
    return { label: "SLA Completed", cls: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200" };
  }
  if (ticket.firstResponseAt) {
    return { label: "First Response Met", cls: "bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200" };
  }
  if (!ticket.slaDueAt) return null;
  const diffMs = new Date(ticket.slaDueAt).getTime() - Date.now();
  if (diffMs <= 0) {
    const lateMins = Math.max(1, Math.round(Math.abs(diffMs) / 60000));
    const txt = lateMins >= 60 ? `${Math.round(lateMins / 60)}h overdue` : `${lateMins}m overdue`;
    return { label: `SLA Breached (${txt})`, cls: "bg-rose-100 text-rose-800 ring-1 ring-rose-300" };
  }
  const leftMins = Math.max(1, Math.round(diffMs / 60000));
  const txt = leftMins >= 60 ? `${Math.floor(leftMins / 60)}h ${leftMins % 60}m left` : `${leftMins}m left`;
  return { label: `SLA: ${txt}`, cls: "bg-amber-50 text-amber-800 ring-1 ring-amber-200" };
}

function AttachmentList({ files = [], dark = false }) {
  if (!files.length) return null;
  return (
    <div className="mt-2.5 flex flex-wrap gap-2">
      {files.map((f, idx) => {
        const isImg =
          (f.mimeType && f.mimeType.startsWith("image/")) ||
          /\.(png|jpe?g|webp|gif)(\?|$)/i.test(f.url || "");
        return (
          <a
            key={`${f.url}-${idx}`}
            href={f.url}
            target="_blank"
            rel="noopener noreferrer"
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] font-medium transition ${
              dark
                ? "border-white/20 bg-white/10 text-indigo-100 hover:bg-white/20"
                : "border-slate-200 bg-white text-slate-700 hover:border-indigo-300"
            }`}
          >
            {isImg ? (
              <img src={f.url} alt={f.name} className="h-5 w-5 rounded object-cover" />
            ) : (
              <FileText size={13} />
            )}
            <span className="max-w-[140px] truncate">{f.name || "Attachment"}</span>
          </a>
        );
      })}
    </div>
  );
}

function Support() {
  const { config } = useSiteConfig();
  const [searchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState("raise"); // raise | track | kb | sla

  // Raise Ticket form
  const [form, setForm] = useState({
    clientName: "",
    clientEmail: "",
    projectTitle: "DineX POS",
    customProject: "",
    priority: "Medium",
    subject: "",
    description: "",
    website: "", // honeypot
  });
  const [attachments, setAttachments] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [createdTicket, setCreatedTicket] = useState(null);
  const [copiedId, setCopiedId] = useState(false);
  const raiseFileRef = useRef(null);

  // Track Ticket state
  const [trackQuery, setTrackQuery] = useState({ ticketNumber: "", email: "" });
  const [tracking, setTracking] = useState(false);
  const [trackError, setTrackError] = useState("");
  const [trackedTicket, setTrackedTicket] = useState(null);
  const [replyText, setReplyText] = useState("");
  const [replyAttachments, setReplyAttachments] = useState([]);
  const [replyUploading, setReplyUploading] = useState(false);
  const [replying, setReplying] = useState(false);
  const [replyNotice, setReplyNotice] = useState("");
  const replyFileRef = useRef(null);

  // CSAT Rating
  const [csatStars, setCsatStars] = useState(0);
  const [csatComment, setCsatComment] = useState("");
  const [ratingBusy, setRatingBusy] = useState(false);

  // Knowledge Base
  const [kbSearch, setKbSearch] = useState("");
  const [kbCat, setKbCat] = useState("All");

  const phonePrimary = config.contact?.phonePrimary || "+91 7419064919";
  const phoneHref = `tel:${phonePrimary.replace(/\s+/g, "")}`;
  const supportEmail = config.contact?.email || "digitalinapp511@gmail.com";
  const whatsappUrl = config.contact?.whatsapp || "https://wa.me/917419064919";
  const calendarUrl =
    config.contact?.calendarUrl || "https://calendar.app.google/d926y4ic96RjNsGT7";

  const uploadFiles = async (fileList, current, setList, setBusy, setErr) => {
    if (!API || !fileList?.length) return;
    const remaining = Math.max(0, 3 - current.length);
    if (remaining === 0) {
      setErr("Maximum 3 attachments allowed.");
      return;
    }
    const picked = Array.from(fileList).slice(0, remaining);
    const fd = new FormData();
    picked.forEach((f) => fd.append("files", f));
    setBusy(true);
    setErr("");
    try {
      const res = await axios.post(`${API}/support/upload`, fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setList((prev) => [...prev, ...(res.data?.files || [])].slice(0, 3));
    } catch (err) {
      setErr(
        err?.response?.data?.message ||
          "Upload failed. Allowed: JPG, PNG, WebP, PDF (max 5 MB each)."
      );
    } finally {
      setBusy(false);
    }
  };

  const fetchTrackedTicket = async (ticketNumber, email) => {
    setTrackError("");
    setReplyNotice("");
    if (!API) {
      setTrackError("Support service is temporarily unavailable.");
      return;
    }
    const cleanNo = ticketNumber.trim().toUpperCase();
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanNo || !cleanEmail) {
      setTrackError("Please enter both your Ticket ID (e.g., TKT-0001) and email address.");
      return;
    }

    setTracking(true);
    try {
      const res = await axios.get(`${API}/support/tickets/track`, {
        params: { ticketNumber: cleanNo, email: cleanEmail },
      });
      const t = res.data?.ticket || null;
      setTrackedTicket(t);
      setCsatStars(t?.csatRating || 0);
      setCsatComment(t?.csatComment || "");
    } catch (err) {
      setTrackedTicket(null);
      setTrackError(
        err?.response?.data?.message || "No ticket found matching that Ticket ID and Email."
      );
    } finally {
      setTracking(false);
    }
  };

  // Auto-open ticket from email link (?tab=track&ticket=...&email=...)
  useEffect(() => {
    const tab = searchParams.get("tab");
    const ticket = searchParams.get("ticket");
    const email = searchParams.get("email");
    if (tab && ["raise", "track", "kb", "sla"].includes(tab)) {
      setActiveTab(tab);
    }
    if (ticket && email) {
      setTrackQuery({ ticketNumber: ticket, email });
      setActiveTab("track");
      fetchTrackedTicket(ticket, email);
    }
  }, [searchParams]);

  const handleCreateTicket = async (e) => {
    e.preventDefault();
    setSubmitError("");
    if (!API) {
      setSubmitError("Support service is temporarily unavailable. Please use WhatsApp or email.");
      return;
    }

    const finalProject =
      form.projectTitle === "Other"
        ? form.customProject.trim() || "Other"
        : form.projectTitle;

    setSubmitting(true);
    try {
      const res = await axios.post(`${API}/support/tickets`, {
        clientName: form.clientName.trim(),
        clientEmail: form.clientEmail.trim(),
        projectTitle: finalProject,
        priority: form.priority,
        subject: form.subject.trim(),
        description: form.description.trim(),
        attachments,
        website: form.website,
      });
      const ticket = res.data?.ticket;
      const usedEmail = form.clientEmail.trim().toLowerCase();
      setCreatedTicket({ ...ticket, clientEmail: usedEmail });
      setTrackQuery({
        ticketNumber: ticket?.ticketNumber || "",
        email: usedEmail,
      });
      setAttachments([]);
      setForm({
        clientName: "",
        clientEmail: "",
        projectTitle: "DineX POS",
        customProject: "",
        priority: "Medium",
        subject: "",
        description: "",
        website: "",
      });
    } catch (err) {
      setSubmitError(
        err?.response?.data?.message ||
          "Could not submit your ticket. Please try again or reach us on WhatsApp."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleTrackSubmit = (e) => {
    e.preventDefault();
    fetchTrackedTicket(trackQuery.ticketNumber, trackQuery.email);
  };

  const jumpToTrack = (ticketNumber, email) => {
    setTrackQuery({ ticketNumber, email });
    setActiveTab("track");
    fetchTrackedTicket(ticketNumber, email);
  };

  const handleCopyId = async (ticketNumber) => {
    try {
      await navigator.clipboard.writeText(ticketNumber);
      setCopiedId(true);
      setTimeout(() => setCopiedId(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleClientReply = async (e) => {
    e.preventDefault();
    const msg = replyText.trim();
    if (!msg || !trackedTicket) return;
    setReplying(true);
    setTrackError("");
    setReplyNotice("");
    try {
      const res = await axios.post(`${API}/support/tickets/reply`, {
        ticketNumber: trackedTicket.ticketNumber,
        email: trackQuery.email.trim().toLowerCase(),
        message: msg,
        attachments: replyAttachments,
      });
      setTrackedTicket(res.data?.ticket || trackedTicket);
      setReplyText("");
      setReplyAttachments([]);
      setReplyNotice("Reply sent! Our engineering team has been updated.");
    } catch (err) {
      setTrackError(err?.response?.data?.message || "Unable to send reply right now.");
    } finally {
      setReplying(false);
    }
  };

  const handleRateSupport = async (e) => {
    e.preventDefault();
    if (!trackedTicket || csatStars < 1) return;
    setRatingBusy(true);
    setTrackError("");
    try {
      const res = await axios.post(`${API}/support/tickets/rate`, {
        ticketNumber: trackedTicket.ticketNumber,
        email: trackQuery.email.trim().toLowerCase(),
        rating: csatStars,
        comment: csatComment.trim(),
      });
      setTrackedTicket(res.data?.ticket || trackedTicket);
      setReplyNotice("Thank you for rating our support experience!");
    } catch (err) {
      setTrackError(err?.response?.data?.message || "Could not submit rating.");
    } finally {
      setRatingBusy(false);
    }
  };

  const filteredKb = KB_ARTICLES.filter((art) => {
    const catOk = kbCat === "All" || art.category === kbCat;
    const q = kbSearch.trim().toLowerCase();
    const qOk = !q || art.q.toLowerCase().includes(q) || art.a.toLowerCase().includes(q) || art.category.toLowerCase().includes(q);
    return catOk && qOk;
  });

  const slaBadge = getSlaBadge(trackedTicket);

  return (
    <main className="min-h-screen bg-[#FAFAFA] text-slate-900">
      {/* HERO */}
      <section className="relative overflow-hidden border-b border-white/10 bg-[#09090B] text-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.16]"
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(255,255,255,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.08) 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/2 h-72 w-[620px] -translate-x-1/2 rounded-full bg-indigo-600/25 blur-3xl"
        />

        <div className="relative mx-auto max-w-6xl px-4 pb-14 pt-12 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 font-mono-tech text-[11px] uppercase tracking-[0.16em] text-slate-400">
              <Link to="/" className="hover:text-white">Home</Link>
              <span>/</span>
              <span className="text-indigo-300">Support Desk</span>
            </div>
            <Link
              to="/portal"
              className="inline-flex items-center gap-1.5 rounded-full border border-indigo-400/40 bg-indigo-500/15 px-3.5 py-1.5 text-xs font-semibold text-indigo-200 transition hover:bg-indigo-500/30"
            >
              <UserCheck size={13} /> Open Client Portal
            </Link>
          </div>

          <div className="mt-8 grid items-end gap-8 lg:grid-cols-[1.25fr_0.75fr]">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-indigo-400/30 bg-indigo-500/10 px-3 py-1 font-mono-tech text-[11px] font-medium text-indigo-300">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                Live Support Desk · Attachments · SLA · CSAT
              </span>
              <h1 className="mt-5 font-display text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
                Need technical help?{" "}
                <span className="text-indigo-400">Raise or track</span> a ticket.
              </h1>
              <p className="mt-4 max-w-2xl text-base leading-7 text-slate-300">
                Direct ticket access to Digital In App engineers with screenshot/PDF
                uploads, instant self-help guides, live SLA timers, email updates, and
                post-resolution ratings.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {[
                ["Support Hours", "9 AM – 9 PM IST"],
                ["Critical SLA", "2 Hours"],
                ["Attachments", "JPG / PNG / PDF"],
                ["Client Portal", "Email OTP Login"],
              ].map(([label, val]) => (
                <div
                  key={label}
                  className="rounded-2xl border border-white/10 bg-white/[0.04] p-4 backdrop-blur-xs"
                >
                  <p className="font-mono-tech text-[10px] uppercase tracking-[0.16em] text-slate-400">
                    {label}
                  </p>
                  <p className="mt-1.5 font-display text-sm font-bold text-white">
                    {val}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* TABS */}
          <div className="mt-10 flex flex-wrap gap-2">
            {[
              { id: "raise", label: "Raise a Ticket", icon: Ticket },
              { id: "track", label: "Track Ticket", icon: Search },
              { id: "kb", label: "Self-Help Guides", icon: BookOpen },
              { id: "sla", label: "SLA & Quick Contact", icon: Clock },
            ].map((t) => {
              const Icon = t.icon;
              const active = activeTab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveTab(t.id)}
                  className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                    active
                      ? "bg-white text-slate-950 shadow-lg"
                      : "border border-white/15 bg-white/[0.05] text-slate-200 hover:bg-white/[0.12]"
                  }`}
                >
                  <Icon size={15} />
                  {t.label}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* BODY */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        {/* TAB 1: RAISE A TICKET */}
        {activeTab === "raise" && (
          <div className="grid gap-8 lg:grid-cols-[1.35fr_0.65fr]">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
              {createdTicket ? (
                <div className="py-4 text-center sm:text-left">
                  <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
                    <CheckCircle2 size={24} />
                  </div>
                  <h2 className="mt-4 font-display text-2xl font-extrabold text-slate-950">
                    Support Ticket Created
                  </h2>
                  <p className="mt-2 text-sm leading-6 text-slate-600">
                    Logged directly in our engineering queue and confirmation sent to{" "}
                    <strong className="text-slate-900">{createdTicket.clientEmail}</strong>.
                  </p>

                  <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-5">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="font-mono-tech text-[10px] uppercase tracking-[0.16em] text-slate-500">
                          Your Ticket ID
                        </p>
                        <p className="mt-1 font-mono-tech text-2xl font-bold text-indigo-700">
                          {createdTicket.ticketNumber}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleCopyId(createdTicket.ticketNumber)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                      >
                        <Copy size={13} />
                        {copiedId ? "Copied!" : "Copy ID"}
                      </button>
                    </div>
                    <div className="mt-4 flex flex-wrap gap-2 text-xs">
                      <span className={`rounded-full px-2.5 py-0.5 font-mono-tech text-[10px] font-semibold ${PRIORITY_BADGE[createdTicket.priority] || "bg-slate-100 text-slate-700"}`}>
                        {createdTicket.priority} Priority
                      </span>
                      <span className={`rounded-full px-2.5 py-0.5 font-mono-tech text-[10px] font-semibold ${STATUS_BADGE[createdTicket.status] || "bg-slate-100 text-slate-700"}`}>
                        {createdTicket.status}
                      </span>
                    </div>
                    <p className="mt-3 text-sm font-semibold text-slate-900">
                      {createdTicket.subject}
                    </p>
                  </div>

                  <div className="mt-6 flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() => jumpToTrack(createdTicket.ticketNumber, createdTicket.clientEmail)}
                      className="inline-flex items-center gap-2 rounded-xl bg-slate-950 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-600"
                    >
                      <Search size={15} /> Track Ticket Live
                    </button>
                    <button
                      type="button"
                      onClick={() => setCreatedTicket(null)}
                      className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      Submit Another Ticket
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleCreateTicket} className="space-y-5">
                  <div>
                    <h2 className="font-display text-xl font-bold text-slate-950">
                      Submit a Support Request
                    </h2>
                    <p className="mt-1 text-sm text-slate-500">
                      Attach screenshots or PDFs so our engineers can diagnose the issue faster.
                    </p>
                  </div>

                  {/* Honeypot field hidden from humans */}
                  <input
                    type="text"
                    name="website"
                    tabIndex={-1}
                    autoComplete="off"
                    value={form.website}
                    onChange={(e) => setForm({ ...form, website: e.target.value })}
                    className="hidden"
                    aria-hidden="true"
                  />

                  {submitError && (
                    <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
                      <AlertCircle size={16} className="mt-0.5 shrink-0" />
                      <span>{submitError}</span>
                    </div>
                  )}

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="sup-name" className={labelCls}>Full Name *</label>
                      <input
                        id="sup-name"
                        required
                        className={inputCls}
                        placeholder="e.g., Rahul Sharma"
                        value={form.clientName}
                        onChange={(e) => setForm({ ...form, clientName: e.target.value })}
                      />
                    </div>
                    <div>
                      <label htmlFor="sup-email" className={labelCls}>Email Address *</label>
                      <input
                        id="sup-email"
                        type="email"
                        required
                        className={inputCls}
                        placeholder="you@company.com"
                        value={form.clientEmail}
                        onChange={(e) => setForm({ ...form, clientEmail: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="sup-project" className={labelCls}>Product / Project</label>
                      <select
                        id="sup-project"
                        className={inputCls}
                        value={form.projectTitle}
                        onChange={(e) => setForm({ ...form, projectTitle: e.target.value })}
                      >
                        {PROJECT_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>{opt}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label htmlFor="sup-priority" className={labelCls}>Priority / Severity</label>
                      <select
                        id="sup-priority"
                        className={inputCls}
                        value={form.priority}
                        onChange={(e) => setForm({ ...form, priority: e.target.value })}
                      >
                        {PRIORITY_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label} — SLA {opt.sla}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {form.projectTitle === "Other" && (
                    <div>
                      <label htmlFor="sup-custom-proj" className={labelCls}>Specify Project Name</label>
                      <input
                        id="sup-custom-proj"
                        className={inputCls}
                        placeholder="Your website or app name"
                        value={form.customProject}
                        onChange={(e) => setForm({ ...form, customProject: e.target.value })}
                      />
                    </div>
                  )}

                  <div>
                    <label htmlFor="sup-subject" className={labelCls}>Subject / Short Summary *</label>
                    <input
                      id="sup-subject"
                      required
                      maxLength={180}
                      className={inputCls}
                      placeholder="e.g., Thermal KOT printer not connecting on branch 2"
                      value={form.subject}
                      onChange={(e) => setForm({ ...form, subject: e.target.value })}
                    />
                  </div>

                  <div>
                    <label htmlFor="sup-desc" className={labelCls}>Detailed Description *</label>
                    <textarea
                      id="sup-desc"
                      required
                      rows={5}
                      maxLength={4000}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/15"
                      placeholder="Share steps to reproduce, device/browser info, or exact error messages..."
                      value={form.description}
                      onChange={(e) => setForm({ ...form, description: e.target.value })}
                    />
                  </div>

                  {/* FILE ATTACHMENTS */}
                  <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="text-xs font-semibold text-slate-800">
                          Screenshots / PDF Attachments (optional)
                        </p>
                        <p className="text-[11px] text-slate-500">
                          Up to 3 files · JPG, PNG, WebP, or PDF (max 5 MB each)
                        </p>
                      </div>
                      <input
                        ref={raiseFileRef}
                        type="file"
                        multiple
                        accept=".jpg,.jpeg,.png,.webp,.pdf"
                        className="hidden"
                        onChange={(e) => {
                          uploadFiles(e.target.files, attachments, setAttachments, setUploading, setSubmitError);
                          e.target.value = "";
                        }}
                      />
                      <button
                        type="button"
                        disabled={uploading || attachments.length >= 3}
                        onClick={() => raiseFileRef.current?.click()}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-100 disabled:opacity-50"
                      >
                        <Paperclip size={13} />
                        {uploading ? "Uploading..." : "Attach Files"}
                      </button>
                    </div>
                    {attachments.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-2">
                        {attachments.map((f, idx) => (
                          <div key={`${f.url}-${idx}`} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-medium text-slate-700">
                            <span className="max-w-[150px] truncate">{f.name}</span>
                            <button
                              type="button"
                              onClick={() => setAttachments((prev) => prev.filter((_, i) => i !== idx))}
                              className="text-slate-400 hover:text-rose-600"
                              aria-label="Remove file"
                            >
                              <X size={12} />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={submitting || uploading}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-slate-950 px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-indigo-600 disabled:opacity-60 sm:w-auto"
                  >
                    <Send size={15} />
                    {submitting ? "Creating Ticket..." : "Create Support Ticket"}
                  </button>
                </form>
              )}
            </div>

            {/* SIDE INFO */}
            <aside className="space-y-5">
              <div className="rounded-2xl border border-indigo-200 bg-indigo-50/70 p-6">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white">
                  <UserCheck size={20} />
                </div>
                <h3 className="mt-4 font-display text-base font-bold text-slate-950">
                  Manage Everything in Client Portal
                </h3>
                <p className="mt-1.5 text-xs leading-5 text-slate-600">
                  See all your projects, milestones, GST tax invoices, and support tickets
                  in one dashboard using passwordless email OTP.
                </p>
                <Link
                  to="/portal"
                  className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-indigo-500"
                >
                  Open Client Portal →
                </Link>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-6">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
                  <ShieldCheck size={20} />
                </div>
                <h3 className="mt-4 font-display text-base font-bold text-slate-950">
                  Quick Self-Help First?
                </h3>
                <p className="mt-1.5 text-xs leading-5 text-slate-600">
                  Check common fixes for DineX POS printers, Divine Bhakti playback, and SSL
                  renewals before waiting on a ticket.
                </p>
                <button
                  type="button"
                  onClick={() => setActiveTab("kb")}
                  className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-semibold text-slate-900 transition hover:bg-slate-100"
                >
                  <BookOpen size={14} /> Browse Self-Help Guides
                </button>
              </div>

              <div className="rounded-2xl border border-slate-800 bg-[#09090B] p-6 text-white">
                <h3 className="font-display text-base font-bold">Urgent Production Issue?</h3>
                <p className="mt-1.5 text-xs leading-5 text-slate-400">
                  Raise a Critical ticket first, then ping us directly for immediate escalation.
                </p>
                <div className="mt-4 space-y-2">
                  <a href={whatsappUrl} target="_blank" rel="noreferrer" className="flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-emerald-500">
                    <FaWhatsapp size={15} /> WhatsApp Support
                  </a>
                  <a href={phoneHref} className="flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.05] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-white/[0.12]">
                    <Phone size={14} /> {phonePrimary}
                  </a>
                </div>
              </div>
            </aside>
          </div>
        )}

        {/* TAB 2: TRACK TICKET */}
        {activeTab === "track" && (
          <div className="mx-auto max-w-4xl space-y-6">
            <form onSubmit={handleTrackSubmit} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
              <h2 className="font-display text-xl font-bold text-slate-950">
                Track Your Support Ticket
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Both Ticket ID and the email used during submission are required for privacy.
              </p>

              <div className="mt-5 grid gap-3 sm:grid-cols-[0.8fr_1.2fr_auto]">
                <input
                  required
                  className={`${inputCls} font-mono-tech uppercase`}
                  placeholder="TKT-0001"
                  value={trackQuery.ticketNumber}
                  onChange={(e) => setTrackQuery({ ...trackQuery, ticketNumber: e.target.value })}
                />
                <input
                  required
                  type="email"
                  className={inputCls}
                  placeholder="Email used for ticket"
                  value={trackQuery.email}
                  onChange={(e) => setTrackQuery({ ...trackQuery, email: e.target.value })}
                />
                <button
                  type="submit"
                  disabled={tracking}
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-slate-950 px-5 text-sm font-semibold text-white transition hover:bg-indigo-600 disabled:opacity-60"
                >
                  <Search size={15} /> {tracking ? "Searching..." : "Track"}
                </button>
              </div>

              {trackError && (
                <div className="mt-4 flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
                  <AlertCircle size={15} className="shrink-0" />
                  <span>{trackError}</span>
                </div>
              )}
            </form>

            {trackedTicket && (
              <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
                <div className="border-b border-slate-200 bg-slate-50 p-6">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono-tech text-sm font-bold text-indigo-700">
                        {trackedTicket.ticketNumber}
                      </span>
                      <span className={`rounded-full px-2.5 py-0.5 font-mono-tech text-[10px] font-semibold ${PRIORITY_BADGE[trackedTicket.priority] || "bg-slate-100 text-slate-700"}`}>
                        {trackedTicket.priority}
                      </span>
                      <span className={`rounded-full px-2.5 py-0.5 font-mono-tech text-[10px] font-semibold ${STATUS_BADGE[trackedTicket.status] || "bg-slate-100 text-slate-700"}`}>
                        {trackedTicket.status}
                      </span>
                      {slaBadge && (
                        <span className={`rounded-full px-2.5 py-0.5 font-mono-tech text-[10px] font-semibold ${slaBadge.cls}`}>
                          {slaBadge.label}
                        </span>
                      )}
                    </div>
                    <span className="font-mono-tech text-[11px] text-slate-500">
                      Updated {formatDateTime(trackedTicket.updatedAt)}
                    </span>
                  </div>

                  <h3 className="mt-3 font-display text-xl font-bold text-slate-950">
                    {trackedTicket.subject}
                  </h3>
                  <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-600">
                    <span>Client: <strong className="text-slate-900">{trackedTicket.clientName}</strong></span>
                    {trackedTicket.projectTitle && <span>Project: <strong className="text-slate-900">{trackedTicket.projectTitle}</strong></span>}
                    <span>Assignee: <strong className="text-slate-900">{trackedTicket.assignee || "Support Team"}</strong></span>
                    <span>Created: {formatDateTime(trackedTicket.createdAt)}</span>
                  </div>
                </div>

                <div className="space-y-4 p-6">
                  {/* CSAT RATING */}
                  {(trackedTicket.status === "Resolved" || trackedTicket.status === "Closed") && (
                    <form
                      onSubmit={handleRateSupport}
                      className="rounded-2xl border border-indigo-200 bg-indigo-50/60 p-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <p className="font-display text-sm font-bold text-slate-950">
                            {trackedTicket.csatRating ? "Your Support Rating" : "How was our support?"}
                          </p>
                          <p className="text-xs text-slate-600">
                            Rate your experience to help our engineering team improve.
                          </p>
                        </div>
                        <div className="flex items-center gap-1">
                          {[1, 2, 3, 4, 5].map((n) => (
                            <button
                              key={n}
                              type="button"
                              onClick={() => setCsatStars(n)}
                              className="rounded p-1 transition hover:scale-110"
                              aria-label={`Rate ${n} star`}
                            >
                              <Star
                                size={22}
                                className={
                                  n <= csatStars
                                    ? "fill-amber-400 text-amber-400"
                                    : "text-slate-300"
                                }
                              />
                            </button>
                          ))}
                        </div>
                      </div>
                      <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                        <input
                          className="h-9 flex-1 rounded-lg border border-indigo-200 bg-white px-3 text-xs outline-none focus:border-indigo-500"
                          placeholder="Optional feedback comment..."
                          value={csatComment}
                          onChange={(e) => setCsatComment(e.target.value)}
                        />
                        <button
                          type="submit"
                          disabled={ratingBusy || csatStars < 1}
                          className="h-9 rounded-lg bg-indigo-600 px-4 text-xs font-semibold text-white hover:bg-indigo-500 disabled:opacity-50"
                        >
                          {ratingBusy ? "Saving..." : trackedTicket.csatRating ? "Update Rating" : "Submit Rating"}
                        </button>
                      </div>
                    </form>
                  )}

                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    <MessageSquare size={14} /> Conversation Thread ({(trackedTicket.replies || []).length})
                  </div>

                  <div className="space-y-3">
                    {(trackedTicket.replies || []).length === 0 ? (
                      <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">
                        <p>{trackedTicket.description || "Ticket logged — awaiting first update."}</p>
                        <AttachmentList files={trackedTicket.attachments} />
                      </div>
                    ) : (
                      trackedTicket.replies.map((r, idx) => {
                        const isAdmin = r.role === "admin";
                        return (
                          <div key={`${r.createdAt || idx}-${idx}`} className={`flex ${isAdmin ? "justify-start" : "justify-end"}`}>
                            <div className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-6 ${isAdmin ? "border border-indigo-200 bg-indigo-50 text-slate-900" : "bg-[#09090B] text-white"}`}>
                              <div className="mb-1 flex flex-wrap items-center gap-2 text-[11px]">
                                <span className={`font-semibold ${isAdmin ? "text-indigo-700" : "text-indigo-300"}`}>
                                  {r.sender} {isAdmin ? "· Engineering Team" : "· You"}
                                </span>
                                <span className={isAdmin ? "text-slate-500" : "text-slate-400"}>
                                  {formatDateTime(r.createdAt)}
                                </span>
                              </div>
                              <p className="whitespace-pre-wrap">{r.message}</p>
                              <AttachmentList files={r.attachments} dark={!isAdmin} />
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>

                  {replyNotice && (
                    <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-semibold text-emerald-800">
                      <CheckCircle2 size={14} /> {replyNotice}
                    </div>
                  )}

                  {/* FOLLOW-UP REPLY */}
                  <form onSubmit={handleClientReply} className="mt-4 border-t border-slate-100 pt-4">
                    <label htmlFor="sup-reply" className={labelCls}>
                      Add a Follow-Up Reply
                      {(trackedTicket.status === "Resolved" || trackedTicket.status === "Closed") && (
                        <span className="ml-2 font-normal text-amber-700">(Replying will automatically reopen this ticket)</span>
                      )}
                    </label>
                    <textarea
                      id="sup-reply"
                      rows={3}
                      maxLength={3000}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white"
                      placeholder="Add extra logs, updates, or confirm if the fix worked..."
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                    />
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <input
                          ref={replyFileRef}
                          type="file"
                          multiple
                          accept=".jpg,.jpeg,.png,.webp,.pdf"
                          className="hidden"
                          onChange={(e) => {
                            uploadFiles(e.target.files, replyAttachments, setReplyAttachments, setReplyUploading, setTrackError);
                            e.target.value = "";
                          }}
                        />
                        <button
                          type="button"
                          disabled={replyUploading || replyAttachments.length >= 3}
                          onClick={() => replyFileRef.current?.click()}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                        >
                          <Paperclip size={13} />
                          {replyUploading ? "Uploading..." : "Attach Screenshot/PDF"}
                        </button>
                        {replyAttachments.map((f, idx) => (
                          <span key={`${f.url}-${idx}`} className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-1 text-[11px]">
                            <span className="max-w-[100px] truncate">{f.name}</span>
                            <button type="button" onClick={() => setReplyAttachments((prev) => prev.filter((_, i) => i !== idx))}><X size={11} /></button>
                          </span>
                        ))}
                      </div>
                      <button
                        type="submit"
                        disabled={replying || replyUploading || !replyText.trim()}
                        className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-indigo-500 disabled:opacity-50"
                      >
                        <Send size={14} /> {replying ? "Sending..." : "Send Reply"}
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: SELF-HELP KNOWLEDGE BASE */}
        {activeTab === "kb" && (
          <div className="mx-auto max-w-4xl space-y-6">
            <div className="rounded-2xl border border-slate-200 bg-white p-6">
              <h2 className="font-display text-xl font-bold text-slate-950">
                Self-Help Knowledge Base
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Instant fixes for common DineX POS, Divine Bhakti App, Hosting, and Billing issues.
              </p>
              <div className="mt-4 flex flex-col gap-3 sm:flex-row">
                <div className="relative flex-1">
                  <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    className={`${inputCls} pl-10`}
                    placeholder="Search printer, offline sync, SSL, invoices..."
                    value={kbSearch}
                    onChange={(e) => setKbSearch(e.target.value)}
                  />
                </div>
              </div>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {["All", "DineX POS", "Divine Bhakti App", "Hosting & SSL", "Billing & ERP"].map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setKbCat(cat)}
                    className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                      kbCat === cat
                        ? "bg-slate-950 text-white"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              {filteredKb.map((art) => (
                <div key={art.q} className="rounded-2xl border border-slate-200 bg-white p-5">
                  <span className="inline-flex rounded-full bg-indigo-50 px-2.5 py-0.5 font-mono-tech text-[10px] font-semibold text-indigo-700">
                    {art.category}
                  </span>
                  <h3 className="mt-2 font-display text-base font-bold text-slate-950">
                    {art.q}
                  </h3>
                  <p className="mt-1.5 text-sm leading-6 text-slate-600">{art.a}</p>
                </div>
              ))}
              {filteredKb.length === 0 && (
                <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center">
                  <p className="text-sm text-slate-500">No guide matched your search.</p>
                  <button
                    type="button"
                    onClick={() => setActiveTab("raise")}
                    className="mt-3 rounded-xl bg-slate-950 px-4 py-2 text-xs font-semibold text-white"
                  >
                    Raise a Support Ticket Instead
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 4: SLA & QUICK CONTACT */}
        {activeTab === "sla" && (
          <div className="space-y-8">
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
              <div className="border-b border-slate-200 px-6 py-5">
                <h2 className="font-display text-xl font-bold text-slate-950">Response Time SLA</h2>
                <p className="mt-1 text-sm text-slate-500">
                  Target first-response windows during support hours (9:00 AM – 9:00 PM IST, Mon–Sat).
                </p>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-slate-200 bg-slate-50 font-mono-tech text-[11px] uppercase tracking-wider text-slate-500">
                    <tr>
                      <th className="px-6 py-3">Severity</th>
                      <th className="px-6 py-3">First Response</th>
                      <th className="px-6 py-3">Typical Use Case</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {PRIORITY_OPTIONS.slice().reverse().map((row) => (
                      <tr key={row.value}>
                        <td className="px-6 py-4">
                          <span className={`inline-flex rounded-full px-2.5 py-0.5 font-mono-tech text-[11px] font-semibold ${PRIORITY_BADGE[row.value]}`}>
                            {row.label}
                          </span>
                        </td>
                        <td className="px-6 py-4 font-display font-bold text-slate-950">{row.sla}</td>
                        <td className="px-6 py-4 text-slate-600">{row.desc}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
              <a href={whatsappUrl} target="_blank" rel="noreferrer" className="rounded-2xl border border-slate-200 bg-white p-6 transition hover:border-emerald-300 hover:shadow-md">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600"><FaWhatsapp size={20} /></span>
                <h3 className="mt-4 font-display text-base font-bold text-slate-950">WhatsApp Desk</h3>
                <p className="mt-1 text-xs text-slate-500">Fast chat for urgent pings.</p>
              </a>
              <a href={phoneHref} className="rounded-2xl border border-slate-200 bg-white p-6 transition hover:border-indigo-300 hover:shadow-md">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600"><Phone size={19} /></span>
                <h3 className="mt-4 font-display text-base font-bold text-slate-950">Direct Call</h3>
                <p className="mt-1 text-xs font-medium text-slate-700">{phonePrimary}</p>
              </a>
              <a href={`mailto:${supportEmail}`} className="rounded-2xl border border-slate-200 bg-white p-6 transition hover:border-indigo-300 hover:shadow-md">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky-50 text-sky-600"><Mail size={19} /></span>
                <h3 className="mt-4 font-display text-base font-bold text-slate-950">Email Support</h3>
                <p className="mt-1 break-all text-xs text-slate-600">{supportEmail}</p>
              </a>
              <a href={calendarUrl} target="_blank" rel="noopener noreferrer" className="rounded-2xl border border-slate-200 bg-white p-6 transition hover:border-indigo-300 hover:shadow-md">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-purple-50 text-purple-600"><Calendar size={19} /></span>
                <h3 className="mt-4 font-display text-base font-bold text-slate-950">Book a Call</h3>
                <p className="mt-1 text-xs text-slate-500">30-min Google Meet troubleshooting.</p>
              </a>
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              {[
                { icon: Headphones, title: "What We Cover", points: ["Production bug fixes, hotfixes & crash triage", "Server monitoring, SSL, domain & deployment help", "DineX POS, Divine Bhakti App & custom ERP maintenance"] },
                { icon: LifeBuoy, title: "Maintenance & AMC Plans", points: ["Monthly dependency, security & backup routines", "Dedicated developer hours for ongoing enhancements", "Optional weekend coverage for mission-critical apps"] },
              ].map((card) => {
                const Icon = card.icon;
                return (
                  <div key={card.title} className="rounded-2xl border border-slate-200 bg-white p-6">
                    <div className="flex items-center gap-3">
                      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-800"><Icon size={18} /></span>
                      <h3 className="font-display text-base font-bold text-slate-950">{card.title}</h3>
                    </div>
                    <ul className="mt-4 space-y-2 text-sm text-slate-600">
                      {card.points.map((pt) => (
                        <li key={pt} className="flex items-start gap-2.5">
                          <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-600" />
                          <span>{pt}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </section>
    </main>
  );
}

export default Support;
