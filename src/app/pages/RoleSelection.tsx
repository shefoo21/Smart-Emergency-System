import { useNavigate } from 'react-router';
import { Shield, Users, Flame, ChevronRight, Sun, Moon, Radio } from 'lucide-react';
import { CityBackground } from '../components/CityBackground';
import { useTheme } from '../context/ThemeContext';
import { useState, useEffect } from 'react';

const roles = [
  {
    id: 'citizen',
    icon: '🆘',
    title: 'CITIZEN',
    subtitle: 'Emergency Portal',
    description: 'Report emergencies instantly. Fast, stress-free, GPS-enabled emergency reporting system.',
    btnLabel: 'Enter Emergency Portal',
    color: 'from-green-500/20 to-emerald-600/10',
    border: 'border-green-500/30 hover:border-green-400/60',
    accent: '#22C55E',
    glow: 'hover:shadow-[0_0_30px_rgba(34,197,94,0.2)]',
    path: '/citizen',
    badge: 'No Login Required',
    badgeColor: 'bg-green-500/20 text-green-400',
  },
  {
    id: 'team',
    icon: '🚑',
    title: 'RESCUE TEAM',
    subtitle: 'Tactical Operations',
    description: 'Tactical responder access. Mission briefings, live navigation, and casualty management.',
    btnLabel: 'Team Login',
    color: 'from-orange-500/20 to-amber-600/10',
    border: 'border-orange-500/30 hover:border-orange-400/60',
    accent: '#F97316',
    glow: 'hover:shadow-[0_0_30px_rgba(249,115,22,0.2)]',
    path: '/team/login',
    badge: 'Secure Access',
    badgeColor: 'bg-orange-500/20 text-orange-400',
  },
  {
    id: 'admin',
    icon: '🛡️',
    title: 'ADMIN COMMAND',
    subtitle: 'Command Center',
    description: 'Emergency operations monitoring. Full city oversight, AI analytics, and dispatch control.',
    btnLabel: 'Admin Access',
    color: 'from-blue-500/20 to-indigo-600/10',
    border: 'border-blue-500/30 hover:border-blue-400/60',
    accent: '#3B82F6',
    glow: 'hover:shadow-[0_0_30px_rgba(59,130,246,0.2)]',
    path: '/admin/login',
    badge: 'Clearance Required',
    badgeColor: 'bg-blue-500/20 text-blue-400',
  },
];

export default function RoleSelection() {
  const navigate = useNavigate();
  const { isDark, toggleTheme } = useTheme();
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  const panelBg = isDark ? 'bg-[#111827]/80' : 'bg-white/80';
  const text = isDark ? 'text-[#F8FAFC]' : 'text-gray-900';
  const sub = isDark ? 'text-gray-400' : 'text-gray-500';
  const cardBg = isDark ? 'bg-[#111827]/60' : 'bg-white/70';

  return (
    <div className={`relative min-h-screen w-full flex flex-col overflow-hidden ${isDark ? 'bg-[#0B1220]' : 'bg-[#F1F5F9]'}`}>
      <CityBackground isDark={isDark} />

      {/* Top bar */}
      <div className="relative z-10 flex items-center justify-between px-6 py-4">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-blue-500 flex items-center justify-center">
            <Shield className="w-4 h-4 text-white" />
          </div>
          <div>
            <div className={`text-xs font-semibold ${sub} font-inter uppercase tracking-widest`}>Smart City</div>
            <div className={`text-xs ${sub} font-orbitron tabular-nums`}>{time.toLocaleTimeString('en-US', { hour12: false })}</div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-green-500/20 border border-green-500/30">
            <Radio className="w-3 h-3 text-green-400 animate-pulse" />
            <span className="text-green-400 text-xs font-medium">LIVE</span>
          </div>
          <button
            onClick={toggleTheme}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-medium transition-all ${isDark ? 'bg-white/10 border-white/20 text-white hover:bg-white/20' : 'bg-gray-200 border-gray-300 text-gray-700 hover:bg-gray-300'}`}
          >
            {isDark ? <Sun className="w-3 h-3" /> : <Moon className="w-3 h-3" />}
            {isDark ? 'Light Mode' : 'Dark Mode'}
          </button>
        </div>
      </div>

      {/* Main content */}
      <div className="relative z-10 flex-1 flex flex-col items-center justify-center px-4 py-8">
        {/* Center header */}
        <div className={`text-center mb-10 px-6 py-8 rounded-2xl backdrop-blur-xl border max-w-2xl w-full ${panelBg} ${isDark ? 'border-white/10' : 'border-gray-200/50'} animate-slide-in-up`}>
          <div className="flex items-center justify-center gap-2 mb-4">
            <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
            <span className={`text-xs font-inter uppercase tracking-widest ${sub}`}>Emergency Operations Platform</span>
            <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
          </div>
          <h1 className={`font-poppins font-bold mb-3 ${text}`} style={{ fontSize: 'clamp(1.4rem, 4vw, 2.2rem)' }}>
            Smart Real-Time Emergency
          </h1>
          <h1 className="font-poppins font-bold text-blue-500" style={{ fontSize: 'clamp(1.4rem, 4vw, 2.2rem)' }}>
            Management System
          </h1>
          <p className={`mt-3 font-inter text-sm ${sub}`}>AI-Powered Emergency Operations Platform — Smart City Integration</p>

          {/* Live stats */}
          <div className="flex items-center justify-center gap-6 mt-6">
            {[
              { label: 'Active Incidents', value: '7', color: 'text-red-400' },
              { label: 'Teams Online', value: '12', color: 'text-green-400' },
              { label: 'Response Avg', value: '9.4m', color: 'text-blue-400' },
            ].map(s => (
              <div key={s.label} className="text-center">
                <div className={`font-orbitron text-xl ${s.color}`}>{s.value}</div>
                <div className={`text-xs ${sub} font-inter mt-0.5`}>{s.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Role cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 w-full max-w-5xl">
          {roles.map((role, i) => (
            <div
              key={role.id}
              className={`relative rounded-2xl p-6 border transition-all duration-300 cursor-pointer group ${cardBg} ${role.border} ${role.glow} backdrop-blur-xl`}
              style={{ animationDelay: `${i * 0.1}s` }}
              onClick={() => navigate(role.path)}
            >
              <div className={`absolute inset-0 rounded-2xl bg-gradient-to-br ${role.color} opacity-50`} />
              <div className="relative z-10 flex flex-col h-full">
                <div className="flex items-start justify-between mb-4">
                  <div className="text-4xl">{role.icon}</div>
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${role.badgeColor} border border-current/20`}>
                    {role.badge}
                  </span>
                </div>
                <div className="mb-1">
                  <div className={`font-poppins font-bold text-lg ${text}`}>{role.title}</div>
                  <div className="text-xs font-inter" style={{ color: role.accent }}>{role.subtitle}</div>
                </div>
                <p className={`font-inter text-sm ${sub} mt-2 mb-5 leading-relaxed flex-1`}>{role.description}</p>
                <button
                  className="w-full py-2.5 rounded-xl font-semibold text-sm font-poppins flex items-center justify-center gap-2 transition-all duration-200 group-hover:gap-3"
                  style={{ backgroundColor: role.accent, color: '#fff' }}
                >
                  {role.btnLabel}
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className={`mt-8 text-center text-xs ${sub} font-inter`}>
          Smart Emergency Management System v2.0 · Powered by AI · All systems operational
        </div>
      </div>
    </div>
  );
}
