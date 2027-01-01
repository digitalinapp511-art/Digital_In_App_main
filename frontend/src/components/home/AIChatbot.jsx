import { useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { ExternalLink, Send, X } from "lucide-react";
import API from "../../api/api";
import divaLogo from "../../assets/diva_ai_logo.jpg";

export default function AIChatbot() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [messages, setMessages] = useState([
    {
      sender: "bot",
      text: "Hi! Main DIVA AI hoon — Digital Intelligent Virtual Assistant. Websites, Flutter apps, ERP, DineX POS, ya SEO — kuch bhi poochho!",
    },
  ]);

  const handleSend = async () => {
    const prompt = input.trim();
    if (!prompt || busy) return;

    const nextHistory = [...messages, { sender: "user", text: prompt }];
    setMessages(nextHistory);
    setInput("");
    setBusy(true);

    try {
      const res = await axios.post(`${API}/ai/chat`, {
        message: prompt,
        mode: "business",
        history: nextHistory.slice(-8).map((m) => ({
          role: m.sender === "user" ? "user" : "assistant",
          text: m.text,
        })),
      });
      setMessages((prev) => [
        ...prev,
        { sender: "bot", text: res.data?.reply || "Please reach us at +91 74190 64919." },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { sender: "bot", text: "Unable to connect right now. Open /ai or WhatsApp us at +91 74190 64919." },
      ]);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-label="Open DIVA AI Assistant"
        className="fixed bottom-20 right-5 z-40 flex h-14 w-14 items-center justify-center overflow-hidden rounded-full border-2 border-indigo-400/70 bg-[#09090B] shadow-2xl shadow-indigo-500/30 transition hover:scale-105 md:bottom-18"
      >
        {open ? (
          <X size={22} className="text-white" />
        ) : (
          <img src={divaLogo} alt="DIVA AI" width={56} height={56} loading="lazy" decoding="async" className="h-full w-full object-cover" />
        )}
      </button>

      {open && (
        <div className="fixed bottom-36 right-5 z-50 flex max-h-[calc(100dvh-10rem)] w-[340px] flex-col overflow-hidden rounded-2xl border border-slate-800 bg-[#09090B] text-white shadow-2xl sm:w-[370px]">
          <div className="flex shrink-0 items-center justify-between border-b border-white/10 px-4 py-3.5">
            <div className="flex items-center gap-2.5">
              <img src={divaLogo} alt="DIVA AI" width={36} height={36} loading="lazy" decoding="async" className="h-9 w-9 rounded-xl object-cover ring-1 ring-indigo-400/40" />
              <div>
                <h2 className="font-display text-sm font-bold">DIVA AI</h2>
                <p className="text-[10px] text-emerald-400">● Virtual Assistant</p>
              </div>
            </div>
            <Link
              to="/ai"
              onClick={() => setOpen(false)}
              className="inline-flex items-center gap-1 rounded-lg bg-indigo-600/20 px-2.5 py-1 text-[10px] font-semibold text-indigo-200 hover:bg-indigo-600 hover:text-white"
            >
              Open DIVA AI <ExternalLink size={10} />
            </Link>
          </div>

          <div className="scrollbar-dark h-80 min-h-0 flex-1 space-y-3 overflow-y-auto p-4 text-xs">
            {messages.map((msg, i) => (
              <div key={i} className={`flex ${msg.sender === "user" ? "justify-end" : "justify-start"}`}>
                <div
                  className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-3.5 py-2.5 leading-5 ${
                    msg.sender === "user"
                      ? "bg-indigo-600 text-white"
                      : "border border-white/10 bg-white/[0.06] text-slate-200"
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            ))}
            {busy && <p className="text-[11px] text-indigo-300">Thinking...</p>}
          </div>

          <div className="flex items-center gap-2 border-t border-white/10 p-3">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSend()}
              placeholder="Ask anything..."
              className="h-10 flex-1 rounded-xl border border-white/15 bg-black/50 px-3 text-xs text-white outline-none focus:border-indigo-400"
            />
            <button
              type="button"
              disabled={busy || !input.trim()}
              onClick={handleSend}
              className="rounded-xl bg-indigo-600 p-2.5 text-white hover:bg-indigo-500 disabled:opacity-40"
            >
              <Send size={15} />
            </button>
          </div>
        </div>
      )}
    </>
  );
}
