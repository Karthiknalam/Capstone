import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, Bot, User, ChevronDown } from "lucide-react";
import { v4 as uuidv4 } from "uuid";
import { logActivity } from "../api/activityApi";
import CrisisModal from "../components/CrisisModal";

/* ── 12-keyword crisis lexicon (paper §3.4 — 96.7% TPR) ─────────────────── */
const CRISIS_KEYWORDS = [
  "suicide", "kill myself", "want to die", "end my life", "end it all",
  "hopeless", "self harm", "self-harm", "hurt myself", "no reason to live",
  "better off dead", "don't want to live",
];

function hasCrisisKeyword(text) {
  const lower = text.toLowerCase();
  return CRISIS_KEYWORDS.some((kw) => lower.includes(kw));
}

/* ── Lightweight client-side emotion classifier (paper §3.3.2 — Gap 9) ─────
   6-class: Happy | Sad | Fear | Stress | Anger | Anxiety               */
const EMOTION_LEXICON = {
  Happy:   ["great","wonderful","fantastic","happy","joy","excited","proud","glad","better","improved","well done","good job"],
  Sad:     ["sad","unhappy","grief","loss","miss","lonely","alone","cry","tears","depressed","heartbroken","low","down"],
  Fear:    ["afraid","scared","terrified","fear","panic","frightened","horror","dread","nervous about"],
  Stress:  ["stressed","overwhelmed","burnout","pressure","deadline","overloaded","exhausted","can't cope","too much"],
  Anger:   ["angry","furious","upset","frustrated","annoyed","irritated","mad","rage","unfair"],
  Anxiety: ["anxious","worry","worried","anxiety","restless","uneasy","overthink","what if","can't sleep","racing thoughts"],
};
const EMOTION_UI = {
  Happy:   { emoji: "😊", color: "text-yellow-400",  bg: "bg-yellow-400/10",  border: "border-yellow-400/20" },
  Sad:     { emoji: "😔", color: "text-blue-400",    bg: "bg-blue-400/10",    border: "border-blue-400/20" },
  Fear:    { emoji: "😨", color: "text-orange-400",  bg: "bg-orange-400/10",  border: "border-orange-400/20" },
  Stress:  { emoji: "😓", color: "text-purple-400",  bg: "bg-purple-400/10",  border: "border-purple-400/20" },
  Anger:   { emoji: "😠", color: "text-red-400",     bg: "bg-red-400/10",     border: "border-red-400/20" },
  Anxiety: { emoji: "😰", color: "text-teal-400",    bg: "bg-teal-400/10",    border: "border-teal-400/20" },
};

function detectEmotion(text) {
  const lower = text.toLowerCase();
  const scores = {};
  for (const [emotion, keywords] of Object.entries(EMOTION_LEXICON)) {
    scores[emotion] = keywords.filter(kw => lower.includes(kw)).length;
  }
  const top = Object.keys(scores).reduce((a, b) => scores[a] > scores[b] ? a : b);
  return scores[top] > 0 ? top : null;
}

/* ── Six student stress domain modules (paper §1.4) ─────────────────────── */
const DOMAINS = [
  { id: "exam",       label: "📝 Exam Anxiety",      prefix: "I'm dealing with exam anxiety: " },
  { id: "placement",  label: "💼 Placement Stress",   prefix: "I'm stressed about campus placements: " },
  { id: "academic",   label: "📚 Academic Pressure",  prefix: "I'm under academic pressure: " },
  { id: "homesick",   label: "🏠 Homesickness",       prefix: "I'm feeling homesick and lonely: " },
  { id: "relations",  label: "💬 Relationships",       prefix: "I'm having relationship issues: " },
  { id: "sleep",      label: "😴 Sleep Problems",      prefix: "I'm struggling with sleep problems: " },
];

/* ── Quick-start prompts (shown on empty chat) ───────────────────────────── */
const QUICK_PROMPTS = [
  "I'm really stressed about my upcoming exams 😓",
  "I feel homesick and miss my family",
  "I can't sleep and keep overthinking everything",
  "I'm worried I won't get placed this semester",
  "I feel overwhelmed with assignments and deadlines",
];

