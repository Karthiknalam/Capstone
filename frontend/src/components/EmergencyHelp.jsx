import { motion, AnimatePresence } from 'framer-motion';
import { Phone, X } from 'lucide-react';
import { useState } from 'react';

export default function EmergencyHelp() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 bg-gradient-to-r from-red-500 to-red-600 text-white p-4 rounded-full shadow-[0_0_20px_rgba(239,68,68,0.5)] hover:shadow-[0_0_30px_rgba(239,68,68,0.8)] transition-all z-50 flex items-center gap-2"
        aria-label="Emergency help"
      >
        <Phone className="w-6 h-6" />
        <span className="font-semibold pr-2">Help</span>
      </motion.button>

      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="fixed inset-0 bg-black/70 backdrop-blur-md z-50"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="fixed bottom-24 right-6 bg-card border border-slate-700/50 rounded-3xl shadow-2xl p-6 max-w-xs w-full z-50 max-h-[80vh] overflow-y-auto scrollbar-thin scrollbar-thumb-rounded-full scrollbar-thumb-slate-600 scrollbar-track-transparent text-text"
            >
              <button
                onClick={() => setIsOpen(false)}
                className="absolute top-4 right-4 text-text-muted hover:text-white transition-colors"
                aria-label="Close"
              >
                <X className="w-6 h-6" />
              </button>

              <div className="text-center mb-6">
                <div className="bg-gradient-to-r from-red-500 to-red-600 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg shadow-red-500/30">
                  <Phone className="w-8 h-8 text-white" />
                </div>
                <h2 className="text-2xl font-bold text-white mb-2">
                  Crisis Support
                </h2>
                <p className="text-text-muted text-sm px-2">
                  If you're in crisis or need immediate help, please reach out:
                </p>
              </div>

              <div className="space-y-4">
                <div className="bg-background/50 border border-slate-700/50 p-4 rounded-2xl hover:bg-slate-800/50 transition-colors">
                  <h3 className="font-bold text-white mb-2">National Crisis Hotline</h3>
                  <a
                    href="tel:988"
                    className="text-2xl font-bold text-red-500 hover:text-red-400"
                  >
                    988
                  </a>
                  <p className="text-xs text-text-muted mt-1">24/7 Support available</p>
                </div>

                <div className="bg-background/50 border border-slate-700/50 p-4 rounded-2xl hover:bg-slate-800/50 transition-colors">
                  <h3 className="font-bold text-white mb-2">Crisis Text Line</h3>
                  <p className="text-lg font-bold text-primary">Text "HELLO" to 741741</p>
                  <p className="text-xs text-text-muted mt-1">Free, 24/7 counseling</p>
                </div>

                <div className="bg-background/50 border border-slate-700/50 p-4 rounded-2xl hover:bg-slate-800/50 transition-colors">
                  <h3 className="font-bold text-white mb-2">Campus Counseling</h3>
                  <p className="text-sm font-bold text-secondary">Check school resources</p>
                  <p className="text-xs text-text-muted mt-1">Many offer 24/7 support</p>
                </div>

                <div className="bg-background/50 border border-slate-700/50 p-4 rounded-2xl hover:bg-slate-800/50 transition-colors">
                  <h3 className="font-bold text-white mb-2">Emergency Services</h3>
                  <a
                    href="tel:911"
                    className="text-2xl font-bold text-orange-500 hover:text-orange-400"
                  >
                    911
                  </a>
                  <p className="text-xs text-text-muted mt-1">For immediate emergencies</p>
                </div>
              </div>

              <p className="text-center text-xs text-text-muted mt-6 font-medium">
                You are not alone. Help is available.
              </p>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
