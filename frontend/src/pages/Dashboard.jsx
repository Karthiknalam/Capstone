import { motion } from "framer-motion";
import { Line, Bar } from "react-chartjs-2";
import SettingsModal from "../components/SettingsModal";
import BreatheModal from "../components/BreatheModal";
import RiskScoreCard from "../components/RiskScoreCard";

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from "chart.js";

import {
  TrendingUp,
  Activity,
  MessageCircle,
  BookOpen,
  Settings,
  Flame,
  Sparkles,
  Zap,
  Wind,
  Headphones,
  PenTool,
  Camera
} from "lucide-react";

import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

import { getActivityStats } from "../api/activityApi";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

export default function Dashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const getEmoji = (m) => {
    if (m >= 4.5) return "😄";
    if (m >= 3.5) return "😊";
    if (m >= 2.5) return "😐";
    if (m >= 1.5) return "☹️";
    return "😢";
  };

  const quotesList = [
    { text: "Your mind is a garden. Your thoughts are the seeds. You can grow flowers, or you can grow weeds.", author: "Daily Motivation" },
    { text: "Happiness can be found, even in the darkest of times, if one only remembers to turn on the light.", author: "Albus Dumbledore" },
    { text: "You don't have to control your thoughts. You just have to stop letting them control you.", author: "Dan Millman" },
    { text: "What mental health needs is more sunlight, more candor, and more unashamed conversation.", author: "Glenn Close" },
    { text: "There is hope, even when your brain tells you there isn't.", author: "John Green" },
    { text: "The bravest thing I ever did was continuing my life when I wanted to die.", author: "Juliette Lewis" },
    { text: "Self-care is how you take your power back.", author: "Lalah Delia" },
    { text: "It is okay to have a bad day. It's perfectly normal. It's okay to not be okay.", author: "MindEase" }
  ];

  const [showSettings, setShowSettings] = useState(false);
  const [showBreatheModal, setShowBreatheModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [moodHistory, setMoodHistory] = useState([]);
  const [dailyQuote, setDailyQuote] = useState(quotesList[0]);
  const [assessment, setAssessment] = useState(null);
  const [assessmentLoading, setAssessmentLoading] = useState(true);

  useEffect(() => {
    setDailyQuote(quotesList[Math.floor(Math.random() * quotesList.length)]);
  }, []);

  const [stats, setStats] = useState({
    avgMood: 0,
    daysTracked: 0,
    moodName: "Neutral",
    emoji: "😐",
    quote: "Every day is a fresh start!",
    streak: 0,
    insight: "Keep tracking to unlock personalized insights! 🌟",
    prediction: { mood: "😊 Good", confidence: 75, suggestion: "Try a short meditation today." }
  });

  const [activityStats, setActivityStats] = useState({
    chatbot: 0,
    mood_tracking: 0,
    resources: 0,
    meditation: 0,
    exercises: 0
  });

  const loadLocalMoodData = () => {
    const stored = JSON.parse(localStorage.getItem("moodData")) || [];
    const userData = stored.filter((e) => e.email === user?.email);

    setMoodHistory(userData);
    calculateStats(userData);
  };

  const calculateStreak = (data) => {
    if (data.length === 0) return 0;
    
    const sorted = [...data].sort((a,b) => new Date(b.date) - new Date(a.date));
    let streak = 0;
    
    const today = new Date();
    today.setHours(0,0,0,0);
    const firstDate = new Date(sorted[0].date);
    firstDate.setHours(0,0,0,0);
    
    const diffDaysFirst = Math.ceil(Math.abs(today - firstDate) / (1000 * 60 * 60 * 24));
    
    if (diffDaysFirst > 1) return 0; 
    
    streak = 1;
    for(let i = 1; i < sorted.length; i++) {
        const d1 = new Date(sorted[i-1].date);
        const d2 = new Date(sorted[i].date);
        d1.setHours(0,0,0,0);
        d2.setHours(0,0,0,0);
        const diff = Math.round(Math.abs((d1 - d2) / (1000 * 60 * 60 * 24)));
        if(diff === 1) {
            streak++;
        } else if (diff === 0) {
            continue;
        } else {
            break;
        }
    }
    return streak;
  };

  const calculateStats = (data) => {
    if (data.length === 0) {
      setStats(prev => ({ ...prev, avgMood: "N/A" }));
      return;
    }

    const avg = (data.reduce((s, e) => s + e.mood, 0) / data.length);
    const freq = {};
    data.forEach((e) => { freq[e.mood] = (freq[e.mood] || 0) + 1; });
    const top = Object.keys(freq).reduce((a, b) => (freq[a] > freq[b] ? a : b));

    const moodNames = { 1: "Very Sad", 2: "Sad", 3: "Okay", 4: "Good", 5: "Great" };
    
    // Insight Logic
    let insightText = "Your mood has been balanced recently. Keep it up! ⚖️";
    if (avg >= 4) insightText = "You've been feeling great lately! Try to maintain this momentum. 🌟";
    else if (avg <= 2.5) insightText = "It looks like a tough week. Remember, it's okay to take a break. ❤️";
    else if (data.length > 3 && data[data.length-1].mood > data[data.length-2].mood) {
        insightText = "Your mood improved since your last check-in! 📈";
    }

    // Prediction Logic (Heuristic based on avg)
    let predMood = "😊 Good";
    let predConf = 75;
    let predSugg = "A short walk could boost your energy further.";
    
    if (avg < 3) {
       predMood = "😐 Okay";
       predConf = 60;
       predSugg = "Try listening to some relaxing music from resources.";
    } else if (avg >= 4.5) {
       predMood = "😄 Great";
       predConf = 85;
       predSugg = "Capitalize on your energy, tackle a new goal!";
    }

    setStats({
      avgMood: avg.toFixed(1),
      daysTracked: data.length,
      moodName: moodNames[top],
      emoji: getEmoji(avg),
      quote: "Keep going, you're doing great!",
      streak: calculateStreak(data),
      insight: insightText,
      prediction: { mood: predMood, confidence: predConf, suggestion: predSugg }
    });
  };

  useEffect(() => {
    if (!user?.email) return;

    loadLocalMoodData();

    // Fetch mood from MongoDB API
    fetch(`http://localhost:5000/api/mood/history?email=${encodeURIComponent(user.email)}&days=7`, { credentials: 'include' })
      .then(r => r.json())
      .then(data => { if (data.success) { setMoodHistory(data.moodEntries); calculateStats(data.moodEntries); } })
      .catch(() => {});

    // Fetch latest clinical assessment
    fetch(`http://localhost:5000/api/assessment/latest?email=${encodeURIComponent(user.email)}`, { credentials: 'include' })
      .then(r => r.json())
      .then(data => { if (data.success) setAssessment(data.assessment); })
      .catch(() => {})
      .finally(() => setAssessmentLoading(false));

    (async () => {
      try {
        const a = await getActivityStats(7, user?.email);
        if (a?.data?.success && a?.data?.activities) setActivityStats(a.data.activities);
      } catch (err) { console.log('Activity stats error', err); }
      setLoading(false);
    })();
  }, [user]);

  const getWeeklyTrendData = () => {
    const last7 = [];
    const labels = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      last7.push(d.toISOString().split("T")[0]);
      labels.push(d.toLocaleDateString("en-US", { weekday: "short" }));
    }

    const moodValues = last7.map((date) => {
      const entry = moodHistory.find((e) => e.date === date);
      return entry ? entry.mood : null;
    });

    return {
      labels,
      datasets: [
        {
          label: "Mood Level",
          data: moodValues,
          borderColor: "#6366f1",
          backgroundColor: "rgba(99, 102, 241, 0.2)",
          fill: true,
          tension: 0.4,
          pointRadius: 5,
          pointBackgroundColor: "#6366f1",
        }
      ]
    };
  };

  const activityData = {
    labels: ["Chat", "Mood", "Resources", "Meditate", "Exercises"],
    datasets: [
      {
        label: "Weekly Activity",
        data: [
          activityStats?.chatbot || 0,
          activityStats?.mood_tracking || 0,
          activityStats?.resources || 0,
          activityStats?.meditation || 0,
          activityStats?.exercises || 0
        ],
        backgroundColor: [
          "rgba(99, 102, 241, 0.8)",
          "rgba(34, 197, 94, 0.8)",
          "rgba(168, 85, 247, 0.8)",
          "rgba(56, 189, 248, 0.8)",
          "rgba(236, 72, 153, 0.8)"
        ],
        borderRadius: 8,
        barPercentage: 0.6,
      }
    ]
  };

  const chartOptions = { 
    responsive: true, 
    maintainAspectRatio: false,
    plugins: { legend: { labels: { color: '#94a3b8' } } },
    scales: { 
      x: { ticks: { color: '#94a3b8' }, grid: { color: '#334155', display: false } }, 
      y: { ticks: { color: '#94a3b8' }, grid: { color: '#334155' } } 
    } 
  };

  return (
    <div className="min-h-screen bg-background text-text p-6 md:p-8 flex flex-col items-center">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-900/50 via-background to-background pointer-events-none -z-10" />
      
      <SettingsModal isOpen={showSettings} onClose={() => setShowSettings(false)} />
      <BreatheModal isOpen={showBreatheModal} onClose={() => setShowBreatheModal(false)} />
      
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-7xl mx-auto relative z-10"
      >
        {/* Header Section */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }}>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-secondary text-transparent bg-clip-text">
              Welcome Back{user?.name ? `, ${user.name}` : ""}!
            </h1>
            <p className="text-text-muted mt-2 font-medium tracking-wide">Here’s your wellness summary</p>
          </motion.div>

          <div className="flex items-center gap-4">
            <motion.div 
              initial={{ scale: 0.8, opacity: 0 }} 
              animate={{ scale: 1, opacity: 1 }} 
              transition={{ delay: 0.3 }}
              className="px-5 py-2.5 bg-gradient-to-r from-orange-500/10 to-red-500/10 border border-orange-500/20 rounded-2xl flex items-center gap-2"
            >
              <Flame className="w-5 h-5 text-orange-500" />
              <span className="text-orange-400 font-bold">{stats.streak} Day Streak!</span>
            </motion.div>

            <motion.button
              whileHover={{ scale: 1.1, rotate: 90 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setShowSettings(true)}
              className="p-3 bg-card border border-slate-700/50 backdrop-blur-lg rounded-2xl shadow-lg hover:shadow-[0_0_15px_rgba(99,102,241,0.3)] hover:border-primary/50 transition-all"
            >
              <Settings className="w-6 h-6 text-text-muted" />
            </motion.button>
          </div>
        </div>

        {/* Dynamic Insight Bar */}
        <motion.div 
           initial={{ opacity: 0, y: -10 }}
           animate={{ opacity: 1, y: 0 }}
           transition={{ delay: 0.35 }}
           className="w-full bg-gradient-to-r from-primary/20 to-secondary/20 border border-primary/30 p-5 rounded-3xl mb-10 flex items-center gap-4 shadow-lg"
        >
           <div className="p-3 bg-card/80 rounded-full">
             <Sparkles className="w-6 h-6 text-yellow-400" />
           </div>
           <div>
             <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Today's Insight</h3>
             <p className="text-lg font-semibold text-white">{stats.insight}</p>
           </div>
        </motion.div>

        {/* Quote of the Day */}
        <motion.div 
           initial={{ opacity: 0, scale: 0.95 }}
           animate={{ opacity: 1, scale: 1 }}
           transition={{ delay: 0.38 }}
           className="w-full bg-slate-900/80 backdrop-blur-md border border-slate-700/50 p-6 sm:p-8 rounded-3xl mb-10 text-center shadow-2xl relative overflow-hidden group"
        >
           <div className="absolute -top-10 -right-10 w-32 h-32 bg-primary/20 rounded-full blur-[40px] group-hover:bg-primary/30 transition-colors"></div>
           <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-secondary/20 rounded-full blur-[40px] group-hover:bg-secondary/30 transition-colors"></div>
           
           <BookOpen className="w-8 h-8 text-primary mx-auto mb-4 opacity-80 group-hover:rotate-12 transition-transform duration-500" />
           <p className="text-xl sm:text-2xl font-serif italic text-slate-200 mb-3 drop-shadow-md pb-2 tracking-wide leading-relaxed">"{dailyQuote.text}"</p>
           <p className="text-xs sm:text-sm font-bold text-transparent bg-clip-text bg-gradient-to-r from-primary to-secondary uppercase tracking-[0.2em] drop-shadow-sm">— {dailyQuote.author}</p>
        </motion.div>

        {/* Quick Wellness Actions */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-10"
        >
          <motion.button 
             whileHover={{ scale: 1.02, y: -3 }}
             whileTap={{ scale: 0.98 }}
             onClick={() => setShowBreatheModal(true)}
             className="bg-card/80 border border-emerald-500/30 hover:bg-emerald-500/10 p-4 rounded-2xl flex items-center justify-center gap-3 transition-colors shadow-lg shadow-emerald-500/5 group"
          >
             <Wind className="w-6 h-6 text-emerald-400 group-hover:scale-110 transition-transform" />
             <span className="font-bold tracking-wide text-emerald-100">Breathe</span>
          </motion.button>

          <motion.button 
             whileHover={{ scale: 1.02, y: -3 }}
             whileTap={{ scale: 0.98 }}
             onClick={() => navigate('/resources')}
             className="bg-card/80 border border-blue-500/30 hover:bg-blue-500/10 p-4 rounded-2xl flex items-center justify-center gap-3 transition-colors shadow-lg shadow-blue-500/5 group"
          >
             <Headphones className="w-6 h-6 text-blue-400 group-hover:scale-110 transition-transform" />
             <span className="font-bold tracking-wide text-blue-100">Relax</span>
          </motion.button>

          <motion.button 
             whileHover={{ scale: 1.02, y: -3 }}
             whileTap={{ scale: 0.98 }}
             onClick={() => navigate('/mood-tracker')}
             className="bg-card/80 border border-purple-500/30 hover:bg-purple-500/10 p-4 rounded-2xl flex items-center justify-center gap-3 transition-colors shadow-lg shadow-purple-500/5 group"
          >
             <PenTool className="w-6 h-6 text-purple-400 group-hover:scale-110 transition-transform" />
             <span className="font-bold tracking-wide text-purple-100">Write</span>
          </motion.button>


        </motion.div>

        {/* Stats Row */}
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="grid md:grid-cols-4 gap-6 mb-10"
        >
          <motion.div whileHover={{ y: -5 }} className="bg-card/80 border border-slate-700/50 p-6 rounded-3xl shadow-lg backdrop-blur-md">
            <div className="text-4xl font-bold text-primary mb-2 drop-shadow-sm">{stats.avgMood}</div>
            <p className="text-text-muted font-bold uppercase tracking-wider text-xs">Average Mood</p>
          </motion.div>

          <motion.div whileHover={{ y: -5 }} className="bg-card/80 border border-slate-700/50 p-6 rounded-3xl shadow-lg backdrop-blur-md">
            <div className="text-4xl font-bold text-secondary mb-2 drop-shadow-sm">{stats.daysTracked}</div>
            <p className="text-text-muted font-bold uppercase tracking-wider text-xs">Days Tracked</p>
          </motion.div>

          <motion.div whileHover={{ y: -5 }} className="md:col-span-2">
            <RiskScoreCard assessment={assessment} loading={assessmentLoading} />
          </motion.div>

        </motion.div>

        {/* Charts Row */}
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="grid lg:grid-cols-2 gap-8 mb-10"
        >
          <motion.div whileHover={{ scale: 1.01 }} className="bg-card/80 border border-slate-700/50 p-6 rounded-3xl shadow-lg backdrop-blur-md flex flex-col">
            <h2 className="text-xl font-bold mb-6 flex items-center gap-3 text-white">
              <TrendingUp className="text-primary w-6 h-6" /> Weekly Mood Trend
            </h2>
            <div className="flex-grow min-h-[260px]">
              {loading ? (
                <div className="flex justify-center items-center h-full">
                  <div className="animate-spin h-10 w-10 border-b-2 border-primary rounded-full"></div>
                </div>
              ) : (
                <Line data={getWeeklyTrendData()} options={chartOptions} />
              )}
            </div>
          </motion.div>

          <motion.div whileHover={{ scale: 1.01 }} className="bg-card/80 border border-slate-700/50 p-6 rounded-3xl shadow-lg backdrop-blur-md flex flex-col">
            <h2 className="text-xl font-bold mb-6 flex items-center gap-3 text-white">
              <Activity className="text-secondary w-6 h-6" /> Activity Breakdown
            </h2>
            <div className="flex-grow min-h-[260px]">
              {loading ? (
                <div className="flex justify-center items-center h-full">
                  <div className="animate-spin h-10 w-10 border-b-2 border-secondary rounded-full"></div>
                </div>
              ) : (
                <Bar data={activityData} options={chartOptions} />
              )}
            </div>
          </motion.div>
        </motion.div>

      </motion.div>
    </div>
  );
}