import { useState } from "react";
import axios from "axios";
import { CheckCircle2, Globe, Sparkles } from "lucide-react";
import API from "../../api/api";
import { getAuthHeaders } from "../auth";

export default function AiBlogDrafter() {
  const [topic, setTopic] = useState("");
  const [keyword, setKeyword] = useState("");
  const [category, setCategory] = useState("SEO");
  const [busy, setBusy] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [error, setError] = useState("");
  const [draft, setDraft] = useState(null);
  const [publishedSlug, setPublishedSlug] = useState("");

  const generateDraft = async (e) => {
    e.preventDefault();
    if (!topic.trim()) return;
    setBusy(true);
    setError("");
    setDraft(null);
    setPublishedSlug("");
    try {
      const res = await axios.post(
        `${API}/ai/blog-draft`,
        { topic: topic.trim(), keyword: keyword.trim() || topic.trim(), category, publish: false },
        { headers: getAuthHeaders() }
      );
      setDraft(res.data?.draft || null);
    } catch (err) {
      setError(err?.response?.data?.message || "Could not draft blog.");
    } finally {
      setBusy(false);
    }
  };

  const publishLive = async () => {
    if (!topic.trim() && !draft) return;
    setPublishing(true);
    setError("");
    try {
      const res = await axios.post(
        `${API}/ai/blog-draft`,
        { topic: draft?.title || topic.trim(), keyword: keyword.trim() || topic.trim(), category, publish: true },
        { headers: getAuthHeaders() }
      );
      setPublishedSlug(res.data?.draft?.slug || res.data?.blog?.slug || "");
    } catch (err) {
      setError(err?.response?.data?.message || "Could not publish blog.");
    } finally {
      setPublishing(false);
    }
  };

  return (
    <div className="mb-6 rounded-2xl border border-indigo-200 bg-gradient-to-br from-[#09090B] to-[#11132A] p-6 text-white shadow-lg">
      <div className="flex items-center gap-2">
        <Sparkles size={18} className="text-indigo-400" />
        <h2 className="font-display text-lg font-extrabold">Weekly AI Blog Auto-Drafter (DIVA-1 Pro)</h2>
      </div>
      <p className="mt-1 text-xs text-slate-300">
        Topic &amp; target keyword dalo — DIVA AI 1,000-word SEO + AI-Search (GEO) blog, meta description, tags &amp; FAQs draft karke seedha live `/blog` par publish kar dega!
      </p>

      <form onSubmit={generateDraft} className="mt-4 grid gap-3 md:grid-cols-12">
        <input
          required
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          placeholder="Blog topic (e.g. Best ERP Software for Restaurants in Dehradun 2026)"
          className="h-11 rounded-xl border border-white/15 bg-black/40 px-3.5 text-sm text-white outline-none focus:border-indigo-400 md:col-span-5"
        />
        <input
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          placeholder="Target SEO keyword"
          className="h-11 rounded-xl border border-white/15 bg-black/40 px-3.5 text-sm text-white outline-none focus:border-indigo-400 md:col-span-3"
        />
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="h-11 rounded-xl border border-white/15 bg-black/40 px-3 text-sm text-white outline-none focus:border-indigo-400 md:col-span-2"
        >
          {["SEO", "AI", "WEB DEVELOPMENT", "MOBILE APP", "ERP", "Digital Services"].map((c) => (
            <option key={c} value={c} className="bg-[#09090B]">{c}</option>
          ))}
        </select>
        <button
          type="submit"
          disabled={busy}
          className="inline-flex h-11 items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-4 text-xs font-bold text-white hover:bg-indigo-500 disabled:opacity-50 md:col-span-2"
        >
          <Sparkles size={14} /> {busy ? "Drafting..." : "Draft Blog"}
        </button>
      </form>

      {error && <p className="mt-3 rounded-lg bg-rose-500/20 px-3 py-2 text-xs text-rose-200">{error}</p>}

      {publishedSlug && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/15 px-4 py-3 text-xs text-emerald-100">
          <span className="inline-flex items-center gap-2 font-semibold">
            <CheckCircle2 size={15} className="text-emerald-400" /> Live published to MongoDB!
          </span>
          <a
            href={`/blog/${publishedSlug}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-bold text-white underline"
          >
            <Globe size={13} /> View /blog/{publishedSlug}
          </a>
        </div>
      )}

      {draft && !publishedSlug && (
        <div className="mt-4 space-y-3 rounded-xl border border-white/10 bg-white/[0.05] p-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="font-display text-base font-bold text-white">{draft.title}</p>
              <p className="mt-0.5 font-mono-tech text-[11px] text-indigo-300">/blog/{draft.slug} · {draft.readTime} min read</p>
              <p className="mt-1 text-xs text-slate-300">{draft.shortDescription}</p>
            </div>
            <button
              type="button"
              disabled={publishing}
              onClick={publishLive}
              className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-500 disabled:opacity-50"
            >
              {publishing ? "Publishing..." : "Publish Live to Website →"}
            </button>
          </div>
          <pre className="scrollbar-dark max-h-60 overflow-y-auto whitespace-pre-wrap rounded-lg bg-black/40 p-3 font-sans text-xs leading-5 text-slate-200">
            {draft.content}
          </pre>
        </div>
      )}
    </div>
  );
}
