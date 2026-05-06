import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';

const API = 'http://localhost:8081';

function History() {
  const navigate = useNavigate();
  const token = localStorage.getItem('token');
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState(null);

  useEffect(() => { fetchHistory(); }, []);

  const fetchHistory = async () => {
    try {
      const res = await axios.get(`${API}/api/checkin/history/all`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setEntries(res.data);
    } catch (err) { console.error(err); }
    setLoading(false);
  };

  const getMoodEmoji = (s) => s >= 9 ? '😄' : s >= 7 ? '🙂' : s >= 5 ? '😐' : s >= 3 ? '😔' : '😢';

  const getMoodColor = (s) => s >= 8 ? 'text-green-400' : s >= 6 ? 'text-blue-400' : s >= 4 ? 'text-yellow-400' : 'text-red-400';

  const getStressorColor = (s) => ({
    academic: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
    social: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
    financial: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
    family: 'bg-green-500/20 text-green-400 border-green-500/30',
    health: 'bg-red-500/20 text-red-400 border-red-500/30',
    other: 'bg-gray-500/20 text-gray-400 border-gray-500/30',
  }[s] || 'bg-gray-500/20 text-gray-400 border-gray-500/30');

  const formatDate = (d) => new Date(d).toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  const formatTime = (d) => new Date(d).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });

  if (loading) {
    return (
      <div className="min-h-screen" style={{ background: '#0f0f1a' }}>
        <Navbar />
        <div className="flex items-center justify-center h-64">
          <div className="text-gray-500">Loading your journey...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen" style={{ background: '#0f0f1a' }}>
      <Navbar />
      <div className="max-w-2xl mx-auto px-4 py-8">

        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white">Your Journey 📖</h1>
            <p className="text-gray-400 mt-1">{entries.length} check-ins total</p>
          </div>
          <button
            onClick={() => navigate('/checkin')}
            className="text-sm font-semibold px-4 py-2 rounded-xl text-white transition-all"
            style={{ background: 'linear-gradient(135deg, #7c3aed, #4f46e5)' }}
          >
            + New Check-in
          </button>
        </div>

        {entries.length === 0 ? (
          <div className="text-center py-16">
            <div className="text-6xl mb-4">📭</div>
            <h2 className="text-xl font-semibold text-gray-400 mb-2">No check-ins yet</h2>
            <p className="text-gray-600 mb-6">Start your mental health journey today</p>
            <button
              onClick={() => navigate('/checkin')}
              className="px-6 py-3 rounded-xl text-white font-semibold"
              style={{ background: 'linear-gradient(135deg, #7c3aed, #4f46e5)' }}
            >
              First Check-in
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {entries.map((entry) => (
              <div key={entry.id} className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden hover:border-violet-500/30 transition-all">
                <div
                  onClick={() => setExpanded(expanded === entry.id ? null : entry.id)}
                  className="p-5 cursor-pointer hover:bg-white/5 transition-all"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="text-3xl">{getMoodEmoji(entry.moodScore)}</div>
                      <div>
                        <div className="font-semibold text-white text-sm">{formatDate(entry.createdAt)}</div>
                        <div className="text-xs text-gray-500">{formatTime(entry.createdAt)}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`font-bold text-lg ${getMoodColor(entry.moodScore)}`}>
                        {entry.moodScore}/10
                      </span>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getStressorColor(entry.stressorCategory)}`}>
                        {entry.stressorCategory}
                      </span>
                      <span className="text-gray-500 text-xs ml-1">
                        {expanded === entry.id ? '▲' : '▼'}
                      </span>
                    </div>
                  </div>
                  {expanded !== entry.id && (
                    <p className="text-gray-500 text-sm mt-2 truncate">{entry.journalText}</p>
                  )}
                </div>

                {expanded === entry.id && (
                  <div className="px-5 pb-5 border-t border-white/5">
                    <div className="mt-4">
                      <h3 className="text-xs font-semibold text-gray-500 uppercase mb-2">Journal Entry</h3>
                      <p className="text-gray-300 text-sm leading-relaxed bg-white/5 rounded-xl p-4">
                        {entry.journalText}
                      </p>
                    </div>
                    <div className="mt-4">
                      <h3 className="text-xs font-semibold text-gray-500 uppercase mb-2">Companion Response</h3>
                      <p className="text-violet-300 text-sm leading-relaxed bg-violet-500/10 border border-violet-500/20 rounded-xl p-4">
                        {entry.aiResponse}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default History;