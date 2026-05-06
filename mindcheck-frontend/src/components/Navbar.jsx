import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const username = localStorage.getItem('username');

  const handleLogout = () => {
    localStorage.clear();
    navigate('/');
  };

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="border-b border-white/10 backdrop-blur-xl sticky top-0 z-50"
      style={{ background: 'rgba(15,15,26,0.8)' }}>
      <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between">

        <div className="flex items-center gap-2 cursor-pointer" onClick={() => navigate('/dashboard')}>
          <span className="text-2xl">🧠</span>
          <span className="font-bold text-lg bg-gradient-to-r from-violet-400 to-indigo-400 bg-clip-text text-transparent">
            MindCheck
          </span>
        </div>

        <div className="flex items-center gap-1">
          {[
            { path: '/dashboard', label: '📊 Dashboard' },
            { path: '/checkin', label: '✏️ Check-in' },
            { path: '/history', label: '📖 History' },
          ].map(({ path, label }) => (
            <button
              key={path}
              onClick={() => navigate(path)}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                isActive(path)
                  ? 'bg-violet-600/20 text-violet-400 border border-violet-500/30'
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <span className="text-sm text-gray-400">Hi, <span className="text-violet-400 font-medium">{username}</span> 👋</span>
          <button
            onClick={handleLogout}
            className="text-sm text-red-400 hover:text-red-300 font-medium transition-all px-3 py-1.5 rounded-lg hover:bg-red-500/10"
          >
            Logout
          </button>
        </div>

      </div>
    </nav>
  );
}

export default Navbar;