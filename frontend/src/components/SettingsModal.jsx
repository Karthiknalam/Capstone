import { motion, AnimatePresence } from "framer-motion";
import { X, User, Bell, Palette, Lock } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function SettingsModal({ isOpen, onClose }) {
  const { user } = useAuth();

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
      >
        <motion.div
          initial={{ scale: 0.95, y: 20, opacity: 0 }}
          animate={{ scale: 1, y: 0, opacity: 1 }}
          exit={{ scale: 0.95, y: 20, opacity: 0 }}
          className="bg-card border border-slate-700/50 rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden relative"
        >
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-slate-700/50">
            <h2 className="text-2xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
              Settings
            </h2>
            <button
              onClick={onClose}
              className="p-2 rounded-full hover:bg-slate-800 text-text-muted hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Body */}
          <div className="p-6 space-y-6 max-h-[70vh] overflow-y-auto scrollbar-thin scrollbar-thumb-slate-600 scrollbar-track-transparent text-text">
            
            {/* Profile Section */}
            <div className="space-y-3">
              <h3 className="text-xs font-semibold text-text-muted uppercase tracking-wider flex items-center gap-2">
                <User className="w-4 h-4" /> Account
              </h3>
              <div className="bg-background/50 p-4 rounded-xl border border-slate-700/50">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-text-muted">Profile Name</span>
                  <span className="font-medium text-white">{user?.name || "Guest"}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-text-muted">Email</span>
                  <span className="font-medium text-white">{user?.email || "No email"}</span>
                </div>
              </div>
            </div>

            {/* Notification Section */}
            <div className="space-y-3">
              <h3 className="text-xs font-semibold text-text-muted uppercase tracking-wider flex items-center gap-2">
                <Bell className="w-4 h-4" /> Notifications
              </h3>
              <div className="bg-background/50 p-4 rounded-xl border border-slate-700/50 space-y-3">
                <label className="flex items-center justify-between cursor-pointer group">
                  <span className="text-text-muted group-hover:text-white transition-colors">Daily Reminders</span>
                  <input type="checkbox" className="w-5 h-5 rounded accent-primary bg-slate-800 border-slate-600" defaultChecked />
                </label>
                <label className="flex items-center justify-between cursor-pointer group">
                  <span className="text-text-muted group-hover:text-white transition-colors">Weekly Progress Reports</span>
                  <input type="checkbox" className="w-5 h-5 rounded accent-primary bg-slate-800 border-slate-600" defaultChecked />
                </label>
              </div>
            </div>

            {/* Appearance Section */}
             <div className="space-y-3">
              <h3 className="text-xs font-semibold text-text-muted uppercase tracking-wider flex items-center gap-2">
                <Palette className="w-4 h-4" /> Appearance
              </h3>
              <div className="bg-background/50 p-4 rounded-xl border border-slate-700/50 flex justify-between items-center">
                 <span className="text-text-muted">Theme</span>
                 <span className="px-3 py-1 bg-primary/20 text-primary rounded-full text-sm font-medium border border-primary/30">
                   Dark Mode (Active)
                 </span>
              </div>
            </div>

            {/* Security Section */}
            <div className="space-y-3">
              <h3 className="text-xs font-semibold text-text-muted uppercase tracking-wider flex items-center gap-2">
                <Lock className="w-4 h-4" /> Security
              </h3>
              <button className="w-full py-3 bg-slate-800 hover:bg-slate-700 text-white rounded-xl font-medium transition-colors border border-slate-600 hover:border-slate-500">
                Change Password
              </button>
            </div>

          </div>

          {/* Footer */}
          <div className="p-6 border-t border-slate-700/50 bg-card mt-auto">
            <button
              onClick={onClose}
              className="w-full py-3 bg-gradient-to-r from-primary to-secondary hover:from-primary-hover hover:to-secondary-hover text-white rounded-xl font-bold shadow-[0_0_15px_rgba(99,102,241,0.4)] transition-all hover:shadow-[0_0_20px_rgba(34,197,94,0.4)] focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-card"
            >
              Save Changes
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
