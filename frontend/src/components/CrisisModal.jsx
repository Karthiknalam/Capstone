import { motion, AnimatePresence } from 'framer-motion';
import { Phone, Heart, X } from 'lucide-react';

/**
 * CrisisModal — paper §3.4 "Crisis Support"
 * Shown when 12 crisis keywords are detected in user chat input.
 * iCALL Helpline: 9152987821 (Mon–Sat, 10 AM–8 PM)
 */
export default function CrisisModal({ isOpen, onClose, onContinue }) {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[999] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md"
        >
          <motion.div
            initial={{ scale: 0.85, opacity: 0, y: 30 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.85, opacity: 0 }}
            transition={{ type: 'spring', damping: 20 }}
            className="max-w-lg w-full bg-slate-900 border-2 border-red-500/40 rounded-3xl p-8 shadow-[0_0_60px_rgba(239,68,68,0.25)] relative overflow-hidden"
          >
            {/* Glow */}
            <div className="absolute -top-20 left-1/2 -translate-x-1/2 w-64 h-32 bg-red-500/20 rounded-full blur-3xl pointer-events-none" />

            {/* Header */}
            <div className="flex items-start gap-4 mb-6">
              <div className="w-14 h-14 bg-red-500/20 border border-red-500/40 rounded-2xl flex items-center justify-center flex-shrink-0">
                <Heart className="w-7 h-7 text-red-400 animate-pulse" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-white leading-tight">
                  Please take a deep breath.
                </h2>
                <p className="text-red-300 font-medium mt-1">I am right here with you. ❤️</p>
              </div>
              <button
                onClick={onClose}
                className="ml-auto p-2 text-slate-500 hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-slate-300 leading-relaxed mb-6">
              What you are feeling right now must be incredibly difficult, but you do not have to
              carry this heavy burden alone. Real professionals are ready to support you safely
              right now.
            </p>

            {/* iCALL Card */}
            <div className="bg-red-500/10 border border-red-500/30 rounded-2xl p-5 mb-6">
              <p className="text-white font-bold text-lg mb-1">iCALL Helpline</p>
              <p className="text-slate-400 text-sm mb-3">
                English, Hindi, Marathi, Gujarati, Bengali, Assamese, Punjabi, Malayalam
              </p>
              <a
                href="tel:9152987821"
                className="flex items-center gap-3 bg-red-500 hover:bg-red-600 text-white font-bold px-5 py-3 rounded-xl transition-colors w-full justify-center text-lg shadow-lg shadow-red-500/30"
              >
                <Phone className="w-5 h-5" />
                9152987821
              </a>
              <p className="text-center text-slate-500 text-xs mt-3 font-medium">
                Mon – Sat · 10 AM – 8 PM
              </p>
            </div>

            <p className="text-slate-400 text-sm text-center mb-6">
              You are absolutely not alone, and your life holds immense value.
            </p>

            {/* Actions */}
            <div className="grid grid-cols-2 gap-3">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                onClick={onContinue}
                className="bg-slate-800 border border-slate-700/50 text-white font-semibold py-3 rounded-xl hover:border-slate-500 transition-colors text-sm"
              >
                Continue chatting
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                onClick={onClose}
                className="bg-gradient-to-r from-red-500/80 to-rose-600/80 text-white font-bold py-3 rounded-xl text-sm"
              >
                I'm safe, close this
              </motion.button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
