import { useEffect, useState } from "react";
import axios from "axios";
import {
  BarChart3,
  Calendar,
  Eye,
  MessageSquare,
  Phone,
  RefreshCw,
  Users,
} from "lucide-react";
import API from "../../api/api";
import { getAuthHeaders } from "../auth";

function Analytics() {
  const [days, setDays] = useState(30);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = async (windowDays = days) => {
    if (!API) {
      setLoading(false);
      setError("Backend API is not connected.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const res = await axios.get(`${API}/analytics/summary?days=${windowDays}`, {
        headers: getAuthHeaders(),
      });
      setData(res.data);
    } catch (err) {
      setError(err?.response?.data?.message || "Unable to load analytics.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load(days);
  }, [days]);

  const totals = data?.totals || {};
  const topPages = data?.topPages || [];
  const maxViews = Math.max(1, ...topPages.map((p) => p.views));

  const kpis = [
    { label: "Page Views", value: totals.pageViews ?? 0, icon: Eye, color: "text-indigo-600 bg-indigo-50" },
    { label: "Total Leads", value: totals.totalLeads ?? 0, icon: Users, color: "text-emerald-600 bg-emerald-50" },
    { label: "New Leads", value: totals.newLeads ?? 0, icon: BarChart3, color: "text-amber-600 bg-amber-50" },
    { label: "WhatsApp Clicks", value: totals.whatsappClicks ?? 0, icon: MessageSquare, color: "text-green-600 bg-green-50" },
    { label: "Book a Call Clicks", value: totals.bookCallClicks ?? 0, icon: Calendar, color: "text-sky-600 bg-sky-50" },
    { label: "Phone Clicks", value: totals.phoneClicks ?? 0, icon: Phone, color: "text-purple-600 bg-purple-50" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 md:flex-row md:items-center">
        <div>
          <h1 className="font-display text-2xl font-extrabold tracking-tight text-slate-950">
            Analytics &amp; Conversions
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            First-party, cookie-free tracking of page views, WhatsApp, Book a Call &amp; leads.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {[7, 30, 90].map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => setDays(d)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                days === d
                  ? "bg-slate-950 text-white"
                  : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
              }`}
            >
              {d}d
            </button>
          ))}
          <button
            type="button"
            onClick={() => load(days)}
            className="rounded-lg border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-50"
            title="Refresh"
          >
            <RefreshCw size={14} />
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {kpis.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.label}
              className="rounded-2xl border border-slate-200 bg-white p-6"
            >
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold text-slate-500">{item.label}</p>
                <span className={`flex h-9 w-9 items-center justify-center rounded-xl ${item.color}`}>
                  <Icon size={17} />
                </span>
              </div>
              <p className="mt-3 font-display text-3xl font-extrabold text-slate-950">
                {loading ? "—" : item.value.toLocaleString()}
              </p>
            </div>
          );
        })}
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="font-display text-lg font-bold text-slate-950">
          Top Visited Pages (Last {days} days)
        </h2>
        {loading ? (
          <p className="mt-6 text-sm text-slate-500">Loading chart...</p>
        ) : topPages.length === 0 ? (
          <p className="mt-6 text-sm text-slate-500">
            No page views recorded yet. Real visitor traffic will populate this list automatically.
          </p>
        ) : (
          <div className="mt-5 space-y-3">
            {topPages.map((p) => {
              const pct = Math.max(6, Math.round((p.views / maxViews) * 100));
              return (
                <div key={p.path}>
                  <div className="mb-1 flex items-center justify-between text-xs font-semibold">
                    <span className="font-mono-tech text-slate-800">{p.path}</span>
                    <span className="text-slate-500">{p.views} views</span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-indigo-600 transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default Analytics;
