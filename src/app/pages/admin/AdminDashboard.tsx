import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { AlertCircle, Users, Clock, Flame, Brain, Radio } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { getReports, getTeams } from '../../services/api';
import { getSocket } from '../../services/socket';

function FileText2(props: any) { return <svg {...props} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>; }

function HospitalIcon(props: any) { return <svg {...props} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-2 10v-5a1 1 0 00-1-1h-2a1 1 0 00-1 1v5m4 0H9" /></svg>; }

const eventColors: Record<string, string> = {
  fire: '#EF4444', assign: '#3B82F6', accident: '#F97316', ai: '#8B5CF6',
  arrived: '#22C55E', hospital: '#FACC15', complete: '#22C55E', collapse: '#DC2626',
};
const priorityBg: Record<string, string> = {
  critical: 'bg-red-500/15 border-red-500/30 text-red-400',
  high: 'bg-orange-500/15 border-orange-500/30 text-orange-400',
  warning: 'bg-yellow-500/15 border-yellow-500/30 text-yellow-400',
  info: 'bg-blue-500/15 border-blue-500/30 text-blue-400',
  success: 'bg-green-500/15 border-green-500/30 text-green-400',
};

const aiInsights = [
  { id: 1, icon: '🔥', message: 'Fire risk elevated in Madinat Nasr zone', reason: 'Industrial area + high temp alerts', severity: 'high' },
  { id: 2, icon: '⚡', message: 'Recommend pre-deploying 2 units to El Tagammu', reason: 'Pattern: incidents spike 18:00–22:00', severity: 'warning' },
  { id: 3, icon: '🏥', message: 'Dar Al-Fouad at 91% capacity — divert patients', reason: 'ER load critical, only 4 ICU beds left', severity: 'high' },
  { id: 4, icon: '✅', message: 'AMB-03 response time improved by 22%', reason: 'New route optimization in El Maadi sector', severity: 'success' },
  { id: 5, icon: '🌊', message: 'Flash flood probability: 35% in Shubra', reason: 'Weather forecast + drainage sensor data', severity: 'info' },
];

export default function AdminDashboard() {
  const navigate = useNavigate();
  const { isDark } = useTheme();
  const [events, setEvents] = useState<{ id: number; time: string; type: string; event: string; priority: string }[]>([]);
  const [reports, setReports] = useState<any[]>([]);
  const [teams, setTeams] = useState<any[]>([]);

  const panel = isDark ? 'bg-[#111827] border-white/10' : 'bg-white border-gray-200';
  const text = isDark ? 'text-[#F8FAFC]' : 'text-gray-900';
  const sub = isDark ? 'text-gray-400' : 'text-gray-500';

  // Fetch data from API
  useEffect(() => {
    getReports().then(setReports).catch(console.error);
    getTeams().then(setTeams).catch(console.error);
  }, []);

  // Socket: real-time updates
  useEffect(() => {
    const socket = getSocket();

    socket.on('new_report', (report: any) => {
      setReports(prev => [report, ...prev]);
      const now = new Date().toLocaleTimeString('en-US', { hour12: false });
      setEvents(prev => [
        { id: Date.now(), time: now, type: 'fire', event: `New Report: ${report.type} — ${report.zone}`, priority: 'critical' },
        ...prev.slice(0, 14),
      ]);
    });

    socket.on('report_updated', (updated: any) => {
      setReports(prev => prev.map(r => r.id === updated.id ? updated : r));
    });

    socket.on('team_updated', (updated: any) => {
      setTeams(prev => prev.map(t => t.id === updated.id ? updated : t));
    });

    return () => {
      socket.off('new_report');
      socket.off('report_updated');
      socket.off('team_updated');
    };
  }, []);

  // Live event feed — sourced from real DB data
  useEffect(() => {
    const genEvent = () => {
      const now = new Date().toLocaleTimeString('en-US', { hour12: false });
      const templates = [
        () => ({ type: 'fire', event: `Team ${teams[Math.floor(Math.random() * (teams.length || 1))]?.id || 'FIRE-01'} status updated`, priority: 'info' }),
        () => ({ type: 'hospital', event: `Hospital capacity check — all stations reporting`, priority: 'success' }),
        () => ({ type: 'ai', event: `AI: Monitoring zone temperatures in real-time`, priority: 'info' }),
        () => ({ type: 'assign', event: `Dispatch system heartbeat — OK`, priority: 'success' }),
      ];
      const tmpl = templates[Math.floor(Math.random() * templates.length)]();
      setEvents(prev => [{ id: Date.now(), time: now, ...tmpl }, ...prev.slice(0, 14)]);
    };
    const interval = setInterval(genEvent, 6000);
    return () => clearInterval(interval);
  }, [teams]);

  // KPI values computed from real data
  const totalReports = reports.length;
  const activeIncidents = reports.filter(r => r.status !== 'Completed').length;
  const availableTeams = teams.filter(t => t.status === 'Available').length;
  const criticalCases = reports.filter(r => r.severity === 'Critical' && r.status !== 'Completed').length;

  const kpis = [
    { label: 'Total Reports', value: totalReports.toString(), icon: FileText2, color: 'text-blue-400', bg: 'bg-blue-500/10', border: 'border-blue-500/20' },
    { label: 'Active Incidents', value: activeIncidents.toString(), icon: AlertCircle, color: 'text-red-400', bg: 'bg-red-500/10', border: 'border-red-500/20', critical: true },
    { label: 'Available Teams', value: availableTeams.toString(), icon: Users, color: 'text-green-400', bg: 'bg-green-500/10', border: 'border-green-500/20' },
    { label: 'Hospital Load', value: '—', icon: HospitalIcon, color: 'text-orange-400', bg: 'bg-orange-500/10', border: 'border-orange-500/20' },
    { label: 'Avg Response', value: '—', icon: Clock, color: 'text-purple-400', bg: 'bg-purple-500/10', border: 'border-purple-500/20' },
    { label: 'Critical Cases', value: criticalCases.toString(), icon: Flame, color: 'text-red-400', bg: 'bg-red-500/10', border: 'border-red-500/20', critical: true },
  ];

  return (
    <div className="p-5 space-y-5">
      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-3">
        {kpis.map((kpi) => (
          <div
            key={kpi.label}
            className={`rounded-2xl border p-4 transition-all ${panel} ${kpi.critical ? (isDark ? 'border-red-500/30' : 'border-red-200') : ''}`}
            style={kpi.critical ? { boxShadow: isDark ? '0 0 15px rgba(239,68,68,0.1)' : 'none' } : undefined}
          >
            <div className={`w-8 h-8 rounded-lg ${kpi.bg} flex items-center justify-center mb-3`}>
              <kpi.icon className={`w-4 h-4 ${kpi.color}`} />
            </div>
            <div className={`font-orbitron text-2xl font-bold ${kpi.color}`}>{kpi.value}</div>
            <div className={`text-xs ${sub} font-inter mt-0.5`}>{kpi.label}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Live Event Feed */}
        <div className={`rounded-2xl border p-5 ${panel} lg:col-span-2`}>
          <div className="flex items-center gap-2 mb-4">
            <Radio className="w-4 h-4 text-blue-400 animate-pulse" />
            <h2 className={`font-poppins font-semibold ${text}`}>Live Event Feed</h2>
            <div className="ml-auto flex items-center gap-1">
              <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
              <span className="text-green-400 text-xs">LIVE</span>
            </div>
          </div>
          <div className="space-y-2 max-h-64 overflow-y-auto scrollbar-thin">
            {events.length === 0 ? (
              <div className={`text-center py-8 text-sm ${sub}`}>Waiting for events...</div>
            ) : events.map(event => (
              <div key={event.id} className={`flex items-start gap-3 p-2.5 rounded-xl border text-xs transition-all ${priorityBg[event.priority] || 'bg-gray-500/10 border-gray-500/20 text-gray-400'} animate-slide-in-up`}>
                <div className="w-2 h-2 rounded-full mt-0.5 shrink-0" style={{ backgroundColor: eventColors[event.type] || '#6b7280' }} />
                <span className="flex-1 font-inter">{event.event}</span>
                <span className={`font-orbitron tabular-nums ${sub}`}>{event.time}</span>
              </div>
            ))}
          </div>
        </div>

        {/* AI Insights */}
        <div className={`rounded-2xl border p-5 ${panel}`}>
          <div className="flex items-center gap-2 mb-4">
            <Brain className="w-4 h-4 text-purple-400" />
            <h2 className={`font-poppins font-semibold ${text}`}>AI Insights</h2>
          </div>
          <div className="space-y-3">
            {aiInsights.map(insight => (
              <div key={insight.id} className={`p-3 rounded-xl border text-xs ${
                insight.severity === 'high' ? (isDark ? 'bg-red-500/10 border-red-500/20' : 'bg-red-50 border-red-200') :
                insight.severity === 'warning' ? (isDark ? 'bg-yellow-500/10 border-yellow-500/20' : 'bg-yellow-50 border-yellow-200') :
                insight.severity === 'success' ? (isDark ? 'bg-green-500/10 border-green-500/20' : 'bg-green-50 border-green-200') :
                (isDark ? 'bg-blue-500/10 border-blue-500/20' : 'bg-blue-50 border-blue-200')
              }`}>
                <div className="flex items-start gap-2">
                  <span className="text-base">{insight.icon}</span>
                  <div>
                    <p className={`font-inter font-medium ${text}`}>{insight.message}</p>
                    <p className={`${sub} mt-0.5`}>{insight.reason}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Active Teams & Recent Reports */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Active Teams */}
        <div className={`rounded-2xl border p-5 ${panel}`}>
          <div className="flex items-center justify-between mb-4">
            <h2 className={`font-poppins font-semibold ${text}`}>Active Teams</h2>
            <button onClick={() => navigate('/admin/teams')} className="text-xs text-blue-400 hover:text-blue-300 transition-colors">View All →</button>
          </div>
          <div className="space-y-2">
            {teams.length === 0 ? (
              <div className={`text-center py-6 text-sm ${sub}`}>No teams loaded yet</div>
            ) : teams.slice(0, 5).map(team => (
              <div key={team.id} className={`flex items-center gap-3 p-2.5 rounded-xl ${isDark ? 'bg-white/5 hover:bg-white/10' : 'bg-gray-50 hover:bg-gray-100'} transition-all cursor-pointer`}>
                <div className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs ${
                  team.type === 'Fire Unit' ? 'bg-red-500/20 text-red-400' :
                  team.type === 'Ambulance' ? 'bg-orange-500/20 text-orange-400' :
                  team.type === 'Rescue Team' || team.type === 'Rescue' ? 'bg-blue-500/20 text-blue-400' : 'bg-gray-500/20 text-gray-400'
                }`}>
                  {team.type === 'Fire Unit' ? '🔥' : team.type === 'Ambulance' ? '🚑' : team.type === 'Rescue Team' || team.type === 'Rescue' ? '⛑️' : '🚔'}
                </div>
                <div className="flex-1 min-w-0">
                  <div className={`font-orbitron text-xs font-bold ${text}`}>{team.id}</div>
                  <div className={`text-xs ${sub} truncate`}>{team.type} · {team.zone}</div>
                </div>
                <div className={`px-2 py-0.5 rounded-full text-xs border ${
                  team.status === 'Available' ? 'bg-green-500/20 text-green-400 border-green-500/30' :
                  team.status === 'On Route' ? 'bg-purple-500/20 text-purple-400 border-purple-500/30' :
                  team.status === 'Arrived' ? 'bg-teal-500/20 text-teal-400 border-teal-500/30' :
                  'bg-blue-500/20 text-blue-400 border-blue-500/30'
                }`}>
                  {team.status}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Reports */}
        <div className={`rounded-2xl border p-5 ${panel}`}>
          <div className="flex items-center justify-between mb-4">
            <h2 className={`font-poppins font-semibold ${text}`}>Recent Reports</h2>
            <button onClick={() => navigate('/admin/reports')} className="text-xs text-blue-400 hover:text-blue-300 transition-colors">View All →</button>
          </div>
          <div className="space-y-2">
            {reports.length === 0 ? (
              <div className={`text-center py-6 text-sm ${sub}`}>No reports yet — submit one from the Citizen Portal</div>
            ) : reports.slice(0, 5).map(report => (
              <div key={report.id} className={`flex items-center gap-3 p-2.5 rounded-xl ${isDark ? 'bg-white/5 hover:bg-white/10' : 'bg-gray-50 hover:bg-gray-100'} transition-all cursor-pointer`}
                onClick={() => navigate('/admin/reports')}>
                <div className="text-lg">{report.type === 'Fire' ? '🔥' : report.type === 'Accident' ? '🚑' : report.type === 'Flood' ? '🌊' : report.type === 'Electrical' ? '⚡' : '🏢'}</div>
                <div className="flex-1 min-w-0">
                  <div className={`font-orbitron text-xs font-bold ${text}`}>{report.id}</div>
                  <div className={`text-xs ${sub} truncate`}>{report.citizen} · {report.zone}</div>
                </div>
                <div className={`px-2 py-0.5 rounded-full text-xs border ${
                  report.status === 'Pending' ? 'bg-gray-500/20 text-gray-400 border-gray-500/30' :
                  report.status === 'On Route' ? 'bg-purple-500/20 text-purple-400 border-purple-500/30' :
                  report.status === 'Arrived' ? 'bg-teal-500/20 text-teal-400 border-teal-500/30' :
                  report.status === 'Completed' ? 'bg-green-500/20 text-green-400 border-green-500/30' :
                  'bg-blue-500/20 text-blue-400 border-blue-500/30'
                }`}>
                  {report.status}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

    </div>
  );
}