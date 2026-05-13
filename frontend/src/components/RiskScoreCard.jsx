import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck, ShieldAlert, AlertTriangle, Siren, ClipboardList } from 'lucide-react';

const RISK_CONFIG = {
  Low:      { color: 'text-emerald-400', bg: 'from-emerald-500/10 to-emerald-600/5', border: 'border-emerald-500/30', dot: 'bg-emerald-400', Icon: ShieldCheck, label: 'Low Risk', desc: 'Your indicators look healthy. Keep up the great work!' },
  Mild:     { color: 'text-yellow-400',  bg: 'from-yellow-500/10 to-yellow-600/5',  border: 'border-yellow-500/30',  dot: 'bg-yellow-400',  Icon: ShieldAlert, label: 'Mild Risk', desc: 'Some stress detected. Try mindfulness & breathing exercises.' },
  Moderate: { color: 'text-orange-400', bg: 'from-orange-500/10 to-orange-600/5', border: 'border-orange-500/30', dot: 'bg-orange-400', Icon: AlertTriangle, label: 'Moderate Risk', desc: 'Consider speaking with a campus counsellor for extra support.' },
  Severe:   { color: 'text-red-400',    bg: 'from-red-500/10 to-red-600/5',    border: 'border-red-500/30',    dot: 'bg-red-400',    Icon: Siren, label: 'Severe Risk', desc: 'Please reach out: iCALL 9152987821 (Mon–Sat, 10AM–8PM).' },
};

/**
 * RiskScoreCard — shows latest PHQ-9/GAD-7 result in Dashboard
 * Props: assessment { riskScore, riskLevel, phq9Score, gad7Score, takenAt }
 */
export default function RiskScoreCard({ assessment, loading }) {
  const navigate = useNavigate();

  if (loading) {
    return (
      <div className="bg-card border border-slate-700/50 rounded-3xl p-6 flex items-center justify-center h-40">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!assessment) {
    return (
      <motion.div
        whileHover={{ y: -3 }}
        className="bg-card border border-slate-700/50 rounded-3xl p-6 flex flex-col items-center justify-center text-center h-40 gap-3 cursor-pointer group"
        onClick={() => navigate('/assessment')}
      >
        <ClipboardList className="w-8 h-8 text-slate-500 group-hover:text-primary transition-colors" />
        <p className="text-slate-400 font-medium text-sm">No assessment taken yet</p>
        <span className="text-xs bg-primary/20 text-primary border border-primary/30 px-3 py-1 rounded-full font-bold">
          Take PHQ-9 + GAD-7 →
        </span>
      </motion.div>
    );
  }

  const cfg = RISK_CONFIG[assessment.riskLevel] || RISK_CONFIG.Low;
  const { Icon } = cfg;
  const date = new Date(assessment.takenAt).toLocaleDateString('en-IN', {
    day: 'numeric', month: 'short', year: 'numeric',
  });

  return (
    <motion.div
      whileHover={{ y: -3 }}
      className={`bg-gradient-to-br ${cfg.bg} border ${cfg.border} rounded-3xl p-6 cursor-pointer relative overflow-hidden`}
      onClick={() => navigate('/assessment')}
    >
      <div className="absolute top-0 right-0 w-24 h-24 rounded-full blur-2xl opacity-30 -mr-6 -mt-6"
        style={{ background: 'radial-gradient(circle, currentColor, transparent)' }} />

      <div className="flex items-start justify-between mb-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-1">Clinical Risk Score</p>
          <div className="flex items-baseline gap-2">
            <span className={`text-4xl font-black ${cfg.color}`}>{assessment.riskScore}</span>
            <span className="text-slate-500 text-sm font-medium">R score</span>
          </div>
        </div>
        <div className={`p-3 rounded-2xl bg-white/5 border ${cfg.border}`}>
          <Icon className={`w-6 h-6 ${cfg.color}`} />
        </div>
      </div>

      <div className={`inline-flex items-center gap-2 mb-3 px-3 py-1 rounded-full bg-white/5 border ${cfg.border}`}>
        <div className={`w-2 h-2 rounded-full ${cfg.dot} animate-pulse`} />
        <span className={`text-sm font-bold ${cfg.color}`}>{cfg.label}</span>
      </div>

      <p className="text-slate-400 text-xs leading-relaxed mb-3">{cfg.desc}</p>

      <div className="flex items-center justify-between text-xs text-slate-500">
        <span>PHQ-9: <span className="text-slate-300 font-bold">{assessment.phq9Score}/27</span> · GAD-7: <span className="text-slate-300 font-bold">{assessment.gad7Score}/21</span></span>
        <span>{date}</span>
      </div>

      <div className="mt-3 pt-3 border-t border-white/5 text-xs text-slate-500 font-medium text-center">
        R = 0.5 × PHQ-9 + 0.5 × GAD-7 · Click to retake →
      </div>
    </motion.div>
  );
}
