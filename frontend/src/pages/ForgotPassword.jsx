import React, { useState } from "react";
import { motion } from "framer-motion";
import { Mail, KeyRound, Lock, ArrowLeft } from "lucide-react";
import { sendResetOtp, resetPassword } from "../api";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [message, setMessage] = useState("");

  const handleSendOtp = async (e) => {
    e.preventDefault();
    try {
      const { data } = await sendResetOtp({ email });
      if (data.success) {
        setOtpSent(true);
        setMessage("");
        alert("OTP sent to your email!");
      } else {
        alert(data.message);
      }
    } catch {
      alert("Error sending OTP");
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    try {
      const { data } = await resetPassword({ email, otp, newPassword });

      if (data.success) {
        alert("Password reset successful!");
        window.location.href = "/login";
      } else {
        setMessage(data.message);
      }
    } catch {
      alert("Error resetting password");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background via-slate-900 to-slate-800 p-4 relative overflow-hidden">
      
      {/* FLOATING ORBS */}
      <div className="absolute inset-0 pointer-events-none opacity-40">
        <div className="animate-pulse-glow absolute top-10 left-10 w-32 h-32 bg-primary/20 rounded-full blur-[60px]" />
        <div className="animate-pulse-glow absolute bottom-10 right-10 w-48 h-48 bg-secondary/20 rounded-full blur-[80px]" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-card/80 backdrop-blur-xl shadow-2xl p-10 rounded-3xl w-full max-w-md border border-slate-700/50 relative z-10"
      >
        <button 
          onClick={() => window.location.href = '/login'}
          className="absolute top-6 left-6 text-text-muted hover:text-white transition-colors"
        >
          <ArrowLeft size={20} />
        </button>

        <div className="mt-4">
          <h1 className="text-3xl font-bold text-center bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
            Forgot Password
          </h1>

          <p className="text-center text-text-muted mt-2 text-sm">
            We'll send you an OTP to reset your password
          </p>
        </div>

        <form
          onSubmit={otpSent ? handleResetPassword : handleSendOtp}
          className="mt-8 space-y-4"
        >
          <div>
            <label className="text-sm font-medium text-text-muted mb-1 block">Email</label>
            <div className="flex items-center bg-background/50 border border-slate-700/50 rounded-xl px-3 py-3 focus-within:ring-2 focus-within:ring-primary transition-all mt-1">
              <Mail className="text-slate-400 mr-2" size={18} />
              <input
                type="email"
                className="bg-transparent outline-none w-full text-white placeholder-slate-500"
                placeholder="Enter your email"
                required
                disabled={otpSent}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>

          {otpSent && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="space-y-4"
            >
              <div>
                <label className="text-sm font-medium text-text-muted mb-1 block">OTP</label>
                <div className="flex items-center bg-background/50 border border-slate-700/50 rounded-xl px-3 py-3 focus-within:ring-2 focus-within:ring-primary transition-all mt-1">
                  <KeyRound className="text-slate-400 mr-2" size={18} />
                  <input
                    type="text"
                    placeholder="Enter OTP"
                    className="bg-transparent outline-none w-full text-white placeholder-slate-500"
                    required
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                  />
                </div>
              </div>

              <div>
                <label className="text-sm font-medium text-text-muted mb-1 block">New Password</label>
                <div className="flex items-center bg-background/50 border border-slate-700/50 rounded-xl px-3 py-3 focus-within:ring-2 focus-within:ring-primary transition-all mt-1">
                  <Lock className="text-slate-400 mr-2" size={18} />
                  <input
                    type="password"
                    placeholder="Enter new password"
                    className="bg-transparent outline-none w-full text-white placeholder-slate-500"
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                  />
                </div>
              </div>
            </motion.div>
          )}

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="w-full mt-6 px-4 py-3 bg-gradient-to-r from-primary to-secondary text-white rounded-xl font-bold shadow-[0_0_15px_rgba(99,102,241,0.4)] hover:shadow-[0_0_20px_rgba(34,197,94,0.4)] transition-all"
          >
            {otpSent ? "Reset Password" : "Send OTP"}
          </motion.button>

          {message && (
            <p className="text-red-500 text-center text-sm mt-4 font-medium">{message}</p>
          )}
        </form>
      </motion.div>
    </div>
  );
}
