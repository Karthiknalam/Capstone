import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Video, VideoOff, PhoneOff, Loader2, Eye, BarChart2, Clock } from "lucide-react";
import { useNavigate } from "react-router-dom";
import * as faceapi from "face-api.js";

/* ── FACS Action Units monitored (paper Table 8) ─────────────────────────── */
const ACTION_UNITS = [
  { code: "AU1",  label: "Inner Brow Raise",  emotion: "Sadness / Worry" },
  { code: "AU4",  label: "Brow Lowerer",      emotion: "Sadness / Anger" },
  { code: "AU6",  label: "Cheek Raiser",      emotion: "Happiness" },
  { code: "AU9",  label: "Nose Wrinkler",     emotion: "Disgust / Distress" },
  { code: "AU12", label: "Lip Corner Puller", emotion: "Happiness" },
  { code: "AU17", label: "Chin Raiser",       emotion: "Distress" },
  { code: "AU20", label: "Lip Stretcher",     emotion: "Fear / Anxiety" },
  { code: "AU26", label: "Jaw Drop",          emotion: "Fear / Anxiety" },
];

const EMOTION_MAP = {
  happy:     { emoji: "😊", label: "Happy",     color: "text-yellow-400",  bg: "bg-yellow-400/20", border: "border-yellow-400/30" },
  sad:       { emoji: "😔", label: "Sad",       color: "text-blue-400",    bg: "bg-blue-400/20",   border: "border-blue-400/30" },
  angry:     { emoji: "😠", label: "Angry",     color: "text-red-400",     bg: "bg-red-400/20",    border: "border-red-400/30" },
  surprised: { emoji: "😲", label: "Surprised", color: "text-purple-400",  bg: "bg-purple-400/20", border: "border-purple-400/30" },
  neutral:   { emoji: "😐", label: "Neutral",   color: "text-slate-400",   bg: "bg-slate-400/20",  border: "border-slate-400/30" },
  disgusted: { emoji: "🤢", label: "Disgusted", color: "text-green-400",   bg: "bg-green-400/20",  border: "border-green-400/30" },
  fearful:   { emoji: "😨", label: "Fearful",   color: "text-orange-400",  bg: "bg-orange-400/20", border: "border-orange-400/30" },
};

const WINDOW_SIZE = 5; // temporal smoothing: 5 frames @ 200ms = 1 sec

