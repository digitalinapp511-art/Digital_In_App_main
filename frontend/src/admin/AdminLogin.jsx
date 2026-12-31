import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, Eye, EyeOff, Lock, Mail, ShieldCheck } from "lucide-react";
import axios from "axios";
import API from "../api/api";
import { setAdminSession } from "./auth";
import logoImg from "../assets/logo.png";

function AdminLogin() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");

    const email = formData.email.trim().toLowerCase();
    const password = formData.password;

    if (!email || !password) {
      return setError("Please enter both email and password.");
    }

    if (!API) {
      return setError(
        "Secure authentication backend is not connected. Configure VITE_API_URL to sign in."
      );
    }

    setLoading(true);
    try {
      const res = await axios.post(`${API}/login`, { email, password });
      const user = res.data?.user || res.data?.findLoginUser;
      const token = res.data?.token;
      const expiresAt = res.data?.expiresAt;

      if (!token || !user) {
        return setError("Invalid authentication response from server.");
      }

      if (user.status !== "approval" || user.role !== "admin") {
        return setError("Access denied. Approved admin account required.");
      }

      setAdminSession({ token, expiresAt, user });
      navigate("/admin", { replace: true });
    } catch (err) {
      const status = err?.response?.status;
      if (status === 429) {
        setError(
          err?.response?.data?.message ||
            "Too many failed attempts. Please wait 15 minutes and try again."
        );
      } else {
        setError(err?.response?.data?.message || "Invalid email or password.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#09090B] px-4">
      <div className="pointer-events-none absolute inset-0 bg-tech-grid-dark opacity-70" />
      <div className="pointer-events-none absolute left-1/3 top-0 h-96 w-96 rounded-full bg-indigo-600/20 blur-[140px]" />

      <div className="relative w-full max-w-md rounded-2xl border border-white/10 bg-[#111115] p-7 shadow-2xl sm:p-9">
        <div className="mb-8 text-center">
          <img
            src={logoImg}
            alt="Digital In App"
            className="mx-auto mb-4 h-12 w-12 rounded-xl bg-white p-1 object-contain"
          />
          <h1 className="font-display text-2xl font-extrabold tracking-tight text-white">
            Admin CMS Login
          </h1>
          <p className="mt-1.5 text-sm text-slate-400">
            Protected sign-in for Digital In App administrators.
          </p>
        </div>

        <form onSubmit={handleLogin} autoComplete="off" className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-300">
              Admin Email
            </label>
            <div className="flex items-center gap-2.5 rounded-lg border border-white/10 bg-white/[0.04] px-3.5 py-2.5 text-white focus-within:border-indigo-400">
              <Mail size={16} className="text-slate-400" />
              <input
                type="email"
                name="email"
                autoComplete="username"
                value={formData.email}
                onChange={handleChange}
                placeholder="admin@digitalinapp.in"
                className="w-full bg-transparent text-sm outline-none placeholder:text-slate-500"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-300">
              Password
            </label>
            <div className="flex items-center gap-2.5 rounded-lg border border-white/10 bg-white/[0.04] px-3.5 py-2.5 text-white focus-within:border-indigo-400">
              <Lock size={16} className="text-slate-400" />
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                autoComplete="current-password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Enter strong password"
                className="w-full bg-transparent text-sm outline-none placeholder:text-slate-500"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="text-slate-400 transition hover:text-white"
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          {error && (
            <p className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs font-medium text-rose-200">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-white px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-indigo-100 disabled:opacity-60"
          >
            {loading ? "Verifying..." : "Sign in Securely"}
            <ArrowRight size={15} />
          </button>
        </form>

        <div className="mt-6 flex items-center justify-center gap-2 border-t border-white/10 pt-5 text-[11px] text-slate-500">
          <ShieldCheck size={14} className="text-emerald-400" />
          <span>Signed JWT · Rate-Limited · Auto Idle Logout</span>
        </div>
      </div>
    </section>
  );
}

export default AdminLogin;
