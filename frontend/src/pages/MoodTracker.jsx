import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS, CategoryScale, LinearScale,
  PointElement, LineElement, Title, Tooltip, Legend, Filler
} from 'chart.js';
import { Calendar, TrendingUp, Lightbulb, Target, Trophy, Loader2 } from 'lucide-react';
import { useAuth } from "../context/AuthContext";
import { logActivity } from '../api/activityApi';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler);

const API = 'http://localhost:5000';

export default function MoodTracker() {
  const { user } = useAuth();

  const [selectedMood, setSelectedMood] = useState(null);
  const [moodNote, setMoodNote]         = useState('');
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [message, setMessage]           = useState('');
  const [loading, setLoading]           = useState(false);
  const [fetching, setFetching]         = useState(true);
  const [moodHistory, setMoodHistory]   = useState([]);
  const [stats, setStats] = useState({
    avgMood: 'N/A', daysTracked: 0, topMood: 'N/A',
    insight: 'Need more data for insights.',
    weeklyCounts: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
    goalProgress: 0
  });

  const moods = [
    { emoji: '😢', label: 'Very Sad', value: 1, color: 'from-red-500 to-rose-400',    shadow: 'shadow-red-500/30'    },
    { emoji: '😔', label: 'Sad',      value: 2, color: 'from-orange-500 to-amber-400', shadow: 'shadow-orange-500/30' },
    { emoji: '😐', label: 'Okay',     value: 3, color: 'from-yellow-500 to-yellow-400',shadow: 'shadow-yellow-500/30' },
    { emoji: '😊', label: 'Good',     value: 4, color: 'from-green-500 to-emerald-400',shadow: 'shadow-green-500/30'  },
    { emoji: '😄', label: 'Great',    value: 5, color: 'from-blue-500 to-cyan-400',    shadow: 'shadow-blue-500/30'   },
  ];

  /* ── Fetch mood data from MongoDB API ──────────────────────────────────── */
  const fetchMoodData = async () => {
    if (!user?.email) return;
    try {
      const r = await fetch(`${API}/api/mood/history?email=${encodeURIComponent(user.email)}&days=30`, {
        credentials: 'include',
      });
      const data = await r.json();
      if (data.success && data.moodEntries) {
        setMoodHistory(data.moodEntries);
        calculateStats(data.moodEntries);
      }
    } catch (err) {
      console.error('Mood fetch error:', err);
    } finally {
      setFetching(false);
    }
  };

  useEffect(() => { fetchMoodData(); }, [user]);

  /* ── Calculate stats ───────────────────────────────────────────────────── */
  const calculateStats = (data) => {
    if (!data.length) {
      setStats(prev => ({ ...prev, avgMood: 'N/A', daysTracked: 0, topMood: 'N/A' }));
      return;
    }
    const avg = parseFloat((data.reduce((s, e) => s + e.mood, 0) / data.length).toFixed(1));
    const freq = {};
    data.forEach(e => { freq[e.mood] = (freq[e.mood] || 0) + 1; });
    const topMoodNum = Object.keys(freq).reduce((a, b) => freq[a] > freq[b] ? a : b);
    const labels = { 1: 'Very Sad', 2: 'Sad', 3: 'Okay', 4: 'Good', 5: 'Great' };

    let insightText = 'Consistent tracking builds self-awareness! 🌱';
    const weekCounts = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    let weekendSum = 0, weekendCount = 0, weekdaySum = 0, weekdayCount = 0;
    const today = new Date(); today.setHours(0, 0, 0, 0);

    data.forEach(e => {
      const dateObj = new Date(e.date);
      const diffDays = Math.ceil(Math.abs(today - dateObj) / (1000 * 60 * 60 * 24));
      if (diffDays <= 7) weekCounts[e.mood]++;
      const day = dateObj.getDay();
      if (day === 0 || day === 6) { weekendSum += e.mood; weekendCount++; }
      else { weekdaySum += e.mood; weekdayCount++; }
    });

    if (weekendCount > 0 && weekdayCount > 0) {
      const avgWeekend = weekendSum / weekendCount;
      const avgWeekday = weekdaySum / weekdayCount;
      if (avgWeekend > avgWeekday + 0.5) insightText = 'You are happiest on weekends 😊 Carry that joy into Monday!';
      else if (avgWeekday > avgWeekend + 0.5) insightText = 'You thrive during weekday routines 📈';
      else if (avg < 2.5) insightText = "Mood drops detected ⚠️ Try the breathing exercises.";
    }

    let weekAvg = 0, totalWeek = 0;
    for (let i = 1; i <= 5; i++) { totalWeek += weekCounts[i]; weekAvg += i * weekCounts[i]; }
    if (totalWeek > 0) weekAvg = weekAvg / totalWeek;
    const goalPct = Math.min(Math.round((weekAvg / 5) * 100), 100);

    setStats({ avgMood: avg, daysTracked: data.length, topMood: labels[topMoodNum], insight: insightText, weeklyCounts: weekCounts, goalProgress: goalPct || 0 });
  };

  /* ── Save mood to MongoDB API ──────────────────────────────────────────── */
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedMood) { setMessage('Please select a mood'); return; }
    setLoading(true);
    try {
      const r = await fetch(`${API}/api/mood/save`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email: user.email, date: selectedDate, mood: selectedMood, note: moodNote }),
      });
      const data = await r.json();
      if (data.success) {
        await fetchMoodData();
        logActivity('mood_tracking').catch(console.error);
        setMessage('✅ Mood saved!');
        setSelectedMood(null);
        setMoodNote('');
        setTimeout(() => setMessage(''), 2000);
      } else {
        setMessage('❌ Could not save. Try again.');
      }
    } catch {
      setMessage('❌ Network error. Check connection.');
    }
    setLoading(false);
  };

  /* ── Chart data ────────────────────────────────────────────────────────── */
  const getChartData = () => {
    const last7Dates = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(); d.setDate(d.getDate() - i);
      last7Dates.push(d.toISOString().split('T')[0]);
    }
    return {
      labels: last7Dates.map(d => new Date(d).toLocaleDateString('en-US', { weekday: 'short' })),
      datasets: [{
        label: 'Mood Level',
        data: last7Dates.map(date => { const e = moodHistory.find(e => e.date === date); return e ? e.mood : null; }),
        backgroundColor: 'rgba(34, 197, 94, 0.1)', borderColor: '#22c55e',
        fill: true, tension: 0.4, pointBackgroundColor: '#22c55e', spanGaps: false,
      }]
    };
  };

  const chartOptions = {
    responsive: true, maintainAspectRatio: false,
    plugins: { legend: { display: false } },
    scales: {
      x: { ticks: { color: '#94a3b8' }, grid: { display: false } },
      y: { beginAtZero: true, max: 5, ticks: { stepSize: 1, color: '#94a3b8', callback: v => ['', '😢', '😔', '😐', '😊', '😄'][v] }, grid: { color: '#334155' } }
    }
  };

  return (
    <div className="min-h-screen bg-background py-10 px-4 md:px-8">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-7xl mx-auto">
        <div className="text-center mb-10">
          <h1 className="text-4xl lg:text-5xl font-bold bg-gradient-to-r from-secondary to-primary bg-clip-text text-transparent drop-shadow-md">
            Mood Tracker
          </h1>
          <p className="text-text-muted mt-2 font-medium">Log your daily feelings and understand your patterns</p>
        </div>

        <div className="grid lg:grid-cols-2 gap-8 mb-8">
          {/* ── Left: Form ── */}
          <motion.div className="bg-card border border-slate-700/50 rounded-3xl shadow-xl p-8 backdrop-blur-md">
            <h2 className="text-xl font-bold mb-6 flex items-center gap-2 text-white">
              <Calendar className="w-6 h-6 text-primary" /> Daily Check-In
            </h2>
            <form onSubmit={handleSubmit} className="space-y-6">
              <input type="date" value={selectedDate} max={new Date().toISOString().split('T')[0]}
                onChange={e => setSelectedDate(e.target.value)}
                className="w-full px-4 py-3 bg-slate-800 border border-slate-600 rounded-xl outline-none focus:border-primary text-white transition-all [&::-webkit-calendar-picker-indicator]:filter [&::-webkit-calendar-picker-indicator]:invert" />
              <div className="grid grid-cols-5 gap-2 sm:gap-3">
                {moods.map(m => {
                  const isSelected = selectedMood === m.value;
                  return (
                    <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} key={m.value}
                      type="button" onClick={() => setSelectedMood(m.value)}
                      className={`p-2 sm:p-4 rounded-2xl flex flex-col items-center justify-center transition-all ${isSelected ? `bg-gradient-to-br ${m.color} shadow-lg ${m.shadow} scale-105` : 'bg-slate-800 border border-slate-700/50 hover:bg-slate-700/50'}`}>
                      <div className="text-3xl sm:text-4xl mb-1">{m.emoji}</div>
                      <div className={`text-xs sm:text-sm font-medium ${isSelected ? 'text-white' : 'text-text-muted'}`}>{m.label}</div>
                    </motion.button>
                  );
                })}
              </div>
              <textarea rows="3" placeholder="How are you feeling? (optional)" value={moodNote}
                onChange={e => setMoodNote(e.target.value)}
                className="w-full px-4 py-3 bg-slate-800 border border-slate-600 rounded-xl outline-none focus:border-primary text-white placeholder-slate-500 transition-all resize-none" />
              {message && (
                <div className={`p-3 text-sm font-medium rounded-xl border ${message.includes('✅') ? 'bg-green-500/10 border-green-500/30 text-green-400' : 'bg-red-500/10 border-red-500/30 text-red-400'}`}>
                  {message}
                </div>
              )}
              <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                disabled={loading || !selectedMood}
                className="w-full bg-gradient-to-r from-primary to-secondary text-white font-bold py-4 rounded-xl shadow-lg disabled:opacity-50 flex items-center justify-center gap-2">
                {loading ? <><Loader2 className="w-4 h-4 animate-spin" /> Saving...</> : 'Save Mood Entry'}
              </motion.button>
            </form>
          </motion.div>

          {/* ── Right: Chart ── */}
          <motion.div className="bg-card border border-slate-700/50 rounded-3xl shadow-xl p-8 backdrop-blur-md flex flex-col">
            <h2 className="text-xl font-bold mb-6 flex items-center gap-2 text-white">
              <TrendingUp className="w-6 h-6 text-secondary" /> Your Mood Journey
            </h2>
            <div className="flex-grow min-h-[260px]">
              {fetching ? (
                <div className="flex justify-center items-center h-full">
                  <Loader2 className="w-8 h-8 text-primary animate-spin" />
                </div>
              ) : (
                <Line data={getChartData()} options={chartOptions} />
              )}
            </div>
            <div className="grid grid-cols-3 gap-4 mt-6">
              {[
                { val: stats.avgMood, label: 'Avg Mood', color: 'text-primary', bg: 'bg-primary/10 border-primary/20' },
                { val: stats.daysTracked, label: 'Days Tracked', color: 'text-secondary', bg: 'bg-secondary/10 border-secondary/20' },
                { val: stats.topMood, label: 'Top Mood', color: 'text-purple-400', bg: 'bg-purple-500/10 border-purple-500/20' },
              ].map(({ val, label, color, bg }) => (
                <div key={label} className={`p-4 ${bg} border rounded-xl text-center`}>
                  <div className={`text-xl font-bold ${color} mb-1`}>{val}</div>
                  <div className="text-xs text-text-muted font-semibold uppercase tracking-wide">{label}</div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* ── Bottom Insights ── */}
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
          className="grid md:grid-cols-3 gap-6">
          <div className="bg-gradient-to-br from-indigo-500/20 to-purple-500/20 border border-indigo-500/30 rounded-3xl p-6 shadow-lg backdrop-blur-md">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-indigo-500/20 rounded-lg"><Lightbulb className="w-6 h-6 text-indigo-400" /></div>
              <h3 className="text-lg font-bold text-white">Behavioural Insights</h3>
            </div>
            <p className="text-slate-300 font-medium leading-relaxed">{stats.insight}</p>
          </div>

          <div className="bg-card border border-slate-700/50 rounded-3xl p-6 shadow-lg backdrop-blur-md">
            <div className="flex items-center gap-3 mb-5">
              <div className="p-2 bg-emerald-500/20 rounded-lg"><Calendar className="w-6 h-6 text-emerald-400" /></div>
              <h3 className="text-lg font-bold text-white">Last 7 Days</h3>
            </div>
            <div className="grid grid-cols-3 gap-3">
              {[
                { emoji: '😄', label: 'Good', count: stats.weeklyCounts[5] + stats.weeklyCounts[4] },
                { emoji: '😐', label: 'Okay', count: stats.weeklyCounts[3] },
                { emoji: '😔', label: 'Low',  count: stats.weeklyCounts[2] + stats.weeklyCounts[1] },
              ].map(({ emoji, label, count }) => (
                <div key={label} className="flex flex-col items-center bg-slate-800/50 rounded-xl p-2 border border-slate-700/50">
                  <span className="text-2xl">{emoji}</span>
                  <span className="text-sm font-bold text-white">{count} days</span>
                  <span className="text-[10px] text-text-muted uppercase tracking-wider">{label}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-card border border-slate-700/50 rounded-3xl p-6 shadow-lg backdrop-blur-md flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2 bg-orange-500/20 rounded-lg"><Target className="w-6 h-6 text-orange-400" /></div>
                <h3 className="text-lg font-bold text-white">Weekly Goal</h3>
              </div>
              <p className="text-slate-400 text-sm font-medium">Maintain avg mood above 3.0 this week</p>
            </div>
            <div className="mt-6">
              <div className="flex justify-between text-sm font-bold mb-2">
                <span className="text-white">Progress</span>
                <span className="text-primary">{stats.goalProgress}%</span>
              </div>
              <div className="w-full bg-slate-800 rounded-full h-3.5 overflow-hidden">
                <motion.div initial={{ width: 0 }} animate={{ width: `${stats.goalProgress}%` }} transition={{ duration: 1, ease: 'easeOut' }}
                  className={`h-full rounded-full ${stats.goalProgress >= 60 ? 'bg-gradient-to-r from-emerald-500 to-green-400' : 'bg-gradient-to-r from-orange-500 to-amber-400'}`} />
              </div>
              {stats.goalProgress >= 60 && (
                <div className="text-xs text-emerald-400 mt-2 font-semibold flex items-center justify-center gap-1">
                  <Trophy size={14} /> You are hitting your target!
                </div>
              )}
            </div>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}
