import { useEffect, useState } from "react";
import axios from "axios";
import {
  CheckCircle2,
  FileText,
  MessageSquare,
  Plus,
  RefreshCw,
  Save,
  Send,
  Sparkles,
  ThumbsDown,
  ThumbsUp,
  Trash2,
} from "lucide-react";
import API from "../../api/api";
import { getAuthHeaders } from "../auth";
import divaLogo from "../../assets/diva_ai_logo.jpg";

function DivaAiTraining() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState("");
  const [error, setError] = useState("");

  const [autoSyncSiteData, setAutoSyncSiteData] = useState(true);
  const [companySummary, setCompanySummary] = useState("");
  const [behaviorRules, setBehaviorRules] = useState("");
  const [qaPairs, setQaPairs] = useState([]);
  const [documents, setDocuments] = useState([]);

  const [newQa, setNewQa] = useState({ category: "General", question: "", answer: "" });
  const [newDoc, setNewDoc] = useState({ title: "", content: "" });

  const [feedback, setFeedback] = useState([]);
  const [fbStats, setFbStats] = useState({ up: 0, down: 0, unresolvedDown: 0 });

  const [testQ, setTestQ] = useState("");
  const [testBusy, setTestBusy] = useState(false);
  const [testReply, setTestReply] = useState("");

  const flash = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3500);
  };

  const loadTraining = async () => {
    if (!API) return setLoading(false);
    setLoading(true);
    setError("");
    try {
      const res = await axios.get(`${API}/ai/training`, { headers: getAuthHeaders() });
      const d = res.data?.data || {};
      setAutoSyncSiteData(Boolean(d.autoSyncSiteData ?? true));
      setCompanySummary(d.companySummary || "");
      setBehaviorRules(d.behaviorRules || "");
      setQaPairs(Array.isArray(d.qaPairs) ? d.qaPairs : []);
      setDocuments(Array.isArray(d.documents) ? d.documents : []);
      const fbRes = await axios.get(`${API}/ai/feedback`, { headers: getAuthHeaders() }).catch(() => null);
      if (fbRes?.data?.success) {
        setFeedback(fbRes.data.items || []);
        setFbStats(fbRes.data.stats || { up: 0, down: 0, unresolvedDown: 0 });
      }
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to load DIVA AI training data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTraining();
  }, []);

  const saveAll = async (nextQa = qaPairs, nextDocs = documents) => {
    setSaving(true);
    setError("");
    try {
      const res = await axios.put(
        `${API}/ai/training`,
        {
          autoSyncSiteData,
          companySummary,
          behaviorRules,
          qaPairs: nextQa,
          documents: nextDocs,
        },
        { headers: getAuthHeaders() }
      );
      flash(res.data?.message || "DIVA AI updated & live!");
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to save training data.");
    } finally {
      setSaving(false);
    }
  };

  const addQa = () => {
    if (!newQa.question.trim() || !newQa.answer.trim()) return;
    const next = [...qaPairs, { ...newQa }];
    setQaPairs(next);
    setNewQa({ category: "General", question: "", answer: "" });
    saveAll(next, documents);
  };

  const deleteQa = (idx) => {
    const next = qaPairs.filter((_, i) => i !== idx);
    setQaPairs(next);
    saveAll(next, documents);
  };

  const addDoc = () => {
    if (!newDoc.title.trim() || !newDoc.content.trim()) return;
    const next = [...documents, { ...newDoc }];
    setDocuments(next);
    setNewDoc({ title: "", content: "" });
    saveAll(qaPairs, next);
  };

  const resolveFeedback = async (id) => {
    try {
      await axios.patch(`${API}/ai/feedback/${id}`, { resolved: true }, { headers: getAuthHeaders() });
      setFeedback((prev) => prev.map((f) => (f._id === id ? { ...f, resolved: true } : f)));
      setFbStats((prev) => ({ ...prev, unresolvedDown: Math.max(0, prev.unresolvedDown - 1) }));
    } catch {
      // Ignore error
    }
  };

  const deleteFeedback = async (id) => {
    try {
      await axios.delete(`${API}/ai/feedback/${id}`, { headers: getAuthHeaders() });
      setFeedback((prev) => prev.filter((f) => f._id !== id));
    } catch {
      // Ignore error
    }
  };

  const promoteFeedbackToQa = (item) => {
    setNewQa({
      category: item.mode || "General",
      question: String(item.prompt || "").slice(0, 400),
      answer: "",
    });
    window.scrollTo({ top: 300, behavior: "smooth" });
    flash("Question copied to Q&A form — type the ideal answer & click Add & Save!");
  };

  const deleteDoc = (idx) => {
    const next = documents.filter((_, i) => i !== idx);
    setDocuments(next);
    saveAll(qaPairs, next);
  };

  const runTest = async (e) => {
    e.preventDefault();
    if (!testQ.trim()) return;
    setTestBusy(true);
    setTestReply("");
    try {
      const res = await axios.post(`${API}/ai/chat`, { message: testQ.trim(), mode: "business" });
      setTestReply(res.data?.reply || "No reply.");
    } catch (err) {
      setTestReply(`Error: ${err?.response?.data?.message || "Unable to test right now."}`);
    } finally {
      setTestBusy(false);
    }
  };

  if (loading) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-500">
        Loading DIVA AI Knowledge Base...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-800 bg-[#09090B] p-6 text-white md:flex-row md:items-center">
        <div className="flex items-center gap-4">
          <img src={divaLogo} alt="DIVA AI" className="h-14 w-14 rounded-2xl object-cover ring-2 ring-indigo-400/50" />
          <div>
            <p className="font-mono-tech text-[10px] uppercase tracking-[0.2em] text-indigo-400">
              No-Code AI Knowledge Base
            </p>
            <h1 className="mt-0.5 font-display text-2xl font-extrabold">DIVA AI Training</h1>
            <p className="mt-0.5 text-xs text-slate-400">
              Save hote hi <strong className="text-white">/ai</strong> aur homepage chatbot instantly naya knowledge seekh jate hain.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={loadTraining}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.06] px-3.5 py-2 text-xs font-semibold text-white hover:bg-white/[0.12]"
          >
            <RefreshCw size={13} /> Reload
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => saveAll()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500 disabled:opacity-60"
          >
            <Save size={14} /> {saving ? "Saving..." : "Save & Train DIVA AI"}
          </button>
        </div>
      </div>

      {toast && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-semibold text-emerald-800">
          <CheckCircle2 size={15} /> {toast}
        </div>
      )}
      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700">{error}</div>
      )}

      {/* AUTO SYNC TOGGLE */}
      <label className="flex cursor-pointer items-center justify-between gap-4 rounded-2xl border border-indigo-200 bg-indigo-50/70 p-5">
        <div>
          <p className="font-display text-sm font-bold text-slate-950">Auto-Sync Live Website Data</p>
          <p className="text-xs text-slate-600">
            Automatically feed live <strong>FAQs</strong>, <strong>Open Job Vacancies (/careers)</strong>, and <strong>Recent Blogs</strong> into DIVA AI.
          </p>
        </div>
        <input
          type="checkbox"
          checked={autoSyncSiteData}
          onChange={(e) => setAutoSyncSiteData(e.target.checked)}
          className="h-5 w-5 accent-indigo-600"
        />
      </label>

      {/* CORE SUMMARY & RULES */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <label className="mb-2 block font-display text-base font-bold text-slate-950">
            1. Company Knowledge &amp; Facts
          </label>
          <p className="mb-3 text-xs text-slate-500">
            Services, real prices, offers, timings, office address, products, policies — sab plain text me likhein.
          </p>
          <textarea
            rows={7}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-sm leading-6 text-slate-900 outline-none focus:border-indigo-500 focus:bg-white"
            value={companySummary}
            onChange={(e) => setCompanySummary(e.target.value)}
          />
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <label className="mb-2 block font-display text-base font-bold text-slate-950">
            2. Behavior &amp; Tone Rules
          </label>
          <p className="mb-3 text-xs text-slate-500">
            AI ko kaisa bolna hai aur kya zaroor mention/avoid karna hai.
          </p>
          <textarea
            rows={7}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-sm leading-6 text-slate-900 outline-none focus:border-indigo-500 focus:bg-white"
            value={behaviorRules}
            onChange={(e) => setBehaviorRules(e.target.value)}
          />
        </div>
      </div>

      {/* Q&A TRAINING PAIRS */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="flex items-center gap-2">
          <MessageSquare size={18} className="text-indigo-600" />
          <h2 className="font-display text-base font-bold text-slate-950">
            3. Exact Q&amp;A Training Pairs ({qaPairs.length})
          </h2>
        </div>
        <p className="mt-1 text-xs text-slate-500">
          Jab bhi user aisa sawal pooche, DIVA AI bilkul aapka sikhaya hua jawab &amp; style use karega.
        </p>

        <div className="mt-4 grid gap-2 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:grid-cols-[120px_1fr]">
          <input
            placeholder="Category"
            className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-xs"
            value={newQa.category}
            onChange={(e) => setNewQa({ ...newQa, category: e.target.value })}
          />
          <input
            placeholder="User Question (e.g., School ERP ka price kya hai?)"
            className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-xs"
            value={newQa.question}
            onChange={(e) => setNewQa({ ...newQa, question: e.target.value })}
          />
          <textarea
            rows={2}
            placeholder="Ideal Answer (exact answer you want DIVA AI to give...)"
            className="sm:col-span-2 rounded-lg border border-slate-200 bg-white p-3 text-xs"
            value={newQa.answer}
            onChange={(e) => setNewQa({ ...newQa, answer: e.target.value })}
          />
          <div className="sm:col-span-2 flex justify-end">
            <button
              type="button"
              onClick={addQa}
              className="inline-flex items-center gap-1 rounded-lg bg-slate-950 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-600"
            >
              <Plus size={13} /> Add &amp; Save Q&amp;A
            </button>
          </div>
        </div>

        <div className="mt-4 space-y-2.5">
          {qaPairs.map((pair, idx) => (
            <div key={idx} className="flex items-start justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 text-xs">
              <div className="space-y-1">
                <span className="inline-flex rounded bg-indigo-50 px-2 py-0.5 font-mono-tech text-[10px] font-semibold text-indigo-700">
                  {pair.category || "General"}
                </span>
                <p className="font-bold text-slate-950">Q: {pair.question}</p>
                <p className="text-slate-600">A: {pair.answer}</p>
              </div>
              <button type="button" onClick={() => deleteQa(idx)} className="text-rose-500 hover:text-rose-700">
                <Trash2 size={14} />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* KNOWLEDGE DOCUMENTS / NOTES */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="flex items-center gap-2">
          <FileText size={18} className="text-emerald-600" />
          <h2 className="font-display text-base font-bold text-slate-950">
            4. Pricing Sheets / SOP Notes ({documents.length})
          </h2>
        </div>
        <div className="mt-4 space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-4">
          <input
            placeholder="Note Title (e.g., DineX POS Feature Comparison 2026)"
            className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs"
            value={newDoc.title}
            onChange={(e) => setNewDoc({ ...newDoc, title: e.target.value })}
          />
          <textarea
            rows={3}
            placeholder="Paste full text, pricing list, SOP, or FAQs..."
            className="w-full rounded-lg border border-slate-200 bg-white p-3 text-xs"
            value={newDoc.content}
            onChange={(e) => setNewDoc({ ...newDoc, content: e.target.value })}
          />
          <div className="flex justify-end">
            <button type="button" onClick={addDoc} className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-500">
              <Plus size={13} /> Add &amp; Save Note
            </button>
          </div>
        </div>
        <div className="mt-4 space-y-2">
          {documents.map((d, idx) => (
            <div key={idx} className="flex items-start justify-between gap-3 rounded-xl border border-slate-200 p-3.5 text-xs">
              <div>
                <p className="font-bold text-slate-950">{d.title}</p>
                <p className="mt-0.5 line-clamp-2 text-slate-500">{d.content}</p>
              </div>
              <button type="button" onClick={() => deleteDoc(idx)} className="text-rose-500">
                <Trash2 size={14} />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* USER FEEDBACK QUEUE (THUMBS UP / DOWN) */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ThumbsDown size={18} className="text-rose-600" />
            <h2 className="font-display text-base font-bold text-slate-950">
              5. User Feedback &amp; Training Queue
            </h2>
          </div>
          <div className="flex items-center gap-3 text-xs font-semibold">
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-emerald-700">
              <ThumbsUp size={12} /> {fbStats.up} Helpful
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-1 text-rose-700">
              <ThumbsDown size={12} /> {fbStats.unresolvedDown} Needs Training
            </span>
          </div>
        </div>
        {feedback.length === 0 ? (
          <p className="mt-3 text-xs text-slate-500">
            Users jab DIVA AI replies par 👍 ya 👎 dabayenge, wo yahan training queue me dikhenge.
          </p>
        ) : (
          <div className="mt-4 space-y-2.5">
            {feedback.slice(0, 20).map((f) => (
              <div
                key={f._id}
                className={`rounded-xl border p-3.5 text-xs ${
                  f.rating === "down" && !f.resolved
                    ? "border-rose-200 bg-rose-50/40"
                    : "border-slate-200 bg-slate-50/60"
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`font-bold ${f.rating === "up" ? "text-emerald-700" : "text-rose-700"}`}>
                        {f.rating === "up" ? "👍 Helpful" : "👎 Needs Fix"}
                      </span>
                      <span className="rounded bg-slate-200 px-1.5 py-0.5 font-mono-tech text-[10px] text-slate-700">
                        {f.mode}
                      </span>
                      <span className="font-mono-tech text-[10px] text-slate-500">{f.model}</span>
                      {f.resolved && (
                        <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                          Resolved
                        </span>
                      )}
                    </div>
                    <p className="mt-1.5 font-semibold text-slate-900">Q: {f.prompt}</p>
                    <p className="mt-0.5 line-clamp-2 text-slate-600">A: {f.reply}</p>
                  </div>
                  <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                    {f.rating === "down" && (
                      <button
                        type="button"
                        onClick={() => promoteFeedbackToQa(f)}
                        className="rounded-lg bg-indigo-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-indigo-500"
                      >
                        + Train as Q&amp;A
                      </button>
                    )}
                    {f.rating === "down" && !f.resolved && (
                      <button
                        type="button"
                        onClick={() => resolveFeedback(f._id)}
                        className="rounded-lg border border-emerald-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-emerald-700 hover:bg-emerald-50"
                      >
                        Mark Done
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => deleteFeedback(f._id)}
                      className="rounded-lg p-1 text-rose-500 hover:bg-rose-50"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* LIVE SANDBOX TESTER */}
      <form onSubmit={runTest} className="rounded-2xl border border-slate-800 bg-[#09090B] p-6 text-white">
        <div className="flex items-center gap-2">
          <Sparkles size={16} className="text-cyan-400" />
          <h2 className="font-display text-base font-bold">Live Training Test Sandbox</h2>
        </div>
        <p className="mt-1 text-xs text-slate-400">
          Save karne ke baad yahan ek sawal poochh kar check karein ki DIVA AI naya knowledge use kar raha hai ya nahi.
        </p>
        <div className="mt-4 flex flex-col gap-2 sm:flex-row">
          <input
            className="h-11 flex-1 rounded-xl border border-white/15 bg-black/40 px-4 text-sm text-white outline-none focus:border-indigo-400"
            placeholder="e.g., DineX POS aur website ka price kya hai?"
            value={testQ}
            onChange={(e) => setTestQ(e.target.value)}
          />
          <button
            type="submit"
            disabled={testBusy || !testQ.trim()}
            className="inline-flex h-11 items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-5 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-50"
          >
            <Send size={14} /> {testBusy ? "Testing..." : "Test AI"}
          </button>
        </div>
        {testReply && (
          <div className="mt-4 whitespace-pre-wrap rounded-xl border border-white/10 bg-white/[0.05] p-4 text-sm leading-6 text-slate-200">
            {testReply}
          </div>
        )}
      </form>
    </div>
  );
}

export default DivaAiTraining;
