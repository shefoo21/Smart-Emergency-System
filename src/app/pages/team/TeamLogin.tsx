import { useState } from 'react';
import { useNavigate } from 'react-router';
import { ArrowLeft, Eye, EyeOff, Lock, Hash, AlertTriangle } from 'lucide-react';
import { CityBackground } from '../../components/CityBackground';
import { useTheme } from '../../context/ThemeContext';
import { Sun, Moon } from 'lucide-react';
import { loginUser } from '../../services/api';

export default function TeamLogin() {
  const navigate = useNavigate();
  const { isDark, toggleTheme } = useTheme();
  const [teamId, setTeamId] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleLogin() {
    if (!teamId || !password) { setError('Please enter Team ID and Password.'); return; }
    setLoading(true);
    setError('');
    try {
      const user = await loginUser(teamId, password);
      if (user.role !== 'team') {
        setError('Access denied. Team credentials required.');
        setLoading(false);
        return;
      }
      setLoading(false);
      navigate('/team/dashboard', { state: { teamId: user.team_id || teamId, user } });
    } catch (err: any) {
      setLoading(false);
      setError(err?.response?.data?.error || 'Invalid Team ID or password');
    }
  }

  const input = `w-full px-4 py-3 rounded-xl border text-sm font-inter outline-none transition-all ${isDark ? 'bg-white/5 border-white/10 text-white placeholder-gray-500 focus:border-orange-500/60 focus:bg-white/10' : 'bg-gray-50 border-gray-200 text-gray-800 placeholder-gray-400 focus:border-orange-400'}`;

  return (
    <div className={`relative min-h-screen flex flex-col overflow-hidden ${isDark ? 'bg-[#0B1220]' : 'bg-[#F1F5F9]'}`}>
      <CityBackground isDark={isDark} />

      {/* Tactical overlay */}
      {isDark && (
        <div className="absolute inset-0 bg-gradient-to-b from-orange-950/10 via-transparent to-orange-950/5 pointer-events-none" />
      )}

      {/* Top bar */}
      <div className="relative z-10 flex items-center justify-between px-6 py-4">
        <button onClick={() => navigate('/')} className={`flex items-center gap-2 text-sm transition-colors ${isDark ? 'text-gray-400 hover:text-white' : 'text-gray-500 hover:text-gray-800'}`}>
          <ArrowLeft className="w-4 h-4" /> Back
        </button>
        <button onClick={toggleTheme} className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs transition-all ${isDark ? 'bg-white/10 border-white/20 text-white hover:bg-white/20' : 'bg-gray-200 border-gray-300 text-gray-700'}`}>
          {isDark ? <Sun className="w-3 h-3" /> : <Moon className="w-3 h-3" />}
          {isDark ? 'Light' : 'Dark'}
        </button>
      </div>

      <div className="relative z-10 flex-1 flex items-center justify-center px-4 py-8">
        <div className={`w-full max-w-md rounded-2xl border p-8 backdrop-blur-xl ${isDark ? 'bg-[#111827]/80 border-orange-500/20' : 'bg-white/90 border-gray-200'}`}
          style={{ boxShadow: isDark ? '0 0 40px rgba(249,115,22,0.1), 0 0 80px rgba(0,0,0,0.5)' : '0 8px 40px rgba(0,0,0,0.1)' }}>

          {/* Header */}
          <div className="text-center mb-8">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-orange-500 to-red-600 flex items-center justify-center mx-auto mb-4 shadow-lg shadow-orange-500/30">
              <span className="text-3xl">🚑</span>
            </div>
            <h1 className={`font-poppins font-bold text-xl ${isDark ? 'text-white' : 'text-gray-900'}`}>Rescue Team Access</h1>
            <p className={`text-sm mt-1 font-inter ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Tactical Operations Portal</p>

            {/* Tactical divider */}
            <div className="flex items-center gap-2 mt-4">
              <div className="flex-1 h-px bg-orange-500/30" />
              <div className="flex items-center gap-1">
                <div className="w-1.5 h-1.5 rounded-full bg-orange-500 animate-pulse" />
                <span className="text-xs text-orange-400 font-inter">SECURE CHANNEL</span>
                <div className="w-1.5 h-1.5 rounded-full bg-orange-500 animate-pulse" />
              </div>
              <div className="flex-1 h-px bg-orange-500/30" />
            </div>
          </div>

          {/* Form */}
          <div className="space-y-4">
            <div className="relative">
              <Hash className={`absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 ${isDark ? 'text-orange-400' : 'text-orange-500'}`} />
              <input
                value={teamId}
                onChange={e => { setTeamId(e.target.value); setError(''); }}
                placeholder="Username"
                className={`${input} pl-10`}
              />
            </div>
            <div className="relative">
              <Lock className={`absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 ${isDark ? 'text-orange-400' : 'text-orange-500'}`} />
              <input
                type={showPw ? 'text' : 'password'}
                value={password}
                onChange={e => { setPassword(e.target.value); setError(''); }}
                placeholder="Password"
                className={`${input} pl-10 pr-10`}
                onKeyDown={e => e.key === 'Enter' && handleLogin()}
              />
              <button onClick={() => setShowPw(p => !p)} className="absolute right-3 top-1/2 -translate-y-1/2">
                {showPw ? <EyeOff className={`w-4 h-4 ${isDark ? 'text-gray-400' : 'text-gray-500'}`} /> : <Eye className={`w-4 h-4 ${isDark ? 'text-gray-400' : 'text-gray-500'}`} />}
              </button>
            </div>

            {error && (
              <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-red-500/20 border border-red-500/30 text-red-400 text-xs">
                <AlertTriangle className="w-3 h-3" /> {error}
              </div>
            )}

            <button
              onClick={handleLogin}
              disabled={loading}
              className="w-full py-3 rounded-xl font-bold font-poppins text-white bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 transition-all shadow-lg shadow-orange-500/30 disabled:opacity-60"
            >
              {loading ? 'Authenticating...' : '🔐 Login'}
            </button>
          </div>


        </div>
      </div>
    </div>
  );
}