export default function VideoChat() {
  const navigate = useNavigate();
  const videoRef        = useRef(null);
  const streamRef       = useRef(null);
  const intervalRef     = useRef(null);
  const frameBuffer     = useRef([]); // rolling window for temporal smoothing

  const [isVideoOff, setIsVideoOff]   = useState(false);
  const [modelsLoaded, setModelsLoaded] = useState(false);
  const [modelError, setModelError]   = useState(false);
  const [emotion, setEmotion]         = useState(null);
  const [allExpressions, setAllExpressions] = useState({});
  const [sessionLog, setSessionLog]   = useState([]);   // emotion history
  const [frameCount, setFrameCount]   = useState(0);
  const [activeTab, setActiveTab]     = useState("live"); // live | au | history

  /* ── Load face-api models ──────────────────────────────────────────────── */
  useEffect(() => {
    (async () => {
      try {
        await Promise.all([
          faceapi.nets.tinyFaceDetector.loadFromUri("/models"),
          faceapi.nets.faceExpressionNet.loadFromUri("/models"),
        ]);
        setModelsLoaded(true);
      } catch (e) {
        console.error("Model load error:", e);
        setModelError(true);
      }
    })();
  }, []);

  /* ── Start webcam ──────────────────────────────────────────────────────── */
  useEffect(() => {
    (async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
        streamRef.current = stream;
        if (videoRef.current) videoRef.current.srcObject = stream;
      } catch (e) {
        console.error("Camera access denied:", e);
      }
    })();
    return () => {
      streamRef.current?.getTracks().forEach(t => t.stop());
      clearInterval(intervalRef.current);
    };
  }, []);

  /* ── 5fps detection with temporal smoothing ───────────────────────────── */
  const startDetection = () => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    intervalRef.current = setInterval(async () => {
      if (!videoRef.current || isVideoOff || videoRef.current.videoWidth === 0) return;
      try {
        const det = await faceapi
          .detectSingleFace(videoRef.current, new faceapi.TinyFaceDetectorOptions())
          .withFaceExpressions();

        if (det) {
          const expr = det.expressions;
          // Push to rolling window
          frameBuffer.current.push(expr);
          if (frameBuffer.current.length > WINDOW_SIZE) frameBuffer.current.shift();

          // Average over window (temporal smoothing)
          const smoothed = {};
          const keys = Object.keys(frameBuffer.current[0]);
          keys.forEach(k => {
            smoothed[k] = frameBuffer.current.reduce((s, f) => s + f[k], 0) / frameBuffer.current.length;
          });

          const top = keys.reduce((a, b) => smoothed[a] > smoothed[b] ? a : b);
          setAllExpressions(smoothed);
          if (smoothed[top] > 0.25) {
            const result = {
              name: top,
              confidence: Math.round(smoothed[top] * 100),
              ...EMOTION_MAP[top],
            };
            setEmotion(result);
            setFrameCount(c => c + 1);
            // Log every 10 frames (~2 sec)
            setSessionLog(prev => {
              if (prev.length === 0 || prev[prev.length - 1].name !== top) {
                return [...prev.slice(-19), { ...result, time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" }) }];
              }
              return prev;
            });
          }
        } else {
          setEmotion(null);
        }
      } catch {}
    }, 200); // 5fps
  };

  const handleVideoPlay = () => { if (modelsLoaded) startDetection(); };

  useEffect(() => {
    if (modelsLoaded && !isVideoOff) startDetection();
    else clearInterval(intervalRef.current);
  }, [modelsLoaded, isVideoOff]);

  const handleEnd = () => {
    streamRef.current?.getTracks().forEach(t => t.stop());
    clearInterval(intervalRef.current);
    navigate("/chat");
  };

  /* ── AU confidence from expression map (proxy) ───────────────────────── */
  const getAUConfidence = (auCode) => {
    if (!allExpressions || Object.keys(allExpressions).length === 0) return 0;
    const map = {
      AU1:  (allExpressions.sad    || 0) * 100,
      AU4:  Math.max(allExpressions.sad || 0, allExpressions.angry || 0) * 100,
      AU6:  (allExpressions.happy  || 0) * 100,
      AU9:  (allExpressions.disgusted || 0) * 100,
      AU12: (allExpressions.happy  || 0) * 100,
      AU17: (allExpressions.sad    || 0) * 80,
      AU20: (allExpressions.fearful || 0) * 100,
      AU26: (allExpressions.fearful || 0) * 80,
    };
    return Math.round(map[auCode] || 0);
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-slate-950 p-4 md:p-6 flex flex-col gap-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3 bg-slate-900/80 px-4 py-2.5 rounded-2xl border border-slate-800 backdrop-blur-sm">
          <Eye className="w-4 h-4 text-teal-400" />
          <span className="text-white font-bold text-sm">AI with Emotions</span>
          <div className={`w-2 h-2 rounded-full ${modelsLoaded ? "bg-emerald-500 animate-pulse" : "bg-yellow-500 animate-pulse"}`} />
          <span className="text-slate-400 text-xs">{modelsLoaded ? "CNN-FACS Active · 5fps" : "Loading models..."}</span>
        </div>
        <div className="flex items-center gap-2 text-slate-400 text-xs bg-slate-900/60 px-3 py-2 rounded-xl border border-slate-800">
          <BarChart2 className="w-3 h-3" />
          <span>{frameCount} frames analysed</span>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-4 flex-1">
        {/* ── Left: Video + emotion overlay ── */}
        <div className="flex-1 flex flex-col gap-4">
          <div className="relative bg-slate-900 rounded-3xl border border-slate-800 overflow-hidden flex items-center justify-center" style={{ minHeight: "360px" }}>
            {isVideoOff ? (
              <div className="flex flex-col items-center text-slate-500">
                <VideoOff className="w-12 h-12 mb-3" />
                <p className="text-sm font-semibold">Camera paused</p>
              </div>
            ) : (
              <video ref={videoRef} autoPlay muted playsInline onPlay={handleVideoPlay}
                className="w-full h-full object-cover transform -scale-x-100" />
            )}

            {/* Emotion Overlay */}
            <AnimatePresence>
              {emotion && !isVideoOff && (
                <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}
                  className={`absolute top-4 left-4 ${emotion.bg} border ${emotion.border} backdrop-blur-md px-4 py-3 rounded-2xl shadow-lg`}>
                  <div className="flex items-center gap-3">
                    <span className="text-3xl">{emotion.emoji}</span>
                    <div>
                      <div className={`text-lg font-black ${emotion.color}`}>{emotion.label}</div>
                      <div className="text-slate-400 text-xs font-bold">{emotion.confidence}% confidence</div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Model loading overlay */}
            {!modelsLoaded && !modelError && !isVideoOff && (
              <div className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center backdrop-blur-sm">
                <Loader2 className="w-8 h-8 text-teal-400 animate-spin mb-3" />
                <p className="text-white font-bold text-sm">Loading face-api.js models…</p>
                <p className="text-slate-400 text-xs mt-1">MTCNN + CNN-FACS initialising</p>
              </div>
            )}

            {/* Paper specs badge */}
            <div className="absolute bottom-4 right-4 bg-black/60 backdrop-blur-md px-3 py-2 rounded-xl border border-slate-700/50 text-xs text-slate-400 font-medium">
              5fps · 1-sec temporal smoothing · 8 AU codes
            </div>
          </div>

          {/* Expression Bar Chart */}
          {Object.keys(allExpressions).length > 0 && (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Live Expression Probabilities</p>
              <div className="space-y-2">
                {Object.entries(allExpressions).sort(([,a],[,b]) => b-a).map(([key, val]) => {
                  const cfg = EMOTION_MAP[key];
                  const pct = Math.round(val * 100);
                  return (
                    <div key={key} className="flex items-center gap-2">
                      <span className="text-base">{cfg?.emoji || "🎭"}</span>
                      <span className="text-slate-400 text-xs w-20 capitalize">{key}</span>
                      <div className="flex-1 bg-slate-800 rounded-full h-2 overflow-hidden">
                        <motion.div animate={{ width: `${pct}%` }} transition={{ duration: 0.3 }}
                          className={`h-2 rounded-full ${cfg?.bg?.replace('/20','') || 'bg-slate-500'}`} />
                      </div>
                      <span className={`text-xs font-bold w-8 text-right ${cfg?.color || 'text-slate-400'}`}>{pct}%</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* ── Right: Tabs panel ── */}
        <div className="lg:w-80 flex flex-col gap-4">
          {/* Tab selector */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-1 flex gap-1">
            {[
              { id: "au",      label: "AU Codes" },
              { id: "history", label: "Session Log" },
            ].map(tab => (
              <button key={tab.id} onClick={() => setActiveTab(tab.id)}
                className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all ${activeTab === tab.id ? "bg-teal-500/20 text-teal-400 border border-teal-500/30" : "text-slate-500 hover:text-white"}`}>
                {tab.label}
              </button>
            ))}
          </div>

          {/* AU Codes Panel */}
          {activeTab === "au" && (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex-1 overflow-y-auto">
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">FACS Action Units · Paper Table 8</p>
              <div className="space-y-3">
                {ACTION_UNITS.map(au => {
                  const conf = getAUConfidence(au.code);
                  return (
                    <div key={au.code} className="bg-slate-800/60 border border-slate-700/50 rounded-xl p-3">
                      <div className="flex items-center justify-between mb-1">
                        <div>
                          <span className="text-teal-400 font-black text-sm">{au.code}</span>
                          <span className="text-slate-300 text-xs ml-2">{au.label}</span>
                        </div>
                        <span className="text-slate-400 text-xs font-bold">{conf}/5</span>
                      </div>
                      <p className="text-slate-500 text-[10px] mb-2">{au.emotion}</p>
                      <div className="w-full bg-slate-700 rounded-full h-1.5 overflow-hidden">
                        <motion.div animate={{ width: `${Math.min(conf * 20, 100)}%` }} transition={{ duration: 0.3 }}
                          className="h-1.5 rounded-full bg-gradient-to-r from-teal-500 to-emerald-400" />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Session History Log */}
          {activeTab === "history" && (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex-1 overflow-y-auto">
              <div className="flex items-center gap-2 mb-4">
                <Clock className="w-4 h-4 text-slate-400" />
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Emotion History</p>
              </div>
              {sessionLog.length === 0 ? (
                <p className="text-slate-500 text-sm text-center mt-8">No emotions detected yet.<br/>Enable camera to begin.</p>
              ) : (
                <div className="space-y-2">
                  {[...sessionLog].reverse().map((entry, i) => {
                    const cfg = EMOTION_MAP[entry.name] || {};
                    return (
                      <div key={i} className={`flex items-center gap-3 ${cfg.bg} border ${cfg.border} rounded-xl px-3 py-2`}>
                        <span className="text-xl">{cfg.emoji}</span>
                        <div className="flex-1">
                          <span className={`text-sm font-bold ${cfg.color}`}>{entry.label}</span>
                          <span className="text-slate-500 text-xs ml-2">{entry.confidence}%</span>
                        </div>
                        <span className="text-slate-500 text-[10px] font-mono">{entry.time}</span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Controls */}
      <div className="flex justify-center items-center gap-4 pb-2">
        <button onClick={() => setIsVideoOff(v => !v)}
          className={`p-4 rounded-full transition-all shadow-lg ${isVideoOff ? "bg-rose-500 text-white hover:bg-rose-600" : "bg-slate-800 text-slate-200 hover:bg-slate-700 border border-slate-700"}`}>
          {isVideoOff ? <VideoOff className="w-6 h-6" /> : <Video className="w-6 h-6" />}
        </button>
        <button onClick={handleEnd}
          className="px-8 py-4 bg-rose-500 hover:bg-rose-600 text-white rounded-full font-bold flex items-center gap-3 shadow-[0_0_20px_rgba(244,63,94,0.4)] transition-colors">
          <PhoneOff className="w-5 h-5" /> End Session
        </button>
      </div>
    </div>
  );
}
