import { motion } from "framer-motion";
import { Bot, Camera, ArrowRight, Sparkles, Brain, Eye, CheckCircle } from "lucide-react";
import { useNavigate } from "react-router-dom";

const MODES = [
  {
    id: "chatbot",
    route: "/chatbot",
    Icon: Bot,
    gradient: "from-primary to-secondary",
    glowColor: "rgba(99,102,241,0.35)",
    borderColor: "border-primary/30",
    accentColor: "text-primary",
    title: "AI Chatbot — Sparky",
    subtitle: "Text-based NLP companion",
    description: "Get immediate, judgment-free mental health support powered by fine-tuned BERT and RAG technology, available 24/7.",
    stats: [
      { label: "NLP Accuracy", value: "92.14%" },
      { label: "Emotion Classes", value: "6" },
      { label: "Availability", value: "24/7" },
    ],
    features: ["BERT + CNN + BiLSTM", "6 Student Stress Domains", "Crisis Detection (96.7% TPR)", "RAG Knowledge Base"],
    cta: "Start Chatting",
  },
  {
    id: "emotions",
    route: "/video-chat",
    Icon: Eye,
    gradient: "from-teal-500 to-emerald-500",
    glowColor: "rgba(20,184,166,0.35)",
    borderColor: "border-teal-500/30",
    accentColor: "text-teal-400",
    title: "AI with Emotions",
    subtitle: "Real-time facial emotion analysis",
    description: "Experience CNN-FACS Action Unit detection via your webcam, analysing facial expressions at 5fps for nuanced emotional support.",
    stats: [
      { label: "FER Accuracy", value: "94.2%" },
      { label: "Frame Rate", value: "5 fps" },
      { label: "AU Codes", value: "8" },
    ],
    features: ["MTCNN Face Detection", "8 FACS Action Units", "Temporal Smoothing", "Emotion History Log"],
    cta: "Start Session",
  },
];

export default function ChatSelection() {
  const navigate = useNavigate();

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center p-6 bg-background relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-900/20 via-background to-background pointer-events-none -z-10" />

      <div className="max-w-5xl w-full">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-12">
          <div className="inline-flex items-center gap-2 bg-primary/10 border border-primary/20 px-4 py-2 rounded-full mb-4">
            <Brain className="w-4 h-4 text-primary" />
            <span className="text-primary text-sm font-bold uppercase tracking-widest">MindEase AI Modes</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-4 tracking-tight">
            Choose Your Support Mode
          </h1>
          <p className="text-lg text-text-muted font-medium max-w-2xl mx-auto">
            Two complementary AI modalities — text-based NLP chatbot or real-time facial emotion analysis — working together to support your mental wellness.
          </p>
        </motion.div>

        {/* Mode Cards */}
        <div className="grid md:grid-cols-2 gap-8">
          {MODES.map((mode, i) => (
            <motion.div
              key={mode.id}
              initial={{ opacity: 0, x: i === 0 ? -30 : 30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 + i * 0.1 }}
              whileHover={{ y: -6 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => navigate(mode.route)}
              className="group relative cursor-pointer"
            >
              {/* Glow */}
              <div className={`absolute inset-0 bg-gradient-to-r ${mode.gradient} rounded-3xl blur-xl opacity-15 group-hover:opacity-35 transition-all duration-500`} />

              <div className={`relative bg-card/90 border ${mode.borderColor} backdrop-blur-md rounded-3xl shadow-xl overflow-hidden flex flex-col h-full`}>
                {/* Card Header */}
                <div className={`bg-gradient-to-r ${mode.gradient} p-6`}>
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-sm">
                      <mode.Icon className="w-7 h-7 text-white" />
                    </div>
                    <div>
                      <h2 className="text-xl font-bold text-white">{mode.title}</h2>
                      <p className="text-white/70 text-sm font-medium">{mode.subtitle}</p>
                    </div>
                  </div>
                  {/* Stats Row */}
                  <div className="grid grid-cols-3 gap-2 mt-5">
                    {mode.stats.map(s => (
                      <div key={s.label} className="bg-white/10 rounded-xl p-2 text-center backdrop-blur-sm">
                        <div className="text-lg font-black text-white">{s.value}</div>
                        <div className="text-[10px] text-white/70 font-medium uppercase tracking-wider">{s.label}</div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Card Body */}
                <div className="p-6 flex flex-col flex-grow">
                  <p className="text-text-muted text-sm leading-relaxed mb-5">{mode.description}</p>
                  <ul className="space-y-2 mb-6 flex-grow">
                    {mode.features.map(f => (
                      <li key={f} className="flex items-center gap-2 text-sm text-slate-300 font-medium">
                        <CheckCircle className={`w-4 h-4 ${mode.accentColor} flex-shrink-0`} />
                        {f}
                      </li>
                    ))}
                  </ul>
                  <div className={`flex items-center font-bold ${mode.accentColor} group-hover:gap-3 transition-all gap-2`}>
                    {mode.cta}
                    <ArrowRight className="w-5 h-5 group-hover:translate-x-2 transition-transform" />
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Assessment CTA */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
          className="mt-8 bg-gradient-to-r from-purple-500/10 to-indigo-500/10 border border-purple-500/20 rounded-2xl p-5 flex items-center justify-between gap-4 cursor-pointer hover:border-purple-500/40 transition-all"
          onClick={() => navigate('/assessment')}>
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-purple-500/20 rounded-2xl flex items-center justify-center">
              <Sparkles className="w-6 h-6 text-purple-400" />
            </div>
            <div>
              <p className="text-white font-bold">Take Clinical Assessment</p>
              <p className="text-slate-400 text-sm">PHQ-9 + GAD-7 · R = 0.5×PHQ-9 + 0.5×GAD-7 · Takes ~3 minutes</p>
            </div>
          </div>
          <ArrowRight className="w-5 h-5 text-purple-400 flex-shrink-0" />
        </motion.div>
      </div>
    </div>
  );
}
