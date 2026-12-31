import { useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Clock,
  Copy,
  Headphones,
  LifeBuoy,
  Mail,
  MessageSquare,
  Phone,
  Search,
  Send,
  ShieldCheck,
  Ticket,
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

function Support() {
  const { config } = useSiteConfig();
  const [activeTab, setActiveTab] = useState("raise"); // raise | track | sla

  // Raise Ticket form
  const [form, setForm] = useState({
    clientName: "",
    clientEmail: "",
    projectTitle: "DineX POS",
    customProject: "",
    priority: "Medium",
    subject: "",
    description: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [createdTicket, setCreatedTicket] = useState(null);
  const [copiedId, setCopiedId] = useState(false);

  // Track Ticket state
  const [trackQuery, setTrackQuery] = useState({ ticketNumber: "", email: "" });
  const [tracking, setTracking] = useState(false);
  const [trackError, setTrackError] = useState("");
  const [trackedTicket, setTrackedTicket] = useState(null);
  const [replyText, setReplyText] = useState("");
  const [replying, setReplying] = useState(false);
  const [replyNotice, setReplyNotice] = useState("");

  const phonePrimary = config.contact?.phonePrimary || "+91 7419064919";
  const phoneHref = `tel:${phonePrimary.replace(/\s+/g, "")}`;
  const supportEmail = config.contact?.email || "digitalinapp511@gmail.com";
  const whatsappUrl = config.contact?.whatsapp || "https://wa.me/917419064919";
  const calendarUrl =
    config.contact?.calendarUrl || "https://calendar.app.google/d926y4ic96RjNsGT7";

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
      });
      const ticket = res.data?.ticket;
      setCreatedTicket({ ...ticket, clientEmail: form.clientEmail.trim().toLowerCase() });
      setTrackQuery({
        ticketNumber: ticket?.ticketNumber || "",
        email: form.clientEmail.trim().toLowerCase(),
      });
      setForm({
        clientName: "",
        clientEmail: "",
        projectTitle: "DineX POS",
        customProject: "",
        priority: "Medium",
        subject: "",
        description: "",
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
      setTrackedTicket(res.data?.ticket || null);
    } catch (err) {
      setTrackedTicket(null);
      setTrackError(
        err?.response?.data?.message || "No ticket found matching that Ticket ID and Email."
      );
    } finally {
      setTracking(false);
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
      // Ignore clipboard permission errors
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
      });
      setTrackedTicket(res.data?.ticket || trackedTicket);
      setReplyText("");
      setReplyNotice("Reply sent! Our engineering team has been updated.");
    } catch (err) {
      setTrackError(err?.response?.data?.message || "Unable to send reply right now.");
    } finally {
      setReplying(false);
    }
  };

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

        <div className="relative mx-auto max-w-6xl px-4 pb-16 pt-12 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 font-mono-tech text-[11px] uppercase tracking-[0.16em] text-slate-400">
            <Link to="/" className="hover:text-white">
              Home
            </Link>
            <span>/</span>
            <span className="text-indigo-300">Support Desk</span>
          </div>

          <div className="mt-8 grid items-end gap-8 lg:grid-cols-[1.25fr_0.75fr]">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-indigo-400/30 bg-indigo-500/10 px-3 py-1 font-mono-tech text-[11px] font-medium text-indigo-300">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                Live Client Support Desk · SLA Backed
              </span>
              <h1 className="mt-5 font-display text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
                Need technical help?{" "}
                <span className="text-indigo-400">Raise or track</span> a ticket.
              </h1>
              <p className="mt-4 max-w-2xl text-base leading-7 text-slate-300">
                Direct ticket access to Digital In App engineers for DineX POS,
                Divine Bhakti App, custom websites, mobile apps, ERP panels, and
                cloud deployments. Every ticket generates a tracked ID with live
                email notifications.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {[
                ["Support Hours", "9 AM – 9 PM IST"],
                ["Critical SLA", "2 Hours"],
                ["Live Sync", "Direct to ERP"],
                ["Updates", "Email + Portal"],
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
                    We&apos;ve logged your issue directly in our engineering queue and
                    sent a confirmation email to{" "}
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
                      <span
                        className={`rounded-full px-2.5 py-0.5 font-mono-tech text-[10px] font-semibold ${
                          PRIORITY_BADGE[createdTicket.priority] || "bg-slate-100 text-slate-700"
                        }`}
                      >
                        {createdTicket.priority} Priority
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 font-mono-tech text-[10px] font-semibold ${
                          STATUS_BADGE[createdTicket.status] || "bg-slate-100 text-slate-700"
                        }`}
                      >
                        {createdTicket.status}
                      </span>
                      {createdTicket.projectTitle && (
                        <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-medium text-slate-700 ring-1 ring-slate-200">
                          {createdTicket.projectTitle}
                        </span>
                      )}
                    </div>
                    <p className="mt-3 text-sm font-semibold text-slate-900">
                      {createdTicket.subject}
                    </p>
                  </div>

                  <div className="mt-6 flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() =>
                        jumpToTrack(createdTicket.ticketNumber, createdTicket.clientEmail)
                      }
                      className="inline-flex items-center gap-2 rounded-xl bg-slate-950 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-600"
                    >
                      <Search size={15} />
                      Track Ticket Live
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
                      Share your project details and issue clearly so the right engineer
                      picks it up fast.
                    </p>
                  </div>

                  {submitError && (
                    <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
                      <AlertCircle size={16} className="mt-0.5 shrink-0" />
                      <span>{submitError}</span>
                    </div>
                  )}

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="sup-name" className={labelCls}>
                        Full Name *
                      </label>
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
                      <label htmlFor="sup-email" className={labelCls}>
                        Email Address *
                      </label>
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
                      <label htmlFor="sup-project" className={labelCls}>
                        Product / Project
                      </label>
                      <select
                        id="sup-project"
                        className={inputCls}
                        value={form.projectTitle}
                        onChange={(e) => setForm({ ...form, projectTitle: e.target.value })}
                      >
                        {PROJECT_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label htmlFor="sup-priority" className={labelCls}>
                        Priority / Severity
                      </label>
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
                      <label htmlFor="sup-custom-proj" className={labelCls}>
                        Specify Project Name
                      </label>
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
                    <label htmlFor="sup-subject" className={labelCls}>
                      Subject / Short Summary *
                    </label>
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
                    <label htmlFor="sup-desc" className={labelCls}>
                      Detailed Description *
                    </label>
                    <textarea
                      id="sup-desc"
                      required
                      rows={5}
                      maxLength={4000}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/15"
                      placeholder="Share steps to reproduce, device/browser info, error messages, or screenshots link..."
                      value={form.description}
                      onChange={(e) => setForm({ ...form, description: e.target.value })}
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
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
              <div className="rounded-2xl border border-slate-200 bg-white p-6">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                  <ShieldCheck size={20} />
                </div>
                <h3 className="mt-4 font-display text-base font-bold text-slate-950">
                  Already have a Ticket ID?
                </h3>
                <p className="mt-1.5 text-xs leading-5 text-slate-600">
                  Check live status, assigned engineer, and reply thread using your{" "}
                  <span className="font-mono-tech font-semibold text-slate-900">TKT-XXXX</span>{" "}
                  code and email.
                </p>
                <button
                  type="button"
                  onClick={() => setActiveTab("track")}
                  className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-semibold text-slate-900 transition hover:bg-slate-100"
                >
                  <Search size={14} /> Open Ticket Tracker
                </button>
              </div>

              <div className="rounded-2xl border border-slate-800 bg-[#09090B] p-6 text-white">
                <h3 className="font-display text-base font-bold">
                  Urgent Production Issue?
                </h3>
                <p className="mt-1.5 text-xs leading-5 text-slate-400">
                  For Critical outages, raise a ticket first and ping us directly for
                  immediate escalation.
                </p>
                <div className="mt-4 space-y-2">
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-emerald-500"
                  >
                    <FaWhatsapp size={15} /> WhatsApp Support
                  </a>
                  <a
                    href={phoneHref}
                    className="flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.05] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-white/[0.12]"
                  >
                    <Phone size={14} /> {phonePrimary}
                  </a>
                  <a
                    href={calendarUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2 rounded-xl border border-indigo-400/30 bg-indigo-500/15 px-4 py-2.5 text-xs font-semibold text-indigo-200 transition hover:bg-indigo-500/25"
                  >
                    <Calendar size={14} /> Book a Support Call
                  </a>
                </div>
              </div>
            </aside>
          </div>
        )}

        {/* TAB 2: TRACK TICKET */}
        {activeTab === "track" && (
          <div className="mx-auto max-w-4xl space-y-6">
            <form
              onSubmit={handleTrackSubmit}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
            >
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
                  onChange={(e) =>
                    setTrackQuery({ ...trackQuery, ticketNumber: e.target.value })
                  }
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
                  <Search size={15} />
                  {tracking ? "Searching..." : "Track"}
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
                      <span
                        className={`rounded-full px-2.5 py-0.5 font-mono-tech text-[10px] font-semibold ${
                          PRIORITY_BADGE[trackedTicket.priority] || "bg-slate-100 text-slate-700"
                        }`}
                      >
                        {trackedTicket.priority}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 font-mono-tech text-[10px] font-semibold ${
                          STATUS_BADGE[trackedTicket.status] || "bg-slate-100 text-slate-700"
                        }`}
                      >
                        {trackedTicket.status}
                      </span>
                    </div>
                    <span className="font-mono-tech text-[11px] text-slate-500">
                      Updated {formatDateTime(trackedTicket.updatedAt)}
                    </span>
                  </div>

                  <h3 className="mt-3 font-display text-xl font-bold text-slate-950">
                    {trackedTicket.subject}
                  </h3>
                  <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-600">
                    <span>
                      Client: <strong className="text-slate-900">{trackedTicket.clientName}</strong>
                    </span>
                    {trackedTicket.projectTitle && (
                      <span>
                        Project:{" "}
                        <strong className="text-slate-900">{trackedTicket.projectTitle}</strong>
                      </span>
                    )}
                    <span>
                      Assignee:{" "}
                      <strong className="text-slate-900">
                        {trackedTicket.assignee || "Support Team"}
                      </strong>
                    </span>
                    <span>Created: {formatDateTime(trackedTicket.createdAt)}</span>
                  </div>
                </div>

                {/* THREAD */}
                <div className="space-y-4 p-6">
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    <MessageSquare size={14} /> Conversation Thread (
                    {(trackedTicket.replies || []).length})
                  </div>

                  <div className="space-y-3">
                    {(trackedTicket.replies || []).length === 0 ? (
                      <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">
                        {trackedTicket.description || "Ticket logged — awaiting first update."}
                      </div>
                    ) : (
                      trackedTicket.replies.map((r, idx) => {
                        const isAdmin = r.role === "admin";
                        return (
                          <div
                            key={`${r.createdAt || idx}-${idx}`}
                            className={`flex ${isAdmin ? "justify-start" : "justify-end"}`}
                          >
                            <div
                              className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-6 ${
                                isAdmin
                                  ? "border border-indigo-200 bg-indigo-50 text-slate-900"
                                  : "bg-[#09090B] text-white"
                              }`}
                            >
                              <div className="mb-1 flex flex-wrap items-center gap-2 text-[11px]">
                                <span
                                  className={`font-semibold ${
                                    isAdmin ? "text-indigo-700" : "text-indigo-300"
                                  }`}
                                >
                                  {r.sender} {isAdmin ? "· Engineering Team" : "· You"}
                                </span>
                                <span
                                  className={isAdmin ? "text-slate-500" : "text-slate-400"}
                                >
                                  {formatDateTime(r.createdAt)}
                                </span>
                              </div>
                              <p className="whitespace-pre-wrap">{r.message}</p>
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
                  <form
                    onSubmit={handleClientReply}
                    className="mt-4 border-t border-slate-100 pt-4"
                  >
                    <label htmlFor="sup-reply" className={labelCls}>
                      Add a Follow-Up Reply
                      {(trackedTicket.status === "Resolved" ||
                        trackedTicket.status === "Closed") && (
                        <span className="ml-2 font-normal text-amber-700">
                          (Replying will automatically reopen this ticket)
                        </span>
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
                    <div className="mt-3 flex justify-end">
                      <button
                        type="submit"
                        disabled={replying || !replyText.trim()}
                        className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-indigo-500 disabled:opacity-50"
                      >
                        <Send size={14} />
                        {replying ? "Sending..." : "Send Reply"}
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: SLA & QUICK CONTACT */}
        {activeTab === "sla" && (
          <div className="space-y-8">
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
              <div className="border-b border-slate-200 px-6 py-5">
                <h2 className="font-display text-xl font-bold text-slate-950">
                  Response Time SLA
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Target first-response windows during support hours (9:00 AM – 9:00 PM IST,
                  Mon–Sat). Critical outages are escalated immediately.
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
                          <span
                            className={`inline-flex rounded-full px-2.5 py-0.5 font-mono-tech text-[11px] font-semibold ${
                              PRIORITY_BADGE[row.value]
                            }`}
                          >
                            {row.label}
                          </span>
                        </td>
                        <td className="px-6 py-4 font-display font-bold text-slate-950">
                          {row.sla}
                        </td>
                        <td className="px-6 py-4 text-slate-600">{row.desc}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noreferrer"
                className="group rounded-2xl border border-slate-200 bg-white p-6 transition hover:border-emerald-300 hover:shadow-md"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                  <FaWhatsapp size={20} />
                </span>
                <h3 className="mt-4 font-display text-base font-bold text-slate-950">
                  WhatsApp Desk
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  Fast chat for active clients and urgent status pings.
                </p>
              </a>

              <a
                href={phoneHref}
                className="group rounded-2xl border border-slate-200 bg-white p-6 transition hover:border-indigo-300 hover:shadow-md"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                  <Phone size={19} />
                </span>
                <h3 className="mt-4 font-display text-base font-bold text-slate-950">
                  Direct Call
                </h3>
                <p className="mt-1 text-xs font-medium text-slate-700">{phonePrimary}</p>
              </a>

              <a
                href={`mailto:${supportEmail}`}
                className="group rounded-2xl border border-slate-200 bg-white p-6 transition hover:border-indigo-300 hover:shadow-md"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky-50 text-sky-600">
                  <Mail size={19} />
                </span>
                <h3 className="mt-4 font-display text-base font-bold text-slate-950">
                  Email Support
                </h3>
                <p className="mt-1 break-all text-xs text-slate-600">{supportEmail}</p>
              </a>

              <a
                href={calendarUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group rounded-2xl border border-slate-200 bg-white p-6 transition hover:border-indigo-300 hover:shadow-md"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-purple-50 text-purple-600">
                  <Calendar size={19} />
                </span>
                <h3 className="mt-4 font-display text-base font-bold text-slate-950">
                  Book a Call
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  30-min Google Meet slot for troubleshooting or planning.
                </p>
              </a>
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              {[
                {
                  icon: Headphones,
                  title: "What We Cover",
                  points: [
                    "Production bug fixes, hotfixes & crash triage",
                    "Server monitoring, SSL, domain & deployment help",
                    "DineX POS, Divine Bhakti App & custom ERP maintenance",
                  ],
                },
                {
                  icon: LifeBuoy,
                  title: "Maintenance & AMC Plans",
                  points: [
                    "Monthly dependency, security & backup routines",
                    "Dedicated developer hours for ongoing enhancements",
                    "Optional weekend coverage for mission-critical apps",
                  ],
                },
              ].map((card) => {
                const Icon = card.icon;
                return (
                  <div
                    key={card.title}
                    className="rounded-2xl border border-slate-200 bg-white p-6"
                  >
                    <div className="flex items-center gap-3">
                      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-800">
                        <Icon size={18} />
                      </span>
                      <h3 className="font-display text-base font-bold text-slate-950">
                        {card.title}
                      </h3>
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
