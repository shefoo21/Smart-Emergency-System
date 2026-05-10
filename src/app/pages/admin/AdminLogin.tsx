import { useState } from 'react';
import { useNavigate } from 'react-router';
import { Shield, Eye, EyeOff, Lock, User, ArrowLeft, Sun, Moon } from 'lucide-react';
import { CityBackground } from '../../components/CityBackground';
import { useTheme } from '../../context/ThemeContext';
import { loginUser } from '../../services/api';

export default function AdminLogin() {
  const navigate = useNavigate();
  const { isDark, toggleTheme } = useTheme();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleLogin() {
    if (!username || !password) return;
    setLoading(true);
    setError('');
    try {
      const user = await loginUser(username, password);
      if (user.role !== 'admin') {
        setError('Access denied. Admin credentials required.');
        setLoading(false);
        return;
      }
      setLoading(false);
      navigate('/admin', { state: { user } });
    } catch (err: any) {
      setLoading(false);
      setError(err?.response?.data?.error || 'Invalid username or password');
    }
  }

  const input = `w-full px-4 py-3 rounded-xl border text-sm font-inter outline-none transition-all ${isDark ? 'bg-white/5 border-white/10 text-white placeholder-gray-500 focus:border-blue-500/60 focus:bg-white/10' : 'bg-gray-50 border-gray-200 text-gray-800 placeholder-gray-400 focus:border-blue-400'}`;

  return (
    <div className={`relative min-h-screen flex flex-col overflow-hidden ${isDark ? 'bg-[#0B1220]' : 'bg-[#F1F5F9]'}`}>
      <CityBackground isDark={isDark} />

      {/* Cinematic overlay */}
      {isDark && (
        <>
          <div className="absolute inset-0 bg-gradient-to-b from-blue-950/20 via-transparent to-blue-950/20 pointer-events-none" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(59,130,246,0.05)_0%,transparent_70%)] pointer-events-none" />
        </>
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

      <div className="relative z-10 flex-1 flex flex-col items-center justify-center px-4 py-8">
        {/* Top scan line effect */}
        {isDark && (
          <div className="absolute top-0 left-0 w-full h-0.5 bg-gradient-to-r from-transparent via-blue-500 to-transparent opacity-60" />
        )}

        {/* Login card */}
        <div
          className={`w-full max-w-md rounded-2xl border p-8 backdrop-blur-xl`}
          style={{
            background: isDark ? 'rgba(17,24,39,0.85)' : 'rgba(255,255,255,0.9)',
            borderColor: isDark ? 'rgba(59,130,246,0.25)' : 'rgba(226,232,240,1)',
            boxShadow: isDark ? '0 0 60px rgba(59,130,246,0.15), 0 0 120px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.05)' : '0 8px 40px rgba(0,0,0,0.1)',
          }}
        >
          {/* Header */}
          <div className="text-center mb-8">
            <div className="relative inline-block mb-4">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-blue-500/40">
                <Shield className="w-8 h-8 text-white" />
              </div>
              <div className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-green-400 border-2 border-[#111827] animate-pulse" />
            </div>
            <h1 className={`font-poppins font-bold text-xl ${isDark ? 'text-white' : 'text-gray-900'}`}>Admin Command Center</h1>
            <p className={`text-sm mt-1 font-inter ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Authorized Personnel Only</p>

            {/* Tactical divider */}
            <div className="flex items-center gap-2 mt-4">
              <div className="flex-1 h-px bg-blue-500/30" />
              <span className="text-xs text-blue-400 font-inter px-2">⬡ SECURE ACCESS ⬡</span>
              <div className="flex-1 h-px bg-blue-500/30" />
            </div>
          </div>

          {/* Status indicators */}
          <div className="flex justify-center gap-4 mb-6">
            {['System Online', 'Encrypted', 'MFA Ready'].map((label, i) => (
              <div key={label} className="flex items-center gap-1">
                <div className={`w-1.5 h-1.5 rounded-full ${i === 0 ? 'bg-green-400 animate-pulse' : 'bg-blue-400'}`} />
                <span className={`text-xs font-inter ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>{label}</span>
              </div>
            ))}
          </div>

          {/* Form */}
          <div className="space-y-4">
            <div className="relative">
              <User className={`absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 ${isDark ? 'text-blue-400' : 'text-blue-500'}`} />
              <input
                value={username}
                onChange={e => { setUsername(e.target.value); setError(''); }}
                placeholder="Username"
                className={`${input} pl-10`}
              />
            </div>
            <div className="relative">
              <Lock className={`absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 ${isDark ? 'text-blue-400' : 'text-blue-500'}`} />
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
                ⚠️ {error}
              </div>
            )}

            <button
              onClick={handleLogin}
              disabled={loading || !username || !password}
              className="w-full py-3 rounded-xl font-bold font-poppins text-white transition-all disabled:opacity-40 relative overflow-hidden"
              style={{
                background: 'linear-gradient(135deg, #3B82F6, #1D4ED8)',
                boxShadow: loading || !username || !password ? 'none' : '0 0 20px rgba(59,130,246,0.4)',
              }}
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Authenticating...
                </span>
              ) : '🔐 Enter Command Center'}
            </button>
          </div>
        </div>



        {/* Version info */}
        <p className={`mt-6 text-xs font-inter ${isDark ? 'text-gray-700' : 'text-gray-400'}`}>
          SREMS v2.0 · Command Center · Classified System
        </p>
      </div>
    </div>
  );
}
