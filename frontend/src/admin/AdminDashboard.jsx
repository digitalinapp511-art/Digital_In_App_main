import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  BarChart3,
  BriefcaseBusiness,
  Building2,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  FileText,
  Inbox,
  LayoutDashboard,
  Lock,
  LogOut,
  Menu,
  PhoneCall,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  TrendingUp,
  Users,
  X,
} from "lucide-react";

import axios from "axios";
import API from "../api/api";
import LiveCalls from "./pages/LiveCalls";
import WebsiteControl from "./pages/WebsiteControl";
import ItErp from "./pages/ItErp";
import HrSuite from "./pages/HrSuite";
import DivaAiTraining from "./pages/DivaAiTraining";
import SeoAutomation from "./pages/SeoAutomation";
import LeadsCRM from "./pages/LeadsCRM";
import Analytics from "./pages/Analytics";
import Dashboard from "./pages/Dashboard";
import Projects from "./pages/Projects";
import Clients from "./pages/Clients";
import Team from "./pages/Team";
import Content from "./pages/Content";
import Blogs from "./pages/Blogs";
import BlogList from "./pages/BlogList";
import Security from "./pages/Security";
import AdminList from "./pages/adminList";
import { Avatar } from "./components/AdminUI";
import { clearAdminSession, getAdminSession, getAuthHeaders, IDLE_TIMEOUT_MS } from "./auth";
import logoImg from "../assets/logo.png";

const navItems = [
  { id: "site-control", icon: SlidersHorizontal, label: "Website Control" },
  { id: "live-calls", icon: PhoneCall, label: "Live Calls" },
  { id: "erp", icon: Building2, label: "IT Company ERP" },
  { id: "hr", icon: Users, label: "HR Management" },
  { id: "diva-training", icon: Sparkles, label: "DIVA AI Training" },
  { id: "seo-automation", icon: TrendingUp, label: "SEO Automation" },
  { id: "leads", icon: Inbox, label: "Leads CRM" },
  { id: "analytics", icon: BarChart3, label: "Analytics" },
  { id: "dashboard", icon: LayoutDashboard, label: "Overview" },
  { id: "content", icon: FileText, label: "Content & CMS" },
  { id: "projects", icon: BriefcaseBusiness, label: "Projects" },
  { id: "clients", icon: Users, label: "Clients" },
  { id: "team", icon: ShieldCheck, label: "Team" },
  { id: "blogs", icon: FileText, label: "New Blog" },
  { id: "blogList", icon: FileText, label: "Blog List" },
  { id: "users", icon: Users, label: "Admin List" },
  { id: "security", icon: Lock, label: "Security & Logs" },
];

const pages = {
  "site-control": WebsiteControl,
  "live-calls": LiveCalls,
  erp: ItErp,
  hr: HrSuite,
  "diva-training": DivaAiTraining,
  "seo-automation": SeoAutomation,
  leads: LeadsCRM,
  analytics: Analytics,
  dashboard: Dashboard,
  projects: Projects,
  clients: Clients,
  team: Team,
  content: Content,
  blogs: Blogs,
  blogList: BlogList,
  security: Security,
  users: AdminList,
};

function readAdminUser() {
  const session = getAdminSession();
  const user = session?.user;
  return user && typeof user === "object"
    ? { fullName: user.fullName || user.name || "Admin", email: user.email || "" }
    : { fullName: "Admin", email: "" };
}

