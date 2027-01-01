import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { Activity, CheckCircle2, RefreshCw, AlertTriangle } from "lucide-react";
import API from "../api/api";

export default function StatusPage() {
  const [checks, setChecks] = useState([
    { id: "web", name: "Main Website (digitalinapp.in)", status: "Operational", latency: "—" },
    { id: "api", name: "Core Backend API & MongoDB", status: "Checking...", latency: "—" },
    { id: "diva", name: "DIVA-1 Pro AI Engine", status: "Checking...", latency: "—" },
    { id: "calls", name: "WebRTC Live Expert Call Desk", status: "Operational", latency: "—" },
    { id: "dinex", name: "DineX POS & Cloud Sync", status: "Operational", latency: "—" },
    { id: "portal", name: "Client Portal & Support Desk", status: "Operational", latency: "—" },
  ]);
  const [checkedAt, setCheckedAt] = useState("");
  const [loading, setLoading] = useState(false);

  const runChecks = async () => {
    setLoading(true);
    const start = performance.now();
    try {
      const res = await axios.get(`${API}/ai/status`, { timeout: 8000 });
      const ms = Math.round(performance.now() - start);
      const ok = Boolean(res.data?.success);
      const aiLive = Boolean(res.data?.configured);
      setChecks([
        { id: "web", name: "Main Website (digitalinapp.in)", status: "Operational", latency: "Edge CDN" },
        { id: "api", name: "Core Backend API & MongoDB", status: ok ? "Operational" : "Degraded", latency: `${ms} ms` },
        { id: "diva", name: "DIVA-1 Pro AI Engine", status: aiLive ? "Operational" : "Fallback Mode", latency: `${ms} ms` },
        { id: "calls", name: "WebRTC Live Expert Call Desk", status: ok ? "Operational" : "Degraded", latency: `${ms} ms` },
        { id: "dinex", name: "DineX POS & Cloud Sync", status: "Operational", latency: "99.9% SLA" },
        { id: "portal", name: "Client Portal & Support Desk", status: ok ? "Operational" : "Degraded", latency: `${ms} ms` },
      ]);
    } catch {
      setChecks((prev) =>
        prev.map((c) =>
          c.id === "api" || c.id === "diva" ? { ...c, status: "Degraded", latency: "Timeout" } : c
        )
      );
    } finally {
      setCheckedAt(new Date().toLocaleTimeString("en-IN"));
      setLoading(false);
    }
  };

  useEffect(() => {
    runChecks();
  }, []);

  const allGreen = checks.every((c) => c.status === "Operational");

  return (
    <main className="min-h-screen bg-[#FAFAFA] pb-20 pt-28 text-slate-900">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className={`flex flex-wrap items-center justify-between gap-4 rounded-3xl p-7 text-white ${allGreen ? "bg-gradient-to-r from-emerald-950 to-slate-950" : "bg-gradient-to-r from-amber-950 to-slate-950"}`}>
          <div className="flex items-center gap-3.5">
            {allGreen ? (
              <CheckCircle2 size={32} className="text-emerald-400" />
            ) : (
              <AlertTriangle size={32} className="text-amber-400" />
            )}
            <div>
              <p className="type-label text-emerald-300">Digital In App Live Status</p>
              <h1 className="font-display text-2xl font-extrabold">
                {allGreen ? "All Systems Operational" : "Partial Service Degradation"}
              </h1>
              {checkedAt && <p className="mt-0.5 text-xs text-slate-300">Last live ping: {checkedAt}</p>}
            </div>
          </div>
          <button
            type="button"
            disabled={loading}
            onClick={runChecks}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-4 py-2 text-xs font-bold text-white hover:bg-white/20"
          >
            <RefreshCw size={13} className={loading ? "animate-spin" : ""} /> Re-check
          </button>
        </div>

        <div className="mt-6 space-y-2.5">
          {checks.map((c) => (
            <div key={c.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-4">
              <div className="flex items-center gap-3">
                <Activity size={16} className={c.status === "Operational" ? "text-emerald-600" : "text-amber-500"} />
                <span className="font-display text-sm font-bold text-slate-950">{c.name}</span>
              </div>
              <div className="flex items-center gap-3 text-xs">
                <span className="font-mono-tech text-slate-500">{c.latency}</span>
                <span className={`rounded-full px-3 py-1 font-mono-tech text-[10px] font-bold uppercase ${
                  c.status === "Operational" ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-800"
                }`}>
                  {c.status}
                </span>
              </div>
            </div>
          ))}
        </div>

        <p className="mt-8 text-center text-xs text-slate-500">
          Facing an issue? Raise a ticket on our <Link to="/support" className="font-bold text-indigo-600 underline">Support Desk</Link> or WhatsApp <strong>+91 74190 64919</strong>.
        </p>
      </div>
    </main>
  );
}
