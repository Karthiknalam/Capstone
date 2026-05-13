import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { CheckCircle, ChevronRight, ChevronLeft, AlertTriangle, Brain, Heart } from 'lucide-react';

/* ── Clinical questions ─────────────────────────────────────────────────────── */
const PHQ9_QUESTIONS = [
  'Little interest or pleasure in doing things',
  'Feeling down, depressed, or hopeless',
  'Trouble falling or staying asleep, or sleeping too much',
  'Feeling tired or having little energy',
  'Poor appetite or overeating',
  'Feeling bad about yourself — or that you are a failure or have let yourself or your family down',
  'Trouble concentrating on things, such as reading or watching television',
  'Moving or speaking so slowly that other people could have noticed — or being so fidgety/restless that you have been moving around a lot more than usual',
  'Thoughts that you would be better off dead, or thoughts of hurting yourself in some way',
];

const GAD7_QUESTIONS = [
  'Feeling nervous, anxious, or on edge',
  'Not being able to stop or control worrying',
  'Worrying too much about different things',
  'Trouble relaxing',
  'Being so restless that it is hard to sit still',
  'Becoming easily annoyed or irritable',
  'Feeling afraid as if something awful might happen',
];

const FREQ_OPTIONS = [
  { label: 'Not at all', value: 0 },
  { label: 'Several days', value: 1 },
  { label: 'More than half the days', value: 2 },
  { label: 'Nearly every day', value: 3 },
];

/* ── Risk colour helpers ─────────────────────────────────────────────────────── */
const RISK_CONFIG = {
  Low:      { color: 'text-emerald-400', bg: 'bg-emerald-500/20', border: 'border-emerald-500/40', dot: 'bg-emerald-400', advice: 'Your mental health indicators look healthy. Keep practising self-care and wellness habits.' },
  Mild:     { color: 'text-yellow-400',  bg: 'bg-yellow-500/20',  border: 'border-yellow-500/40',  dot: 'bg-yellow-400',  advice: 'Mild stress detected. Try grounding exercises, mindfulness, and consistent sleep routines. Chat with Sparky for personalised support.' },
  Moderate: { color: 'text-orange-400', bg: 'bg-orange-500/20', border: 'border-orange-500/40', dot: 'bg-orange-400', advice: 'Moderate risk detected. We recommend speaking with a campus counsellor or using the breathing exercises. You are not alone.' },
  Severe:   { color: 'text-red-400',    bg: 'bg-red-500/20',    border: 'border-red-500/40',    dot: 'bg-red-400',    advice: 'Significant distress detected. Please reach out immediately: iCALL Helpline 📞 9152987821 (Mon–Sat, 10 AM–8 PM). You deserve support right now.' },
};

