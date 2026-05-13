import { useState } from "react";
import { motion } from "framer-motion";
import { Mail, CheckCircle, ShieldCheck } from "lucide-react";
import API from "../api";

export default function Verify() {
  const [otp, setOtp] = useState("");

  const sendOtp = async () => {
    const res = await API.post("/send-verify-otp");
    alert(res.data.message);
  };

  const verifyOtp = async () => {
    const res = await API.post("/verify-account", { otp });
    alert(res.data.message);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background via-slate-900 to-slate-800 p-4 relative overflow-hidden">
      
      {/* FLOATING ORBS */}
      <div className="absolute inset-0 pointer-events-none opacity-40">
        <div className="animate-pulse-glow absolute top-1/4 left-10 w-32 h-32 bg-primary/20 rounded-full blur-[60px]" />
        <div className="animate-pulse-glow absolute bottom-1/4 right-10 w-48 h-48 bg-secondary/20 rounded-full blur-[80px]" />
      </div>

      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-card/80 backdrop-blur-xl shadow-2xl p-10 rounded-3xl w-full max-w-md border border-slate-700/50 relative z-10 text-center"
      >
        <div className="flex justify-center mb-6">
          <div className="bg-primary/20 p-4 rounded-full border border-primary/30">
             <ShieldCheck size={48} className="text-primary" />
          </div>
        </div>

        <h2 className="text-3xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
          Email Verification
        </h2>
        
        <p className="text-text-muted mt-2 text-sm mb-8">
          Verify your email address to secure your account and unlock all features.
        </p>

        <div className="space-y-4">
          <motion.button 
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={sendOtp}
            className="w-full py-3 flex justify-center items-center gap-2 bg-slate-800 hover:bg-slate-700 border border-slate-600 text-white rounded-xl font-medium transition-all"
          >
            <Mail size={18} /> Send OTP
          </motion.button>

          <div className="flex items-center bg-background/50 border border-slate-700/50 rounded-xl px-3 py-3 focus-within:ring-2 focus-within:ring-primary transition-all">
            <input
              type="text"
              placeholder="Enter OTP"
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              className="bg-transparent outline-none w-full text-center text-white placeholder-slate-500 tracking-widest font-mono text-lg"
            />
          </div>

          <motion.button 
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={verifyOtp}
            className="w-full py-3 flex justify-center items-center gap-2 bg-gradient-to-r from-primary to-secondary text-white rounded-xl font-bold shadow-[0_0_15px_rgba(99,102,241,0.4)] transition-all"
          >
            <CheckCircle size={18} /> Verify
          </motion.button>
        </div>
      </motion.div>
    </div>
  );
}
