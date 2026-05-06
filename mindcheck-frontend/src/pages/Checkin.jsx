import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';

const API = 'http://localhost:8081';

function Checkin() {
  const navigate = useNavigate();
  const token = localStorage.getItem('token');
  const [moodScore, setMoodScore] = useState(5);
  const [journalText, setJournalText] = useState('');
  const [aiResponse, setAiResponse] = useState('');
  const [stressor, setStressor] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const getMoodEmoji = (s) => s >= 9 ? '😄' : s >= 7 ? '🙂' : s >= 5 ? '😐' : s >= 3 ? '😔' : '😢';
  const getMoodLabel = (s) => s >= 9 ? 'Amazing' : s >= 7 ? 'Good' : s >= 5 ? 'Okay' : s >= 3 ? 'Low' : 'Really Tough';
  const getMoodGradient = (s) => s >= 7 ? 'from-green-600 to-emerald-600' : s >= 5 ? 'from-violet-600 to-indigo-600' : s >= 3 ? 'from-orange-600 to-amber-600' : 'from-red-600 to-rose-600';

  const getStressorColor = (s) => ({
    academic: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
    social: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
    financial: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
    family: 'bg-green-500/20 text-green-400 border-green-500/30',
    health: 'bg-red-500/20 text-red-400 border-red-500/30',
    other: 'bg-gray-500/20 text-gray-400 border-gray-500/30',
  }[s] || 'bg-gray-500/20 text-gray-400 border-gray-500/30');

  const handleSubmit = async () => {
    if (!journalText.trim()) { setError('Please write something before submitting.'); return; }
    setError('');
    setLoading(true);
    try {
      const res = await axios.post(
        `${API}/api/checkin/submit`,
        { moodScore, journalText },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setAiResponse(res.data.aiResponse);
      setStressor(res.data.stressorCategory);
      setSubmitted(true);
    } catch (err) {
      setError(err.response?.data?.error || 'Something went wrong.');
    }
    setLoading(false);
  };

  if (submitted) {
    return (
      <div className="min-h-screen" style={{ background: '#0f0f1a' }}>
        <Navbar />
        <div className="max-w-2xl mx-auto px-4 py-8">
          <div className="text-center mb-8">
            <div className="text-6xl mb-3">✅</div>
            <h1 className="text-2xl font-bold text-white">Check-in Complete!</h1>
            <p className="text-gray-400 mt-1">Here's what your companion has to say</p>
          </div>

          <div className="bg-white/5 border border-white/10 rounded-2xl p-5 mb-4 flex items-center gap-4">
            <div className="text-5xl">{getMoodEmoji(moodScore)}</div>
            <div>
              <div className="font-semibold text-white">Today's Mood</div>
              <div className={`font-bold text-xl bg-gradient-to-r ${getMoodGradient(moodScore)} bg-clip-text text-transparent`}>
                {moodScore}/10 — {getMoodLabel(moodScore)}
              </div>
            </div>
            <div className="ml-auto">
              <span className={`px-3 py-1 rounded-full text-sm font-medium border ${getStressorColor(stressor)}`}>
                {stressor}
              </span>
            </div>
          </div>

          <div className="bg-gradient-to-br from-violet-600/10 to-indigo-600/10 border border-violet-500/20 rounded-2xl p-6 mb-4">
            <div className="flex items-center gap-2 mb-3">
              <div className="text-2xl">🤖</div>
              <div className="font-semibold text-violet-400">Your Companion Says</div>
            </div>
            <p className="text-gray-300 leading-relaxed text-sm">{aiResponse}</p>
          </div>

          <div className="bg-orange-500/10 border border-orange-500/20 rounded-2xl p-4 mb-6">
            <p className="text-sm text-orange-300">
              🆘 Need immediate help? iCall: <strong>9152987821</strong> (Mon–Sat, 8am–10pm)
            </p>
          </div>

          <div className="flex gap-3">
            <button
              onClick={() => navigate('/dashboard')}
              className="flex-1 py-3 rounded-xl font-semibold text-white transition-all"
              style={{ background: 'linear-gradient(135deg, #7c3aed, #4f46e5)' }}
            >
              Dashboard
            </button>
            <button
              onClick={() => navigate('/history')}
              className="flex-1 bg-white/5 border border-white/10 hover:bg-white/10 text-gray-300 font-semibold py-3 rounded-xl transition-all"
            >
              View History
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen" style={{ background: '#0f0f1a' }}>
      <Navbar />
      <div className="max-w-2xl mx-auto px-4 py-8">

        <div className="mb-8">
          <h1 className="text-2xl font-bold text-white">Today's Check-in 📝</h1>
          <p className="text-gray-400 mt-1">How are you feeling? Be honest — this is just for you.</p>
        </div>

        {/* Mood Slider */}
        <div className="bg-white/5 border border-white/10 rounded-2xl p-6 mb-4 backdrop-blur-sm">
          <h2 className="font-semibold text-white mb-4">How's your mood right now?</h2>
          <div className="text-center mb-6">
            <div className="text-7xl mb-3 transition-all">{getMoodEmoji(moodScore)}</div>
            <div className={`text-3xl font-bold bg-gradient-to-r ${getMoodGradient(moodScore)} bg-clip-text text-transparent`}>
              {moodScore}/10
            </div>
            <div className="text-gray-400 text-sm mt-1">{getMoodLabel(moodScore)}</div>
          </div>
          <input
            type="range"
            min="1"
            max="10"
            value={moodScore}
            onChange={(e) => setMoodScore(parseInt(e.target.value))}
            className="w-full h-2 rounded-full appearance-none cursor-pointer"
            style={{ accentColor: '#7c3aed' }}
          />
          <div className="flex justify-between text-xs text-gray-500 mt-2">
            <span>1 — Really Tough</span>
            <span>10 — Amazing</span>
          </div>
        </div>

        {/* Journal */}
        <div className="bg-white/5 border border-white/10 rounded-2xl p-6 mb-4 backdrop-blur-sm">
          <h2 className="font-semibold text-white mb-3">What's on your mind?</h2>
          <textarea
            value={journalText}
            onChange={(e) => setJournalText(e.target.value)}
            placeholder="Write freely... What happened today? What are you stressed about? How are you really feeling?"
            rows={6}
            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-gray-200 placeholder-gray-600 focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500 transition-all resize-none"
          />
          <div className="text-right text-xs text-gray-600 mt-1">{journalText.length} characters</div>
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl p-3 text-sm mb-4">
            {error}
          </div>
        )}

        <button
          onClick={handleSubmit}
          disabled={loading}
          className="w-full py-4 rounded-2xl font-semibold text-white text-lg transition-all hover:opacity-90 disabled:opacity-50 shadow-lg shadow-violet-500/25"
          style={{ background: 'linear-gradient(135deg, #7c3aed, #4f46e5)' }}
        >
          {loading ? '🤖 Talking to your companion...' : 'Submit Check-in ✨'}
        </button>

        <p className="text-center text-xs text-gray-600 mt-4">🔒 Private & anonymous — always</p>
      </div>
    </div>
  );
}

export default Checkin;