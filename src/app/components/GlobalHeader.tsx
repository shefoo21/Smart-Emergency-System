import { useState, useEffect, useRef } from 'react';
import { Bell, Search, User, Sun, Moon, Shield, Wifi, Activity } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { getNotifications, markNotificationsRead } from '../services/api';
import { getSocket } from '../services/socket';

interface GlobalHeaderProps {
  title?: string;
  compact?: boolean;
}

export function GlobalHeader({ title, compact = false }: GlobalHeaderProps) {
  const { isDark, toggleTheme } = useTheme();
  const [time, setTime] = useState(new Date());
  const [showSearch, setShowSearch] = useState(false);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [showNotifs, setShowNotifs] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    getNotifications().then(setNotifications).catch(console.error);

    const socket = getSocket();
    socket.on('new_notification', (n: any) => {
      setNotifications(prev => [n, ...prev]);
    });
    socket.on('notifications_read_all', () => {
      setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
    });

    return () => {
      socket.off('new_notification');
      socket.off('notifications_read_all');
    };
  }, []);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setShowNotifs(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleOpenNotifs = () => {
    setShowNotifs(!showNotifs);
    if (!showNotifs && unreadCount > 0) {
      markNotificationsRead().catch(console.error);
    }
  };

  const bg = isDark ? 'bg-[#111827]/90 border-white/5' : 'bg-white/90 border-gray-200/50';
  const text = isDark ? 'text-[#F8FAFC]' : 'text-gray-800';
  const sub = isDark ? 'text-gray-400' : 'text-gray-500';
  const btnBg = isDark ? 'bg-white/5 hover:bg-white/10 border-white/10' : 'bg-gray-100 hover:bg-gray-200 border-gray-200';

  const unreadCount = notifications.filter(n => !n.is_read).length;

  return (
    <header className={`${bg} ${text} border-b backdrop-blur-xl px-4 ${compact ? 'h-14' : 'h-16'} flex items-center justify-between gap-4 shrink-0 z-50 relative`}>
      {/* Left */}
      <div className="flex items-center gap-3 min-w-0">
        <div className="flex items-center gap-2">
          <Shield className="w-5 h-5 text-blue-500 shrink-0" />
          {title && <span className={`font-semibold font-poppins text-sm truncate ${text}`}>{title}</span>}
        </div>
        {/* System Health */}
        <div className={`hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs ${btnBg} border`}>
          <Wifi className="w-3 h-3 text-green-400" />
          <span className="text-green-400 font-medium">System Online</span>
        </div>
        <div className={`hidden lg:flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs ${btnBg} border`}>
          <Activity className="w-3 h-3 text-blue-400" />
          <span className={sub}>99.8% uptime</span>
        </div>
      </div>

      {/* Right */}
      <div className="flex items-center gap-2 shrink-0">
        {/* Clock */}
        <div className={`hidden sm:flex flex-col items-end mr-1`}>
          <span className="font-orbitron text-sm text-blue-400 tabular-nums">
            {time.toLocaleTimeString('en-US', { hour12: false })}
          </span>
          <span className={`text-xs ${sub}`}>
            {time.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
          </span>
        </div>

        {/* Search */}
        <div className="relative">
          {showSearch ? (
            <input
              autoFocus
              onBlur={() => setShowSearch(false)}
              placeholder="Search..."
              className={`w-40 px-3 py-1.5 rounded-full text-sm outline-none ${isDark ? 'bg-white/10 text-white placeholder-gray-400 border border-white/20' : 'bg-gray-100 text-gray-800 border border-gray-300'} font-inter`}
            />
          ) : (
            <button onClick={() => setShowSearch(true)} className={`p-2 rounded-full border ${btnBg} transition-all`}>
              <Search className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Notifications */}
        <div className="relative" ref={notifRef}>
          <button onClick={handleOpenNotifs} className={`relative p-2 rounded-full border ${btnBg} transition-all`}>
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-red-500 rounded-full text-white text-xs flex items-center justify-center">
                {unreadCount}
              </span>
            )}
          </button>

          {/* Notifications Dropdown */}
          {showNotifs && (
            <div className={`absolute right-0 mt-2 w-80 max-h-96 overflow-y-auto rounded-xl border shadow-lg z-50 ${isDark ? 'bg-[#1f2937] border-gray-700' : 'bg-white border-gray-200'}`}>
              <div className="p-3 border-b flex justify-between items-center sticky top-0 bg-inherit z-10">
                <span className="font-semibold text-sm">Notifications</span>
              </div>
              <div className="flex flex-col">
                {notifications.length === 0 ? (
                  <div className="p-4 text-center text-sm text-gray-500">No new notifications</div>
                ) : (
                  notifications.map((n, idx) => (
                    <div key={idx} className={`p-3 border-b last:border-0 ${!n.is_read ? (isDark ? 'bg-blue-900/20' : 'bg-blue-50') : ''}`}>
                      <div className="flex justify-between items-start mb-1">
                        <span className={`text-sm font-semibold ${text}`}>{n.title}</span>
                        <span className="text-xs text-gray-400">{n.time}</span>
                      </div>
                      <p className={`text-xs ${sub}`}>{n.message}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Theme Toggle */}
        <button
          onClick={toggleTheme}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-sm font-medium transition-all ${
            isDark
              ? 'bg-blue-500/20 border-blue-500/40 text-blue-300 hover:bg-blue-500/30'
              : 'bg-yellow-100 border-yellow-300 text-yellow-700 hover:bg-yellow-200'
          }`}
        >
          {isDark ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
          <span className="hidden sm:block">{isDark ? 'Light' : 'Dark'}</span>
        </button>
      </div>
    </header>
  );
}
