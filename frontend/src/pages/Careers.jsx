import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import {
  Briefcase,
  CheckCircle2,
  MapPin,
  Send,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import API from "../api/api";

const inputCls =
  "h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:bg-white";
const labelCls = "mb-1.5 block text-xs font-semibold text-slate-700";

function Careers() {
  const [vacancies, setVacancies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [applyFor, setApplyFor] = useState(null); // vacancy obj or { title: "General Application" }
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    experience: "",
    expectedSalary: "",
    resumeUrl: "",
    notes: "",
    website: "", // honeypot
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [submittedMsg, setSubmittedMsg] = useState("");

  useEffect(() => {
    if (!API) {
      setLoading(false);
      return;
    }
    axios
      .get(`${API}/careers/vacancies`)
      .then((res) => setVacancies(Array.isArray(res.data?.items) ? res.data.items : []))
      .catch(() => setVacancies([]))
      .finally(() => setLoading(false));
  }, []);

  const openApply = (role) => {
    setError("");
    setSubmittedMsg("");
    setApplyFor(role);
  };

  const submitApplication = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const res = await axios.post(`${API}/careers/apply`, {
        ...form,
        vacancyId: applyFor?._id || "",
        vacancyTitle: applyFor?.title || "General Application",
      });
      setSubmittedMsg(res.data?.message || "Application submitted!");
      setForm({ name: "", email: "", phone: "", experience: "", expectedSalary: "", resumeUrl: "", notes: "", website: "" });
    } catch (err) {
      setError(err?.response?.data?.message || "Could not submit your application. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#FAFAFA] text-slate-900">
      {/* HERO */}
      <section className="relative overflow-hidden border-b border-white/10 bg-[#09090B] py-16 text-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 left-1/2 h-72 w-[600px] -translate-x-1/2 rounded-full bg-indigo-600/25 blur-3xl"
        />
        <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 font-mono-tech text-[11px] uppercase tracking-[0.16em] text-slate-400">
            <Link to="/" className="hover:text-white">Home</Link>
            <span>/</span>
            <span className="text-indigo-300">Careers</span>
          </div>
          <span className="mt-6 inline-flex items-center gap-2 rounded-full border border-indigo-400/30 bg-indigo-500/10 px-3 py-1 font-mono-tech text-[11px] text-indigo-300">
            <Sparkles size={13} /> We&apos;re Hiring in Dehradun &amp; Hybrid
          </span>
          <h1 className="mt-4 font-display text-4xl font-extrabold tracking-tight sm:text-5xl">
            Build high-impact software <span className="text-indigo-400">with us.</span>
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-7 text-slate-300">
            Join Digital In App Pvt. Ltd. — engineers, designers, SEO specialists, and
            growth builders shipping DineX POS, Divine Bhakti AI, and enterprise ERPs.
          </p>
        </div>
      </section>

      {/* OPEN ROLES */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-extrabold text-slate-950">
              Open Positions ({vacancies.length})
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Live openings synced directly with our HR Recruitment desk.
            </p>
          </div>
          <button
            type="button"
            onClick={() => openApply({ title: "General Application" })}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-900 hover:bg-slate-50"
          >
            <Users size={15} /> Send General Application
          </button>
        </div>

        {loading ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-500">
            Loading open roles...
          </div>
        ) : vacancies.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
            <Briefcase size={28} className="mx-auto text-indigo-500" />
            <h3 className="mt-3 font-display text-lg font-bold text-slate-950">
              No specific role listed today — we still love meeting great talent!
            </h3>
            <p className="mx-auto mt-1 max-w-md text-sm text-slate-500">
              Send us your resume link and we&apos;ll reach out as soon as a matching role opens in
              Development, UI/UX, SEO, Sales, or Marketing.
            </p>
            <button
              type="button"
              onClick={() => openApply({ title: "General Application" })}
              className="mt-5 rounded-xl bg-slate-950 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-600"
            >
              Submit Your Profile →
            </button>
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2">
            {vacancies.map((v) => (
              <div key={v._id} className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 transition hover:border-indigo-300 hover:shadow-md">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 font-mono-tech text-[10px] font-semibold text-indigo-700">
                      {v.department}
                    </span>
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-mono-tech text-[10px] font-semibold text-slate-600">
                      {v.employmentType || "Full-Time"}
                    </span>
                    <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 font-mono-tech text-[10px] font-semibold text-emerald-700">
                      {v.openings} Opening{v.openings > 1 ? "s" : ""}
                    </span>
                  </div>
                  <h3 className="mt-3 font-display text-xl font-bold text-slate-950">{v.title}</h3>
                  <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
                    <MapPin size={13} /> {v.location || "Dehradun / Hybrid"} {v.salaryRange ? `· ${v.salaryRange}` : ""}
                  </p>
                  {v.description && (
                    <p className="mt-3 text-sm leading-6 text-slate-600">{v.description}</p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => openApply(v)}
                  className="mt-5 inline-flex w-fit items-center gap-1.5 rounded-xl bg-slate-950 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-indigo-600"
                >
                  Apply Now →
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* APPLY MODAL */}
      {applyFor && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
            <div className="mb-4 flex items-start justify-between">
              <div>
                <p className="font-mono-tech text-[10px] uppercase tracking-wider text-indigo-600">Apply Online</p>
                <h3 className="font-display text-xl font-bold text-slate-950">{applyFor.title}</h3>
              </div>
              <button type="button" onClick={() => setApplyFor(null)} className="rounded-lg p-1 text-slate-400 hover:bg-slate-100">
                <X size={18} />
              </button>
            </div>

            {submittedMsg ? (
              <div className="py-6 text-center">
                <CheckCircle2 size={36} className="mx-auto text-emerald-600" />
                <p className="mt-3 font-display text-lg font-bold text-slate-950">{submittedMsg}</p>
                <p className="mt-1 text-xs text-slate-500">Confirmation sent from digitalinapp511@gmail.com.</p>
                <button type="button" onClick={() => setApplyFor(null)} className="mt-5 rounded-xl bg-slate-950 px-5 py-2.5 text-sm font-semibold text-white">
                  Close
                </button>
              </div>
            ) : (
              <form onSubmit={submitApplication} className="space-y-4">
                <input type="text" name="website" tabIndex={-1} autoComplete="off" value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} className="hidden" aria-hidden="true" />
                {error && <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs text-rose-700">{error}</div>}
                <div className="grid gap-3 sm:grid-cols-2">
                  <div><label className={labelCls}>Full Name *</label><input required className={inputCls} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
                  <div><label className={labelCls}>Email *</label><input required type="email" className={inputCls} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
                  <div><label className={labelCls}>Phone *</label><input required className={inputCls} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
                  <div><label className={labelCls}>Experience</label><input className={inputCls} placeholder="e.g., 2 years React" value={form.experience} onChange={(e) => setForm({ ...form, experience: e.target.value })} /></div>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div><label className={labelCls}>Expected Salary (₹/mo)</label><input type="number" className={inputCls} value={form.expectedSalary} onChange={(e) => setForm({ ...form, expectedSalary: e.target.value })} /></div>
                  <div><label className={labelCls}>Resume / Portfolio URL</label><input type="url" className={inputCls} placeholder="https://drive.google.com/..." value={form.resumeUrl} onChange={(e) => setForm({ ...form, resumeUrl: e.target.value })} /></div>
                </div>
                <div><label className={labelCls}>Why Digital In App? (optional)</label><textarea rows={3} className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm outline-none focus:border-indigo-500 focus:bg-white" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></div>
                <button type="submit" disabled={busy} className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-slate-950 py-3 text-sm font-semibold text-white hover:bg-indigo-600 disabled:opacity-60">
                  <Send size={15} /> {busy ? "Submitting..." : "Submit Application"}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </main>
  );
}

export default Careers;
