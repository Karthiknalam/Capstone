// src/App.jsx
import { Routes, Route, Navigate } from "react-router-dom";
import Navbar from "./components/Navbar";
import EmergencyHelp from "./components/EmergencyHelp";
import ProtectedRoute from "./components/ProtectedRoute";

import Landing from "./pages/Landing";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import ChatBot from "./pages/ChatBot";
import ChatSelection from "./pages/ChatSelection";
import VideoChat from "./pages/VideoChat";
import MoodTracker from "./pages/MoodTracker";
import Resources from "./pages/Resources";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import Assessment from "./pages/Assessment";

import ContactUs from "./pages/ContactUs";
import ReportUs from "./pages/ReportUs";
import EmotionDetector from "./components/EmotionDetector";
import Verify from "./pages/verify";

import { useAuth } from "./context/AuthContext";
import { motion } from "framer-motion";

export default function App() {
  const { isLoading } = useAuth();

  // Global loading screen (prevents navbar flickering)
  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-100">
        <motion.div
          initial={{ rotate: 0 }}
          animate={{ rotate: 360 }}
          transition={{
            repeat: Infinity,
            duration: 0.9,
            ease: "linear",
          }}
          className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full"
        ></motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <Navbar />

      <Routes>
        {/* PUBLIC */}
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />

        {/* PROTECTED */}
        <Route element={<ProtectedRoute />}>

          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/chat" element={<ChatSelection />} />
          <Route path="/chatbot" element={<ChatBot />} />
          <Route path="/video-chat" element={<VideoChat />} />
          <Route path="/mood-tracker" element={<MoodTracker />} />
          <Route path="/resources" element={<Resources />} />
          <Route path="/contact-us" element={<ContactUs />} />
          <Route path="/report-us" element={<ReportUs />} />
          <Route path="/assessment" element={<Assessment />} />
          <Route path="/verify" element={<Verify />} />
          <Route path="/scan" element={<EmotionDetector />} />
        </Route>

        {/* CATCH-ALL */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      <EmergencyHelp />
    </div>
  );
}
