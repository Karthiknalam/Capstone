import React, { useState } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";

import {
  Brain,
  Mail,
  Lock,
  Eye,
  EyeOff,
  LogIn,
  UserPlus,
} from "lucide-react";

import {
  GoogleAuthProvider,
  signInWithPopup
} from "firebase/auth";

import { auth } from "../firebase";

import {
  loginUser,
  registerUser,
  verifyFirebaseToken
} from "../api";

import { useAuth } from "../context/AuthContext";

export default function AuthPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [highlightGoogle, setHighlightGoogle] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });

  const [passwordError, setPasswordError] = useState('');

  const navigate = useNavigate();
  const { login } = useAuth();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError('');

    if (!isLogin && e.target.name === 'password') {
      const strongPasswordRegex =
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+]).{8,}$/;

      if (!strongPasswordRegex.test(e.target.value)) {
        setPasswordError(
          'Password must include uppercase, lowercase, number & special character.'
        );
      } else {
        setPasswordError('');
      }
    }
  };

  // -----------------------------------
  // GOOGLE LOGIN
  // -----------------------------------
  const handleGoogleLogin = async () => {
    if (!isLogin) {
      setError('Switch to Login to use Google Sign-In.');
      return;
    }

    const provider = new GoogleAuthProvider();

    try {
      setLoading(true);
      setError('');

      const result = await signInWithPopup(auth, provider);
      const user = result.user;
      const token = await user.getIdToken();

      const res = await verifyFirebaseToken(token);

      if (res.data.success) {
        const userData = {
          name: user.displayName,
          email: user.email,
          photoURL: user.photoURL,
          authType: 'google',
          providerId: 'google.com',
        };

        login(userData);
        navigate('/dashboard', { replace: true });
      } else {
        setError(res.data.message || 'Google login failed.');
      }
    } catch (err) {
      console.error(err);
      setError('Google Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // -----------------------------------
  // EMAIL/PASSWORD LOGIN
  // -----------------------------------
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setHighlightGoogle(false);

    try {
      if (isLogin) {
        const res = await loginUser({
          email: formData.email,
          password: formData.password,
        });

        if (res.data.success) {
          login({
            name: res.data.user?.name || 'User',
            email: formData.email,
            authType: 'credentials',
          });
          navigate('/dashboard', { replace: true });
        } else {
          setError(res.data.message || 'Login failed.');
          if (res.data.useGoogle) setHighlightGoogle(true);
        }
      } else {
        if (formData.password !== formData.confirmPassword) {
          setError('Passwords do not match.');
          setLoading(false);
          return;
        }

        const strongPasswordRegex =
          /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+]).{8,}$/;

        if (!strongPasswordRegex.test(formData.password)) {
          setError('Weak password. Must include uppercase, lowercase, number & special character.');
          setLoading(false);
          return;
        }

        const res = await registerUser({
          name: formData.name,
          email: formData.email,
          password: formData.password,
        });

        if (res.data.success) {
          navigate('/verify');
        } else {
          setError(res.data.message || 'Registration failed.');
        }
      }
    } catch (err) {
      console.error(err);
      setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };


  // -----------------------------------
  // UI BELOW (CHANGED FOR DARK THEME)
  // -----------------------------------

  return (
    <div className="relative min-h-screen flex items-center justify-center overflow-hidden bg-gradient-to-br from-background via-slate-900 to-slate-800 p-4">

      {/* FLOATING ORBS */}
      <div className="absolute inset-0 pointer-events-none opacity-40">
        <div className="animate-pulse-glow absolute top-10 left-10 w-32 h-32 bg-primary/20 rounded-full blur-[60px]" />
        <div className="animate-pulse-glow absolute bottom-10 right-10 w-48 h-48 bg-secondary/20 rounded-full blur-[80px]" />
        <div className="animate-float absolute top-1/3 right-1/4 w-24 h-24 bg-purple-500/20 rounded-full blur-[40px]" />
        <div className="animate-float-slow absolute bottom-1/3 left-1/4 w-40 h-40 bg-indigo-500/20 rounded-full blur-[50px]" />
      </div>

      {/* AUTH CARD */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="backdrop-blur-xl bg-card border border-slate-700/50 shadow-2xl rounded-3xl p-10 w-full max-w-md relative z-10"
      >
        <div className="flex flex-col items-center mb-6">
          <motion.div whileHover={{ rotate: 360 }} transition={{ duration: 0.5 }}>
            <Brain size={48} className="text-primary mb-3" />
          </motion.div>

          <h2 className="text-4xl font-bold bg-gradient-to-r from-primary to-secondary text-transparent bg-clip-text text-center">
            {isLogin ? "Welcome Back" : "Create Account"}
          </h2>

          <p className="text-text-muted mt-2 text-center">
            {isLogin ? "Login to continue your journey" : "Register to get started"}
          </p>
        </div>

        {/* GOOGLE LOGIN BUTTON */}
        {isLogin && (
          <>
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              disabled={loading}
              onClick={handleGoogleLogin}
              className={`w-full py-3 flex items-center justify-center gap-3 border rounded-xl font-medium text-white transition-all ${
                highlightGoogle
                  ? 'bg-blue-500/20 border-blue-400 shadow-[0_0_15px_rgba(59,130,246,0.4)] animate-pulse'
                  : 'bg-background/50 border-slate-700/50 hover:bg-slate-800'
              }`}
            >
              <img
                src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg"
                className="w-5 h-5"
                alt="Google"
              />
              Sign in with Google
              {highlightGoogle && <span className="text-blue-400 text-xs font-bold ml-1">← Use this</span>}
            </motion.button>

            <div className="my-5 flex items-center justify-center text-text-muted">
              <div className="h-px bg-slate-700 w-full"></div>
              <span className="px-3 text-sm">OR</span>
              <div className="h-px bg-slate-700 w-full"></div>
            </div>
          </>
        )}

        {/* INLINE ERROR BANNER */}
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-4 px-4 py-3 bg-red-500/10 border border-red-500/30 rounded-xl text-red-400 text-sm font-medium"
          >
            {error}
          </motion.div>
        )}

        {/* FORM */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLogin && (
            <div>
              <label className="text-sm font-medium text-text-muted mb-1 block">Name</label>
              <input
                type="text"
                name="name"
                required
                placeholder="Enter your name"
                value={formData.name}
                onChange={handleChange}
                className="w-full px-4 py-3 bg-background/50 border border-slate-700/50 rounded-xl focus:ring-2 focus:ring-primary focus:border-transparent outline-none text-white placeholder-slate-500 transition-all"
              />
            </div>
          )}

          <div>
            <label className="text-sm font-medium text-text-muted mb-1 block">Email</label>
            <div className="flex items-center bg-background/50 border border-slate-700/50 rounded-xl px-3 py-3 focus-within:ring-2 focus-within:ring-primary focus-within:border-transparent transition-all">
              <Mail size={18} className="text-slate-400 mr-2" />
              <input
                type="email"
                name="email"
                required
                placeholder="Enter your email"
                value={formData.email}
                onChange={handleChange}
                className="w-full bg-transparent outline-none text-white placeholder-slate-500"
              />
            </div>
          </div>

          <div>
            <label className="text-sm font-medium text-text-muted mb-1 block">Password</label>
            <div className="flex items-center bg-background/50 border border-slate-700/50 rounded-xl px-3 py-3 focus-within:ring-2 focus-within:ring-primary focus-within:border-transparent transition-all">
              <Lock size={18} className="text-slate-400 mr-2" />

              <input
                type={showPassword ? "text" : "password"}
                name="password"
                required
                placeholder="Enter your password"
                value={formData.password}
                onChange={handleChange}
                className="w-full bg-transparent outline-none text-white placeholder-slate-500"
              />

              {showPassword ? (
                <EyeOff
                  size={18}
                  className="cursor-pointer text-slate-400 hover:text-white transition-colors"
                  onClick={() => setShowPassword(false)}
                />
              ) : (
                <Eye
                  size={18}
                  className="cursor-pointer text-slate-400 hover:text-white transition-colors"
                  onClick={() => setShowPassword(true)}
                />
              )}
            </div>

            {isLogin && (
              <div className="text-right mt-2">
                <span
                  onClick={() => navigate("/reset-password")}
                  className="text-sm text-primary hover:text-primary-hover transition-colors cursor-pointer font-medium"
                >
                  Forgot password?
                </span>
              </div>
            )}

            {!isLogin && passwordError && (
              <p className="text-red-500 text-xs mt-2">{passwordError}</p>
            )}
          </div>

          {!isLogin && (
            <div>
              <label className="text-sm font-medium text-text-muted mb-1 block">Confirm Password</label>
              <input
                type="password"
                name="confirmPassword"
                required
                placeholder="Re-enter your password"
                value={formData.confirmPassword}
                onChange={handleChange}
                className="w-full px-4 py-3 bg-background/50 border border-slate-700/50 rounded-xl focus:ring-2 focus:ring-primary focus:border-transparent outline-none text-white placeholder-slate-500 transition-all"
              />
            </div>
          )}

          {/* BUTTON */}
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            type="submit"
            disabled={loading}
            className="w-full mt-2 py-3 flex items-center justify-center gap-2 text-white font-bold bg-gradient-to-r from-primary to-secondary rounded-xl shadow-[0_0_15px_rgba(99,102,241,0.4)] hover:shadow-[0_0_20px_rgba(34,197,94,0.4)] transition-all cursor-pointer disabled:opacity-70"
          >
            {isLogin ? <LogIn size={18} /> : <UserPlus size={18} />}
            {isLogin ? "Login" : "Register"}
          </motion.button>
        </form>

        <p
          onClick={() => setIsLogin(!isLogin)}
          className="text-center mt-6 text-text-muted hover:text-white transition-colors cursor-pointer text-sm font-medium"
        >
          {isLogin ? "Don't have an account? Register" : "Already have an account? Login"}
        </p>
      </motion.div>
    </div>
  );
}
