import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import {
  Briefcase,
  CheckCircle2,
  FileText,
  LifeBuoy,
  LogOut,
  Mail,
  Printer,
  QrCode,
  ShieldCheck,
  X,
} from "lucide-react";
import API from "../api/api";
import { formatInr, printGstInvoice } from "../admin/pages/erp/printInvoice";

const PORTAL_TOKEN_KEY = "dia_client_portal_token";

function ClientPortal() {
  const [token, setToken] = useState(() => sessionStorage.getItem(PORTAL_TOKEN_KEY) || "");
  const [step, setStep] = useState("email"); // email | otp
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  const [loadingData, setLoadingData] = useState(false);
  const [data, setData] = useState(null);
  const [payInv, setPayInv] = useState(null);
  const COMPANY_UPI = "7419064919@upi";

  const loadPortal = async (jwt) => {
    if (!API || !jwt) return;
    setLoadingData(true);
    setError("");
    try {
      const res = await axios.get(`${API}/portal/summary`, {
        headers: { Authorization: `Bearer ${jwt}` },
      });
      setData(res.data);
    } catch {
      sessionStorage.removeItem(PORTAL_TOKEN_KEY);
      setToken("");
      setData(null);
      setError("Your session expired. Please sign in again.");
    } finally {
      setLoadingData(false);
    }
  };

  useEffect(() => {
    if (token) loadPortal(token);
  }, [token]);

  const requestOtp = async (e) => {
    e.preventDefault();
    setError("");
    setNotice("");
    if (!API) return setError("Portal service temporarily unavailable.");
    setBusy(true);
    try {
      const res = await axios.post(`${API}/portal/request-otp`, { email: email.trim() });
      setNotice(res.data?.message || "6-digit login code sent if email is registered.");
      setStep("otp");
    } catch (err) {
      setError(err?.response?.data?.message || "Unable to send login code.");
    } finally {
      setBusy(false);
    }
  };

  const verifyOtp = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const res = await axios.post(`${API}/portal/verify-otp`, {
        email: email.trim(),
        otp: otp.trim(),
      });
      const jwt = res.data?.token;
      sessionStorage.setItem(PORTAL_TOKEN_KEY, jwt);
      setToken(jwt);
      setOtp("");
    } catch (err) {
      setError(err?.response?.data?.message || "Invalid or expired code.");
    } finally {
      setBusy(false);
    }
  };

  const signOut = () => {
    sessionStorage.removeItem(PORTAL_TOKEN_KEY);
    setToken("");
    setData(null);
    setStep("email");
    setNotice("");
  };

  const handleProjectReview = async (projectId, decision) => {
    const feedback = window.prompt(
      decision === "approve"
        ? "Optional final feedback / testimonial:"
        : "Please describe the revision changes needed:",
      ""
    );
    if (feedback === null) return;
    try {
      const res = await axios.post(
        `${API}/portal/projects/${projectId}/review`,
        { decision, feedback },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert(res.data?.message || "Saved!");
      loadPortal(token);
    } catch (err) {
      alert(err?.response?.data?.message || "Unable to submit review.");
    }
  };

  if (!token || !data) {
    return (
      <main className="min-h-screen bg-[#09090B] px-4 py-20 text-white">
        <div className="mx-auto max-w-md rounded-2xl border border-white/10 bg-white/[0.04] p-8 backdrop-blur-xs">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-500/20 text-indigo-300">
            <ShieldCheck size={24} />
          </div>
          <h1 className="mt-5 font-display text-2xl font-extrabold tracking-tight">
            Client Portal
          </h1>
          <p className="mt-2 text-sm leading-6 text-slate-400">
            Passwordless access to your active projects, GST tax invoices, and support tickets.
          </p>

          {error && (
            <div className="mt-4 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-200">
              {error}
            </div>
          )}
          {notice && (
            <div className="mt-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-200">
              {notice}
            </div>
          )}

          {loadingData ? (
            <p className="mt-6 text-center text-sm text-slate-400">Loading your workspace...</p>
          ) : step === "email" ? (
            <form onSubmit={requestOtp} className="mt-6 space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                  Registered Client Email
                </label>
                <div className="relative">
                  <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
                  <input
                    required
                    type="email"
                    className="h-11 w-full rounded-xl border border-white/15 bg-black/40 pl-10 pr-3.5 text-sm text-white outline-none focus:border-indigo-400"
                    placeholder="you@company.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
              </div>
              <button
                type="submit"
                disabled={busy}
                className="h-11 w-full rounded-xl bg-white text-sm font-semibold text-slate-950 transition hover:bg-indigo-100 disabled:opacity-60"
              >
                {busy ? "Sending Code..." : "Send 6-Digit Login Code →"}
              </button>
            </form>
          ) : (
            <form onSubmit={verifyOtp} className="mt-6 space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                  Enter 6-Digit Code sent to {email}
                </label>
                <input
                  required
                  maxLength={6}
                  className="h-12 w-full rounded-xl border border-white/15 bg-black/40 px-4 text-center font-mono-tech text-xl font-bold tracking-[0.4em] text-white outline-none focus:border-indigo-400"
                  placeholder="000000"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
                />
              </div>
              <button
                type="submit"
                disabled={busy}
                className="h-11 w-full rounded-xl bg-indigo-600 text-sm font-semibold text-white transition hover:bg-indigo-500 disabled:opacity-60"
              >
                {busy ? "Verifying..." : "Verify & Open Portal"}
              </button>
              <button
                type="button"
                onClick={() => { setStep("email"); setOtp(""); setNotice(""); }}
                className="w-full text-center text-xs text-slate-400 hover:text-white"
              >
                Use a different email
              </button>
            </form>
          )}

          <p className="mt-6 border-t border-white/10 pt-4 text-center text-xs text-slate-400">
            Need help signing in?{" "}
            <Link to="/support" className="font-semibold text-indigo-300 hover:underline">
              Visit Support Desk
            </Link>
          </p>
        </div>
      </main>
    );
  }

  const projects = data.projects || [];
  const invoices = data.invoices || [];
  const tickets = data.tickets || [];
  const dueTotal = invoices.reduce(
    (s, i) => s + Math.max(0, (i.grandTotal || 0) - (i.paidAmount || 0)),
    0
  );

  return (
    <main className="min-h-screen bg-[#FAFAFA] pb-16">
      <section className="border-b border-white/10 bg-[#09090B] py-10 text-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div>
            <p className="font-mono-tech text-[10px] uppercase tracking-[0.2em] text-indigo-400">
              Digital In App · Client Portal
            </p>
            <h1 className="mt-1 font-display text-2xl font-extrabold sm:text-3xl">
              Welcome, {data.client?.name}
            </h1>
            <p className="mt-1 text-xs text-slate-400">{data.client?.email}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              to="/support"
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500"
            >
              <LifeBuoy size={14} /> Raise Support Ticket
            </Link>
            <button
              type="button"
              onClick={signOut}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.06] px-4 py-2 text-xs font-semibold text-white hover:bg-white/[0.12]"
            >
              <LogOut size={14} /> Sign Out
            </button>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl space-y-8 px-4 pt-8 sm:px-6 lg:px-8">
        {/* SUMMARY */}
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <p className="text-xs font-semibold text-slate-500">Active Projects</p>
            <p className="mt-2 font-display text-3xl font-extrabold text-slate-950">{projects.length}</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <p className="text-xs font-semibold text-slate-500">Pending Invoice Balance</p>
            <p className="mt-2 font-display text-3xl font-extrabold text-slate-950">{formatInr(dueTotal)}</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <p className="text-xs font-semibold text-slate-500">Support Tickets</p>
            <p className="mt-2 font-display text-3xl font-extrabold text-slate-950">{tickets.length}</p>
          </div>
        </div>

        {/* PROJECTS */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="flex items-center gap-2 font-display text-lg font-bold text-slate-950">
            <Briefcase size={18} className="text-indigo-600" /> Projects &amp; Milestones
          </h2>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {projects.length === 0 ? (
              <p className="text-sm text-slate-500">No projects linked to your account yet.</p>
            ) : (
              projects.map((p) => (
                <div key={p._id} className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display text-base font-bold text-slate-950">{p.title}</h3>
                    <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 font-mono-tech text-[10px] font-semibold text-indigo-700">
                      {p.status}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-500">{p.category} · Due {p.deadline || "TBD"}</p>
                  <div className="mt-3 flex items-center gap-2">
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-200">
                      <div className="h-full rounded-full bg-indigo-600" style={{ width: `${p.progress || 0}%` }} />
                    </div>
                    <span className="font-mono-tech text-[11px] font-bold">{p.progress || 0}%</span>
                  </div>
                  {(p.milestones || []).length > 0 && (
                    <ul className="mt-3 space-y-1">
                      {p.milestones.map((m, idx) => (
                        <li key={idx} className="flex items-center gap-2 text-xs text-slate-700">
                          <CheckCircle2 size={13} className={m.done ? "text-emerald-600" : "text-slate-300"} />
                          <span className={m.done ? "line-through text-slate-400" : ""}>{m.title}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                  {p.clientApprovalStatus === "In Review" && (
                    <div className="mt-3 flex flex-wrap gap-2 rounded-lg border border-indigo-200 bg-indigo-50 p-3">
                      <p className="w-full text-[11px] font-semibold text-indigo-900">
                        Ready for your review &amp; approval:
                      </p>
                      <button
                        type="button"
                        onClick={() => handleProjectReview(p._id, "approve")}
                        className="rounded-lg bg-emerald-600 px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-emerald-500"
                      >
                        Approve Project ✓
                      </button>
                      <button
                        type="button"
                        onClick={() => handleProjectReview(p._id, "revision")}
                        className="rounded-lg bg-amber-600 px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-amber-500"
                      >
                        Request Revision
                      </button>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </section>

        {/* INVOICES */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="flex items-center gap-2 font-display text-lg font-bold text-slate-950">
            <FileText size={18} className="text-emerald-600" /> GST Tax Invoices
          </h2>
          <div className="mt-4 space-y-3">
            {invoices.length === 0 ? (
              <p className="text-sm text-slate-500">No invoices found.</p>
            ) : (
              invoices.map((inv) => (
                <div key={inv._id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs">
                  <div>
                    <p className="font-mono-tech font-bold text-indigo-700">{inv.invoiceNumber}</p>
                    <p className="mt-0.5 text-slate-700">
                      Total <strong>{formatInr(inv.grandTotal)}</strong> · Paid{" "}
                      <strong className="text-emerald-700">{formatInr(inv.paidAmount)}</strong> ·{" "}
                      <span className="font-semibold">{inv.status}</span>
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {inv.status !== "Paid" && (inv.grandTotal || 0) - (inv.paidAmount || 0) > 0 && (
                      <button
                        type="button"
                        onClick={() => setPayInv(inv)}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-2 font-semibold text-white hover:bg-emerald-500"
                      >
                        <QrCode size={13} /> Pay via UPI
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => printGstInvoice(inv)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 font-semibold text-slate-800 hover:bg-slate-100"
                    >
                      <Printer size={13} /> Download / Print PDF
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>

        {/* TICKETS */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="flex items-center gap-2 font-display text-lg font-bold text-slate-950">
            <LifeBuoy size={18} className="text-rose-600" /> My Support Tickets
          </h2>
          <div className="mt-4 space-y-3">
            {tickets.length === 0 ? (
              <p className="text-sm text-slate-500">No support tickets raised yet.</p>
            ) : (
              tickets.map((t) => (
                <div key={t.ticketNumber} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs">
                  <div>
                    <p className="font-mono-tech font-bold text-indigo-700">
                      {t.ticketNumber} · {t.priority} · {t.status}
                    </p>
                    <p className="mt-0.5 font-semibold text-slate-900">{t.subject}</p>
                  </div>
                  <Link
                    to={`/support?tab=track&ticket=${encodeURIComponent(t.ticketNumber)}&email=${encodeURIComponent(data.client?.email || "")}`}
                    className="rounded-lg bg-slate-950 px-3 py-2 font-semibold text-white hover:bg-indigo-600"
                  >
                    Open Thread →
                  </Link>
                </div>
              ))
            )}
          </div>
        </section>
      </div>

      {/* UPI PAY MODAL */}
      {payInv && (() => {
        const due = Math.max(0, Number(payInv.grandTotal || 0) - Number(payInv.paidAmount || 0));
        const upiUrl = `upi://pay?pa=${encodeURIComponent(COMPANY_UPI)}&pn=${encodeURIComponent("Digital In App Pvt Ltd")}&am=${due.toFixed(2)}&cu=INR&tn=${encodeURIComponent(payInv.invoiceNumber)}`;
        const qrImg = `https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${encodeURIComponent(upiUrl)}`;
        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
            <div className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-2xl">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="font-display text-lg font-bold text-slate-950">Pay Invoice via UPI</h3>
                <button type="button" onClick={() => setPayInv(null)} className="rounded p-1 text-slate-400 hover:bg-slate-100"><X size={18} /></button>
              </div>
              <p className="font-mono-tech text-xs font-bold text-indigo-700">{payInv.invoiceNumber}</p>
              <p className="mt-1 font-display text-2xl font-extrabold text-slate-950">{formatInr(due)}</p>
              <div className="mx-auto my-4 w-fit rounded-xl border border-slate-200 bg-white p-3">
                <img src={qrImg} alt={`UPI QR for ${payInv.invoiceNumber}`} className="h-44 w-44 object-contain" />
              </div>
              <p className="text-xs text-slate-600">UPI ID: <strong className="font-mono-tech text-slate-900">{COMPANY_UPI}</strong></p>
              <div className="mt-4 flex flex-col gap-2">
                <a href={upiUrl} className="rounded-xl bg-emerald-600 py-2.5 text-sm font-semibold text-white hover:bg-emerald-500">
                  Open UPI App (GPay / PhonePe)
                </a>
                <a
                  href={`mailto:digitalinapp511@gmail.com?subject=${encodeURIComponent(`Payment Sent: ${payInv.invoiceNumber}`)}&body=${encodeURIComponent(`Hi team, I have paid ${formatInr(due)} for invoice ${payInv.invoiceNumber}. Please confirm & share updated GST receipt.`)}`}
                  className="rounded-xl border border-slate-200 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Paid? Email Confirmation
                </a>
              </div>
            </div>
          </div>
        );
      })()}
    </main>
  );
}

export default ClientPortal;
