import { useState } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router';
import {
  LayoutDashboard, Map, FileText, Radio, Users, Hospital,
  BarChart3, Zap, Settings, LogOut, Shield, ChevronLeft, Menu
} from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { GlobalHeader } from '../../components/GlobalHeader';

const navItems = [
  { id: 'dashboard', icon: LayoutDashboard, label: 'Dashboard', path: '/admin' },
  { id: 'map', icon: Map, label: 'Live City Map', path: '/admin/map' },
  { id: 'reports', icon: FileText, label: 'Reports', path: '/admin/reports' },
  { id: 'dispatch', icon: Radio, label: 'Dispatch Center', path: '/admin/dispatch' },
  { id: 'teams', icon: Users, label: 'Rescue Teams', path: '/admin/teams' },
  { id: 'hospitals', icon: Hospital, label: 'Hospitals', path: '/admin/hospitals' },
  { id: 'analytics', icon: BarChart3, label: 'Analytics', path: '/admin/analytics' },
  { id: 'simulation', icon: Zap, label: 'Simulation', path: '/admin/simulation' },
  { id: 'settings', icon: Settings, label: 'Settings', path: '/admin/settings' },
];

export default function AdminLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const { isDark } = useTheme();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const sidebar = isDark ? 'bg-[#0d1424] border-white/8' : 'bg-white border-gray-200';
  const text = isDark ? 'text-[#F8FAFC]' : 'text-gray-900';
  const sub = isDark ? 'text-gray-500' : 'text-gray-400';

  const currentPath = location.pathname;

  function isActive(path: string) {
    if (path === '/admin') return currentPath === '/admin' || currentPath === '/admin/';
    return currentPath.startsWith(path);
  }

  return (
    <div className={`min-h-screen flex flex-col ${isDark ? 'bg-[#0B1220]' : 'bg-[#F1F5F9]'}`}>
      <GlobalHeader title="Admin Command Center" />

      <div className="flex flex-1 overflow-hidden">
        {/* Mobile menu overlay */}
        {mobileOpen && (
          <div className="fixed inset-0 z-40 bg-black/60 md:hidden" onClick={() => setMobileOpen(false)} />
        )}

        {/* Sidebar */}
        <aside
          className={`
            ${mobileOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0
            fixed md:relative top-0 left-0 h-full z-50 md:z-auto
            transition-all duration-300 border-r flex flex-col shrink-0
            ${sidebar}
            ${collapsed ? 'w-16' : 'w-60'}
          `}
        >
          {/* Logo area */}
          <div className={`flex items-center gap-3 px-4 py-4 border-b ${isDark ? 'border-white/8' : 'border-gray-200'}`}>
            <div className="w-8 h-8 rounded-lg bg-blue-500 flex items-center justify-center shrink-0">
              <Shield className="w-4 h-4 text-white" />
            </div>
            {!collapsed && (
              <div>
                <div className={`font-poppins font-bold text-sm ${text}`}>Command</div>
                <div className={`text-xs ${sub}`}>Admin Portal</div>
              </div>
            )}
            <button
              onClick={() => setCollapsed(c => !c)}
              className={`ml-auto hidden md:flex p-1 rounded-lg transition-all ${isDark ? 'hover:bg-white/10' : 'hover:bg-gray-100'}`}
            >
              <ChevronLeft className={`w-4 h-4 transition-transform ${collapsed ? 'rotate-180' : ''} ${sub}`} />
            </button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 p-2 space-y-0.5 overflow-y-auto scrollbar-thin">
            {navItems.map(item => {
              const active = isActive(item.path);
              return (
                <button
                  key={item.id}
                  onClick={() => { navigate(item.path); setMobileOpen(false); }}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-inter transition-all group ${
                    active
                      ? (isDark ? 'bg-blue-600/20 text-blue-300 border border-blue-500/30' : 'bg-blue-50 text-blue-600 border border-blue-200')
                      : (isDark ? `${sub} hover:bg-white/5 hover:text-gray-300` : `text-gray-600 hover:bg-gray-100`)
                  }`}
                  title={collapsed ? item.label : undefined}
                >
                  <item.icon className={`w-4 h-4 shrink-0 ${active ? (isDark ? 'text-blue-400' : 'text-blue-600') : ''}`} />
                  {!collapsed && <span>{item.label}</span>}
                  {!collapsed && active && <div className="ml-auto w-1.5 h-1.5 rounded-full bg-blue-400" />}
                </button>
              );
            })}
          </nav>

          {/* Bottom */}
          <div className={`p-2 border-t ${isDark ? 'border-white/8' : 'border-gray-200'}`}>
            <button
              onClick={() => navigate('/admin/login')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-inter transition-all ${isDark ? 'text-gray-500 hover:text-red-400 hover:bg-red-500/10' : 'text-gray-400 hover:text-red-500 hover:bg-red-50'}`}
            >
              <LogOut className="w-4 h-4 shrink-0" />
              {!collapsed && 'Logout'}
            </button>
          </div>
        </aside>

        {/* Main content */}
        <div className="flex-1 overflow-hidden flex flex-col">
          {/* Mobile header */}
          <div className={`md:hidden flex items-center gap-3 px-4 py-2 border-b ${isDark ? 'bg-[#111827] border-white/10' : 'bg-white border-gray-200'}`}>
            <button onClick={() => setMobileOpen(true)} className={`p-2 rounded-lg ${isDark ? 'hover:bg-white/10' : 'hover:bg-gray-100'}`}>
              <Menu className="w-5 h-5" />
            </button>
            <span className={`font-poppins font-semibold text-sm ${text}`}>
              {navItems.find(n => isActive(n.path))?.label || 'Dashboard'}
            </span>
          </div>

          <main className="flex-1 overflow-y-auto scrollbar-thin">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  );
}
