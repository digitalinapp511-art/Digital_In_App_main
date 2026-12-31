import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import axios from "axios";
import {
  CheckCircle2,
  Eye,
  Lock,
  Monitor,
  Phone,
  Smartphone,
  X,
} from "lucide-react";
import { FaWhatsapp } from "react-icons/fa";
import API from "../api/api";
import divaLogo from "../assets/diva_ai_logo.jpg";

const DEFAULT_SALES_PHONE = "+91 74190 64919";
const DEFAULT_SALES_WA = "917419064919";

export default function SharedPreview() {
  const { slug } = useParams();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [preview, setPreview] = useState(null);
  const [device, setDevice] = useState("desktop");
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ name: "", phone: "", email: "", company: "", notes: "" });
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null);
  const [formErr, setFormErr] = useState("");

  useEffect(() => {
    setLoading(true);
    setError("");
    axios
      .get(`${API}/ai/previews/${slug}`)
      .then((res) => setPreview(res.data?.preview || null))
      .catch((err) => setError(err?.response?.data?.message || "Preview link not found."))
      .finally(() => setLoading(false));
  }, [slug]);

  const submitRequest = async (e) => {
    e.preventDefault();
    setFormErr("");
    if (form.name.trim().length < 2 || form.phone.replace(/\D/g, "").length < 10) {
      setFormErr("Please enter your name and valid 10-digit WhatsApp number.");
      return;
    }
    setBusy(true);
    try {
      const res = await axios.post(`${API}/ai/request-website`, {
        ...form,
        prompt: preview?.prompt || preview?.title || "",
        html: preview?.html || "",
      });
      setResult(res.data);
    } catch (err) {
      setFormErr(err?.response?.data?.message || "Unable to submit right now.");
    } finally {
      setBusy(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-[#09090B] text-sm text-slate-300">
        Loading shared DIVA AI preview...
      </div>
    );
  }

  if (error || !preview) {
    return (
      <div className="flex h-screen flex-col items-center justify-center bg-[#09090B] px-6 text-center text-white">
        <img src={divaLogo} alt="DIVA AI" className="h-16 w-16 rounded-2xl object-cover" />
        <h1 className="mt-4 font-display text-2xl font-extrabold">Preview Not Found</h1>
        <p className="mt-2 max-w-md text-sm text-slate-400">{error || "This link may have expired."}</p>
        <Link to="/ai" className="mt-6 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-indigo-500">
          Build Your Own with DIVA AI →
        </Link>
      </div>
    );
  }

  const shareUrl = `https://digitalinapp.in/preview/${preview.slug}`;

  return (
    <div className="flex h-screen flex-col bg-[#09090B] text-white">
      <header className="flex h-14 shrink-0 items-center justify-between gap-3 border-b border-white/10 px-4">
        <div className="flex min-w-0 items-center gap-2.5">
          <img src={divaLogo} alt="DIVA AI" className="h-8 w-8 rounded-lg object-cover" />
          <div className="min-w-0">
            <p className="truncate font-display text-xs font-bold text-white sm:text-sm">{preview.title}</p>
            <p className="flex items-center gap-2 text-[10px] text-slate-400">
              <span>Built with DIVA AI · Digital In App</span>
              <span className="inline-flex items-center gap-1 text-indigo-300">
                <Eye size={10} /> {preview.views}
              </span>
            </p>
          </div>
        </div>

        <div className="hidden items-center gap-1 rounded-lg border border-white/10 bg-white/[0.04] p-1 md:flex">
          <button
            type="button"
            onClick={() => setDevice("desktop")}
            className={`rounded px-2.5 py-1 text-[11px] font-semibold ${device === "desktop" ? "bg-indigo-600 text-white" : "text-slate-400 hover:text-white"}`}
          >
            <Monitor size={13} />
          </button>
          <button
            type="button"
            onClick={() => setDevice("mobile")}
            className={`rounded px-2.5 py-1 text-[11px] font-semibold ${device === "mobile" ? "bg-indigo-600 text-white" : "text-slate-400 hover:text-white"}`}
          >
            <Smartphone size={13} />
          </button>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <a
            href={`https://wa.me/?text=${encodeURIComponent(`Check out this website preview built on DIVA AI: ${shareUrl}`)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-[11px] font-bold text-white hover:bg-emerald-500 sm:inline-flex"
          >
            <FaWhatsapp size={13} /> Share
          </a>
          <button
            type="button"
            onClick={() => { setResult(null); setFormErr(""); setModalOpen(true); }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-[11px] font-bold text-white hover:bg-indigo-500"
          >
            <Lock size={12} /> Download Website
          </button>
        </div>
      </header>

      <main className="flex flex-1 justify-center overflow-hidden bg-zinc-900 p-0 md:p-4">
        <iframe
          title={preview.title}
          srcDoc={preview.html}
          sandbox="allow-scripts"
          className={`h-full bg-white shadow-2xl transition-all ${
            device === "mobile" ? "w-[390px] max-w-full rounded-2xl border-4 border-zinc-800" : "w-full md:rounded-xl"
          }`}
        />
      </main>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md overflow-hidden rounded-2xl border border-white/10 bg-[#0D0D12] shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
              <h2 className="font-display text-base font-extrabold">
                {result ? "Sent to Sales Lead!" : "Talk to Sales Lead to Download"}
              </h2>
              <button type="button" onClick={() => setModalOpen(false)} className="text-slate-400 hover:text-white">
                <X size={18} />
              </button>
            </div>
            {result ? (
              <div className="space-y-4 p-5 text-sm">
                <div className="flex gap-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3.5 text-emerald-100">
                  <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-emerald-400" />
                  <p>Ref: <strong>{result.refCode}</strong> — Our Sales Lead ({result.salesLead?.name}) will share your files shortly.</p>
                </div>
                <div className="grid gap-2 sm:grid-cols-2">
                  <a
                    href={result.salesLead?.whatsappUrl || `https://wa.me/${DEFAULT_SALES_WA}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 py-2.5 text-xs font-bold text-white"
                  >
                    <FaWhatsapp size={14} /> WhatsApp Lead
                  </a>
                  <a
                    href={`tel:${result.salesLead?.phone || DEFAULT_SALES_PHONE}`}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 py-2.5 text-xs font-bold text-white"
                  >
                    <Phone size={13} /> Call Now
                  </a>
                </div>
              </div>
            ) : (
              <form onSubmit={submitRequest} className="space-y-3 p-5">
                {formErr && <p className="rounded-lg bg-rose-500/15 px-3 py-2 text-xs text-rose-200">{formErr}</p>}
                <input required placeholder="Full Name *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full rounded-xl border border-white/15 bg-black/50 px-3 py-2 text-sm text-white outline-none focus:border-indigo-500" />
                <input required type="tel" placeholder="Phone / WhatsApp *" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full rounded-xl border border-white/15 bg-black/50 px-3 py-2 text-sm text-white outline-none focus:border-indigo-500" />
                <input type="email" placeholder="Email (optional)" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full rounded-xl border border-white/15 bg-black/50 px-3 py-2 text-sm text-white outline-none focus:border-indigo-500" />
                <input placeholder="Business Name (optional)" value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} className="w-full rounded-xl border border-white/15 bg-black/50 px-3 py-2 text-sm text-white outline-none focus:border-indigo-500" />
                <button type="submit" disabled={busy} className="w-full rounded-xl bg-indigo-600 py-2.5 text-sm font-bold text-white hover:bg-indigo-500 disabled:opacity-50">
                  {busy ? "Sending..." : "Connect Sales Lead & Request Files →"}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
