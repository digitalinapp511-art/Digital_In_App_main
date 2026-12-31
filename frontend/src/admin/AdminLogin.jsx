import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Mail,
  ShieldCheck,
} from "lucide-react";
import axios from "axios";
import API from "../api/api";
import { setAdminSession } from "./auth";
import logoImg from "../assets/logo.png";

function AdminLogin() {
  const navigate = useNavigate();
  const [mode, setMode] = useState("login"); // login | forgot | reset
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    otp: "",
    newPassword: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const switchMode = (next) => {
    setMode(next);
    setError("");
    setSuccess("");
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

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

  const handleSendOtp = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    const email = formData.email.trim().toLowerCase();
    if (!email) return setError("Please enter your admin email address.");
    if (!API) return setError("Backend API is not connected.");

    setLoading(true);
    try {
      const res = await axios.post(`${API}/admin/forgot-password`, { email });
      setSuccess(
        res.data?.message ||
          "A 6-digit verification code has been sent to your email."
      );
      setMode("reset");
    } catch (err) {
      setError(
        err?.response?.data?.message || "Unable to send verification code."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    const email = formData.email.trim().toLowerCase();
    const otp = formData.otp.trim();
    const newPassword = formData.newPassword;

    if (!email || !otp || !newPassword) {
      return setError("Please fill email, 6-digit code, and new password.");
    }
    if (!API) return setError("Backend API is not connected.");

    setLoading(true);
    try {
      const res = await axios.post(`${API}/admin/reset-password`, {
        email,
        otp,
        newPassword,
      });
      setSuccess(res.data?.message || "Password reset successful. Sign in now.");
      setFormData((prev) => ({ ...prev, otp: "", newPassword: "", password: "" }));
      setMode("login");
    } catch (err) {
      setError(err?.response?.data?.message || "Unable to reset password.");
    } finally {
      setLoading(false);
    }
  };

  const pw = formData.newPassword;
  const pwRules = [
    ["10+ characters", pw.length >= 10],
    ["Uppercase & lowercase", /[A-Z]/.test(pw) && /[a-z]/.test(pw)],
    ["Number & symbol", /[0-9]/.test(pw) && /[^A-Za-z0-9]/.test(pw)],
  ];

  return (
    <section className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#09090B] px-4">
      <div className="pointer-events-none absolute inset-0 bg-tech-grid-dark opacity-70" />
      <div className="pointer-events-none absolute left-1/3 top-0 h-96 w-96 rounded-full bg-indigo-600/20 blur-[140px]" />

      <div className="relative w-full max-w-md rounded-2xl border border-white/10 bg-[#111115] p-7 shadow-2xl sm:p-9">
        <div className="mb-7 text-center">
          <img
            src={logoImg}
            alt="Digital In App"
            className="mx-auto mb-4 h-12 w-12 rounded-xl bg-white p-1 object-contain"
          />
          <h1 className="font-display text-2xl font-extrabold tracking-tight text-white">
            {mode === "login"
              ? "Admin CMS Login"
              : mode === "forgot"
              ? "Reset Admin Password"
              : "Set New Strong Password"}
          </h1>
          <p className="mt-1.5 text-sm text-slate-400">
            {mode === "login"
              ? "Protected sign-in for Digital In App administrators."
              : mode === "forgot"
              ? "We’ll send a 6-digit OTP to your verified admin Gmail."
              : "Enter the 6-digit OTP from Gmail and choose a strong password."}
          </p>
        </div>

        {/* LOGIN FORM */}
        {mode === "login" && (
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
                  placeholder="digitalinapp511@gmail.com"
                  className="w-full bg-transparent text-sm outline-none placeholder:text-slate-500"
                />
              </div>
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label className="text-xs font-semibold text-slate-300">
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => switchMode("forgot")}
                  className="text-xs font-medium text-indigo-400 hover:text-indigo-300"
                >
                  Forgot / Reset Password?
                </button>
              </div>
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

            {success && (
              <p className="flex items-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2.5 text-xs font-medium text-emerald-200">
                <CheckCircle2 size={14} className="shrink-0" />
                <span>{success}</span>
              </p>
            )}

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
        )}

        {/* FORGOT PASSWORD (SEND OTP) */}
        {mode === "forgot" && (
          <form onSubmit={handleSendOtp} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                Registered Admin Email
              </label>
              <div className="flex items-center gap-2.5 rounded-lg border border-white/10 bg-white/[0.04] px-3.5 py-2.5 text-white focus-within:border-indigo-400">
                <Mail size={16} className="text-slate-400" />
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="digitalinapp511@gmail.com"
                  className="w-full bg-transparent text-sm outline-none placeholder:text-slate-500"
                />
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
              {loading ? "Sending code..." : "Send 6-Digit OTP"}
              <ArrowRight size={15} />
            </button>

            <button
              type="button"
              onClick={() => switchMode("login")}
              className="inline-flex w-full items-center justify-center gap-1.5 text-xs font-medium text-slate-400 hover:text-white"
            >
              <ArrowLeft size={13} />
              Back to Sign In
            </button>
          </form>
        )}

        {/* RESET PASSWORD (ENTER OTP + NEW PASSWORD) */}
        {mode === "reset" && (
          <form onSubmit={handleResetPassword} autoComplete="off" className="space-y-4">
            {success && (
              <p className="flex items-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2.5 text-xs font-medium text-emerald-200">
                <CheckCircle2 size={14} className="shrink-0" />
                <span>{success}</span>
              </p>
            )}

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                6-Digit Verification Code
              </label>
              <div className="flex items-center gap-2.5 rounded-lg border border-white/10 bg-white/[0.04] px-3.5 py-2.5 text-white focus-within:border-indigo-400">
                <KeyRound size={16} className="text-slate-400" />
                <input
                  type="text"
                  name="otp"
                  maxLength={6}
                  value={formData.otp}
                  onChange={handleChange}
                  placeholder="123456"
                  className="w-full bg-transparent text-sm tracking-[0.25em] outline-none placeholder:tracking-normal placeholder:text-slate-500"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-300">
                New Strong Password
              </label>
              <div className="flex items-center gap-2.5 rounded-lg border border-white/10 bg-white/[0.04] px-3.5 py-2.5 text-white focus-within:border-indigo-400">
                <Lock size={16} className="text-slate-400" />
                <input
                  type={showPassword ? "text" : "password"}
                  name="newPassword"
                  autoComplete="new-password"
                  value={formData.newPassword}
                  onChange={handleChange}
                  placeholder="Min 10 chars, Aa1@"
                  className="w-full bg-transparent text-sm outline-none placeholder:text-slate-500"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="text-slate-400 transition hover:text-white"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              <div className="mt-2 flex flex-wrap gap-2">
                {pwRules.map(([label, ok]) => (
                  <span
                    key={label}
                    className={`rounded-md px-2 py-0.5 text-[10px] font-medium ${
                      ok
                        ? "bg-emerald-500/15 text-emerald-300"
                        : "bg-white/[0.06] text-slate-400"
                    }`}
                  >
                    {ok ? "✓" : "•"} {label}
                  </span>
                ))}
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
              {loading ? "Updating..." : "Reset Password"}
              <ArrowRight size={15} />
            </button>

            <button
              type="button"
              onClick={() => switchMode("login")}
              className="inline-flex w-full items-center justify-center gap-1.5 text-xs font-medium text-slate-400 hover:text-white"
            >
              <ArrowLeft size={13} />
              Back to Sign In
            </button>
          </form>
        )}

        <div className="mt-6 flex items-center justify-center gap-2 border-t border-white/10 pt-5 text-[11px] text-slate-500">
          <ShieldCheck size={14} className="text-emerald-400" />
          <span>Signed JWT · Email OTP Reset · Rate-Limited</span>
        </div>
      </div>
    </section>
  );
}

export default AdminLogin;
