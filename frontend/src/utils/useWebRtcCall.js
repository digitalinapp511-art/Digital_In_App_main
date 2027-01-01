import { useCallback, useEffect, useRef, useState } from "react";
import axios from "axios";
import API from "../api/api";

const ICE_SERVERS = [
  { urls: "stun:stun.l.google.com:19302" },
  { urls: "stun:stun1.l.google.com:19302" },
  { urls: "stun:stun2.l.google.com:19302" },
];

export default function useWebRtcCall() {
  const [rtcState, setRtcState] = useState("idle"); // idle | connecting | connected | failed
  const [rtcError, setRtcError] = useState("");
  const [micMuted, setMicMuted] = useState(false);
  const [screenSharing, setScreenSharing] = useState(false);
  const [hasRemoteVideo, setHasRemoteVideo] = useState(false);
  const [seconds, setSeconds] = useState(0);

  const pcRef = useRef(null);
  const localStreamRef = useRef(null);
  const screenStreamRef = useRef(null);
  const screenSenderRef = useRef(null);
  const remoteAudioRef = useRef(null);
  const remoteVideoRef = useRef(null);
  const signalMetaRef = useRef(null);
  const pollRef = useRef(null);
  const timerRef = useRef(null);
  const seenCandidatesRef = useRef(new Set());
  const remoteDescSetRef = useRef(false);
  const pendingIceRef = useRef([]);

  const stopCall = useCallback(() => {
    if (pollRef.current) {
      clearInterval(pollRef.current);
      pollRef.current = null;
    }
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (pcRef.current) {
      try {
        pcRef.current.close();
      } catch {
        // Ignore close error
      }
      pcRef.current = null;
    }
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach((t) => {
        try {
          t.stop();
        } catch {
          // Ignore stop error
        }
      });
      localStreamRef.current = null;
    }
    if (screenStreamRef.current) {
      screenStreamRef.current.getTracks().forEach((t) => {
        try {
          t.stop();
        } catch {
          // Ignore stop error
        }
      });
      screenStreamRef.current = null;
    }
    screenSenderRef.current = null;
    if (remoteAudioRef.current) {
      remoteAudioRef.current.srcObject = null;
    }
    if (remoteVideoRef.current) {
      remoteVideoRef.current.srcObject = null;
    }
    seenCandidatesRef.current = new Set();
    pendingIceRef.current = [];
    remoteDescSetRef.current = false;
    setRtcState("idle");
    setMicMuted(false);
    setScreenSharing(false);
    setHasRemoteVideo(false);
    setSeconds(0);
  }, []);

  const toggleMute = useCallback(() => {
    if (!localStreamRef.current) return;
    setMicMuted((prev) => {
      const next = !prev;
      localStreamRef.current.getAudioTracks().forEach((t) => {
        t.enabled = !next;
      });
      return next;
    });
  }, []);

  const toggleScreenShare = useCallback(async () => {
    const pc = pcRef.current;
    const meta = signalMetaRef.current;
    if (!pc || !meta) return;

    if (screenSharing && screenStreamRef.current) {
      screenStreamRef.current.getTracks().forEach((t) => t.stop());
      screenStreamRef.current = null;
      if (screenSenderRef.current) {
        try {
          pc.removeTrack(screenSenderRef.current);
        } catch {
          // Ignore remove error
        }
        screenSenderRef.current = null;
      }
      setScreenSharing(false);
      return;
    }

    try {
      if (!navigator.mediaDevices?.getDisplayMedia) {
        setRtcError("Screen sharing is supported on desktop Chrome/Edge/Firefox.");
        return;
      }
      const disp = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: false });
      const videoTrack = disp.getVideoTracks()[0];
      screenStreamRef.current = disp;
      screenSenderRef.current = pc.addTrack(videoTrack, disp);
      setScreenSharing(true);

      // Clean renegotiation offer so the opposite peer displays the shared screen immediately
      if (meta.role === "caller") {
        const offer = await pc.createOffer();
        await pc.setLocalDescription(offer);
        await axios.post(
          `${API}/live-calls/${meta.callId}/signal`,
          { type: "offer", data: { type: offer.type, sdp: offer.sdp }, token: meta.callerToken },
        ).catch(() => {});
      }

      videoTrack.onended = () => {
        if (screenSenderRef.current && pcRef.current) {
          try { pcRef.current.removeTrack(screenSenderRef.current); } catch { /* noop */ }
          screenSenderRef.current = null;
        }
        screenStreamRef.current = null;
        setScreenSharing(false);
      };
    } catch {
      setScreenSharing(false);
    }
  }, [screenSharing]);

  const startCall = useCallback(
    async ({ callId, role, callerToken = "", bearerToken = "" }) => {
      stopCall();
      signalMetaRef.current = { callId, role, callerToken, bearerToken };
      setRtcError("");
      setRtcState("connecting");

      const authHeaders = bearerToken
        ? { headers: { Authorization: `Bearer ${bearerToken}` } }
        : undefined;
      const sendSignal = (type, data) =>
        axios.post(
          `${API}/live-calls/${callId}/signal`,
          { type, data, ...(callerToken ? { token: callerToken } : {}) },
          authHeaders
        );
      const getSignal = () =>
        axios.get(`${API}/live-calls/${callId}/signal`, {
          ...(authHeaders || {}),
          params: callerToken ? { token: callerToken } : undefined,
        });

      try {
        if (!navigator.mediaDevices?.getUserMedia) {
          throw new Error("Your browser does not support live audio calling. Please use Chrome/Edge or call by phone.");
        }
        const stream = await navigator.mediaDevices.getUserMedia({
          audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
          video: false,
        });
        localStreamRef.current = stream;

        const pc = new RTCPeerConnection({ iceServers: ICE_SERVERS });
        pcRef.current = pc;

        stream.getTracks().forEach((track) => pc.addTrack(track, stream));

        pc.ontrack = (event) => {
          const [remoteStream] = event.streams || [];
          if (!remoteStream) return;
          if (event.track.kind === "video") {
            setHasRemoteVideo(true);
            if (remoteVideoRef.current) {
              remoteVideoRef.current.srcObject = remoteStream;
              remoteVideoRef.current.play().catch(() => {});
            }
          } else if (remoteAudioRef.current) {
            remoteAudioRef.current.srcObject = remoteStream;
            remoteAudioRef.current.play().catch(() => {});
          }
        };

        pc.onicecandidate = (event) => {
          if (event.candidate) {
            sendSignal("candidate", event.candidate.toJSON()).catch(() => {});
          }
        };

        pc.onconnectionstatechange = () => {
          const st = pc.connectionState;
          if (st === "connected") {
            setRtcState("connected");
            if (!timerRef.current) {
              timerRef.current = setInterval(() => setSeconds((s) => s + 1), 1000);
            }
          } else if (st === "failed") {
            setRtcState("failed");
            setRtcError("Direct audio blocked by network firewall. Use Phone Call or live chat below.");
          } else if (st === "closed") {
            setRtcState("idle");
          }
        };

        const addIceList = async (list = []) => {
          for (const cand of list) {
            const key = JSON.stringify(cand);
            if (!cand || seenCandidatesRef.current.has(key)) continue;
            seenCandidatesRef.current.add(key);
            if (remoteDescSetRef.current) {
              try {
                await pc.addIceCandidate(new RTCIceCandidate(cand));
              } catch {
                // Ignore stale ICE
              }
            } else {
              pendingIceRef.current.push(cand);
            }
          }
        };

        const flushIce = async () => {
          const queued = pendingIceRef.current;
          pendingIceRef.current = [];
          for (const cand of queued) {
            try {
              await pc.addIceCandidate(new RTCIceCandidate(cand));
            } catch {
              // Ignore stale ICE
            }
          }
        };

        if (role === "caller") {
          await sendSignal("reset", null).catch(() => {});
          const offer = await pc.createOffer({ offerToReceiveAudio: true });
          await pc.setLocalDescription(offer);
          await sendSignal("offer", { type: offer.type, sdp: offer.sdp });
        }

        const pollSignal = async () => {
          if (!pcRef.current) return;
          try {
            const res = await getSignal();
            const { offer, answer, candidates, callStatus } = res.data || {};
            if (callStatus === "Completed" || callStatus === "Missed") {
              stopCall();
              return;
            }
            if (role === "expert" && offer && pc.signalingState !== "have-local-offer") {
              const curSdp = pc.remoteDescription?.sdp || "";
              if (!remoteDescSetRef.current || curSdp !== offer.sdp) {
                await pc.setRemoteDescription(new RTCSessionDescription(offer));
                remoteDescSetRef.current = true;
                const ans = await pc.createAnswer();
                await pc.setLocalDescription(ans);
                await sendSignal("answer", { type: ans.type, sdp: ans.sdp });
                await flushIce();
              }
            }
            if (role === "caller" && answer) {
              const curAns = pc.remoteDescription?.sdp || "";
              if (!remoteDescSetRef.current || (pc.signalingState === "have-local-offer" && curAns !== answer.sdp)) {
                await pc.setRemoteDescription(new RTCSessionDescription(answer));
                remoteDescSetRef.current = true;
                await flushIce();
              }
            }
            await addIceList(candidates || []);
          } catch {
            // Keep retrying silently while connecting
          }
        };

        await pollSignal();
        pollRef.current = setInterval(pollSignal, 1200);
      } catch (err) {
        const msg =
          err?.name === "NotAllowedError"
            ? "Microphone permission denied. Please allow mic access in your browser."
            : err?.message || "Could not start live audio call.";
        setRtcError(msg);
        setRtcState("failed");
      }
    },
    [stopCall]
  );

  useEffect(() => stopCall, [stopCall]);

  const durationLabel = `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(
    seconds % 60
  ).padStart(2, "0")}`;

  return {
    rtcState,
    rtcError,
    micMuted,
    screenSharing,
    hasRemoteVideo,
    durationLabel,
    remoteAudioRef,
    remoteVideoRef,
    startCall,
    stopCall,
    toggleMute,
    toggleScreenShare,
  };
}
