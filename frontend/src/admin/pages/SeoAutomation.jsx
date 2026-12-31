import { useEffect, useState } from "react";
import axios from "axios";
import {
  CheckCircle2,
  ExternalLink,
  Mail,
  MapPin,
  Play,
  RefreshCw,
  Save,
  TrendingUp,
  XCircle,
} from "lucide-react";
import API from "../../api/api";
import { getAuthHeaders } from "../auth";

export default function SeoAutomation() {
  const [config, setConfig] = useState(null);
  const [reports, setReports] = useState([]);
  const [selectedId, setSelectedId] = useState("");
  const [loading, setLoading] = useState(true);
  const [running, setRunning] = useState(false);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState("");
  const [error, setError] = useState("");
  const [citiesText, setCitiesText] = useState("");
  const [keywordsText, setKeywordsText] = useState("");
  const [publishBlogNow, setPublishBlogNow] = useState(false);

  const flash = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 4000);
  };

  const loadOverview = async () => {
    if (!API) return setLoading(false);
    setLoading(true);
    setError("");
    try {
      const res = await axios.get(`${API}/seo-automation/overview`, { headers: getAuthHeaders() });
      const cfg = res.data?.config;
      const list = res.data?.reports || [];
      setConfig(cfg);
      setCitiesText((cfg?.targetCities || []).join(", "));
      setKeywordsText((cfg?.targetKeywords || []).join("\n"));
      setReports(list);
      if (list.length && !selectedId) setSelectedId(list[0]._id);
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to load SEO Automation.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOverview();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const saveConfig = async () => {
    if (!config) return;
    setSaving(true);
    setError("");
    try {
      const payload = {
        weeklyEnabled: config.weeklyEnabled,
        autoPublishBlog: config.autoPublishBlog,
        reportEmail: config.reportEmail,
        targetCities: citiesText.split(",").map((s) => s.trim()).filter(Boolean),
        targetKeywords: keywordsText.split("\n").map((s) => s.trim()).filter(Boolean),
      };
      const res = await axios.put(`${API}/seo-automation/config`, payload, { headers: getAuthHeaders() });
      setConfig(res.data.config);
      flash("SEO Automation settings saved!");
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to save settings.");
    } finally {
      setSaving(false);
    }
  };

  const runNow = async () => {
    setRunning(true);
    setError("");
    try {
      const res = await axios.post(
        `${API}/seo-automation/run`,
        { sendEmail: true, autoPublishBlog: publishBlogNow },
        { headers: getAuthHeaders() }
      );
      const rep = res.data?.report;
      if (rep) {
        setReports((prev) => [rep, ...prev]);
        setSelectedId(rep._id);
        flash(
          `Full SEO + Competitor Report ready (${rep.score}/100)${rep.emailSent ? ` & emailed to ${rep.emailedTo}!` : "!"}`
        );
      }
      loadOverview();
    } catch (err) {
      setError(err?.response?.data?.message || "SEO scan failed. Please retry.");
    } finally {
      setRunning(false);
    }
  };

  const resendEmail = async (reportId) => {
    try {
      const res = await axios.post(
        `${API}/seo-automation/reports/${reportId}/send-email`,
        {},
        { headers: getAuthHeaders() }
      );
      flash(`Report emailed to ${res.data.emailedTo}!`);
      setReports((prev) => prev.map((r) => (r._id === reportId ? { ...r, emailSent: true } : r)));
    } catch (err) {
      alert(err?.response?.data?.message || "Email send failed.");
    }
  };

  const activeReport = reports.find((r) => r._id === selectedId) || reports[0] || null;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-800 bg-[#09090B] p-6 text-white lg:flex-row lg:items-center">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/20 px-3 py-1 font-mono-tech text-[10px] font-semibold uppercase tracking-wider text-indigo-300">
            <TrendingUp size={12} /> Weekly SEO &amp; Competitor Automation
          </span>
          <h1 className="mt-2 font-display text-2xl font-extrabold">
            Noida NCR &amp; Uttarakhand SEO Engine
          </h1>
          <p className="mt-1 text-xs text-slate-300">
            Auto-audits digitalinapp.in, scans live Google competitors in <strong>Noida NCR, Dehradun, Haridwar, Mussoorie &amp; Rishikesh</strong>, finds keyword gaps, and emails weekly reports to <strong>{config?.reportEmail || "digitalinapp511@gmail.com"}</strong>.
          </p>
        </div>

        <div className="flex shrink-0 flex-col items-stretch gap-2 sm:items-end">
          <label className="inline-flex items-center gap-2 text-xs text-slate-300">
            <input
              type="checkbox"
              checked={publishBlogNow}
              onChange={(e) => setPublishBlogNow(e.target.checked)}
              className="accent-indigo-500"
            />
            Also auto-publish 1 competitor-gap SEO blog
          </label>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={loadOverview}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 px-3.5 py-2.5 text-xs font-semibold text-slate-200 hover:bg-white/10"
            >
              <RefreshCw size={13} /> Refresh
            </button>
            <button
              type="button"
              disabled={running}
              onClick={runNow}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-xs font-bold text-white shadow-lg hover:bg-indigo-500 disabled:opacity-50"
            >
              <Play size={13} /> {running ? "Scanning Competitors & Emailing..." : "Run Full SEO Audit & Email Report"}
            </button>
          </div>
        </div>
      </div>

      {toast && <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800">{toast}</div>}
      {error && <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</div>}

      {/* AUTOMATION SETTINGS */}
      {config && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-base font-bold text-slate-950">Weekly Automation Settings</h2>
              <p className="text-xs text-slate-500">
                Last Run: {config.lastRunAt ? new Date(config.lastRunAt).toLocaleString("en-IN") : "Never"} · Next Auto-Run: {config.weeklyEnabled && config.nextRunAt ? new Date(config.nextRunAt).toLocaleString("en-IN") : "Paused"}
              </p>
            </div>
            <button
              type="button"
              disabled={saving}
              onClick={saveConfig}
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-950 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-600 disabled:opacity-50"
            >
              <Save size={13} /> {saving ? "Saving..." : "Save Settings"}
            </button>
          </div>

          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Weekly Report Email</label>
              <input
                type="email"
                value={config.reportEmail || ""}
                onChange={(e) => setConfig({ ...config, reportEmail: e.target.value })}
                className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm"
              />
              <div className="mt-3 space-y-2 text-xs">
                <label className="flex items-center gap-2 font-medium text-slate-700">
                  <input
                    type="checkbox"
                    checked={Boolean(config.weeklyEnabled)}
                    onChange={(e) => setConfig({ ...config, weeklyEnabled: e.target.checked })}
                    className="accent-indigo-600"
                  />
                  Enable Automatic Weekly Report Email (every 7 days)
                </label>
                <label className="flex items-center gap-2 font-medium text-slate-700">
                  <input
                    type="checkbox"
                    checked={Boolean(config.autoPublishBlog)}
                    onChange={(e) => setConfig({ ...config, autoPublishBlog: e.target.checked })}
                    className="accent-indigo-600"
                  />
                  Auto-publish 1 SEO/GEO blog weekly on top competitor keyword gap
                </label>
              </div>
            </div>
            <div className="space-y-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Target Cities (comma-separated)</label>
                <input
                  value={citiesText}
                  onChange={(e) => setCitiesText(e.target.value)}
                  className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Priority Target Keywords (one per line)</label>
                <textarea
                  rows={4}
                  value={keywordsText}
                  onChange={(e) => setKeywordsText(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* REPORTS VIEWER */}
      {loading ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
          Loading SEO reports...
        </div>
      ) : !activeReport ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
          <p className="font-display text-lg font-bold text-slate-950">No SEO Reports Yet</p>
          <p className="mt-1 text-sm text-slate-500">
            Click <strong>Run Full SEO Audit &amp; Email Report</strong> above to generate your first Noida NCR &amp; Uttarakhand competitor report!
          </p>
        </div>
      ) : (
        <div className="grid gap-5 lg:grid-cols-12">
          <div className="space-y-2 lg:col-span-3">
            <p className="font-mono-tech text-[10px] font-bold uppercase tracking-wider text-slate-500">Report History ({reports.length})</p>
            {reports.map((r) => (
              <button
                key={r._id}
                type="button"
                onClick={() => setSelectedId(r._id)}
                className={`w-full rounded-xl border p-3.5 text-left text-xs transition ${
                  activeReport._id === r._id ? "border-indigo-500 bg-indigo-50" : "border-slate-200 bg-white hover:border-slate-300"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-display text-base font-extrabold text-slate-950">{r.score}/100</span>
                  <span className="rounded-full bg-slate-100 px-2 py-0.5 font-mono-tech text-[9px] uppercase text-slate-600">{r.trigger}</span>
                </div>
                <p className="mt-1 text-[10px] text-slate-500">{new Date(r.createdAt).toLocaleString("en-IN")}</p>
                {r.emailSent && <p className="mt-0.5 text-[10px] font-semibold text-emerald-600">✓ Emailed</p>}
              </button>
            ))}
          </div>

          <div className="space-y-5 lg:col-span-9">
            <div className="rounded-2xl border border-slate-200 bg-white p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-mono-tech text-[10px] uppercase text-indigo-600">
                    {new Date(activeReport.createdAt).toLocaleString("en-IN")} · {activeReport.trigger}
                  </p>
                  <h2 className="mt-1 font-display text-xl font-extrabold text-slate-950">
                    SEO Score: {activeReport.score}/100
                  </h2>
                  <p className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
                    <MapPin size={12} /> {(activeReport.targetCities || []).join(" · ")}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => resendEmail(activeReport._id)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-slate-950 px-3.5 py-2 text-xs font-bold text-white hover:bg-indigo-600"
                >
                  <Mail size={13} /> Send to Email
                </button>
              </div>
              <p className="mt-4 rounded-xl bg-slate-50 p-4 text-sm leading-6 text-slate-700">
                {activeReport.executiveSummary}
              </p>

              {activeReport.autoPublishedBlogSlug && (
                <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-900">
                  <strong>Auto-Published SEO Blog:</strong>{" "}
                  <a href={`/blog/${activeReport.autoPublishedBlogSlug}`} target="_blank" rel="noreferrer" className="font-bold underline">
                    {activeReport.autoPublishedBlogTitle || activeReport.autoPublishedBlogSlug}
                  </a>
                </div>
              )}

              {/* Technical Audit */}
              <h3 className="mt-6 font-display text-sm font-bold text-slate-950">Technical &amp; AI SEO Audit</h3>
              <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
                {(activeReport.siteAudit || []).map((a) => (
                  <div key={a.label} className={`flex items-start gap-2 rounded-xl border p-3 text-xs ${a.ok ? "border-emerald-200 bg-emerald-50/40" : "border-rose-200 bg-rose-50/40"}`}>
                    {a.ok ? <CheckCircle2 size={15} className="mt-0.5 shrink-0 text-emerald-600" /> : <XCircle size={15} className="mt-0.5 shrink-0 text-rose-600" />}
                    <div>
                      <p className="font-bold text-slate-900">{a.label}</p>
                      <p className="text-slate-600">{a.detail}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Competitor Intelligence */}
              {(activeReport.competitors || []).length > 0 && (
                <>
                  <h3 className="mt-6 font-display text-sm font-bold text-slate-950">Live Competitor Intelligence (Google Search)</h3>
                  <div className="mt-2.5 grid gap-3 md:grid-cols-2">
                    {activeReport.competitors.map((c, i) => (
                      <div key={i} className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs">
                        <div className="flex items-center justify-between gap-2">
                          <p className="font-display text-sm font-bold text-slate-950">{c.name}</p>
                          <span className="rounded-full bg-indigo-100 px-2 py-0.5 font-mono-tech text-[10px] font-semibold text-indigo-700">{c.city}</span>
                        </div>
                        <p className="mt-1.5 text-slate-700"><strong>Strength:</strong> {c.strength}</p>
                        <p className="mt-1 text-emerald-700"><strong>How to Beat:</strong> {c.howToBeat}</p>
                      </div>
                    ))}
                  </div>
                </>
              )}

              {/* Keyword Gaps */}
              {(activeReport.keywordGaps || []).length > 0 && (
                <>
                  <h3 className="mt-6 font-display text-sm font-bold text-slate-950">Keyword Gaps to Target Next</h3>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {activeReport.keywordGaps.map((kw, i) => (
                      <span key={i} className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-indigo-200">
                        {kw}
                      </span>
                    ))}
                  </div>
                </>
              )}

              {/* Action Plan */}
              {(activeReport.actionPlan || []).length > 0 && (
                <>
                  <h3 className="mt-6 font-display text-sm font-bold text-slate-950">7-Day Priority Action Plan</h3>
                  <ol className="mt-2 list-decimal space-y-1.5 pl-5 text-xs leading-5 text-slate-700">
                    {activeReport.actionPlan.map((step, i) => (
                      <li key={i}>{step}</li>
                    ))}
                  </ol>
                </>
              )}

              {/* Grounded Sources */}
              {(activeReport.sources || []).length > 0 && (
                <div className="mt-5 flex flex-wrap gap-2 border-t border-slate-100 pt-4">
                  {activeReport.sources.map((s, i) => (
                    <a
                      key={i}
                      href={s.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[10px] font-semibold text-indigo-600 hover:bg-indigo-50"
                    >
                      <ExternalLink size={10} /> {s.title?.slice(0, 38)}
                    </a>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
