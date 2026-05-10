import { useState } from 'react';
import { Sun, Moon, Bell, Volume2, Shield, Database, Map, Brain, Users, Sliders } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

const settingsTabs = [
  { id: 'theme', icon: Sun, label: 'Theme' },
  { id: 'notifications', icon: Bell, label: 'Notifications' },
  { id: 'sound', icon: Volume2, label: 'Sound' },
  { id: 'alerts', icon: Shield, label: 'Emergency Alerts' },
  { id: 'users', icon: Users, label: 'User Management' },
  { id: 'teams', icon: Users, label: 'Team Management' },
  { id: 'traffic', icon: Map, label: 'Traffic Controls' },
  { id: 'ai', icon: Brain, label: 'AI Controls' },
  { id: 'security', icon: Shield, label: 'Security' },
  { id: 'backup', icon: Database, label: 'Backup & Restore' },
  { id: 'logs', icon: Sliders, label: 'System Logs' },
  { id: 'map', icon: Map, label: 'Map Settings' },
];

function Toggle({ value, onChange }: { value: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      onClick={() => onChange(!value)}
      className={`relative w-10 h-5.5 rounded-full transition-all duration-200 ${value ? 'bg-blue-500' : 'bg-gray-600'}`}
      style={{ height: '22px' }}
    >
      <div className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-all duration-200 ${value ? 'left-5' : 'left-0.5'}`} />
    </button>
  );
}

function SliderInput({ value, onChange, min = 0, max = 100, label }: { value: number; onChange: (v: number) => void; min?: number; max?: number; label?: string }) {
  return (
    <div className="flex items-center gap-3">
      {label && <span className="text-xs w-16">{label}</span>}
      <input type="range" min={min} max={max} value={value} onChange={e => onChange(Number(e.target.value))} className="flex-1 h-1.5 rounded-full accent-blue-500" />
      <span className="text-xs font-orbitron w-8 text-right">{value}</span>
    </div>
  );
}

export default function AdminSettings() {
  const { isDark, toggleTheme } = useTheme();
  const [activeTab, setActiveTab] = useState('theme');

  const panel = isDark ? 'bg-[#111827] border-white/10' : 'bg-white border-gray-200';
  const text = isDark ? 'text-[#F8FAFC]' : 'text-gray-900';
  const sub = isDark ? 'text-gray-400' : 'text-gray-500';

  const [settings, setSettings] = useState({
    darkMode: isDark,
    language: 'English',
    notifications: { email: true, push: true, sms: false, desktop: true },
    sound: { enabled: true, alerts: 80, volume: 65, voice: false },
    alerts: { criticalOnly: false, autoDispatch: true, aiRecommendations: true, broadcast: true },
    ai: { autoAssign: true, hospitalRouting: true, priorityCalc: true, confidence: 75 },
    security: { twoFactor: true, sessionTimeout: 30, encryptLogs: true },
    map: { showHeatmap: true, showTraffic: true, showZones: true, refreshRate: 5 },
    traffic: { realtime: true, rerouting: true, alerts: true },
  });

  function set(path: string, value: any) {
    const keys = path.split('.');
    setSettings(prev => {
      const next = { ...prev } as any;
      let obj = next;
      for (let i = 0; i < keys.length - 1; i++) obj = obj[keys[i]] = { ...obj[keys[i]] };
      obj[keys[keys.length - 1]] = value;
      return next;
    });
  }

  const renderContent = () => {
    switch (activeTab) {
      case 'theme':
        return (
          <div className="space-y-4">
            <h3 className={`font-poppins font-semibold ${text}`}>Appearance</h3>
            <div className="grid grid-cols-2 gap-3">
              {['dark', 'light'].map(mode => (
                <button key={mode} onClick={toggleTheme}
                  className={`p-4 rounded-2xl border-2 transition-all ${(mode === 'dark') === isDark ? (isDark ? 'border-blue-500 bg-blue-500/10' : 'border-blue-400 bg-blue-50') : (isDark ? 'border-white/10 bg-white/5' : 'border-gray-200 bg-gray-50')}`}>
                  <div className="flex justify-center mb-2">{mode === 'dark' ? <Moon className="w-6 h-6 text-blue-400" /> : <Sun className="w-6 h-6 text-yellow-400" />}</div>
                  <div className={`text-sm font-medium font-poppins capitalize ${text}`}>{mode} Mode</div>
                  {(mode === 'dark') === isDark && <div className="text-xs text-blue-400 mt-1">Active</div>}
                </button>
              ))}
            </div>
          </div>
        );

      case 'notifications':
        return (
          <div className="space-y-4">
            <h3 className={`font-poppins font-semibold ${text}`}>Notification Channels</h3>
            {[
              { key: 'email', label: 'Email Notifications', desc: 'Receive incident reports via email' },
              { key: 'push', label: 'Push Notifications', desc: 'Browser push notifications' },
              { key: 'sms', label: 'SMS Alerts', desc: 'Critical alerts via SMS' },
              { key: 'desktop', label: 'Desktop Alerts', desc: 'In-app notification banner' },
            ].map(item => (
              <div key={item.key} className={`flex items-center justify-between p-4 rounded-xl border ${isDark ? 'border-white/10 bg-white/5' : 'border-gray-200 bg-gray-50'}`}>
                <div>
                  <div className={`text-sm font-medium ${text}`}>{item.label}</div>
                  <div className={`text-xs ${sub}`}>{item.desc}</div>
                </div>
                <Toggle value={(settings.notifications as any)[item.key]} onChange={v => set(`notifications.${item.key}`, v)} />
              </div>
            ))}
          </div>
        );

      case 'sound':
        return (
          <div className="space-y-4">
            <h3 className={`font-poppins font-semibold ${text}`}>Sound Controls</h3>
            <div className={`p-4 rounded-xl border ${isDark ? 'border-white/10 bg-white/5' : 'border-gray-200 bg-gray-50'}`}>
              <div className="flex justify-between items-center mb-3">
                <span className={`text-sm font-medium ${text}`}>System Sounds</span>
                <Toggle value={settings.sound.enabled} onChange={v => set('sound.enabled', v)} />
              </div>
              <div className={`space-y-3 ${!settings.sound.enabled ? 'opacity-40 pointer-events-none' : ''}`}>
                <SliderInput label="Alerts" value={settings.sound.alerts} onChange={v => set('sound.alerts', v)} />
                <SliderInput label="Volume" value={settings.sound.volume} onChange={v => set('sound.volume', v)} />
              </div>
            </div>
            <div className={`flex items-center justify-between p-4 rounded-xl border ${isDark ? 'border-white/10 bg-white/5' : 'border-gray-200 bg-gray-50'}`}>
              <div>
                <div className={`text-sm font-medium ${text}`}>Voice Announcements</div>
                <div className={`text-xs ${sub}`}>Read critical alerts aloud</div>
              </div>
              <Toggle value={settings.sound.voice} onChange={v => set('sound.voice', v)} />
            </div>
          </div>
        );

      case 'alerts':
        return (
          <div className="space-y-4">
            <h3 className={`font-poppins font-semibold ${text}`}>Emergency Alert Settings</h3>
            {[
              { key: 'criticalOnly', label: 'Critical Alerts Only', desc: 'Only notify on critical incidents' },
              { key: 'autoDispatch', label: 'Auto-Dispatch', desc: 'Automatically assign nearest available team' },
              { key: 'aiRecommendations', label: 'AI Recommendations', desc: 'Show AI-powered resource recommendations' },
              { key: 'broadcast', label: 'Public Broadcast', desc: 'Enable emergency broadcast to citizens' },
            ].map(item => (
              <div key={item.key} className={`flex items-center justify-between p-4 rounded-xl border ${isDark ? 'border-white/10 bg-white/5' : 'border-gray-200 bg-gray-50'}`}>
                <div>
                  <div className={`text-sm font-medium ${text}`}>{item.label}</div>
                  <div className={`text-xs ${sub}`}>{item.desc}</div>
                </div>
                <Toggle value={(settings.alerts as any)[item.key]} onChange={v => set(`alerts.${item.key}`, v)} />
              </div>
            ))}
          </div>
        );

      case 'ai':
        return (
          <div className="space-y-4">
            <h3 className={`font-poppins font-semibold ${text}`}>AI Recommendation Controls</h3>
            {[
              { key: 'autoAssign', label: 'Auto Team Assignment', desc: 'AI automatically assigns best team' },
              { key: 'hospitalRouting', label: 'Smart Hospital Routing', desc: 'AI selects optimal hospital for transfers' },
              { key: 'priorityCalc', label: 'Priority Calculation', desc: 'AI calculates incident priority scores' },
            ].map(item => (
              <div key={item.key} className={`flex items-center justify-between p-4 rounded-xl border ${isDark ? 'border-white/10 bg-white/5' : 'border-gray-200 bg-gray-50'}`}>
                <div>
                  <div className={`text-sm font-medium ${text}`}>{item.label}</div>
                  <div className={`text-xs ${sub}`}>{item.desc}</div>
                </div>
                <Toggle value={(settings.ai as any)[item.key]} onChange={v => set(`ai.${item.key}`, v)} />
              </div>
            ))}
            <div className={`p-4 rounded-xl border ${isDark ? 'border-white/10 bg-white/5' : 'border-gray-200 bg-gray-50'}`}>
              <div className="flex justify-between items-center mb-3">
                <span className={`text-sm font-medium ${text}`}>AI Confidence Threshold</span>
                <span className="text-xs font-orbitron text-blue-400">{settings.ai.confidence}%</span>
              </div>
              <SliderInput value={settings.ai.confidence} onChange={v => set('ai.confidence', v)} />
              <p className={`text-xs ${sub} mt-2`}>Minimum AI confidence required to trigger automated actions</p>
            </div>
          </div>
        );

      case 'map':
        return (
          <div className="space-y-4">
            <h3 className={`font-poppins font-semibold ${text}`}>Map Settings</h3>
            {[
              { key: 'showHeatmap', label: 'Show Danger Heatmap', desc: 'Display danger zones on city map' },
              { key: 'showTraffic', label: 'Show Traffic Layer', desc: 'Real-time traffic overlay' },
              { key: 'showZones', label: 'Show City Zones', desc: 'Display administrative zone boundaries' },
            ].map(item => (
              <div key={item.key} className={`flex items-center justify-between p-4 rounded-xl border ${isDark ? 'border-white/10 bg-white/5' : 'border-gray-200 bg-gray-50'}`}>
                <div>
                  <div className={`text-sm font-medium ${text}`}>{item.label}</div>
                  <div className={`text-xs ${sub}`}>{item.desc}</div>
                </div>
                <Toggle value={(settings.map as any)[item.key]} onChange={v => set(`map.${item.key}`, v)} />
              </div>
            ))}
            <div className={`p-4 rounded-xl border ${isDark ? 'border-white/10 bg-white/5' : 'border-gray-200 bg-gray-50'}`}>
              <div className="flex justify-between items-center mb-2">
                <span className={`text-sm font-medium ${text}`}>Map Refresh Rate (seconds)</span>
                <span className="text-xs font-orbitron text-blue-400">{settings.map.refreshRate}s</span>
              </div>
              <SliderInput value={settings.map.refreshRate} onChange={v => set('map.refreshRate', v)} min={1} max={30} />
            </div>
          </div>
        );

      case 'security':
        return (
          <div className="space-y-4">
            <h3 className={`font-poppins font-semibold ${text}`}>Security Settings</h3>
            {[
              { key: 'twoFactor', label: 'Two-Factor Authentication', desc: 'Require 2FA for all admin logins' },
              { key: 'encryptLogs', label: 'Encrypt System Logs', desc: 'AES-256 encryption for all logs' },
            ].map(item => (
              <div key={item.key} className={`flex items-center justify-between p-4 rounded-xl border ${isDark ? 'border-white/10 bg-white/5' : 'border-gray-200 bg-gray-50'}`}>
                <div>
                  <div className={`text-sm font-medium ${text}`}>{item.label}</div>
                  <div className={`text-xs ${sub}`}>{item.desc}</div>
                </div>
                <Toggle value={(settings.security as any)[item.key]} onChange={v => set(`security.${item.key}`, v)} />
              </div>
            ))}
            <div className={`p-4 rounded-xl border ${isDark ? 'border-white/10 bg-white/5' : 'border-gray-200 bg-gray-50'}`}>
              <div className="flex justify-between items-center mb-2">
                <span className={`text-sm font-medium ${text}`}>Session Timeout (minutes)</span>
                <span className="text-xs font-orbitron text-blue-400">{settings.security.sessionTimeout}m</span>
              </div>
              <SliderInput value={settings.security.sessionTimeout} onChange={v => set('security.sessionTimeout', v)} min={5} max={120} />
            </div>
          </div>
        );

      case 'backup':
        return (
          <div className="space-y-4">
            <h3 className={`font-poppins font-semibold ${text}`}>Backup & Restore</h3>
            <div className={`p-5 rounded-xl border ${isDark ? 'border-white/10 bg-white/5' : 'border-gray-200 bg-gray-50'}`}>
              <div className={`text-sm font-medium ${text} mb-1`}>Last Backup</div>
              <div className={`font-orbitron text-blue-400`}>Today, 04:00 AM</div>
              <div className={`text-xs ${sub} mt-1`}>Next backup: Tomorrow, 04:00 AM</div>
            </div>
            <div className="flex gap-3">
              <button className="flex-1 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium transition-all">Create Backup Now</button>
              <button className={`flex-1 py-2.5 rounded-xl border text-sm font-medium transition-all ${isDark ? 'border-white/20 text-gray-400 hover:bg-white/5' : 'border-gray-200 text-gray-600 hover:bg-gray-50'}`}>Restore from Backup</button>
            </div>
          </div>
        );

      case 'logs':
        return (
          <div className="space-y-4">
            <h3 className={`font-poppins font-semibold ${text}`}>System Logs</h3>
            <div className={`rounded-xl border overflow-hidden ${isDark ? 'border-white/10' : 'border-gray-200'}`}>
              {[
                { time: '08:42:15', level: 'INFO', msg: 'New incident report received: RPT-007' },
                { time: '08:42:10', level: 'SUCCESS', msg: 'Team FIRE-01 assignment confirmed' },
                { time: '08:41:55', level: 'WARN', msg: 'Dar Al-Fouad Hospital approaching capacity' },
                { time: '08:41:30', level: 'INFO', msg: 'AI priority calculation completed: 95/100' },
                { time: '08:40:45', level: 'INFO', msg: 'GPS location updated for team RESCUE-02' },
                { time: '08:40:10', level: 'ERROR', msg: 'Connection timeout — Channel B-12 (retrying)' },
                { time: '08:39:30', level: 'SUCCESS', msg: 'Mission RPT-006 marked as completed' },
              ].map((log, i) => (
                <div key={i} className={`flex items-start gap-3 px-4 py-2.5 text-xs border-b last:border-0 ${isDark ? 'border-white/5 hover:bg-white/5' : 'border-gray-100 hover:bg-gray-50'}`}>
                  <span className={`font-orbitron shrink-0 ${sub}`}>{log.time}</span>
                  <span className={`px-1.5 py-0.5 rounded text-xs font-medium shrink-0 ${log.level === 'INFO' ? 'bg-blue-500/20 text-blue-400' : log.level === 'SUCCESS' ? 'bg-green-500/20 text-green-400' : log.level === 'WARN' ? 'bg-yellow-500/20 text-yellow-400' : 'bg-red-500/20 text-red-400'}`}>{log.level}</span>
                  <span className={`font-inter ${text}`}>{log.msg}</span>
                </div>
              ))}
            </div>
          </div>
        );

      default:
        return (
          <div className={`rounded-xl border p-6 text-center ${isDark ? 'border-white/10 bg-white/5' : 'border-gray-200 bg-gray-50'}`}>
            <div className="text-3xl mb-2">🛠️</div>
            <div className={`text-sm ${sub}`}>Configure {settingsTabs.find(t => t.id === activeTab)?.label} settings here.</div>
          </div>
        );
    }
  };

  return (
    <div className="p-5">
      <div className="flex gap-5 flex-col lg:flex-row">
        {/* Sidebar */}
        <div className={`rounded-2xl border p-2 lg:w-56 shrink-0 ${panel} self-start`}>
          {settingsTabs.map(tab => (
            <button key={tab.id} onClick={() => setActiveTab(tab.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-inter transition-all ${activeTab === tab.id ? (isDark ? 'bg-blue-500/20 text-blue-300 border border-blue-500/30' : 'bg-blue-50 text-blue-600 border border-blue-200') : (isDark ? `${sub} hover:bg-white/5` : `text-gray-600 hover:bg-gray-100`)}`}>
              <tab.icon className="w-4 h-4 shrink-0" />
              {tab.label}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className={`flex-1 rounded-2xl border p-5 ${panel}`}>
          {renderContent()}
        </div>
      </div>
    </div>
  );
}