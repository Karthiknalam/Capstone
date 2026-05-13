import { motion, AnimatePresence } from 'framer-motion';
import { useEffect, useState } from 'react';
import { X, Wind } from 'lucide-react';
import { logActivity } from '../api/activityApi';

export default function BreatheModal({ isOpen, onClose }) {
  const [phase, setPhase] = useState('get_ready'); // get_ready, inhale, hold, exhale
  const [timeLeft, setTimeLeft] = useState(3);

  useEffect(() => {
    if (isOpen) {
      logActivity("meditation").catch(console.error);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) {
      setPhase('get_ready');
      setTimeLeft(3);
      return;
    }

    let timer;
    if (phase === 'get_ready') {
      if (timeLeft > 0) {
        timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      } else {
        setPhase('inhale');
        setTimeLeft(4); // Inhale 4s
      }
    } else if (phase === 'inhale') {
      if (timeLeft > 0) {
        timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      } else {
        setPhase('hold');
        setTimeLeft(4); // Hold 4s
      }
    } else if (phase === 'hold') {
      if (timeLeft > 0) {
        timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      } else {
        setPhase('exhale');
        setTimeLeft(5); // Exhale 5s
      }
    } else if (phase === 'exhale') {
      if (timeLeft > 0) {
        timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      } else {
        setPhase('inhale');
        setTimeLeft(4);
      }
    }

    return () => clearTimeout(timer);
  }, [isOpen, phase, timeLeft]);

  const getPhaseText = () => {
    switch (phase) {
      case 'get_ready': return 'Get Ready...';
      case 'inhale': return 'Inhale 🌱';
      case 'hold': return 'Hold 🧘';
      case 'exhale': return 'Exhale 💨';
      default: return '';
    }
  };

  const getCircleAnimation = () => {
    switch (phase) {
      case 'inhale': return { scale: 1.5, opacity: 0.8, transition: { duration: 4, ease: 'linear' } };
      case 'hold': return { scale: 1.5, opacity: 0.9, transition: { duration: 4, ease: 'linear' } };
      case 'exhale': return { scale: 1, opacity: 0.5, transition: { duration: 5, ease: 'linear' } };
      default: return { scale: 1, opacity: 0.3 };
    }
  };

  const getColor = () => {
    switch (phase) {
      case 'inhale': return 'from-green-400 to-emerald-500 shadow-[0_0_40px_rgba(52,211,153,0.5)]';
      case 'hold': return 'from-teal-400 to-cyan-500 shadow-[0_0_40px_rgba(45,212,191,0.5)]';
      case 'exhale': return 'from-blue-400 to-indigo-500 shadow-[0_0_40px_rgba(96,165,250,0.5)]';
      default: return 'from-slate-500 to-slate-400';
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4"
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="bg-card border border-slate-700/50 w-full max-w-sm rounded-3xl shadow-2xl overflow-hidden relative"
          >
             <button
                onClick={onClose}
                className="absolute top-4 right-4 p-2 bg-slate-800/50 hover:bg-slate-700 text-slate-400 hover:text-white rounded-full transition-colors z-10"
              >
                <X size={20} />
              </button>

             <div className="p-8 pb-10 flex flex-col items-center">
                 <Wind className="w-8 h-8 text-emerald-400 mb-6" />
                 <h2 className="text-2xl font-bold text-white mb-10 text-center">Breathing Exercise</h2>

                 <div className="relative w-48 h-48 flex items-center justify-center mb-10">
                     <motion.div
                        animate={getCircleAnimation()}
                        className={`absolute inset-0 rounded-full bg-gradient-to-br ${getColor()}`}
                     />
                     <div className="relative z-10 w-24 h-24 bg-card rounded-full flex items-center justify-center shadow-inner border border-slate-700/50">
                        <span className="text-3xl font-bold text-white tracking-widest">{timeLeft > 0 ? timeLeft : ''}</span>
                     </div>
                 </div>

                 <motion.div 
                    key={phase}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-2xl font-semibold text-white tracking-wide h-8"
                 >
                    {getPhaseText()}
                 </motion.div>
             </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
