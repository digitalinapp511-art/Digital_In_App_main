import { useEffect, useRef, useState } from "react";
import axios from "axios";
import { Send, Sparkles } from "lucide-react";
import API from "../api/api";
import divaLogo from "../assets/diva_ai_logo.jpg";

const PRESETS = [
  "Break down my current task into clear daily subtasks with ETA.",
  "Draft a crisp daily client progress email for my active project.",
  "Write a polite WhatsApp follow-up message for a warm sales lead.",
  "Help me debug an issue step-by-step and suggest a clean fix.",
];

export default function StaffCopilot({ token, profile }) {
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      text: `Hi **${profile?.name || "Team"}**! Main **DIVA Staff Copilot** hoon (${profile?.department || "Internal"} · ${profile?.erpRole || "Employee"}). Tasks breakdown, client reports, bug fixes, HR JDs ya sales scripts — kuch bhi poochho!`,
    },
  ]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const endRef = useRef(null);

  useEffect(() => {
    if (messages.length > 1) endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, busy]);

  const send = async (textOverride = "") => {
    const prompt = (textOverride || input).trim();
    if (!prompt || busy) return;
    const next = [...messages, { role: "user", text: prompt }];
    setMessages(next);
    setInput("");
    setBusy(true);
    try {
      const res = await axios.post(
        `${API}/staff/copilot`,
        {
          message: prompt,
          history: next.slice(-8),
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setMessages((prev) => [
        ...prev,
        { role: "assistant", text: res.data?.reply || "Could not generate a response." },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", text: `⚠️ ${err?.response?.data?.message || "Copilot temporarily busy."}` },
      ]);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-800 bg-[#09090B] text-white shadow-xl">
      <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
        <div className="flex items-center gap-3">
          <img src={divaLogo} alt="DIVA Copilot" className="h-9 w-9 rounded-xl object-cover ring-1 ring-indigo-400/40" />
          <div>
            <h2 className="font-display text-sm font-bold text-white">DIVA Staff Copilot</h2>
            <p className="text-[11px] text-emerald-400">● Context-aware for {profile?.department || "your team"}</p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1 rounded-full bg-indigo-500/20 px-2.5 py-1 font-mono-tech text-[10px] font-semibold text-indigo-300">
          <Sparkles size={11} /> Internal ERP AI
        </span>
      </div>

      <div className="flex flex-wrap gap-2 border-b border-white/10 px-5 py-3">
        {PRESETS.map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => send(p)}
            className="rounded-full border border-white/10 bg-white/[0.05] px-3 py-1.5 text-[11px] text-slate-300 transition hover:border-indigo-400/50 hover:text-white"
          >
            {p.slice(0, 42)}…
          </button>
        ))}
      </div>

      <div className="scrollbar-dark h-[380px] space-y-3 overflow-y-auto p-5 text-sm">
        {messages.map((m, idx) => (
          <div key={idx} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
            <div
              className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-4 py-2.5 leading-6 ${
                m.role === "user"
                  ? "bg-indigo-600 text-white"
                  : "border border-white/10 bg-white/[0.06] text-slate-200"
              }`}
            >
              {m.text}
            </div>
          </div>
        ))}
        {busy && <p className="text-xs text-indigo-300">DIVA Copilot is thinking...</p>}
        <div ref={endRef} />
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          send();
        }}
        className="flex items-center gap-2 border-t border-white/10 p-4"
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about tasks, client emails, bugs, JDs, sales scripts..."
          className="h-11 flex-1 rounded-xl border border-white/15 bg-black/50 px-4 text-sm text-white outline-none focus:border-indigo-400"
        />
        <button
          type="submit"
          disabled={busy || !input.trim()}
          className="inline-flex h-11 items-center gap-1.5 rounded-xl bg-indigo-600 px-4 text-sm font-bold text-white hover:bg-indigo-500 disabled:opacity-40"
        >
          <Send size={15} /> Send
        </button>
      </form>
    </div>
  );
}
