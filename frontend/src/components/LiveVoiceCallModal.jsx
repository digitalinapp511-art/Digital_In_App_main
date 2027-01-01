import { useEffect, useRef, useState } from "react";
import axios from "axios";
import {
  Headphones,
  Mic,
  MicOff,
  Phone,
  PhoneCall,
  PhoneOff,
  Send,
  Sparkles,
  Volume2,
} from "lucide-react";
import { FaWhatsapp } from "react-icons/fa";
import API from "../api/api";
import divaLogo from "../assets/diva_ai_logo.jpg";
import useWebRtcCall from "../utils/useWebRtcCall";

export default function LiveVoiceCallModal({ open, onClose, voiceLang = "en-IN", chatHistory = [] }) {
  const [mode, setMode] = useState("expert"); // "expert" | "ai"
  // Human expert call state
  const [caller, setCaller] = useState({ name: "", phone: "", topic: "" });
  const [callId, setCallId] = useState("");
  const [callToken, setCallToken] = useState("");
  const [callRef, setCallRef] = useState("");
  const [callStatus, setCallStatus] = useState(""); // "" | Waiting | Active | Completed | Missed
  const [handledBy, setHandledBy] = useState("");
  const [transcript, setTranscript] = useState([]);
  const [msgInput, setMsgInput] = useState("");
  const [callErr, setCallErr] = useState("");
  const [reqBusy, setReqBusy] = useState(false);
  const spokenCountRef = useRef(0);
  const rtc = useWebRtcCall();

  // AI Voice call state
  const [phase, setPhase] = useState("idle"); // listening | thinking | speaking | idle
  const [muted, setMuted] = useState(false);
  const [heard, setHeard] = useState("");
  const [lastReply, setLastReply] = useState("Tap Start Speaking or wait — I'm listening!");
  const activeRef = useRef(false);
  const recogRef = useRef(null);
  const historyRef = useRef([]);

  const stopAi = () => {
    activeRef.current = false;
    try { recogRef.current?.stop(); } catch { /* noop */ }
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    setPhase("idle");
  };

  const listenLoop = () => {
    if (!activeRef.current) return;
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) {
      setLastReply("Live AI Voice requires Chrome or Edge browser.");
      setPhase("idle");
      return;
    }
    const rec = new SpeechRec();
    rec.lang = voiceLang;
    rec.interimResults = false;
    rec.continuous = false;
    rec.onstart = () => setPhase("listening");
    rec.onresult = async (ev) => {
      const transcriptTxt = (ev.results?.[0]?.[0]?.transcript || "").trim();
      if (!transcriptTxt || !activeRef.current) return;
      setHeard(transcriptTxt);
      setPhase("thinking");
      try {
        const res = await axios.post(`${API}/ai/chat`, {
          message: `Reply concisely (max 2-3 spoken sentences, no markdown/code blocks): ${transcriptTxt}`,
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
          { role: "user", text: transcriptTxt },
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
    rec.onerror = () => { if (activeRef.current) setPhase("idle"); };
    rec.onend = () => { if (activeRef.current && phase === "listening") setPhase("idle"); };
    recogRef.current = rec;
    try { rec.start(); } catch { /* noop */ }
  };

  useEffect(() => {
    if (!open) {
      stopAi();
      return;
    }
    if (mode === "ai") {
      activeRef.current = true;
      historyRef.current = [];
      setHeard("");
      setLastReply("Connected to DIVA-1 Voice! Speak naturally in English, Hindi, or Hinglish.");
      listenLoop();
    } else {
      stopAi();
    }
    return stopAi;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, mode, voiceLang]);

  // Poll live status while connected to Admin Expert queue
  useEffect(() => {
    if (!open || !callId || !callToken) return;
    if (callStatus === "Completed" || callStatus === "Missed") return;
    const id = setInterval(async () => {
      try {
        const res = await axios.get(`${API}/live-calls/${callId}/status`, {
          params: { token: callToken },
        });
        setCallStatus(res.data?.status || "Waiting");
        if (res.data?.handledBy) setHandledBy(res.data.handledBy);
        const list = res.data?.transcript || [];
        setTranscript(list);
        // Speak newly arrived expert messages aloud automatically!
        if (list.length > spokenCountRef.current) {
          const fresh = list.slice(spokenCountRef.current).filter((m) => m.sender === "expert");
          spokenCountRef.current = list.length;
          if (fresh.length && "speechSynthesis" in window && !muted) {
            const u = new SpeechSynthesisUtterance(fresh[fresh.length - 1].text);
            u.lang = voiceLang;
            window.speechSynthesis.speak(u);
          }
        }
      } catch {
        // Keep polling gracefully
      }
    }, 2500);
    return () => clearInterval(id);
  }, [open, callId, callToken, callStatus, muted, voiceLang]);

  const requestExpertCall = async (e) => {
    e.preventDefault();
    setCallErr("");
    if (caller.name.trim().length < 2 || caller.phone.replace(/\D/g, "").length < 10) {
      setCallErr("Please enter your full name and valid 10-digit WhatsApp / Phone number.");
      return;
    }
    setReqBusy(true);
    try {
      const mergedHistory = [...(chatHistory || []).slice(-6), ...historyRef.current.slice(-6)];
      const res = await axios.post(`${API}/live-calls/request`, {
        name: caller.name.trim(),
        phone: caller.phone.trim(),
        topic: caller.topic.trim() || "Live Expert Consultation",
        history: mergedHistory,
      });
      setCallId(res.data.callId);
      setCallToken(res.data.callerToken);
      setCallRef(res.data.refCode);
      setCallStatus("Waiting");
      spokenCountRef.current = 0;
      // Prepare native WebRTC audio offer immediately inside user click gesture (no Jitsi login wall!)
      rtc.startCall({ callId: res.data.callId, role: "caller", callerToken: res.data.callerToken });
    } catch (err) {
      setCallErr(err?.response?.data?.message || "Could not place call right now.");
    } finally {
      setReqBusy(false);
    }
  };

  const sendCallerMsg = async (e) => {
    e.preventDefault();
    if (!msgInput.trim() || !callId) return;
    const text = msgInput.trim();
    setMsgInput("");
    try {
      const res = await axios.post(`${API}/live-calls/${callId}/message`, {
        token: callToken,
        text,
      });
      setTranscript(res.data?.transcript || []);
      spokenCountRef.current = (res.data?.transcript || []).length;
    } catch {
      // Ignore error
    }
  };

  const endEverything = async () => {
    stopAi();
    rtc.stopCall();
    if (callId && callToken && (callStatus === "Waiting" || callStatus === "Active")) {
      axios.post(`${API}/live-calls/${callId}/caller-end`, { token: callToken }).catch(() => {});
    }
    setCallId("");
    setCallToken("");
    setCallStatus("");
    setHandledBy("");
    setTranscript([]);
    onClose();
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#09090B]/95 p-4 backdrop-blur-md">
      <div className="flex w-full max-w-md flex-col overflow-hidden rounded-3xl border border-white/10 bg-[#0E0E14] text-white shadow-2xl">
        {/* TOP MODE SWITCH */}
        <div className="flex gap-1.5 border-b border-white/10 bg-black/40 p-2">
          <button
            type="button"
            onClick={() => setMode("expert")}
            className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-bold transition ${
              mode === "expert" ? "bg-emerald-600 text-white" : "text-slate-400 hover:text-white"
            }`}
          >
            <Headphones size={14} /> Human Expert Call
          </button>
          <button
            type="button"
            onClick={() => setMode("ai")}
            className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-bold transition ${
              mode === "ai" ? "bg-indigo-600 text-white" : "text-slate-400 hover:text-white"
            }`}
          >
            <Sparkles size={14} /> DIVA AI Voice
          </button>
        </div>

        {mode === "expert" ? (
          <div className="p-5">
            {!callId ? (
              <form onSubmit={requestExpertCall} className="space-y-3">
                <div className="text-center">
                  <img src={divaLogo} alt="Expert" className="mx-auto h-16 w-16 rounded-full object-cover ring-2 ring-emerald-400/50" />
                  <h2 className="mt-3 font-display text-lg font-extrabold">Call a Digital In App Expert</h2>
                  <p className="mt-1 text-xs text-slate-400">
                    Aapki call seedha hamare <strong>Admin Panel Live Call Desk</strong> par ring hogi — hamare expert turant pickup karenge!
                  </p>
                </div>
                {callErr && <p className="rounded-lg bg-rose-500/20 px-3 py-2 text-xs text-rose-200">{callErr}</p>}
                <input required placeholder="Your Name *" value={caller.name} onChange={(e) => setCaller({ ...caller, name: e.target.value })} className="h-10 w-full rounded-xl border border-white/15 bg-black/50 px-3 text-sm outline-none focus:border-emerald-400" />
                <input required type="tel" placeholder="Phone / WhatsApp *" value={caller.phone} onChange={(e) => setCaller({ ...caller, phone: e.target.value })} className="h-10 w-full rounded-xl border border-white/15 bg-black/50 px-3 text-sm outline-none focus:border-emerald-400" />
                <input placeholder="Topic (e.g. Website, DineX POS, App, Pricing)" value={caller.topic} onChange={(e) => setCaller({ ...caller, topic: e.target.value })} className="h-10 w-full rounded-xl border border-white/15 bg-black/50 px-3 text-sm outline-none focus:border-emerald-400" />
                <button type="submit" disabled={reqBusy} className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 text-sm font-bold text-white hover:bg-emerald-500 disabled:opacity-50">
                  <PhoneCall size={16} /> {reqBusy ? "Ringing Expert..." : "Ring Expert Now →"}
                </button>
                <div className="flex items-center justify-center gap-4 pt-1 text-[11px] text-slate-400">
                  <a href="tel:+917419064919" className="inline-flex items-center gap-1 text-indigo-300 hover:underline"><Phone size={12} /> +91 74190 64919</a>
                  <a href="https://wa.me/917419064919" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-emerald-400 hover:underline"><FaWhatsapp size={13} /> WhatsApp</a>
                  <button type="button" onClick={endEverything} className="hover:text-white">Close</button>
                </div>
              </form>
            ) : (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <p className={`inline-flex items-center gap-1.5 font-mono-tech text-[10px] font-bold uppercase ${callStatus === "Active" ? "text-emerald-400" : "text-amber-300"}`}>
                      <span className={`h-2 w-2 rounded-full ${callStatus === "Active" ? "bg-emerald-400" : "animate-ping bg-amber-300"}`} />
                      {callStatus === "Active" ? `Connected · ${handledBy}` : callStatus === "Completed" ? "Call Ended" : "Ringing Admin Expert…"}
                    </p>
                    <p className="text-xs text-slate-400">Ref: {callRef}</p>
                  </div>
                  <button type="button" onClick={endEverything} className="flex h-10 w-10 items-center justify-center rounded-full bg-rose-600 text-white hover:bg-rose-500" title="End Call">
                    <PhoneOff size={18} />
                  </button>
                </div>

                <audio ref={rtc.remoteAudioRef} autoPlay playsInline className="hidden" />
                <video
                  ref={rtc.remoteVideoRef}
                  autoPlay
                  playsInline
                  className={rtc.hasRemoteVideo ? "max-h-48 w-full rounded-xl border border-white/15 bg-black object-contain" : "hidden"}
                />

                <div className="rounded-xl border border-white/10 bg-black/50 p-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-2 text-xs font-semibold">
                      <span
                        className={`h-2.5 w-2.5 rounded-full ${
                          rtc.rtcState === "connected"
                            ? "bg-emerald-400"
                            : rtc.rtcState === "failed"
                            ? "bg-rose-400"
                            : "animate-pulse bg-amber-300"
                        }`}
                      />
                      {rtc.rtcState === "connected"
                        ? `Live Voice Connected · ${rtc.durationLabel}`
                        : rtc.rtcState === "connecting"
                        ? "Live Audio Ready — Waiting for Expert to Answer…"
                        : rtc.rtcState === "failed"
                        ? "Direct Audio Unavailable"
                        : "Audio Idle"}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {(rtc.rtcState === "connected" || rtc.rtcState === "connecting") && (
                        <>
                          <button
                            type="button"
                            onClick={rtc.toggleMute}
                            className={`rounded-lg px-2.5 py-1 text-[11px] font-bold ${
                              rtc.micMuted ? "bg-amber-600 text-white" : "bg-white/10 text-white hover:bg-white/20"
                            }`}
                          >
                            {rtc.micMuted ? "Unmute" : "Mute"}
                          </button>
                          {rtc.rtcState === "connected" && (
                            <button
                              type="button"
                              onClick={rtc.toggleScreenShare}
                              className={`rounded-lg px-2.5 py-1 text-[11px] font-bold ${
                                rtc.screenSharing ? "bg-rose-600 text-white" : "bg-indigo-600 text-white hover:bg-indigo-500"
                              }`}
                            >
                              {rtc.screenSharing ? "Stop Share" : "Share Screen"}
                            </button>
                          )}
                        </>
                      )}
                      {rtc.rtcState === "failed" && (
                        <button
                          type="button"
                          onClick={() => rtc.startCall({ callId, role: "caller", callerToken: callToken })}
                          className="rounded-lg bg-indigo-600 px-2.5 py-1 text-[11px] font-bold text-white"
                        >
                          Retry Mic
                        </button>
                      )}
                    </div>
                  </div>
                  {rtc.rtcError && <p className="mt-1.5 text-[11px] text-amber-200">{rtc.rtcError}</p>}
                  <div className="mt-2 flex items-center gap-3 text-[11px] text-slate-400">
                    <a href="tel:+917419064919" className="inline-flex items-center gap-1 text-indigo-300 hover:underline"><Phone size={11} /> Call Phone</a>
                    <a href="https://wa.me/917419064919" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-emerald-400 hover:underline"><FaWhatsapp size={12} /> WhatsApp</a>
                  </div>
                </div>

                <div className="scrollbar-dark max-h-52 space-y-2 overflow-y-auto rounded-xl border border-white/10 bg-black/40 p-3 text-xs">
                  {transcript.map((m, i) => (
                    <div key={i} className={`flex ${m.sender === "client" ? "justify-end" : "justify-start"}`}>
                      <div className={`max-w-[85%] rounded-xl px-3 py-1.5 ${m.sender === "client" ? "bg-emerald-600 text-white" : "bg-white/10 text-slate-100"}`}>
                        <p className="text-[9px] font-bold opacity-75">{m.name || m.sender}</p>
                        <p>{m.text}</p>
                      </div>
                    </div>
                  ))}
                </div>

                <form onSubmit={sendCallerMsg} className="flex gap-2">
                  <input value={msgInput} onChange={(e) => setMsgInput(e.target.value)} placeholder="Type message for expert..." className="h-9 flex-1 rounded-xl border border-white/15 bg-black/50 px-3 text-xs outline-none focus:border-emerald-400" />
                  <button type="submit" className="rounded-xl bg-emerald-600 px-3 text-white hover:bg-emerald-500">
                    <Send size={14} />
                  </button>
                </form>
              </div>
            )}
          </div>
        ) : (
          <div className="flex flex-col items-center p-6 text-center">
            <div className={`relative rounded-full p-2 transition ${phase === "listening" ? "ring-4 ring-emerald-400/60" : phase === "speaking" ? "ring-4 ring-indigo-400/70" : phase === "thinking" ? "ring-4 ring-amber-400/60" : "ring-2 ring-white/15"}`}>
              <img src={divaLogo} alt="DIVA AI Voice" className="h-28 w-28 rounded-full object-cover shadow-2xl" />
              <span className="absolute bottom-2 right-2 flex h-7 w-7 items-center justify-center rounded-full bg-[#09090B] ring-2 ring-white/20">
                {phase === "speaking" ? <Volume2 size={14} className="text-indigo-300" /> : <Mic size={14} className={phase === "listening" ? "text-emerald-400" : "text-slate-400"} />}
              </span>
            </div>

            <p className="mt-4 font-mono-tech text-xs uppercase tracking-widest text-indigo-300">
              {phase === "listening" ? "Listening…" : phase === "thinking" ? "DIVA-1 Fast Thinking…" : phase === "speaking" ? "Speaking…" : "Paused"}
            </p>
            <h2 className="mt-1 font-display text-xl font-extrabold">DIVA Live Voice Call</h2>
            {heard && <p className="mt-3 rounded-xl bg-white/[0.06] px-4 py-2 text-xs text-slate-300">You: &ldquo;{heard}&rdquo;</p>}
            <p className="mt-2 max-w-sm text-sm leading-6 text-indigo-100">{lastReply}</p>

            <div className="mt-6 flex items-center gap-3">
              <button type="button" onClick={() => { if (phase === "idle") { activeRef.current = true; listenLoop(); } else setMuted((m) => !m); }} className="flex h-12 w-12 items-center justify-center rounded-full bg-white/10 hover:bg-white/20">
                {muted ? <MicOff size={20} className="text-amber-300" /> : <Mic size={20} />}
              </button>
              <button type="button" onClick={() => setMode("expert")} className="inline-flex h-12 items-center gap-1.5 rounded-full bg-emerald-600 px-4 text-xs font-bold hover:bg-emerald-500">
                <Headphones size={15} /> Transfer to Expert
              </button>
              <button type="button" onClick={endEverything} className="flex h-12 w-12 items-center justify-center rounded-full bg-rose-600 hover:bg-rose-500">
                <PhoneOff size={20} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
