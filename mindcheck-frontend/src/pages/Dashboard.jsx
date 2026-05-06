import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import Navbar from '../components/Navbar';

const API = 'http://localhost:8081';

function Dashboard() {
  const navigate = useNavigate();
  const token = localStorage.getItem('token');
  const username = localStorage.getItem('username');
  const [weekData, setWeekData] = useState([]);
  const [insight, setInsight] = useState(null);
  const [loadingInsight, setLoadingInsight] = useState(true);
  const headers = { Authorization: `Bearer ${token}` };

  useEffect(() => {
    fetchWeekData();
    fetchInsight();
  }, []);

  const fetchWeekData = async () => {
    try {
      const res = await axios.get(`${API}/api/checkin/history/week`, { headers });
      const formatted = res.data.reverse().map((entry) => ({
        date: new Date(entry.createdAt).toLocaleDateString('en-IN', { weekday: 'short' }),
        mood: entry.moodScore,
      }));
      setWeekData(formatted);
    } catch (err) { console.error(err); }
  };

  const fetchInsight = async () => {
    try {
      const res = await axios.get(`${API}/api/checkin/insight`, { headers });
      setInsight(res.data);
    } catch (err) { console.error(err); }
    setLoadingInsight(false);
  };

  const getMoodEmoji = (avg) => {
    if (avg >= 8) return '😄';
    if (avg >= 6) return '🙂';
    if (avg >= 4) return '😐';
    return '😔';
  };

  const getStressorColor = (s) => ({
    academic: 'from-blue-500/20 to-blue-600/20 text-blue-400 border-blue-500/30',
    social: 'from-purple-500/20 to-purple-600/20 text-purple-400 border-purple-500/30',
    financial: 'from-yellow-500/20 to-yellow-600/20 text-yellow-400 border-yellow-500/30',
    family: 'from-green-500/20 to-green-600/20 text-green-400 border-green-500/30',
    health: 'from-red-500/20 to-red-600/20 text-red-400 border-red-500/30',
    other: 'from-gray-500/20 to-gray-600/20 text-gray-400 border-gray-500/30',
  }[s] || 'from-gray-500/20 to-gray-600/20 text-gray-400 border-gray-500/30');

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-gray-900 border border-white/10 rounded-xl px-4 py-2 text-sm">
          <p className="text-gray-400">{label}</p>
          <p className="text-violet-400 font-bold">{payload[0].value}/10</p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="min-h-screen" style={{ background: '#0f0f1a' }}>
      <Navbar />
      <div className="max-w-4xl mx-auto px-4 py-8">

        {/* Welcome */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white">
            Good to see you, <span className="bg-gradient-to-r from-violet-400 to-indigo-400 bg-clip-text text-transparent">{username}</span>! 👋
          </h1>
          <p className="text-gray-400 mt-1">Here's how you've been feeling this week.</p>
        </div>

        {/* Stats Row */}
        {insight && (
          <div className="grid grid-cols-3 gap-4 mb-6">
            {[
              {
                icon: getMoodEmoji(insight.averageMood),
                value: `${insight.averageMood}/10`,
                label: 'Average Mood',
                gradient: 'from-violet-600/20 to-indigo-600/20',
                border: 'border-violet-500/20'
              },
              {
                icon: '📅',
                value: insight.totalCheckins,
                label: 'Check-ins This Week',
                gradient: 'from-blue-600/20 to-cyan-600/20',
                border: 'border-blue-500/20'
              },
              {
                icon: '🎯',
                value: insight.topStressor,
                label: 'Top Stressor',
                gradient: 'from-pink-600/20 to-rose-600/20',
                border: 'border-pink-500/20',
                isStressor: true
              }
            ].map((stat, i) => (
              <div key={i} className={`bg-gradient-to-br ${stat.gradient} border ${stat.border} rounded-2xl p-5 text-center backdrop-blur-sm`}>
                <div className="text-4xl mb-2">{stat.icon}</div>
                {stat.isStressor ? (
                  <div className={`inline-block px-3 py-1 rounded-full text-sm font-medium border bg-gradient-to-r ${getStressorColor(stat.value)}`}>
                    {stat.value}
                  </div>
                ) : (
                  <div className="text-2xl font-bold text-white">{stat.value}</div>
                )}
                <div className="text-xs text-gray-400 mt-1">{stat.label}</div>
              </div>
            ))}
          </div>
        )}

        {/* Mood Graph */}
        <div className="bg-white/5 border border-white/10 rounded-2xl p-6 mb-6 backdrop-blur-sm">
          <h2 className="font-semibold text-white mb-4">📈 Mood This Week</h2>
          {weekData.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={weekData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="date" tick={{ fontSize: 12, fill: '#6b7280' }} axisLine={false} />
                <YAxis domain={[1, 10]} tick={{ fontSize: 12, fill: '#6b7280' }} axisLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Line
                  type="monotone"
                  dataKey="mood"
                  stroke="url(#gradient)"
                  strokeWidth={3}
                  dot={{ fill: '#7c3aed', r: 5, strokeWidth: 2, stroke: '#a78bfa' }}
                />
                <defs>
                  <linearGradient id="gradient" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#7c3aed" />
                    <stop offset="100%" stopColor="#4f46e5" />
                  </linearGradient>
                </defs>
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="text-center py-12 text-gray-500">
              <div className="text-4xl mb-2">📭</div>
              <p>No check-ins yet this week</p>
            </div>
          )}
        </div>

        {/* Weekly Insight */}
        <div className="bg-gradient-to-br from-violet-600/10 to-indigo-600/10 border border-violet-500/20 rounded-2xl p-6 mb-6">
          <h2 className="font-semibold text-violet-400 mb-3">✨ Weekly Insight</h2>
          {loadingInsight ? (
            <p className="text-gray-500 text-sm">Generating your insight...</p>
          ) : (
            <p className="text-gray-300 text-sm leading-relaxed">
              {insight?.insight || 'Complete your first check-in to get a personalised weekly insight!'}
            </p>
          )}
        </div>

        {/* Check-in Button */}
        <button
          onClick={() => navigate('/checkin')}
          className="w-full py-4 rounded-2xl font-semibold text-white text-lg transition-all hover:opacity-90 hover:scale-[1.01] active:scale-[0.99] shadow-lg shadow-violet-500/25"
          style={{ background: 'linear-gradient(135deg, #7c3aed, #4f46e5)' }}
        >
          + Today's Check-in ✨
        </button>

      </div>
    </div>
  );
}

export default Dashboard;