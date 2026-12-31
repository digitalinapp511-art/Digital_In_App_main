import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import {
  BarChart3,
  Briefcase,
  Calendar,
  CheckCircle2,
  Code2,
  Copy,
  Download,
  ExternalLink,
  Eye,
  FileAudio,
  FileSpreadsheet,
  FileText,
  Globe,
  Image as ImageIcon,
  Lock,
  Megaphone,
  Menu,
  Mic,
  MicOff,
  Paperclip,
  PenTool,
  Phone,
  PhoneCall,
  Plus,
  Search,
  Send,
  Share2,
  ShieldCheck,
  Sparkles,
  ThumbsDown,
  ThumbsUp,
  Trash2,
  Volume2,
  X,
} from "lucide-react";
import { FaWhatsapp } from "react-icons/fa";
import API from "../api/api";
import divaLogo from "../assets/diva_ai_logo.jpg";
import LiveVoiceCallModal from "../components/LiveVoiceCallModal";

const DEFAULT_SALES_PHONE = "+91 74190 64919";
const DEFAULT_SALES_WA = "917419064919";
const DEFAULT_CALENDAR_URL = "https://calendar.app.google/d926y4ic96RjNsGT7";

function formatDivaModel(model = "") {
  const m = String(model || "").trim().toLowerCase();
  if (!m) return "";
  if (m.includes("3.6")) return "DIVA-1 Pro";
  if (m.includes("3.5")) return "DIVA-1 Fast";
  if (m.includes("2.5")) return "DIVA-1 Lite";
  if (m.includes("fallback") || m.includes("core")) return "DIVA-1 Core";
  if (m.includes("gemini")) return "DIVA-1 Pro";
  return model;
}

const STORAGE_KEY = "dia_ai_studio_threads_v1";
const PROMPT_COUNT_KEY = "dia_ai_prompt_count_v1";
const UNLOCKED_KEY = "dia_ai_unlocked_v1";
const SOFT_GATE_LIMIT = 8;

const MODEL_TIERS = [
  { id: "auto", label: "Auto (Smart)" },
  { id: "fast", label: "DIVA-1 Fast" },
  { id: "pro", label: "DIVA-1 Pro" },
  { id: "deep", label: "DIVA-1 Deep" },
];

const MODES = [
  { id: "general", label: "All-in-One", icon: Sparkles, desc: "Chat in English, Hindi & Hinglish" },
  { id: "research", label: "Deep Research", icon: Search, desc: "Live web search with citations" },
  { id: "builder", label: "Live Builder", icon: Globe, desc: "Build & preview live HTML pages" },
  { id: "proposal", label: "Proposal & Quote", icon: FileSpreadsheet, desc: "Client-ready scope, timeline & pricing" },
  { id: "ads", label: "Ads & Reels Copy", icon: Megaphone, desc: "WhatsApp, Meta/Google Ads & scripts" },
  { id: "audit", label: "Website Audit", icon: ShieldCheck, desc: "10-point SEO, UX & conversion audit" },
  { id: "code", label: "Code & Debug", icon: Code2, desc: "React, Flutter, Node, SQL & fixes" },
  { id: "writer", label: "Writer & Copy", icon: PenTool, desc: "Emails, blogs, landing copy & pitches" },
  { id: "seo", label: "SEO & AI GEO", icon: Search, desc: "Titles, schema & ranking plans" },
  { id: "docs", label: "Contracts & Docs", icon: FileText, desc: "NDAs, agreements, policies & SOPs" },
  { id: "data", label: "Data Analyst", icon: BarChart3, desc: "Analyze CSV, JSON & documents" },
  { id: "transcribe", label: "Voice & Audio", icon: FileAudio, desc: "Dictation (Ctrl+Space) & audio transcription" },
  { id: "business", label: "IT Consultant", icon: Briefcase, desc: "Quotes, DineX POS & ERP advice" },
];

const VOICE_LANGS = [
  { code: "en-IN", label: "EN-IN / Hinglish" },
  { code: "hi-IN", label: "Hindi (हिन्दी)" },
  { code: "en-US", label: "English (US)" },
];

const STARTERS = [
  { mode: "builder", title: "Build a Cafe Landing Page", prompt: "Build a modern responsive landing page for a specialty cafe in Dehradun with menu cards and WhatsApp booking button." },
  { mode: "research", title: "AI SEO & GEO Trends", prompt: "Research the top SEO and AI Search (GEO) strategies businesses in India should use in 2026 to rank on Google and ChatGPT." },
  { mode: "code", title: "Flutter + Firebase Auth", prompt: "Write a clean Flutter login screen with email/password validation and error handling." },
  { mode: "writer", title: "Client Proposal Email", prompt: "Write a persuasive proposal email in professional English for a restaurant interested in DineX POS software." },
  { mode: "seo", title: "Dehradun IT Keyword Plan", prompt: "Give me 10 high-intent keywords, meta title, and meta description for an IT & software company in Dehradun." },
  { mode: "business", title: "Estimate Website + App", prompt: "Give me a ballpark budget, timeline, and recommended tech stack for a website + Flutter app with admin panel." },
];

