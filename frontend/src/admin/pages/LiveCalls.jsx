import { useEffect, useRef, useState } from "react";
import axios from "axios";
import {
  Mic,
  MicOff,
  Phone,
  PhoneCall,
  PhoneOff,
  RefreshCw,
  Send,
} from "lucide-react";
import { FaWhatsapp } from "react-icons/fa";
import API from "../../api/api";
import { getAuthHeaders } from "../auth";
import useWebRtcCall from "../../utils/useWebRtcCall";

function cleanWa(phone = "") {
  const d = String(phone).replace(/\D/g, "");
  if (!d) return "";
  return d.length === 10 ? `91${d}` : d;
}

export default function LiveCalls({ authToken = "" }) {
  const [calls, setCalls] = useState([]);
  const [selectedId, setSelectedId] = useState("");
  const [replyText, setReplyText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const prevWaitingRef = useRef(0);
  const rtc = useWebRtcCall();

  const bearerToken = () => {
    if (authToken) return authToken;
    const h = getAuthHeaders();
    const raw = h?.Authorization || "";
    return raw.startsWith("Bearer ") ? raw.slice(7).trim() : "";
  };

  const reqHeaders = () =>
    authToken
      ? { headers: { Authorization: `Bearer ${authToken}` } }
      : { headers: getAuthHeaders() };

  const playRing = () => {
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      const ctx = new Ctx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(660, ctx.currentTime);
      osc.frequency.setValueAtTime(880, ctx.currentTime + 0.15);
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.45);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.45);
    } catch {
      // Ignore autoplay restrictions
    }
  };

  const fetchQueue = async () => {
    if (!API) return;
    try {
      const res = await axios.get(`${API}/live-calls/queue`, reqHeaders());
      const list = res.data?.calls || [];
      const waiting = Number(res.data?.waitingCount || 0);
      if (waiting > prevWaitingRef.current) playRing();
      prevWaitingRef.current = waiting;
      setCalls(list);
      setError("");
      if (!selectedId && list.length) {
        const firstActive = list.find((c) => c.status === "Waiting" || c.status === "Active");
        setSelectedId((firstActive || list[0])._id);
      }
    } catch (err) {
      setError(err?.response?.data?.message || "Unable to load live call queue.");
    }
  };

  useEffect(() => {
    fetchQueue();
    const id = setInterval(fetchQueue, 4000);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authToken]);

  const selected = calls.find((c) => c._id === selectedId) || null;
  const waitingCalls = calls.filter((c) => c.status === "Waiting");
  const activeCalls = calls.filter((c) => c.status === "Active");

  const acceptCall = async (call) => {
    setBusy(true);
    try {
      const res = await axios.post(`${API}/live-calls/${call._id}/accept`, {}, reqHeaders());
      setCalls((prev) => prev.map((c) => (c._id === call._id ? res.data.call : c)));
      setSelectedId(call._id);
      // Connect native in-browser WebRTC live voice directly inside Admin CMS!
      rtc.startCall({ callId: call._id, role: "expert", bearerToken: bearerToken() });
    } catch (err) {
      alert(err?.response?.data?.message || "Failed to accept call.");
    } finally {
      setBusy(false);
    }
  };

  const sendReply = async (e) => {
    e.preventDefault();
    if (!selected || !replyText.trim()) return;
    setBusy(true);
    try {
      const res = await axios.post(
        `${API}/live-calls/${selected._id}/reply`,
        { text: replyText.trim() },
        reqHeaders()
      );
      setCalls((prev) => prev.map((c) => (c._id === selected._id ? res.data.call : c)));
      setReplyText("");
    } catch (err) {
      alert(err?.response?.data?.message || "Could not send reply.");
    } finally {
      setBusy(false);
    }
  };

  const endCall = async (call, status = "Completed") => {
    setBusy(true);
    rtc.stopCall();
    try {
      const res = await axios.post(
        `${API}/live-calls/${call._id}/end`,
        { status },
        reqHeaders()
      );
      setCalls((prev) => prev.map((c) => (c._id === call._id ? res.data.call : c)));
    } catch {
      alert("Could not update call.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <audio ref={rtc.remoteAudioRef} autoPlay playsInline className="hidden" />
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="font-display text-2xl font-extrabold text-slate-950">Live Expert Call Desk</h1>
            {waitingCalls.length > 0 && (
              <span className="inline-flex animate-pulse items-center gap-1.5 rounded-full bg-rose-600 px-3 py-1 font-mono-tech text-xs font-bold text-white">
                <PhoneCall size={12} /> {waitingCalls.length} Ringing!
              </span>
            )}
          </div>
          <p className="mt-1 text-sm text-slate-500">
            Visitors clicking <strong>Live Call</strong> inside DIVA AI ring here — pick up, chat live (spoken aloud to caller), or join the HD Voice/Video room!
          </p>
        </div>
        <button
          type="button"
          onClick={fetchQueue}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
        >
          <RefreshCw size={13} /> Refresh
        </button>
      </div>

      {error && <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</div>}

      <div className="grid gap-5 lg:grid-cols-12">
        {/* LEFT QUEUE */}
        <div className="space-y-3 lg:col-span-5">
          <p className="font-mono-tech text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            Queue ({waitingCalls.length} Waiting · {activeCalls.length} Active)
          </p>
          {calls.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
              No live calls yet. When a client taps <strong>Live Call → Human Expert</strong> on DIVA AI, it will ring right here!
            </div>
          ) : (
            <div className="max-h-[540px] space-y-2.5 overflow-y-auto pr-1">
              {calls.map((c) => {
                const isSelected = selected?._id === c._id;
                const badge =
                  c.status === "Waiting"
                    ? "bg-rose-600 text-white animate-pulse"
                    : c.status === "Active"
                    ? "bg-emerald-600 text-white"
                    : c.status === "Missed"
                    ? "bg-amber-100 text-amber-800"
                    : "bg-slate-100 text-slate-600";
                return (
                  <div
                    key={c._id}
                    onClick={() => setSelectedId(c._id)}
                    className={`cursor-pointer rounded-2xl border p-4 transition ${
                      isSelected ? "border-indigo-500 bg-indigo-50/40" : "border-slate-200 bg-white hover:border-slate-300"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="font-display text-sm font-bold text-slate-950">{c.callerName}</p>
                        <p className="text-xs text-slate-500">{c.callerPhone} · {c.refCode}</p>
                      </div>
                      <span className={`shrink-0 rounded-full px-2.5 py-0.5 font-mono-tech text-[10px] font-bold ${badge}`}>
                        {c.status}
                      </span>
                    </div>
                    <p className="mt-1.5 line-clamp-1 text-xs font-medium text-slate-700">{c.topic}</p>
                    <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[10px] text-slate-400">
                        {new Date(c.createdAt).toLocaleString("en-IN")}
                        {c.handledBy ? ` · ${c.handledBy}` : ""}
                      </span>
                      {c.status === "Waiting" && (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={(e) => { e.stopPropagation(); acceptCall(c); }}
                          className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1 text-[11px] font-bold text-white hover:bg-emerald-500"
                        >
                          <PhoneCall size={12} /> Pick Up Call
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* RIGHT ACTIVE CALL WORKSPACE */}
        <div className="lg:col-span-7">
          {!selected ? (
            <div className="flex h-full min-h-[360px] items-center justify-center rounded-2xl border border-slate-200 bg-white p-8 text-sm text-slate-500">
              Select a call from the queue to answer or review transcript.
            </div>
          ) : (
            <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-slate-950 p-5 text-white">
                <div>
                  <p className="font-mono-tech text-[10px] text-indigo-300">{selected.refCode} · {selected.status}</p>
                  <h2 className="font-display text-lg font-extrabold">{selected.callerName}</h2>
                  <p className="text-xs text-slate-300">{selected.topic}</p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {selected.status === "Waiting" && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => acceptCall(selected)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-500"
                    >
                      <PhoneCall size={14} /> Pick Up Call
                    </button>
                  )}
                  {selected.status === "Active" && (
                    <button
                      type="button"
                      onClick={() =>
                        rtc.rtcState === "connected" || rtc.rtcState === "connecting"
                          ? rtc.toggleMute()
                          : rtc.startCall({ callId: selected._id, role: "expert", bearerToken: bearerToken() })
                      }
                      className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold text-white ${
                        rtc.rtcState === "connected"
                          ? rtc.micMuted
                            ? "bg-amber-600"
                            : "bg-emerald-600"
                          : "bg-indigo-600 hover:bg-indigo-500"
                      }`}
                    >
                      {rtc.rtcState === "connected" ? (
                        rtc.micMuted ? <><MicOff size={14} /> Unmute ({rtc.durationLabel})</> : <><Mic size={14} /> Live Audio ({rtc.durationLabel})</>
                      ) : rtc.rtcState === "connecting" ? (
                        <>Connecting Audio…</>
                      ) : (
                        <><Mic size={14} /> Join Live Audio</>
                      )}
                    </button>
                  )}
                  <a
                    href={`tel:${selected.callerPhone}`}
                    className="inline-flex items-center gap-1 rounded-lg border border-white/20 px-2.5 py-2 text-xs font-semibold hover:bg-white/10"
                    title="Call phone directly"
                  >
                    <Phone size={13} />
                  </a>
                  {cleanWa(selected.callerPhone) && (
                    <a
                      href={`https://wa.me/${cleanWa(selected.callerPhone)}?text=${encodeURIComponent(
                        `Hi ${selected.callerName}, Digital In App expert here regarding ${selected.topic} (${selected.refCode}).`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-lg bg-emerald-700 px-2.5 py-2 text-xs font-semibold hover:bg-emerald-600"
                      title="WhatsApp Caller"
                    >
                      <FaWhatsapp size={14} />
                    </a>
                  )}
                  {(selected.status === "Waiting" || selected.status === "Active") && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => endCall(selected, selected.status === "Waiting" ? "Missed" : "Completed")}
                      className="inline-flex items-center gap-1 rounded-lg bg-rose-600 px-3 py-2 text-xs font-bold text-white hover:bg-rose-500"
                    >
                      <PhoneOff size={13} /> {selected.status === "Waiting" ? "Dismiss" : "End"}
                    </button>
                  )}
                </div>
              </div>

              <video
                ref={rtc.remoteVideoRef}
                autoPlay
                playsInline
                className={rtc.hasRemoteVideo ? "max-h-72 w-full border-b border-slate-200 bg-black object-contain" : "hidden"}
              />
              {rtc.rtcError && (
                <div className="border-b border-amber-200 bg-amber-50 px-5 py-2 text-xs text-amber-800">
                  {rtc.rtcError}
                </div>
              )}
              <div className="max-h-[340px] flex-1 space-y-2.5 overflow-y-auto bg-slate-50 p-5 text-sm">
                {(selected.transcript || []).map((m, idx) => (
                  <div key={idx} className={`flex ${m.sender === "expert" ? "justify-end" : "justify-start"}`}>
                    <div
                      className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 text-xs leading-5 ${
                        m.sender === "expert"
                          ? "bg-indigo-600 text-white"
                          : m.sender === "ai"
                          ? "border border-indigo-200 bg-indigo-50 text-indigo-950"
                          : "border border-slate-200 bg-white text-slate-900"
                      }`}
                    >
                      <p className="mb-0.5 text-[10px] font-bold opacity-75">
                        {m.name || (m.sender === "expert" ? "Expert" : m.sender === "ai" ? "DIVA AI" : selected.callerName)}
                      </p>
                      <p className="whitespace-pre-wrap">{m.text}</p>
                    </div>
                  </div>
                ))}
              </div>

              <form onSubmit={sendReply} className="flex items-center gap-2 border-t border-slate-200 bg-white p-4">
                <input
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder="Type reply (spoken aloud live to caller's browser)..."
                  className="h-10 flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-xs outline-none focus:border-indigo-500"
                />
                <button
                  type="submit"
                  disabled={busy || !replyText.trim()}
                  className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-slate-950 px-4 text-xs font-bold text-white hover:bg-indigo-600 disabled:opacity-50"
                >
                  <Send size={13} /> Send
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