/* ── Component ──────────────────────────────────────────────────────────────── */
export default function Assessment() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [phase, setPhase] = useState('intro'); // intro | phq9 | gad7 | result
  const [phq9Index, setPhq9Index] = useState(0);
  const [gad7Index, setGad7Index] = useState(0);
  const [phq9Answers, setPhq9Answers] = useState(Array(9).fill(null));
  const [gad7Answers, setGad7Answers] = useState(Array(7).fill(null));
  const [result, setResult] = useState(null);
  const [saving, setSaving] = useState(false);

  /* helpers */
  const phq9Done  = phq9Answers.every(a => a !== null);
  const gad7Done  = gad7Answers.every(a => a !== null);
  const phq9Score = phq9Answers.reduce((s, a) => s + (a ?? 0), 0);
  const gad7Score = gad7Answers.reduce((s, a) => s + (a ?? 0), 0);
  const riskScore = parseFloat((0.5 * phq9Score + 0.5 * gad7Score).toFixed(2));
  const getRiskLevel = (R) => R < 5 ? 'Low' : R < 10 ? 'Mild' : R < 15 ? 'Moderate' : 'Severe';

  const answerPHQ9 = (val) => {
    const updated = [...phq9Answers];
    updated[phq9Index] = val;
    setPhq9Answers(updated);
    if (phq9Index < 8) setPhq9Index(phq9Index + 1);
  };

  const answerGAD7 = (val) => {
    const updated = [...gad7Answers];
    updated[gad7Index] = val;
    setGad7Answers(updated);
    if (gad7Index < 6) setGad7Index(gad7Index + 1);
  };

  const submitAssessment = async () => {
    setSaving(true);
    const riskLevel = getRiskLevel(riskScore);
    setResult({ phq9Score, gad7Score, riskScore, riskLevel });

    try {
      await fetch('http://localhost:5000/api/assessment/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email: user.email, phq9Answers, gad7Answers }),
      });
    } catch (e) { console.error('Save assessment failed:', e); }

    setSaving(false);
    setPhase('result');
  };

  /* ── INTRO ── */
  if (phase === 'intro') return (
    <div className="min-h-screen bg-background flex items-center justify-center p-6">
      <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}
        className="max-w-xl w-full bg-card border border-slate-700/50 rounded-3xl p-10 text-center shadow-2xl">
        <div className="w-20 h-20 bg-gradient-to-br from-primary to-secondary rounded-3xl flex items-center justify-center mx-auto mb-6">
          <Brain className="w-10 h-10 text-white" />
        </div>
        <h1 className="text-3xl font-bold text-white mb-3">Clinical Assessment</h1>
        <p className="text-text-muted mb-2 leading-relaxed">
          This assessment uses two clinically validated instruments:
        </p>
        <div className="grid grid-cols-2 gap-4 my-6 text-left">
          <div className="bg-slate-800/60 border border-slate-700/50 rounded-2xl p-4">
            <div className="text-primary font-bold text-lg mb-1">PHQ-9</div>
            <div className="text-slate-400 text-sm">Depression screening · 9 questions · ~2 min</div>
          </div>
          <div className="bg-slate-800/60 border border-slate-700/50 rounded-2xl p-4">
            <div className="text-secondary font-bold text-lg mb-1">GAD-7</div>
            <div className="text-slate-400 text-sm">Anxiety screening · 7 questions · ~1 min</div>
          </div>
        </div>
        <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl p-4 text-sm text-amber-300 text-left mb-8 flex gap-3">
          <AlertTriangle className="w-5 h-5 flex-shrink-0 mt-0.5" />
          <span>This is a support tool, NOT a clinical diagnosis. Results are used to personalise your MindEase experience.</span>
        </div>
        <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
          onClick={() => setPhase('phq9')}
          className="w-full bg-gradient-to-r from-primary to-secondary text-white font-bold py-4 rounded-xl shadow-lg text-lg">
          Start Assessment →
        </motion.button>
      </motion.div>
    </div>
  );

  /* ── PHQ-9 ── */
  if (phase === 'phq9') {
    const q = PHQ9_QUESTIONS[phq9Index];
    const currentAnswer = phq9Answers[phq9Index];
    const progress = ((phq9Index + 1) / 9) * 100;

    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-6">
        <motion.div key={phq9Index} initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }}
          className="max-w-xl w-full bg-card border border-slate-700/50 rounded-3xl p-8 shadow-2xl">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold uppercase tracking-widest text-primary">PHQ-9 · Depression</span>
            <span className="text-xs text-slate-400 font-medium">{phq9Index + 1} / 9</span>
          </div>
          <div className="w-full bg-slate-800 rounded-full h-2 mb-8">
            <motion.div animate={{ width: `${progress}%` }} className="h-2 rounded-full bg-gradient-to-r from-primary to-secondary" />
          </div>
          <p className="text-slate-400 text-sm mb-2">Over the last 2 weeks, how often have you been bothered by:</p>
          <h2 className="text-xl font-bold text-white mb-8 leading-snug">"{q}"</h2>
          <div className="space-y-3">
            {FREQ_OPTIONS.map(opt => (
              <motion.button key={opt.value} whileHover={{ x: 4 }} whileTap={{ scale: 0.98 }}
                onClick={() => answerPHQ9(opt.value)}
                className={`w-full flex items-center justify-between px-5 py-4 rounded-xl border transition-all font-medium text-left ${
                  currentAnswer === opt.value
                    ? 'bg-primary/20 border-primary text-white shadow-[0_0_15px_rgba(99,102,241,0.3)]'
                    : 'bg-slate-800/60 border-slate-700/50 text-slate-300 hover:border-primary/50'
                }`}>
                <span>{opt.label}</span>
                <span className="text-xs font-bold text-slate-500">{opt.value}</span>
              </motion.button>
            ))}
          </div>
          <div className="flex items-center justify-between mt-8">
            <button onClick={() => phq9Index > 0 && setPhq9Index(phq9Index - 1)}
              className="flex items-center gap-1 text-slate-400 hover:text-white text-sm transition-colors">
              <ChevronLeft className="w-4 h-4" /> Back
            </button>
            {phq9Done && phq9Index === 8 && (
              <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                onClick={() => { setPhase('gad7'); setGad7Index(0); }}
                className="bg-primary text-white px-6 py-2.5 rounded-xl font-bold text-sm flex items-center gap-2">
                Next: Anxiety <ChevronRight className="w-4 h-4" />
              </motion.button>
            )}
          </div>
        </motion.div>
      </div>
    );
  }

  /* ── GAD-7 ── */
  if (phase === 'gad7') {
    const q = GAD7_QUESTIONS[gad7Index];
    const currentAnswer = gad7Answers[gad7Index];
    const progress = ((gad7Index + 1) / 7) * 100;

    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-6">
        <motion.div key={gad7Index} initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }}
          className="max-w-xl w-full bg-card border border-slate-700/50 rounded-3xl p-8 shadow-2xl">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold uppercase tracking-widest text-secondary">GAD-7 · Anxiety</span>
            <span className="text-xs text-slate-400 font-medium">{gad7Index + 1} / 7</span>
          </div>
          <div className="w-full bg-slate-800 rounded-full h-2 mb-8">
            <motion.div animate={{ width: `${progress}%` }} className="h-2 rounded-full bg-gradient-to-r from-secondary to-emerald-400" />
          </div>
          <p className="text-slate-400 text-sm mb-2">Over the last 2 weeks, how often have you been bothered by:</p>
          <h2 className="text-xl font-bold text-white mb-8 leading-snug">"{q}"</h2>
          <div className="space-y-3">
            {FREQ_OPTIONS.map(opt => (
              <motion.button key={opt.value} whileHover={{ x: 4 }} whileTap={{ scale: 0.98 }}
                onClick={() => answerGAD7(opt.value)}
                className={`w-full flex items-center justify-between px-5 py-4 rounded-xl border transition-all font-medium text-left ${
                  currentAnswer === opt.value
                    ? 'bg-secondary/20 border-secondary text-white shadow-[0_0_15px_rgba(34,197,94,0.3)]'
                    : 'bg-slate-800/60 border-slate-700/50 text-slate-300 hover:border-secondary/50'
                }`}>
                <span>{opt.label}</span>
                <span className="text-xs font-bold text-slate-500">{opt.value}</span>
              </motion.button>
            ))}
          </div>
          <div className="flex items-center justify-between mt-8">
            <button onClick={() => gad7Index > 0 && setGad7Index(gad7Index - 1)}
              className="flex items-center gap-1 text-slate-400 hover:text-white text-sm transition-colors">
              <ChevronLeft className="w-4 h-4" /> Back
            </button>
            {gad7Done && gad7Index === 6 && (
              <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                onClick={submitAssessment} disabled={saving}
                className="bg-gradient-to-r from-primary to-secondary text-white px-6 py-2.5 rounded-xl font-bold text-sm flex items-center gap-2 disabled:opacity-60">
                {saving ? 'Saving...' : <><CheckCircle className="w-4 h-4" /> Get Results</>}
              </motion.button>
            )}
          </div>
        </motion.div>
      </div>
    );
  }

  /* ── RESULT ── */
  if (phase === 'result' && result) {
    const cfg = RISK_CONFIG[result.riskLevel];
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-6">
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
          className="max-w-lg w-full bg-card border border-slate-700/50 rounded-3xl p-10 shadow-2xl text-center">
          <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', delay: 0.2 }}
            className={`w-20 h-20 ${cfg.bg} border-2 ${cfg.border} rounded-3xl flex items-center justify-center mx-auto mb-6`}>
            <Heart className={`w-10 h-10 ${cfg.color}`} />
          </motion.div>
          <h1 className="text-3xl font-bold text-white mb-2">Assessment Complete</h1>
          <p className="text-slate-400 mb-8">Based on PHQ-9 + GAD-7 clinical instruments</p>

          {/* Scores */}
          <div className="grid grid-cols-3 gap-4 mb-8">
            <div className="bg-slate-800/60 border border-slate-700/50 rounded-2xl p-4">
              <div className="text-2xl font-black text-primary">{result.phq9Score}<span className="text-sm text-slate-500">/27</span></div>
              <div className="text-xs text-slate-400 font-semibold uppercase mt-1">PHQ-9</div>
            </div>
            <div className="bg-slate-800/60 border border-slate-700/50 rounded-2xl p-4">
              <div className="text-2xl font-black text-secondary">{result.gad7Score}<span className="text-sm text-slate-500">/21</span></div>
              <div className="text-xs text-slate-400 font-semibold uppercase mt-1">GAD-7</div>
            </div>
            <div className={`${cfg.bg} border-2 ${cfg.border} rounded-2xl p-4`}>
              <div className={`text-2xl font-black ${cfg.color}`}>{result.riskScore}</div>
              <div className="text-xs text-slate-400 font-semibold uppercase mt-1">R Score</div>
            </div>
          </div>

          {/* Risk Level Badge */}
          <div className={`inline-flex items-center gap-3 ${cfg.bg} border ${cfg.border} rounded-2xl px-6 py-3 mb-6`}>
            <div className={`w-3 h-3 rounded-full ${cfg.dot} animate-pulse`} />
            <span className={`text-xl font-black ${cfg.color}`}>{result.riskLevel} Risk</span>
          </div>

          <p className="text-slate-300 leading-relaxed mb-2 text-sm font-medium">Formula: R = 0.5 × PHQ-9 + 0.5 × GAD-7</p>
          <div className={`${cfg.bg} border ${cfg.border} rounded-xl p-4 text-left mb-8`}>
            <p className={`text-sm leading-relaxed ${cfg.color} font-medium`}>{cfg.advice}</p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
              onClick={() => navigate('/chatbot')}
              className="bg-gradient-to-r from-primary to-secondary text-white font-bold py-3 rounded-xl shadow-lg">
              Talk to Sparky
            </motion.button>
            <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
              onClick={() => navigate('/dashboard')}
              className="bg-slate-800 border border-slate-700/50 text-white font-bold py-3 rounded-xl hover:border-slate-500 transition-colors">
              Dashboard
            </motion.button>
          </div>
        </motion.div>
      </div>
    );
  }

  return null;
}