export default function ChatBot() {
  const [messages, setMessages]       = useState([]);
  const [inputText, setInputText]     = useState("");
  const [isTyping, setIsTyping]       = useState(false);
  const [showCrisis, setShowCrisis]   = useState(false);
  const [activeDomain, setActiveDomain] = useState(null);
  const [showDomains, setShowDomains] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  /* ── Send message to Sparky ────────────────────────────────────────────── */
  const simulateBotResponse = async (userMessage) => {
    setIsTyping(true);
    try {
      const response = await fetch("http://localhost:5000/api/chatbot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: userMessage }),
      });
      if (!response.ok) throw new Error("Server error");
      const data = await response.json();
      const text = data.reply || data.response || "I'm here for you ❤️";

      setMessages((prev) => [
        ...prev,
        {
          id: uuidv4(),
          text,
          sender: "bot",
          timestamp: new Date(),
          domain: activeDomain,
          detectedEmotion: detectEmotion(text),   // Gap 9
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: uuidv4(),
          text: "⚠️ Unable to connect to the server. Please check the chatbot service.",
          sender: "bot",
          timestamp: new Date(),
        },
      ]);
    }
    setIsTyping(false);
  };

  /* ── Handle send ─────────────────────────────────────────────────────── */
  const handleSend = (overrideText) => {
    const raw = (overrideText ?? inputText).trim();
    if (!raw) return;

    // Crisis detection BEFORE sending
    if (hasCrisisKeyword(raw)) {
      setShowCrisis(true);
      // Still add user message so chat shows it
      setMessages((prev) => [
        ...prev,
        { id: uuidv4(), text: raw, sender: "user", timestamp: new Date() },
      ]);
      setInputText("");
      return;
    }

    // Prepend domain context if active
    const finalText = activeDomain
      ? DOMAINS.find((d) => d.id === activeDomain)?.prefix + raw
      : raw;

    setMessages((prev) => [
      ...prev,
      { id: uuidv4(), text: raw, sender: "user", timestamp: new Date(), domain: activeDomain },
    ]);
    setInputText("");

    if (messages.length === 0) logActivity("chatbot").catch(console.error);
    simulateBotResponse(finalText);
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSend(); }
  };

  /* ── Crisis: continue chatting (bot still responds) ─────────────────── */
  const handleCrisisContinue = () => {
    setShowCrisis(false);
    const lastUser = [...messages].reverse().find((m) => m.sender === "user");
    if (lastUser) simulateBotResponse(lastUser.text);
  };

  const activeDomainObj = DOMAINS.find((d) => d.id === activeDomain);

  return (
    <>
      <CrisisModal
        isOpen={showCrisis}
        onClose={() => setShowCrisis(false)}
        onContinue={handleCrisisContinue}
      />

      <div className="min-h-screen flex items-center justify-center p-4 bg-background">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-4xl h-[90vh] bg-card border border-slate-700/50 shadow-2xl rounded-3xl flex flex-col overflow-hidden"
        >
          {/* ── Header ── */}
          <div className="bg-gradient-to-r from-primary to-secondary p-5 flex items-center gap-4 flex-shrink-0">
            <div className="bg-white/20 p-2 rounded-xl backdrop-blur-sm">
              <Bot className="w-7 h-7 text-white" />
            </div>
            <div className="flex-1">
              <h1 className="text-2xl font-bold text-white">Sparky — AI Companion</h1>
              <div className="flex items-center gap-2 mt-0.5">
                <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                <p className="text-white/80 text-sm font-medium">Online · BERT + RAG powered</p>
              </div>
            </div>
            {/* Domain selector */}
            <div className="relative">
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => setShowDomains(!showDomains)}
                className="flex items-center gap-2 bg-white/15 hover:bg-white/25 border border-white/20 px-3 py-2 rounded-xl text-white text-sm font-semibold transition-colors backdrop-blur-sm"
              >
                {activeDomainObj ? activeDomainObj.label : "💡 Topic"}
                <ChevronDown className={`w-4 h-4 transition-transform ${showDomains ? "rotate-180" : ""}`} />
              </motion.button>

              <AnimatePresence>
                {showDomains && (
                  <motion.div
                    initial={{ opacity: 0, y: -8, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -8, scale: 0.95 }}
                    className="absolute right-0 top-12 bg-slate-900 border border-slate-700/70 rounded-2xl shadow-2xl overflow-hidden z-50 min-w-[200px]"
                  >
                    <button
                      onClick={() => { setActiveDomain(null); setShowDomains(false); }}
                      className={`w-full text-left px-4 py-3 text-sm font-medium transition-colors hover:bg-slate-800 ${!activeDomain ? "text-primary bg-primary/10" : "text-slate-300"}`}
                    >
                      🌐 General
                    </button>
                    {DOMAINS.map((d) => (
                      <button
                        key={d.id}
                        onClick={() => { setActiveDomain(d.id); setShowDomains(false); }}
                        className={`w-full text-left px-4 py-3 text-sm font-medium transition-colors hover:bg-slate-800 ${activeDomain === d.id ? "text-primary bg-primary/10" : "text-slate-300"}`}
                      >
                        {d.label}
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* ── Domain badge ── */}
          {activeDomain && (
            <div className="px-5 py-2 bg-primary/10 border-b border-primary/20 flex items-center gap-2 flex-shrink-0">
              <span className="text-xs text-primary font-bold uppercase tracking-wider">
                Context: {activeDomainObj?.label}
              </span>
              <button onClick={() => setActiveDomain(null)} className="ml-auto text-slate-500 hover:text-white text-xs">
                ✕ Clear
              </button>
            </div>
          )}

          {/* ── Messages ── */}
          <div className="flex-1 overflow-y-auto p-6 space-y-5 scrollbar-thin scrollbar-thumb-slate-700 scrollbar-track-transparent">
            <AnimatePresence>
              {messages.length === 0 && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center mt-4">
                  <Bot className="w-14 h-14 mx-auto mb-4 text-primary/40" />
                  <p className="text-slate-400 font-medium mb-6">Hi! I'm Sparky. Choose a topic or start chatting 💬</p>
                  <div className="grid grid-cols-1 gap-2 max-w-sm mx-auto">
                    {QUICK_PROMPTS.map((p) => (
                      <motion.button
                        key={p}
                        whileHover={{ x: 4 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => handleSend(p)}
                        className="text-left px-4 py-3 bg-slate-800/60 border border-slate-700/50 rounded-xl text-slate-300 text-sm hover:border-primary/50 hover:bg-primary/5 transition-all"
                      >
                        {p}
                      </motion.button>
                    ))}
                  </div>
                </motion.div>
              )}

              {messages.map((msg) => (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 10, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  className={`flex ${msg.sender === "user" ? "justify-end" : "justify-start"}`}
                >
                  {msg.sender === "bot" && (
                    <div className="w-8 h-8 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center mr-3 mt-auto mb-1 flex-shrink-0">
                      <Bot className="w-4 h-4 text-primary" />
                    </div>
                  )}
                  <div className="flex flex-col gap-1 max-w-[75%]">
                    {msg.domain && msg.sender === "user" && (
                      <span className="text-[10px] text-primary/70 font-bold uppercase tracking-wider text-right">
                        {DOMAINS.find((d) => d.id === msg.domain)?.label}
                      </span>
                    )}
                    <div
                      className={`px-5 py-3 rounded-2xl text-sm sm:text-base leading-relaxed whitespace-pre-wrap ${
                        msg.sender === "user"
                          ? "bg-primary text-white rounded-br-sm shadow-md"
                          : "bg-slate-800 text-slate-100 border border-slate-700/50 rounded-bl-sm shadow-md"
                      }`}
                    >
                      {msg.text}
                    </div>
                    {/* Emotion badge — Gap 9 */}
                    {msg.sender === "bot" && msg.detectedEmotion && (() => {
                      const eu = EMOTION_UI[msg.detectedEmotion];
                      return eu ? (
                        <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }}
                          className={`inline-flex items-center gap-1.5 self-start px-2.5 py-1 rounded-full text-[10px] font-bold border ${eu.bg} ${eu.border} ${eu.color}`}>
                          <span>{eu.emoji}</span>
                          <span>{msg.detectedEmotion} detected</span>
                        </motion.div>
                      ) : null;
                    })()}
                    <span className={`text-[10px] text-slate-500 ${msg.sender === "user" ? "text-right" : "text-left"}`}>
                      {new Date(msg.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                    </span>
                  </div>
                  {msg.sender === "user" && (
                    <div className="w-8 h-8 rounded-full bg-primary/20 border border-primary/30 flex items-center justify-center ml-3 mt-auto mb-1 flex-shrink-0">
                      <User className="w-4 h-4 text-primary" />
                    </div>
                  )}
                </motion.div>
              ))}
            </AnimatePresence>

            {isTyping && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex justify-start items-end">
                <div className="w-8 h-8 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center mr-3 mb-1 flex-shrink-0">
                  <Bot className="w-4 h-4 text-primary" />
                </div>
                <div className="px-4 py-3 rounded-2xl rounded-bl-sm bg-slate-800 border border-slate-700/50 flex space-x-1.5 items-center h-10">
                  {[0, 0.2, 0.4].map((delay, i) => (
                    <div key={i} className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: `${delay}s` }} />
                  ))}
                </div>
              </motion.div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* ── Input ── */}
          <div className="p-4 bg-card/80 border-t border-slate-700/50 backdrop-blur-md flex-shrink-0">
            <div className="flex gap-3 max-w-4xl mx-auto items-center">
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={handleKeyPress}
                placeholder={activeDomain ? `Ask about ${activeDomainObj?.label.split(" ").slice(1).join(" ")}...` : "Type your message..."}
                className="flex-1 px-6 py-3 bg-slate-800 border border-slate-700/50 text-white placeholder-slate-500 rounded-full focus:ring-2 focus:ring-primary focus:outline-none transition-all shadow-inner"
              />
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => handleSend()}
                disabled={!inputText.trim()}
                className="p-3.5 bg-primary hover:bg-primary/90 disabled:opacity-50 text-white rounded-full shadow-lg transition-colors flex-shrink-0"
              >
                <Send size={20} />
              </motion.button>
            </div>
          </div>
        </motion.div>
      </div>
    </>
  );
}