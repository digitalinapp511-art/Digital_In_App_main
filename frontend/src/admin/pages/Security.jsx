import { useEffect, useState } from "react";
import axios from "axios";
import { CheckCircle2, History, Lock, ShieldCheck } from "lucide-react";
import API from "../../api/api";
import { getAuthHeaders } from "../auth";

function Security() {
  const [form, setForm] = useState({ currentPassword: "", newPassword: "", confirm: "" });
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState({ type: "", text: "" });
  const [logs, setLogs] = useState([]);
  const [loadingLogs, setLoadingLogs] = useState(true);

  const loadLogs = async () => {
    if (!API) {
      setLoadingLogs(false);
      return;
    }
    try {
      const res = await axios.get(`${API}/admin/audit-logs`, { headers: getAuthHeaders() });
      setLogs(res.data?.logs || []);
    } catch {
      setLogs([]);
    } finally {
      setLoadingLogs(false);
    }
  };

  useEffect(() => {
    loadLogs();
  }, []);

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setMsg({ type: "", text: "" });

    if (!form.currentPassword || !form.newPassword) {
      return setMsg({ type: "error", text: "Fill both current and new passwords." });
    }
    if (form.newPassword !== form.confirm) {
      return setMsg({ type: "error", text: "New passwords do not match." });
    }

    setSaving(true);
    try {
      const res = await axios.put(
        `${API}/admin/password`,
        {
          currentPassword: form.currentPassword,
          newPassword: form.newPassword,
        },
        { headers: getAuthHeaders() }
      );
      setMsg({ type: "success", text: res.data?.message || "Password updated!" });
      setForm({ currentPassword: "", newPassword: "", confirm: "" });
      loadLogs();
    } catch (err) {
      setMsg({
        type: "error",
        text: err?.response?.data?.message || "Failed to update password.",
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6">
        <h1 className="font-display text-2xl font-extrabold tracking-tight text-slate-950">
          Security &amp; Audit Logs
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Update your admin password and review live login &amp; CMS activity history.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[0.85fr_1.15fr]">
        {/* CHANGE PASSWORD */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <div className="mb-4 flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-950 text-white">
              <Lock size={16} />
            </span>
            <h2 className="font-display text-lg font-bold text-slate-950">
              Change Password
            </h2>
          </div>

          <form onSubmit={handlePasswordSubmit} className="space-y-3.5">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Current Password
              </label>
              <input
                type="password"
                value={form.currentPassword}
                onChange={(e) => setForm({ ...form, currentPassword: e.target.value })}
                className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm outline-none focus:border-indigo-500 focus:bg-white"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                New Strong Password
              </label>
              <input
                type="password"
                value={form.newPassword}
                onChange={(e) => setForm({ ...form, newPassword: e.target.value })}
                placeholder="Min 10 chars, Aa1@"
                className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm outline-none focus:border-indigo-500 focus:bg-white"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Confirm New Password
              </label>
              <input
                type="password"
                value={form.confirm}
                onChange={(e) => setForm({ ...form, confirm: e.target.value })}
                className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm outline-none focus:border-indigo-500 focus:bg-white"
              />
            </div>

            {msg.text && (
              <p
                className={`rounded-lg border px-3 py-2 text-xs font-medium ${
                  msg.type === "success"
                    ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                    : "border-rose-200 bg-rose-50 text-rose-700"
                }`}
              >
                {msg.text}
              </p>
            )}

            <button
              type="submit"
              disabled={saving}
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-slate-950 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-600 disabled:opacity-60"
            >
              <ShieldCheck size={15} />
              {saving ? "Updating..." : "Update Password"}
            </button>
          </form>

          <div className="mt-6 space-y-2 border-t border-slate-100 pt-4 text-xs text-slate-600">
            {[
              "HS256 signed JWT (8-hour expiry)",
              "Rate limit: 5 failed attempts / 15 min lockout",
              "Bcrypt cost factor 12 password hashing",
              "30-minute idle auto-logout",
              "Email OTP password recovery enabled",
            ].map((item) => (
              <div key={item} className="flex items-center gap-2">
                <CheckCircle2 size={14} className="shrink-0 text-emerald-600" />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>

        {/* AUDIT LOGS */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <div className="mb-4 flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <History size={16} />
            </span>
            <h2 className="font-display text-lg font-bold text-slate-950">
              Activity Audit Log
            </h2>
          </div>

          {loadingLogs ? (
            <p className="text-sm text-slate-500">Loading logs...</p>
          ) : logs.length === 0 ? (
            <p className="text-sm text-slate-500">
              No admin events logged yet. Logins, password updates, CMS saves, and lead updates will appear here.
            </p>
          ) : (
            <div className="max-h-[480px] space-y-2.5 overflow-y-auto pr-1">
              {logs.map((log) => (
                <div
                  key={log._id}
                  className="rounded-xl border border-slate-100 bg-slate-50 p-3.5 text-xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono-tech font-semibold text-indigo-700">
                      {log.action}
                    </span>
                    <span className="text-slate-400">
                      {log.createdAt ? new Date(log.createdAt).toLocaleString() : ""}
                    </span>
                  </div>
                  <p className="mt-1 text-slate-700">{log.details || "—"}</p>
                  <p className="mt-1 text-[11px] text-slate-400">
                    Actor: {log.actor} {log.ip ? `· IP: ${log.ip}` : ""}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Security;