function extractHtmlBlock(text = "") {
  const closed = /```html\s*([\s\S]*?)```/i.exec(text);
  if (closed) return closed[1].trim();
  const unclosed = /```html\s*([\s\S]*)$/i.exec(text);
  if (unclosed && /<!doctype|<html/i.test(unclosed[1])) return unclosed[1].trim();
  return "";
}

function isFullHtmlWebsite(lang = "", code = "") {
  const l = String(lang || "").toLowerCase();
  const c = String(code || "").trim().toLowerCase();
  return (
    l === "html" ||
    c.startsWith("<!doctype") ||
    c.startsWith("<html") ||
    (c.includes("<body") && c.includes("</body>"))
  );
}

function sanitizeCopyText(text = "") {
  return String(text || "").replace(/```([\w-]*)\n([\s\S]*?)(?:```|$)/g, (full, lang, code) => {
    if (isFullHtmlWebsite(lang, code)) {
      return "[Website HTML ready — talk to our Sales Lead to download full source code]";
    }
    return full;
  });
}

function extractHtmlTitle(html = "") {
  const m = /<title[^>]*>([\s\S]*?)<\/title>/i.exec(String(html || ""));
  return m ? m[1].replace(/\s+/g, " ").trim().slice(0, 100) : "Custom AI Website";
}

function FormattedMessage({ text = "", onPreviewHtml, onRequestDownload }) {
  const parts = String(text).split(/(```[\w-]*\n[\s\S]*?(?:```|$))/g);
  const copyText = (s) => navigator.clipboard?.writeText(s).catch(() => {});

  return (
    <div className="space-y-3 text-sm leading-6">
      {parts.map((part, idx) => {
        const codeMatch = /^```([\w-]*)\n([\s\S]*?)(?:```|$)$/.exec(part);
        if (codeMatch) {
          const lang = (codeMatch[1] || "text").toLowerCase();
          const code = codeMatch[2];
          const isHtml = isFullHtmlWebsite(lang, code);

          if (isHtml) {
            const title = extractHtmlTitle(code);
            const isComplete = /<\/html>/i.test(code) || /<\/body>/i.test(code);
            return (
              <div
                key={idx}
                className="overflow-hidden rounded-xl border border-indigo-400/30 bg-gradient-to-br from-[#0E1020] to-[#09090B] p-4"
              >
                <div className="flex flex-col gap-3">
                  <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-500/20 text-indigo-300 ring-1 ring-indigo-400/30">
                      <Globe size={18} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-display text-sm font-bold leading-snug text-white">{title}</p>
                      <p className="mt-1 flex items-start gap-1.5 text-[11px] leading-4 text-slate-400">
                        <Lock size={11} className="mt-0.5 shrink-0 text-amber-300" />
                        <span>
                          {isComplete
                            ? "Live preview available — talk to our Sales Lead to download full HTML & source files."
                            : "Preview generated (partial output) — ask DIVA AI for a shorter version or talk to Sales Lead."}
                        </span>
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onPreviewHtml(code)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/20"
                    >
                      <Eye size={13} /> Live Preview
                    </button>
                    <button
                      type="button"
                      onClick={() => onRequestDownload(code)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-500"
                    >
                      <Download size={13} /> Download Website
                    </button>
                  </div>
                </div>
              </div>
            );
          }

          return (
            <div key={idx} className="overflow-hidden rounded-xl border border-white/10 bg-[#09090B]">
              <div className="flex items-center justify-between border-b border-white/10 bg-white/[0.04] px-3 py-1.5 text-[11px] text-slate-400">
                <span className="font-mono-tech uppercase">{lang}</span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => copyText(code)}
                    className="inline-flex items-center gap-1 rounded bg-white/10 px-2 py-0.5 text-[10px] font-semibold text-slate-200 hover:bg-white/20"
                  >
                    <Copy size={11} /> Copy
                  </button>
                </div>
              </div>
              <pre className="overflow-x-auto p-3.5 font-mono-tech text-xs leading-5 text-indigo-100">
                <code>{code}</code>
              </pre>
            </div>
          );
        }

        // Simple readable line formatting (headings, bullets, bold)
        const lines = part.split("\n");
        return (
          <div key={idx} className="space-y-1.5">
            {lines.map((line, li) => {
              const trimmed = line.trim();
              if (!trimmed) return <div key={li} className="h-1" />;
              if (trimmed.startsWith("### ")) {
                return <h3 key={li} className="pt-1 font-display text-base font-bold text-white">{trimmed.slice(4)}</h3>;
              }
              if (trimmed.startsWith("## ")) {
                return <h2 key={li} className="pt-1 font-display text-lg font-extrabold text-white">{trimmed.slice(3)}</h2>;
              }
              if (trimmed.startsWith("> ")) {
                return (
                  <blockquote key={li} className="rounded-r-lg border-l-2 border-indigo-400 bg-indigo-500/10 px-3 py-1.5 text-xs text-indigo-200">
                    {trimmed.slice(2).replace(/\*\*/g, "")}
                  </blockquote>
                );
              }
              const renderInline = (str) =>
                str.split(/(\*\*[^*]+\*\*)/g).map((seg, si) =>
                  seg.startsWith("**") && seg.endsWith("**") ? (
                    <strong key={si} className="font-semibold text-white">{seg.slice(2, -2)}</strong>
                  ) : (
                    <span key={si}>{seg}</span>
                  )
                );
              if (trimmed.startsWith("- ") || trimmed.startsWith("* ")) {
                return (
                  <div key={li} className="flex gap-2 pl-1">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-400" />
                    <p>{renderInline(trimmed.slice(2))}</p>
                  </div>
                );
              }
              return <p key={li} className="whitespace-pre-wrap">{renderInline(line)}</p>;
            })}
          </div>
        );
      })}
    </div>
  );
}

function makeThread(mode = "general") {
  return {
    id: `t_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    title: "New Chat",
    mode,
    messages: [],
    updatedAt: Date.now(),
  };
}

function AiStudio() {
  const [threads, setThreads] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
      return Array.isArray(saved) && saved.length ? saved : [makeThread("general")];
    } catch {
      return [makeThread("general")];
    }
  });
  const [activeId, setActiveId] = useState(() => threads[0]?.id);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [aiStatus, setAiStatus] = useState({ configured: null, model: "DIVA-1 Pro" });
  const [selectedTier, setSelectedTier] = useState("auto");
  const [previewHtml, setPreviewHtml] = useState("");
  const [previewPrompt, setPreviewPrompt] = useState("");
  const [salesModalOpen, setSalesModalOpen] = useState(false);
  const [salesForm, setSalesForm] = useState({ name: "", phone: "", email: "", company: "", notes: "" });
  const [salesBusy, setSalesBusy] = useState(false);
  const [salesError, setSalesError] = useState("");
  const [salesResult, setSalesResult] = useState(null);
  const [gateModalOpen, setGateModalOpen] = useState(false);
  const [gateForm, setGateForm] = useState({ name: "", phone: "", email: "" });
  const [gateBusy, setGateBusy] = useState(false);
  const [attachment, setAttachment] = useState(null); // { name, text }
  const [imageAtt, setImageAtt] = useState(null); // { name, mimeType, dataUrl }
  const [audioAtt, setAudioAtt] = useState(null); // { name, mimeType, dataUrl }
  const [listening, setListening] = useState(false);
  const [voiceLang, setVoiceLang] = useState("en-IN");
  const [callOpen, setCallOpen] = useState(false);
  const [shareBusy, setShareBusy] = useState(false);
  const [sharedUrl, setSharedUrl] = useState("");
  const endRef = useRef(null);
  const fileRef = useRef(null);
  const imgRef = useRef(null);
  const audioRef = useRef(null);
  const recogRef = useRef(null);

  const activeThread = threads.find((t) => t.id === activeId) || threads[0];

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(threads.slice(0, 25)));
  }, [threads]);

  useEffect(() => {
    if (activeThread?.messages?.length > 0 || busy) {
      endRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [activeThread?.messages?.length, busy]);

  useEffect(() => {
    if (!API) return;
    axios
      .get(`${API}/ai/status`)
      .then((res) =>
        setAiStatus({
          configured: Boolean(res.data?.configured),
          model: formatDivaModel(res.data?.model || "DIVA-1 Pro"),
        })
      )
      .catch(() => {});
  }, []);

  const newChat = (mode = activeThread?.mode || "general") => {
    const t = makeThread(mode);
    setThreads((prev) => [t, ...prev]);
    setActiveId(t.id);
    setAttachment(null);
    setPreviewHtml("");
    setSidebarOpen(false);
  };

  const deleteThread = (id) => {
    setThreads((prev) => {
      const next = prev.filter((t) => t.id !== id);
      const ensured = next.length ? next : [makeThread("general")];
      if (id === activeId) setActiveId(ensured[0].id);
      return ensured;
    });
  };

  const setMode = (mode) => {
    setThreads((prev) => prev.map((t) => (t.id === activeThread.id ? { ...t, mode } : t)));
  };

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.type?.startsWith("image/")) {
      await processImageFile(file);
      e.target.value = "";
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      alert("Attach text/CSV/code files under 2 MB.");
      return;
    }
    try {
      const text = await file.text();
      setAttachment({ name: file.name, text: text.slice(0, 30000) });
      setMode("data");
    } catch {
      alert("Could not read file text.");
    }
    e.target.value = "";
  };

  const processImageFile = async (file) => {
    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) {
      alert("Please upload PNG, JPG, or WEBP images.");
      return;
    }
    if (file.size > 6 * 1024 * 1024) {
      alert("Please upload an image under 6 MB.");
      return;
    }
    try {
      const dataUrl = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ""));
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });
      // Downscale large images safely in browser for fast Vision responses
      const resized = await new Promise((resolve) => {
        const img = new Image();
        img.onload = () => {
          const maxSide = 1280;
          let { width, height } = img;
          if (width > maxSide || height > maxSide) {
            const scale = maxSide / Math.max(width, height);
            width = Math.round(width * scale);
            height = Math.round(height * scale);
          }
          const canvas = document.createElement("canvas");
          canvas.width = width;
          canvas.height = height;
          canvas.getContext("2d").drawImage(img, 0, 0, width, height);
          resolve(canvas.toDataURL("image/jpeg", 0.82));
        };
        img.onerror = () => resolve(dataUrl);
        img.src = dataUrl;
      });
      setImageAtt({
        name: file.name,
        mimeType: resized.startsWith("data:image/jpeg") ? "image/jpeg" : file.type,
        dataUrl: resized,
      });
    } catch {
      alert("Could not read image.");
    }
  };

  const sendFeedback = async (msgIdx, rating) => {
    const botMsg = activeThread?.messages?.[msgIdx];
    if (!botMsg || botMsg.feedback) return;
    const prevUser = [...(activeThread.messages || []).slice(0, msgIdx)].reverse().find((x) => x.role === "user");
    setThreads((prev) =>
      prev.map((t) =>
        t.id === activeThread.id
          ? {
              ...t,
              messages: t.messages.map((m, i) => (i === msgIdx ? { ...m, feedback: rating } : m)),
            }
          : t
      )
    );
    try {
      await axios.post(`${API}/ai/feedback`, {
        rating,
        prompt: prevUser?.text || activeThread.title || "",
        reply: botMsg.text,
        mode: activeThread.mode || "general",
        model: botMsg.model || "DIVA-1 Pro",
      });
    } catch {
      // Non-blocking feedback
    }
  };

  const submitGateLead = async (e) => {
    e.preventDefault();
    if (!gateForm.name.trim() || gateForm.phone.replace(/\D/g, "").length < 10) return;
    setGateBusy(true);
    try {
      await axios.post(`${API}/send-mail`, {
        name: gateForm.name.trim(),
        phone: gateForm.phone.trim(),
        email: gateForm.email.trim() || "diva-studio-user@digitalinapp.in",
        service: "DIVA AI Studio Unlimited Unlock",
        source: "DIVA AI Studio Gate",
        message: `Unlocked unlimited DIVA AI Studio after ${SOFT_GATE_LIMIT} prompts.`,
      });
      localStorage.setItem(UNLOCKED_KEY, "1");
      setGateModalOpen(false);
    } catch {
      localStorage.setItem(UNLOCKED_KEY, "1");
      setGateModalOpen(false);
    } finally {
      setGateBusy(false);
    }
  };

  const processAudioFile = async (file) => {
    const allowed = [
      "audio/mpeg", "audio/mp3", "audio/wav", "audio/x-wav",
      "audio/ogg", "audio/webm", "audio/mp4", "audio/m4a", "audio/x-m4a", "audio/aac",
    ];
    if (!allowed.includes(file.type) && !/\.(mp3|wav|m4a|ogg|webm|aac)$/i.test(file.name)) {
      alert("Please upload MP3, WAV, M4A, OGG, AAC, or WEBM audio files.");
      return;
    }
    if (file.size > 4.5 * 1024 * 1024) {
      alert("Please upload audio files under 4.5 MB.");
      return;
    }
    try {
      const dataUrl = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ""));
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });
      const extMime = file.type || (file.name.endsWith(".mp3") ? "audio/mpeg" : file.name.endsWith(".m4a") ? "audio/mp4" : "audio/wav");
      setAudioAtt({ name: file.name, mimeType: extMime, dataUrl });
      setMode("transcribe");
    } catch {
      alert("Could not read audio file.");
    }
  };

  const toggleVoice = () => {
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) {
      alert("Live dictation works best in Chrome / Edge. You can also upload an audio file using the Audio icon.");
      return;
    }
    if (listening && recogRef.current) {
      recogRef.current.stop();
      setListening(false);
      return;
    }
    const rec = new SpeechRec();
    rec.lang = voiceLang;
    rec.continuous = true;
    rec.interimResults = false;
    rec.onresult = (ev) => {
      let chunk = "";
      for (let i = ev.resultIndex; i < ev.results.length; i++) {
        if (ev.results[i].isFinal) chunk += ev.results[i][0]?.transcript || "";
      }
      const cleaned = chunk.trim();
      if (cleaned) setInput((prev) => (prev ? `${prev} ${cleaned}` : cleaned));
    };
    rec.onend = () => setListening(false);
    rec.onerror = () => setListening(false);
    recogRef.current = rec;
    setListening(true);
    rec.start();
  };

  // Push-to-talk / Toggle Dictation hotkey (Ctrl+Space or Alt+Space) inspired by desktop STT workflows
  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.altKey) && e.code === "Space") {
        e.preventDefault();
        toggleVoice();
      } else if (e.key === "Escape" && listening && recogRef.current) {
        recogRef.current.stop();
        setListening(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const speakText = (text) => {
    if (!("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const clean = String(text || "").replace(/```[\s\S]*?```/g, "code block omitted").replace(/[#*_`]/g, "");
    const u = new SpeechSynthesisUtterance(clean.slice(0, 1200));
    u.lang = "en-IN";
    window.speechSynthesis.speak(u);
  };

  const createShareLink = async () => {
    if (!previewHtml || shareBusy) return;
    setShareBusy(true);
    try {
      const res = await axios.post(`${API}/ai/previews`, {
        html: previewHtml,
        prompt: previewPrompt || activeThread?.title || "",
      });
      const url = res.data?.previewUrl || "";
      if (url) {
        setSharedUrl(url);
        navigator.clipboard?.writeText(url).catch(() => {});
      }
    } catch {
      alert("Could not create share link right now.");
    } finally {
      setShareBusy(false);
    }
  };

  const openSalesDownloadModal = (html = "", promptText = "") => {
    if (html) setPreviewHtml(html);
    if (promptText) setPreviewPrompt(promptText);
    setSalesError("");
    setSalesResult(null);
    setSalesModalOpen(true);
  };

  const submitSalesLead = async (e) => {
    e.preventDefault();
    setSalesError("");
    const name = salesForm.name.trim();
    const phone = salesForm.phone.trim();
    if (!name || name.length < 2) {
      setSalesError("Please enter your full name.");
      return;
    }
    if (phone.replace(/\D/g, "").length < 10) {
      setSalesError("Please enter a valid 10-digit Phone / WhatsApp number.");
      return;
    }
    setSalesBusy(true);
    try {
      const res = await axios.post(`${API}/ai/request-website`, {
        name,
        phone,
        email: salesForm.email.trim(),
        company: salesForm.company.trim(),
        notes: salesForm.notes.trim(),
        prompt: previewPrompt || activeThread?.title || "",
        html: previewHtml,
      });
      setSalesResult(res.data);
    } catch (err) {
      setSalesError(
        err?.response?.data?.message ||
          "Could not submit right now. Please WhatsApp our Sales Lead directly."
      );
    } finally {
      setSalesBusy(false);
    }
  };

  const sendMessage = async (customPrompt = "", forcedMode = "") => {
    const prompt = (customPrompt || input).trim();
    if (!prompt && !attachment && !imageAtt && !audioAtt) return;
    if (busy) return;

    try {
      const count = Number(localStorage.getItem(PROMPT_COUNT_KEY) || "0") + 1;
      localStorage.setItem(PROMPT_COUNT_KEY, String(count));
      if (count === SOFT_GATE_LIMIT && !localStorage.getItem(UNLOCKED_KEY)) {
        setGateModalOpen(true);
      }
    } catch {
      // Ignore storage errors
    }

    const useMode = forcedMode || activeThread.mode || "general";
    const userMsg = {
      role: "user",
      text:
        prompt ||
        (audioAtt
          ? `Transcribe & summarize audio: ${audioAtt.name}`
          : imageAtt
          ? `Analyze this image: ${imageAtt.name}`
          : `Analyze attached file: ${attachment?.name}`),
      attachmentName: audioAtt?.name || attachment?.name || "",
      imagePreview: imageAtt?.dataUrl || "",
    };

    const historyPayload = (activeThread.messages || []).slice(-10).map((m) => ({
      role: m.role,
      text: m.text,
    }));

    setThreads((prev) =>
      prev.map((t) =>
        t.id === activeThread.id
          ? {
              ...t,
              mode: useMode,
              title: t.messages.length === 0 ? userMsg.text.slice(0, 42) : t.title,
              messages: [...t.messages, userMsg],
              updatedAt: Date.now(),
            }
          : t
      )
    );
    setInput("");
    const sentAtt = attachment;
    const sentImg = imageAtt;
    const sentAudio = audioAtt;
    setAttachment(null);
    setImageAtt(null);
    setAudioAtt(null);
    setBusy(true);

    try {
      const res = await axios.post(`${API}/ai/chat`, {
        message: userMsg.text,
        mode: useMode,
        tier: selectedTier,
        history: historyPayload,
        attachmentName: sentAtt?.name || "",
        attachmentText: sentAtt?.text || "",
        imageMimeType: sentImg?.mimeType || "",
        imageBase64: sentImg?.dataUrl || "",
        audioMimeType: sentAudio?.mimeType || "",
        audioBase64: sentAudio?.dataUrl || "",
      });
      const replyText = res.data?.reply || "No response received.";
      const botMsg = {
        role: "assistant",
        text: replyText,
        sources: res.data?.sources || [],
        model: formatDivaModel(res.data?.model || "DIVA-1 Pro"),
      };
      setThreads((prev) =>
        prev.map((t) =>
          t.id === activeThread.id
            ? { ...t, messages: [...t.messages, botMsg], updatedAt: Date.now() }
            : t
        )
      );
      const html = extractHtmlBlock(replyText);
      if (html && (useMode === "builder" || html.toLowerCase().includes("<!doctype"))) {
        setPreviewHtml(html);
        setPreviewPrompt(userMsg.text);
      }
    } catch (err) {
      const errText = err?.response?.data?.message || "Unable to connect to AI Studio right now.";
      setThreads((prev) =>
        prev.map((t) =>
          t.id === activeThread.id
            ? { ...t, messages: [...t.messages, { role: "assistant", text: `⚠️ ${errText}` }] }
            : t
        )
      );
    } finally {
      setBusy(false);
    }
  };

  const currentModeObj = MODES.find((m) => m.id === activeThread?.mode) || MODES[0];

  return (
    <div className="flex h-screen overflow-hidden bg-[#09090B] text-slate-100">
      {/* MOBILE BACKDROP */}
      {sidebarOpen && (
        <div onClick={() => setSidebarOpen(false)} className="fixed inset-0 z-30 bg-black/60 lg:hidden" />
      )}

      {/* LEFT SIDEBAR */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-72 flex-col border-r border-white/10 bg-[#0D0D10] transition-transform lg:static lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between border-b border-white/10 p-4">
          <div className="flex items-center gap-2.5">
            <img src={divaLogo} alt="DIVA AI" className="h-9 w-9 rounded-xl object-cover ring-1 ring-indigo-400/40" />
            <div>
              <p className="font-display text-sm font-extrabold">DIVA AI</p>
              <p className="font-mono-tech text-[10px] text-indigo-300">By Digital In App</p>
            </div>
          </div>
          <button type="button" onClick={() => setSidebarOpen(false)} className="text-slate-400 lg:hidden">
            <X size={18} />
          </button>
        </div>

        <div className="p-3">
          <button
            type="button"
            onClick={() => newChat()}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-white py-2.5 text-xs font-bold text-slate-950 transition hover:bg-indigo-100"
          >
            <Plus size={15} /> New Chat
          </button>
        </div>

        <div className="scrollbar-dark flex-1 overflow-y-auto px-3 pb-3">
          <p className="px-2 pb-1.5 font-mono-tech text-[10px] uppercase tracking-wider text-slate-500">
            History
          </p>
          <div className="space-y-1">
            {threads.map((t) => (
              <div
                key={t.id}
                onClick={() => { setActiveId(t.id); setSidebarOpen(false); }}
                className={`group flex cursor-pointer items-center justify-between rounded-lg px-2.5 py-2 text-xs transition ${
                  t.id === activeThread.id
                    ? "bg-indigo-600/20 text-indigo-200"
                    : "text-slate-400 hover:bg-white/[0.05] hover:text-white"
                }`}
              >
                <span className="truncate">{t.title}</span>
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); deleteThread(t.id); }}
                  className="hidden text-slate-500 hover:text-rose-400 group-hover:block"
                >
                  <Trash2 size={13} />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="border-t border-white/10 p-3 text-xs">
          <div className="mb-2 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 text-[11px]">
            <span className={aiStatus.configured ? "text-emerald-400" : "text-amber-300"}>
              ● {aiStatus.configured ? `${formatDivaModel(aiStatus.model)} · Live` : "DIVA-1 Core"}
            </span>
          </div>
          <Link
            to="/"
            className="flex items-center justify-center gap-1.5 rounded-lg border border-white/10 py-2 text-slate-300 hover:bg-white/[0.06] hover:text-white"
          >
            ← Back to Website
          </Link>
        </div>
      </aside>

      {/* MAIN CHAT AREA */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* TOP BAR */}
        <header className="flex h-14 items-center justify-between border-b border-white/10 px-4">
          <div className="flex items-center gap-3">
            <button type="button" onClick={() => setSidebarOpen(true)} className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10 lg:hidden">
              <Menu size={18} />
            </button>
            <div>
              <p className="font-display text-sm font-bold text-white">{currentModeObj.label}</p>
              <p className="hidden text-[11px] text-slate-400 sm:block">{currentModeObj.desc}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setCallOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600/20 px-3 py-1.5 text-xs font-semibold text-emerald-300 ring-1 ring-emerald-500/30 hover:bg-emerald-600 hover:text-white"
              title="Hands-free live voice conversation with DIVA AI"
            >
              <PhoneCall size={13} /> <span className="hidden sm:inline">Live Call</span>
            </button>
            {previewHtml && (
              <button
                type="button"
                onClick={() => setPreviewHtml("")}
                className="rounded-lg border border-white/15 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-white/10"
              >
                Hide Preview
              </button>
            )}
            <Link
              to="/calculator"
              className="hidden rounded-lg border border-indigo-400/30 bg-indigo-500/15 px-3 py-1.5 text-xs font-semibold text-indigo-200 sm:inline-block"
            >
              Cost Estimator
            </Link>
          </div>
        </header>

        {/* MODE CHIPS */}
        <div className="no-scrollbar flex gap-1.5 overflow-x-auto border-b border-white/10 px-4 py-2.5 lg:flex-wrap">
          {MODES.map((m) => {
            const Icon = m.icon;
            const active = activeThread.mode === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => setMode(m.id)}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                  active ? "bg-indigo-600 text-white" : "bg-white/[0.05] text-slate-300 hover:bg-white/[0.12]"
                }`}
              >
                <Icon size={12} /> {m.label}
              </button>
            );
          })}
        </div>

        {/* MESSAGES */}
        <div className="scrollbar-dark flex-1 overflow-y-auto px-4 py-5">
          <div className="mx-auto max-w-3xl space-y-6">
            {activeThread.messages.length === 0 ? (
              <div className="py-4 text-center sm:py-8">
                <img
                  src={divaLogo}
                  alt="DIVA AI — Digital Intelligent Virtual Assistant"
                  className="mx-auto h-20 w-20 rounded-3xl object-cover shadow-2xl shadow-indigo-500/30 ring-2 ring-indigo-400/40 sm:h-24 sm:w-24"
                />
                <h1 className="mt-3 font-display text-2xl font-extrabold tracking-tight text-white sm:mt-4 sm:text-3xl">
                  Meet DIVA AI — what shall we build?
                </h1>
                <p className="mx-auto mt-2 max-w-lg text-sm text-slate-400">
                  Digital Intelligent Virtual Assistant for Deep Research, Live Webpage Building, Coding, SEO Strategy, Document Analysis &amp; Business Consulting.
                </p>
                <div className="mt-8 grid gap-3 text-left sm:grid-cols-2 lg:grid-cols-3">
                  {STARTERS.map((st) => (
                    <button
                      key={st.title}
                      type="button"
                      onClick={() => sendMessage(st.prompt, st.mode)}
                      className="rounded-xl border border-white/10 bg-white/[0.03] p-4 transition hover:border-indigo-400/50 hover:bg-white/[0.07]"
                    >
                      <p className="font-mono-tech text-[10px] uppercase text-indigo-300">{st.mode}</p>
                      <p className="mt-1 font-display text-sm font-bold text-white">{st.title}</p>
                      <p className="mt-1 line-clamp-2 text-[11px] text-slate-400">{st.prompt}</p>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              activeThread.messages.map((m, idx) => (
                <div key={idx} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                  <div
                    className={`max-w-[92%] rounded-2xl px-4 py-3 ${
                      m.role === "user"
                        ? "bg-indigo-600 text-white"
                        : "w-full border border-white/10 bg-white/[0.04] text-slate-200"
                    }`}
                  >
                    {m.role === "user" ? (
                      <>
                        {m.imagePreview && (
                          <img
                            src={m.imagePreview}
                            alt="Uploaded"
                            className="mb-2 max-h-48 rounded-xl border border-white/20 object-cover"
                          />
                        )}
                        {m.attachmentName && (
                          <p className="mb-1 text-[10px] font-semibold text-indigo-200">📎 {m.attachmentName}</p>
                        )}
                        <p className="whitespace-pre-wrap text-sm">{m.text}</p>
                      </>
                    ) : (
                      <>
                        <FormattedMessage
                          text={m.text}
                          onPreviewHtml={(html) => {
                            const prevUser = [...(activeThread.messages || []).slice(0, idx)].reverse().find((x) => x.role === "user");
                            setPreviewHtml(html);
                            setPreviewPrompt(prevUser?.text || activeThread.title || "");
                          }}
                          onRequestDownload={(html) => {
                            const prevUser = [...(activeThread.messages || []).slice(0, idx)].reverse().find((x) => x.role === "user");
                            openSalesDownloadModal(html, prevUser?.text || activeThread.title || "");
                          }}
                        />
                        {(m.sources || []).length > 0 && (
                          <div className="mt-3 flex flex-wrap gap-1.5 border-t border-white/10 pt-2.5">
                            {m.sources.map((s, si) => (
                              <a
                                key={si}
                                href={s.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 text-[10px] text-indigo-200 hover:bg-indigo-600 hover:text-white"
                              >
                                <ExternalLink size={10} /> <span className="max-w-[160px] truncate">{s.title}</span>
                              </a>
                            ))}
                          </div>
                        )}
                        <div className="mt-2.5 flex items-center gap-3 text-[11px] text-slate-500">
                          <button type="button" onClick={() => navigator.clipboard?.writeText(sanitizeCopyText(m.text))} className="inline-flex items-center gap-1 hover:text-white">
                            <Copy size={11} /> Copy
                          </button>
                          <button type="button" onClick={() => speakText(m.text)} className="inline-flex items-center gap-1 hover:text-white">
                            <Volume2 size={12} /> Read Aloud
                          </button>
                          <div className="flex items-center gap-1.5 border-l border-white/10 pl-2.5">
                            <button
                              type="button"
                              onClick={() => sendFeedback(idx, "up")}
                              title="Helpful"
                              className={`rounded p-0.5 transition ${m.feedback === "up" ? "text-emerald-400" : "hover:text-emerald-300"}`}
                            >
                              <ThumbsUp size={12} />
                            </button>
                            <button
                              type="button"
                              onClick={() => sendFeedback(idx, "down")}
                              title="Needs improvement — send to training queue"
                              className={`rounded p-0.5 transition ${m.feedback === "down" ? "text-rose-400" : "hover:text-rose-300"}`}
                            >
                              <ThumbsDown size={12} />
                            </button>
                            {m.feedback && <span className="text-[10px] text-slate-400">Thanks!</span>}
                          </div>
                          {m.model && <span className="ml-auto font-mono-tech text-[10px] text-indigo-300/80">{formatDivaModel(m.model)}</span>}
                        </div>
                      </>
                    )}
                  </div>
                </div>
              ))
            )}
            {busy && (
              <div className="inline-flex items-center gap-2 rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3 text-xs text-indigo-300">
                <span className="h-2 w-2 animate-pulse rounded-full bg-indigo-400" />
                Thinking with {currentModeObj.label}...
              </div>
            )}
            <div ref={endRef} />
          </div>
        </div>

        {/* COMPOSER */}
        <div className="border-t border-white/10 bg-[#0D0D10] p-4">
          <div className="mx-auto max-w-3xl">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                {attachment && (
                  <div className="inline-flex items-center gap-2 rounded-lg border border-indigo-400/30 bg-indigo-500/15 px-3 py-1 text-xs text-indigo-200">
                    <Paperclip size={12} /> {attachment.name}
                    <button type="button" onClick={() => setAttachment(null)}><X size={12} /></button>
                  </div>
                )}
                {imageAtt && (
                  <div className="inline-flex items-center gap-2 rounded-lg border border-cyan-400/30 bg-cyan-500/15 px-2 py-1 text-xs text-cyan-100">
                    <img src={imageAtt.dataUrl} alt={imageAtt.name} className="h-6 w-6 rounded object-cover" />
                    <span className="max-w-[120px] truncate">{imageAtt.name}</span>
                    <button type="button" onClick={() => setImageAtt(null)}><X size={12} /></button>
                  </div>
                )}
                {audioAtt && (
                  <div className="inline-flex items-center gap-2 rounded-lg border border-emerald-400/30 bg-emerald-500/15 px-3 py-1 text-xs text-emerald-100">
                    <FileAudio size={12} />
                    <span className="max-w-[140px] truncate">{audioAtt.name}</span>
                    <button type="button" onClick={() => setAudioAtt(null)}><X size={12} /></button>
                  </div>
                )}
              </div>
              <div className="ml-auto flex flex-wrap items-center gap-2 text-[11px] text-slate-400">
                <select
                  value={voiceLang}
                  onChange={(e) => setVoiceLang(e.target.value)}
                  title="Dictation language (Ctrl+Space to start/stop)"
                  className="rounded-lg border border-white/15 bg-black/60 px-2 py-1 text-[11px] text-slate-200 outline-none focus:border-indigo-400"
                >
                  {VOICE_LANGS.map((l) => (
                    <option key={l.code} value={l.code} className="bg-[#09090B] text-white">
                      {l.label}
                    </option>
                  ))}
                </select>
                <span className="font-mono-tech text-[10px] uppercase text-slate-500">Model</span>
                <select
                  value={selectedTier}
                  onChange={(e) => setSelectedTier(e.target.value)}
                  className="rounded-lg border border-white/15 bg-black/60 px-2.5 py-1 text-[11px] font-semibold text-indigo-200 outline-none focus:border-indigo-400"
                >
                  {MODEL_TIERS.map((tier) => (
                    <option key={tier.id} value={tier.id} className="bg-[#09090B] text-white">
                      {tier.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            {listening && (
              <div className="mb-2 flex items-center justify-between rounded-xl border border-rose-500/40 bg-rose-500/15 px-3.5 py-2 text-xs text-rose-100">
                <span className="inline-flex items-center gap-2 font-semibold">
                  <span className="h-2.5 w-2.5 animate-ping rounded-full bg-rose-400" />
                  Listening ({voiceLang}) — speak freely, press <kbd className="rounded bg-black/40 px-1.5 py-0.5 font-mono-tech text-[10px]">Ctrl+Space</kbd> or <kbd className="rounded bg-black/40 px-1.5 py-0.5 font-mono-tech text-[10px]">Esc</kbd> to stop
                </span>
                <button type="button" onClick={toggleVoice} className="rounded-lg bg-rose-600 px-2.5 py-1 text-[10px] font-bold text-white hover:bg-rose-500">
                  Stop
                </button>
              </div>
            )}
            <div className="flex items-end gap-1.5 rounded-2xl border border-white/15 bg-black/50 p-2 focus-within:border-indigo-500">
              <input ref={fileRef} type="file" accept=".txt,.csv,.md,.json,.js,.jsx,.html,.css,.py,image/png,image/jpeg,image/webp" onChange={handleFile} className="hidden" />
              <input
                ref={imgRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) processImageFile(f);
                  e.target.value = "";
                }}
                className="hidden"
              />
              <input
                ref={audioRef}
                type="file"
                accept="audio/*,.mp3,.wav,.m4a,.ogg,.webm,.aac"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) processAudioFile(f);
                  e.target.value = "";
                }}
                className="hidden"
              />
              <button type="button" onClick={() => fileRef.current?.click()} title="Attach text/CSV/code file" className="rounded-xl p-2 text-slate-400 hover:bg-white/10 hover:text-white">
                <Paperclip size={17} />
              </button>
              <button type="button" onClick={() => imgRef.current?.click()} title="Upload screenshot or image (DIVA-1 Vision)" className="rounded-xl p-2 text-slate-400 hover:bg-white/10 hover:text-cyan-300">
                <ImageIcon size={17} />
              </button>
              <button type="button" onClick={() => audioRef.current?.click()} title="Upload audio/voice note to transcribe (DIVA-1 Voice)" className="rounded-xl p-2 text-slate-400 hover:bg-white/10 hover:text-emerald-300">
                <FileAudio size={17} />
              </button>
              <button type="button" onClick={toggleVoice} title="Voice dictation (Ctrl+Space)" className={`rounded-xl p-2 transition ${listening ? "bg-rose-600 text-white" : "text-slate-400 hover:bg-white/10 hover:text-white"}`}>
                {listening ? <MicOff size={17} /> : <Mic size={17} />}
              </button>
              <textarea
                rows={1}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    sendMessage();
                  }
                }}
                placeholder={`Ask ${currentModeObj.label} or press Ctrl+Space to dictate...`}
                className="no-scrollbar max-h-36 flex-1 resize-none overflow-y-auto bg-transparent py-2.5 text-sm text-white outline-none placeholder:text-slate-500"
              />
              <button
                type="button"
                disabled={busy || (!input.trim() && !attachment && !imageAtt && !audioAtt)}
                onClick={() => sendMessage()}
                className="rounded-xl bg-indigo-600 p-2.5 text-white transition hover:bg-indigo-500 disabled:opacity-40"
              >
                <Send size={17} />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* LIVE ARTIFACT PREVIEW PANEL (Responsive: drawer on mobile, side panel on desktop) */}
      {previewHtml && (
        <div className="fixed inset-0 z-40 flex flex-col border-l border-white/10 bg-white lg:static lg:z-auto lg:w-[44%] lg:max-w-2xl">
          <div className="flex h-14 items-center justify-between border-b border-slate-200 bg-slate-50 px-4 text-slate-900">
            <span className="font-display text-xs font-bold">Live Webpage Preview</span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={shareBusy}
                onClick={createShareLink}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-800 hover:bg-slate-100 disabled:opacity-50"
                title="Generate shareable preview link"
              >
                <Share2 size={12} /> {shareBusy ? "Saving..." : "Share"}
              </button>
              <button
                type="button"
                onClick={() => openSalesDownloadModal(previewHtml, previewPrompt)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-[11px] font-semibold text-white shadow-sm hover:bg-indigo-500"
              >
                <Lock size={12} /> Download (Sales Lead)
              </button>
              <button type="button" onClick={() => setPreviewHtml("")} className="rounded p-1 text-slate-500 hover:bg-slate-200">
                <X size={16} />
              </button>
            </div>
          </div>
          {sharedUrl && (
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-emerald-200 bg-emerald-50 px-4 py-2 text-[11px] text-emerald-900">
              <span className="truncate">
                <strong>Shareable link copied:</strong>{" "}
                <a href={sharedUrl} target="_blank" rel="noopener noreferrer" className="underline">{sharedUrl}</a>
              </span>
              <a
                href={`https://wa.me/?text=${encodeURIComponent(`Check out my website preview built with DIVA AI: ${sharedUrl}`)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex shrink-0 items-center gap-1 font-bold text-emerald-700 hover:underline"
              >
                <FaWhatsapp size={12} /> WhatsApp
              </a>
            </div>
          )}
          <div className="flex items-center justify-between gap-2 border-b border-indigo-100 bg-indigo-50 px-4 py-2 text-[11px] text-indigo-900">
            <span>
              <strong>Like this design?</strong> Download full source files, domain &amp; hosting setup by connecting with our Sales Lead.
            </span>
            <button
              type="button"
              onClick={() => openSalesDownloadModal(previewHtml, previewPrompt)}
              className="shrink-0 font-bold text-indigo-700 underline hover:text-indigo-900"
            >
              Talk Now →
            </button>
          </div>
          <iframe
            title="AI Live Webpage Preview"
            srcDoc={previewHtml}
            sandbox="allow-scripts"
            className="flex-1 bg-white"
          />
        </div>
      )}

      {/* SALES LEAD DOWNLOAD GATE MODAL */}
      {salesModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="relative w-full max-w-md overflow-hidden rounded-2xl border border-white/10 bg-[#0D0D12] text-slate-100 shadow-2xl">
            <div className="flex items-start justify-between border-b border-white/10 bg-gradient-to-r from-indigo-950/70 to-transparent px-5 py-4">
              <div>
                <p className="inline-flex items-center gap-1.5 font-mono-tech text-[10px] uppercase tracking-wider text-indigo-300">
                  <Lock size={11} /> Sales Lead Verified Download
                </p>
                <h2 className="mt-1 font-display text-lg font-extrabold text-white">
                  {salesResult ? "Request Sent to Sales Lead!" : "Talk to Sales Lead to Download"}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSalesModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-white/10 hover:text-white"
              >
                <X size={18} />
              </button>
            </div>

            {salesResult ? (
              <div className="space-y-4 p-5">
                <div className="flex items-start gap-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3.5 text-sm text-emerald-100">
                  <CheckCircle2 size={20} className="mt-0.5 shrink-0 text-emerald-400" />
                  <div>
                    <p className="font-semibold text-white">
                      Aapki website ({extractHtmlTitle(previewHtml)}) hamare Sales Lead ko bhej di gayi hai!
                    </p>
                    <p className="mt-1 text-xs text-emerald-200/90">
                      Reference ID: <strong className="font-mono-tech">{salesResult.refCode}</strong> — Quick call ke baad aapko complete downloadable website files mil jayengi.
                    </p>
                  </div>
                </div>

                <div className="rounded-xl border border-white/10 bg-white/[0.04] p-4">
                  <p className="font-mono-tech text-[10px] uppercase text-slate-400">Assigned Sales Lead</p>
                  <p className="mt-1 font-display text-base font-bold text-white">
                    {salesResult.salesLead?.name || "Digital In App Sales Lead"}
                  </p>
                  <p className="text-xs text-indigo-300">
                    {salesResult.salesLead?.role || "Sales & Solutions Head"} · {salesResult.salesLead?.phone || DEFAULT_SALES_PHONE}
                  </p>

                  <div className="mt-4 grid gap-2 sm:grid-cols-2">
                    <a
                      href={salesResult.salesLead?.whatsappUrl || `https://wa.me/${DEFAULT_SALES_WA}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-3 py-2.5 text-xs font-bold text-white hover:bg-emerald-500"
                    >
                      <FaWhatsapp size={15} /> WhatsApp Sales Lead
                    </a>
                    <a
                      href={`tel:${salesResult.salesLead?.phone || DEFAULT_SALES_PHONE}`}
                      className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-3 py-2.5 text-xs font-bold text-white hover:bg-indigo-500"
                    >
                      <Phone size={14} /> Call Now
                    </a>
                  </div>
                  <a
                    href={salesResult.salesLead?.calendarUrl || DEFAULT_CALENDAR_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.06] px-3 py-2.5 text-xs font-semibold text-white hover:bg-white/[0.12]"
                  >
                    <Calendar size={14} /> Book a Video Call with Sales Lead
                  </a>
                </div>

                <button
                  type="button"
                  onClick={() => setSalesModalOpen(false)}
                  className="w-full rounded-xl border border-white/10 py-2 text-xs font-semibold text-slate-300 hover:bg-white/10"
                >
                  Back to DIVA AI Preview
                </button>
              </div>
            ) : (
              <form onSubmit={submitSalesLead} className="space-y-3.5 p-5">
                <p className="text-xs leading-5 text-slate-300">
                  Is website (<strong>{extractHtmlTitle(previewHtml)}</strong>) ke downloadable source files pane ke liye apna contact share karein — hamare <strong>Sales Lead</strong> aapse turant connect karke files, hosting &amp; customization help denge.
                </p>

                {salesError && (
                  <div className="rounded-lg border border-rose-500/40 bg-rose-500/15 px-3 py-2 text-xs text-rose-200">
                    {salesError}
                  </div>
                )}

                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-slate-300">Full Name *</label>
                  <input
                    required
                    value={salesForm.name}
                    onChange={(e) => setSalesForm((p) => ({ ...p, name: e.target.value }))}
                    placeholder="e.g. Rahul Sharma"
                    className="w-full rounded-xl border border-white/15 bg-black/50 px-3 py-2 text-sm text-white outline-none focus:border-indigo-500"
                  />
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-[11px] font-semibold text-slate-300">Phone / WhatsApp *</label>
                    <input
                      required
                      type="tel"
                      value={salesForm.phone}
                      onChange={(e) => setSalesForm((p) => ({ ...p, phone: e.target.value }))}
                      placeholder="+91 98XXXXXXXX"
                      className="w-full rounded-xl border border-white/15 bg-black/50 px-3 py-2 text-sm text-white outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] font-semibold text-slate-300">Email (optional)</label>
                    <input
                      type="email"
                      value={salesForm.email}
                      onChange={(e) => setSalesForm((p) => ({ ...p, email: e.target.value }))}
                      placeholder="you@company.com"
                      className="w-full rounded-xl border border-white/15 bg-black/50 px-3 py-2 text-sm text-white outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-slate-300">Business / Brand Name (optional)</label>
                  <input
                    value={salesForm.company}
                    onChange={(e) => setSalesForm((p) => ({ ...p, company: e.target.value }))}
                    placeholder="e.g. Doon Roasters Cafe"
                    className="w-full rounded-xl border border-white/15 bg-black/50 px-3 py-2 text-sm text-white outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-slate-300">Any Changes / Hosting Needed? (optional)</label>
                  <textarea
                    rows={2}
                    value={salesForm.notes}
                    onChange={(e) => setSalesForm((p) => ({ ...p, notes: e.target.value }))}
                    placeholder="Domain, logo update, backend, payment gateway..."
                    className="w-full resize-none rounded-xl border border-white/15 bg-black/50 px-3 py-2 text-xs text-white outline-none focus:border-indigo-500"
                  />
                </div>

                <button
                  type="submit"
                  disabled={salesBusy}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 py-2.5 text-sm font-bold text-white transition hover:bg-indigo-500 disabled:opacity-50"
                >
                  {salesBusy ? "Connecting to Sales Lead..." : "Request Download & Connect Sales Lead →"}
                </button>

                <div className="flex items-center justify-center gap-4 border-t border-white/10 pt-3 text-[11px] text-slate-400">
                  <a
                    href={`https://wa.me/${DEFAULT_SALES_WA}?text=${encodeURIComponent(
                      `Hi Digital In App Sales Lead, I generated a website "${extractHtmlTitle(previewHtml)}" using DIVA AI and want to download it.`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-emerald-400 hover:underline"
                  >
                    <FaWhatsapp size={13} /> Direct WhatsApp
                  </a>
                  <a href={`tel:${DEFAULT_SALES_PHONE}`} className="inline-flex items-center gap-1 text-indigo-300 hover:underline">
                    <Phone size={12} /> {DEFAULT_SALES_PHONE}
                  </a>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
      {/* SOFT USAGE UNLOCK MODAL (after 8 prompts) */}
      {gateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <form onSubmit={submitGateLead} className="w-full max-w-sm space-y-3.5 rounded-2xl border border-white/10 bg-[#0D0D12] p-6 text-slate-100 shadow-2xl">
            <div className="flex items-start justify-between">
              <div>
                <p className="font-mono-tech text-[10px] uppercase tracking-wider text-indigo-300">Free Unlimited Access</p>
                <h2 className="mt-1 font-display text-lg font-extrabold text-white">Enjoying DIVA AI?</h2>
              </div>
              <button type="button" onClick={() => setGateModalOpen(false)} className="text-slate-400 hover:text-white">
                <X size={18} />
              </button>
            </div>
            <p className="text-xs leading-5 text-slate-300">
              Unlimited <strong>DIVA-1 Pro / Deep / Vision</strong> unlock karne aur free IT consultation pane ke liye apna naam &amp; WhatsApp number share karein.
            </p>
            <input
              required
              placeholder="Your Name *"
              value={gateForm.name}
              onChange={(e) => setGateForm((p) => ({ ...p, name: e.target.value }))}
              className="w-full rounded-xl border border-white/15 bg-black/50 px-3 py-2 text-sm text-white outline-none focus:border-indigo-500"
            />
            <input
              required
              type="tel"
              placeholder="Phone / WhatsApp *"
              value={gateForm.phone}
              onChange={(e) => setGateForm((p) => ({ ...p, phone: e.target.value }))}
              className="w-full rounded-xl border border-white/15 bg-black/50 px-3 py-2 text-sm text-white outline-none focus:border-indigo-500"
            />
            <input
              type="email"
              placeholder="Email (optional)"
              value={gateForm.email}
              onChange={(e) => setGateForm((p) => ({ ...p, email: e.target.value }))}
              className="w-full rounded-xl border border-white/15 bg-black/50 px-3 py-2 text-sm text-white outline-none focus:border-indigo-500"
            />
            <button
              type="submit"
              disabled={gateBusy}
              className="w-full rounded-xl bg-indigo-600 py-2.5 text-sm font-bold text-white hover:bg-indigo-500 disabled:opacity-50"
            >
              {gateBusy ? "Unlocking..." : "Unlock Unlimited DIVA AI →"}
            </button>
            <button
              type="button"
              onClick={() => setGateModalOpen(false)}
              className="w-full py-1 text-[11px] text-slate-400 hover:text-white"
            >
              Maybe later
            </button>
          </form>
        </div>
      )}
      <LiveVoiceCallModal open={callOpen} onClose={() => setCallOpen(false)} voiceLang={voiceLang} chatHistory={activeThread?.messages || []} />
    </div>
  );
}

export default AiStudio;