function AdminDashboard() {
  const loginUser = readAdminUser();
  const initials = (loginUser.fullName || "A")
    .split(" ")
    .filter(Boolean)
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const navigate = useNavigate();
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileSidebar, setMobileSidebar] = useState(false);

  const active = useMemo(() => {
    const segment = location.pathname.split("/")[2];
    return pages[segment] ? segment : "site-control";
  }, [location.pathname]);

  const Page = pages[active];
  const [waitingCalls, setWaitingCalls] = useState(0);

  useEffect(() => {
    if (!API) return;
    const poll = () => {
      axios
        .get(`${API}/live-calls/queue`, { headers: getAuthHeaders() })
        .then((res) => setWaitingCalls(Number(res.data?.waitingCount || 0)))
        .catch(() => {});
    };
    poll();
    const id = setInterval(poll, 5000);
    return () => clearInterval(id);
  }, []);

  const goTo = (id) => {
    navigate(id === "site-control" ? "/admin" : `/admin/${id}`);
    setMobileSidebar(false);
  };

  const handleLogout = () => {
    clearAdminSession();
    navigate("/admin-login", { replace: true });
  };

  // Auto-logout after 30 minutes of inactivity
  useEffect(() => {
    let timer = setTimeout(handleLogout, IDLE_TIMEOUT_MS);
    const resetTimer = () => {
      clearTimeout(timer);
      timer = setTimeout(handleLogout, IDLE_TIMEOUT_MS);
    };
    const events = ["mousedown", "keydown", "scroll", "touchstart"];
    events.forEach((ev) => window.addEventListener(ev, resetTimer, { passive: true }));
    return () => {
      clearTimeout(timer);
      events.forEach((ev) => window.removeEventListener(ev, resetTimer));
    };
  }, []);

  return (
    <section className="min-h-screen bg-[#FAFAFA] text-slate-900">
      {/* MOBILE HEADER */}
      <header className="sticky top-0 z-40 flex items-center justify-between border-b border-slate-200 bg-white/95 px-4 py-3 backdrop-blur lg:hidden">
        <div className="flex items-center gap-2.5">
          <img src={logoImg} alt="Digital In App" className="h-8 w-8 rounded-lg object-contain" />
          <div>
            <h1 className="font-display text-sm font-extrabold text-slate-950">DigitalInApp</h1>
            <p className="font-mono-tech text-[10px] uppercase tracking-wider text-indigo-600">
              Admin CMS
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setMobileSidebar(true)}
          className="rounded-lg bg-slate-950 p-2 text-white"
        >
          <Menu size={18} />
        </button>
      </header>

      {mobileSidebar && (
        <div
          onClick={() => setMobileSidebar(false)}
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
        />
      )}

      {/* SIDEBAR */}
      <aside
        className={`fixed left-0 top-0 z-50 h-full border-r border-slate-800 bg-[#09090B] text-white transition-all duration-300 lg:translate-x-0 ${
          collapsed ? "lg:w-20" : "lg:w-64"
        } ${mobileSidebar ? "w-64 translate-x-0" : "w-64 -translate-x-full"}`}
      >
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between border-b border-white/10 px-4 py-4">
            <button
              type="button"
              onClick={() => goTo("site-control")}
              className="flex items-center gap-2.5 text-left"
            >
              <img
                src={logoImg}
                alt="Digital In App"
                className="h-9 w-9 shrink-0 rounded-lg bg-white p-0.5 object-contain"
              />
              {!collapsed && (
                <div>
                  <h2 className="font-display text-sm font-extrabold text-white">
                    Digital<span className="text-indigo-400">In</span>App
                  </h2>
                  <p className="font-mono-tech text-[10px] uppercase tracking-wider text-slate-400">
                    Admin CMS
                  </p>
                </div>
              )}
            </button>
            <button
              type="button"
              onClick={() => setMobileSidebar(false)}
              className="rounded-lg bg-white/10 p-1.5 lg:hidden"
            >
              <X size={16} />
            </button>
          </div>

          <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = active === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => goTo(item.id)}
                  className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-[13px] font-semibold transition ${
                    isActive
                      ? "bg-indigo-600 text-white"
                      : "text-slate-400 hover:bg-white/[0.06] hover:text-white"
                  }`}
                >
                  <Icon size={17} className="shrink-0" />
                  {!collapsed && <span className="flex-1 text-left">{item.label}</span>}
                  {item.id === "live-calls" && waitingCalls > 0 && (
                    <span className="rounded-full bg-rose-500 px-2 py-0.5 font-mono-tech text-[10px] font-bold text-white animate-pulse">
                      {waitingCalls}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          <div className="space-y-2 border-t border-white/10 p-3">
            <a
              href="/"
              target="_blank"
              rel="noreferrer"
              className="flex w-full items-center justify-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-xs font-semibold text-slate-300 transition hover:bg-white/[0.06] hover:text-white"
            >
              <ExternalLink size={14} />
              {!collapsed && "Open Website"}
            </a>
            <button
              type="button"
              onClick={() => setCollapsed(!collapsed)}
              className="hidden w-full items-center justify-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-xs font-semibold text-slate-400 transition hover:bg-white/[0.06] hover:text-white lg:flex"
            >
              {collapsed ? <ChevronRight size={15} /> : <ChevronLeft size={15} />}
              {!collapsed && "Collapse"}
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-rose-600/90 px-3 py-2 text-xs font-semibold text-white transition hover:bg-rose-500"
            >
              <LogOut size={14} />
              {!collapsed && "Logout"}
            </button>
          </div>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className={`transition-all duration-300 ${collapsed ? "lg:ml-20" : "lg:ml-64"}`}>
        <div className="sticky top-0 z-30 hidden border-b border-slate-200 bg-white/95 px-6 py-3 backdrop-blur lg:block">
          <div className="flex items-center justify-between">
            <p className="font-mono-tech text-[11px] uppercase tracking-[0.16em] text-slate-500">
              {navItems.find((i) => i.id === active)?.label || "Admin"}
            </p>
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5">
                <Avatar initials={initials} />
                <div className="pr-1">
                  <p className="text-xs font-bold text-slate-950">{loginUser.fullName}</p>
                  <p className="text-[10px] text-slate-500">Administrator</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <Page />
        </div>
      </main>
    </section>
  );
}

export default AdminDashboard;
