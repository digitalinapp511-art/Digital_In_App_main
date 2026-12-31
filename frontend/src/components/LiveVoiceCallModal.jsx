import { useEffect, useRef, useState } from "react";
import axios from "axios";
import { Mic, MicOff, PhoneOff, Volume2 } from "lucide-react";
import API from "../api/api";
import divaLogo from "../assets/diva_ai_logo.jpg";

export default function LiveVoiceCallModal({ open, onClose, voiceLang = "en-IN" }) {
  const [phase, setPhase] = useState("idle"); // listening | thinking | speaking | idle
  const [muted, setMuted] = useState(false);
  const [heard, setHeard] = useState("");
  const [lastReply, setLastReply] = useState("Tap Start Speaking or wait — I'm listening!");
  const activeRef = useRef(false);
  const recogRef = useRef(null);
  const historyRef = useRef([]);

  const stopAll = () => {
    activeRef.current = false;
    try { recogRef.current?.stop(); } catch { /* noop */ }
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    setPhase("idle");
  };

  const listenLoop = () => {
    if (!activeRef.current) return;
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) {
      setLastReply("Live Voice Call requires Chrome or Edge browser.");
      setPhase("idle");
      return;
    }
    const rec = new SpeechRec();
    rec.lang = voiceLang;
    rec.interimResults = false;
    rec.continuous = false;
    rec.onstart = () => setPhase("listening");
    rec.onresult = async (ev) => {
      const transcript = (ev.results?.[0]?.[0]?.transcript || "").trim();
      if (!transcript || !activeRef.current) return;
      setHeard(transcript);
      setPhase("thinking");
      try {
        const res = await axios.post(`${API}/ai/chat`, {
          message: `Reply concisely (max 2-3 spoken sentences, no markdown/code blocks): ${transcript}`,
          mode: "general",
          tier: "fast",
          history: historyRef.current.slice(-6),
        });
        const cleanReply = String(res.data?.reply || "Please repeat that.")
          .replace(/```[\s\S]*?```/g, "")
          .replace(/[#*_`>]/g, "")
          .trim()
          .slice(0, 500);
        historyRef.current = [
          ...historyRef.current.slice(-6),
          { role: "user", text: transcript },
          { role: "assistant", text: cleanReply },
        ];
        setLastReply(cleanReply);
        if (!activeRef.current) return;
        if ("speechSynthesis" in window && !muted) {
          setPhase("speaking");
          const utter = new SpeechSynthesisUtterance(cleanReply);
          utter.lang = voiceLang;
          utter.onend = () => { if (activeRef.current) listenLoop(); };
          utter.onerror = () => { if (activeRef.current) listenLoop(); };
          window.speechSynthesis.speak(utter);
        } else {
          listenLoop();
        }
      } catch {
        setLastReply("Connection hiccup — listening again...");
        if (activeRef.current) setTimeout(listenLoop, 1200);
      }
    };
    rec.onerror = () => {
      if (activeRef.current) setPhase("idle");
    };
    rec.onend = () => {
      if (activeRef.current && phase === "listening") setPhase("idle");
    };
    recogRef.current = rec;
    try { rec.start(); } catch { /* noop */ }
  };

  useEffect(() => {
    if (open) {
      activeRef.current = true;
      historyRef.current = [];
      setHeard("");
      setLastReply("Connected to DIVA-1 Voice! Speak naturally in English, Hindi, or Hinglish.");
      listenLoop();
    } else {
      stopAll();
    }
    return stopAll;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, voiceLang]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#09090B]/95 p-6 backdrop-blur-md">
      <div className="flex w-full max-w-md flex-col items-center text-center text-white">
        <div
          className={`relative rounded-full p-2 transition ${
            phase === "listening"
              ? "ring-4 ring-emerald-400/60"
              : phase === "speaking"
              ? "ring-4 ring-indigo-400/70"
              : phase === "thinking"
              ? "ring-4 ring-amber-400/60"
              : "ring-2 ring-white/15"
          }`}
        >
          <img src={divaLogo} alt="DIVA AI Voice" className="h-32 w-32 rounded-full object-cover shadow-2xl" />
          <span className="absolute bottom-2 right-2 flex h-7 w-7 items-center justify-center rounded-full bg-[#09090B] ring-2 ring-white/20">
            {phase === "speaking" ? <Volume2 size={14} className="text-indigo-300" /> : <Mic size={14} className={phase === "listening" ? "text-emerald-400" : "text-slate-400"} />}
          </span>
        </div>

        <p className="mt-5 font-mono-tech text-xs uppercase tracking-widest text-indigo-300">
          {phase === "listening" ? "Listening…" : phase === "thinking" ? "DIVA-1 Fast Thinking…" : phase === "speaking" ? "Speaking…" : "Paused"}
        </p>
        <h2 className="mt-1 font-display text-2xl font-extrabold">DIVA Live Voice Call</h2>

        {heard && <p className="mt-4 rounded-xl bg-white/[0.06] px-4 py-2 text-xs text-slate-300">You: &ldquo;{heard}&rdquo;</p>}
        <p className="mt-3 max-w-sm text-sm leading-6 text-indigo-100">{lastReply}</p>

        <div className="mt-8 flex items-center gap-4">
          <button
            type="button"
            onClick={() => {
              if (phase === "idle") {
                activeRef.current = true;
                listenLoop();
              } else {
                setMuted((m) => !m);
              }
            }}
            className="flex h-14 w-14 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
            title={phase === "idle" ? "Resume Listening" : muted ? "Unmute" : "Mute Reply Audio"}
          >
            {muted ? <MicOff size={22} className="text-amber-300" /> : <Mic size={22} />}
          </button>
          <button
            type="button"
            onClick={() => { stopAll(); onClose(); }}
            className="flex h-14 w-14 items-center justify-center rounded-full bg-rose-600 text-white shadow-lg hover:bg-rose-500"
            title="End Call"
          >
            <PhoneOff size={22} />
          </button>
        </div>
        <p className="mt-4 text-[11px] text-slate-500">Language: {voiceLang} · Hands-free loop</p>
      </div>
    </div>
  );
}
