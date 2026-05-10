import { useState, useEffect } from 'react';
import { useTheme } from '../../context/ThemeContext';
import { getTeams, getReports } from '../../services/api';
import { getSocket } from '../../services/socket';
import { Fuel, Wrench, MapPin, Shield } from 'lucide-react';

const statusConfig: Record<string, { bg: string; text: string; border: string }> = {
  Available: { bg: 'bg-green-500/15', text: 'text-green-400', border: 'border-green-500/30' },
  Assigned: { bg: 'bg-blue-500/15', text: 'text-blue-400', border: 'border-blue-500/30' },
  'On Route': { bg: 'bg-purple-500/15', text: 'text-purple-400', border: 'border-purple-500/30' },
  Arrived: { bg: 'bg-teal-500/15', text: 'text-teal-400', border: 'border-teal-500/30' },
  Completed: { bg: 'bg-green-500/15', text: 'text-green-400', border: 'border-green-500/30' },
  Busy: { bg: 'bg-orange-500/15', text: 'text-orange-400', border: 'border-orange-500/30' },
};

const typeEmoji: Record<string, string> = {
  'Fire Unit': '🔥', 'Ambulance': '🚑', 'Rescue Team': '⛑️', 'Police Unit': '🚔',
};

export default function AdminTeams() {
  const { isDark } = useTheme();
  const [filter, setFilter] = useState('All');
  const [allTeams, setAllTeams] = useState<any[]>([]);
  const [allReports, setAllReports] = useState<any[]>([]);

  useEffect(() => {
    getTeams().then(setAllTeams).catch(console.error);
    getReports().then(setAllReports).catch(console.error);
  }, []);

  useEffect(() => {
    const socket = getSocket();
    socket.on('team_updated', (updated: any) => {
      setAllTeams(prev => prev.map(t => t.id === updated.id ? updated : t));
    });
    socket.on('new_report', (report: any) => {
      setAllReports(prev => [report, ...prev]);
    });
    socket.on('report_updated', (updated: any) => {
      setAllReports(prev => prev.map(r => r.id === updated.id ? updated : r));
    });
    return () => { socket.off('team_updated'); socket.off('new_report'); socket.off('report_updated'); };
  }, []);

  const panel = isDark ? 'bg-[#111827] border-white/10' : 'bg-white border-gray-200';
  const text = isDark ? 'text-[#F8FAFC]' : 'text-gray-900';
  const sub = isDark ? 'text-gray-400' : 'text-gray-500';

  const filtered = allTeams.filter(t => filter === 'All' || t.status === filter || t.type === filter);

  return (
    <div className="p-5 space-y-5">
      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Total Teams', value: allTeams.length.toString(), color: 'text-blue-400' },
          { label: 'Available', value: allTeams.filter(t => t.status === 'Available').length.toString(), color: 'text-green-400' },
          { label: 'On Mission', value: allTeams.filter(t => ['Assigned', 'On Route', 'Arrived'].includes(t.status)).length.toString(), color: 'text-orange-400' },
          { label: 'Zones Covered', value: '6', color: 'text-purple-400' },
        ].map(item => (
          <div key={item.label} className={`rounded-2xl border p-4 ${panel}`}>
            <div className={`font-orbitron text-2xl font-bold ${item.color}`}>{item.value}</div>
            <div className={`text-xs ${sub} font-inter mt-0.5`}>{item.label}</div>
          </div>
        ))}
      </div>

      {/* Filter */}
      <div className="flex gap-2 flex-wrap">
        {['All', 'Available', 'On Route', 'Fire Unit', 'Ambulance', 'Rescue Team', 'Police Unit'].map(f => (
          <button key={f} onClick={() => setFilter(f)}
            className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all ${filter === f ? (isDark ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30' : 'bg-blue-50 text-blue-600 border border-blue-200') : (isDark ? 'bg-white/5 text-gray-500 border border-white/10 hover:bg-white/10' : 'bg-gray-100 text-gray-500 border border-gray-200 hover:bg-gray-200')}`}>
            {f}
          </button>
        ))}
      </div>

      {/* Teams Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filtered.map(team => {
          const sc = statusConfig[team.status] || statusConfig['Available'];
          const mission = allReports.find(r => r.id === team.mission);
          return (
            <div key={team.id} className={`rounded-2xl border-2 p-5 transition-all ${panel} ${sc.border}`}>
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-xl ${sc.bg}`}>
                    {typeEmoji[team.type] || '🚒'}
                  </div>
                  <div>
                    <div className={`font-orbitron font-bold ${text}`}>{team.id}</div>
                    <div className={`text-xs ${sub}`}>{team.type}</div>
                  </div>
                </div>
                <span className={`px-2.5 py-1 rounded-full text-xs font-medium border ${sc.bg} ${sc.text} ${sc.border}`}>
                  {team.status}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 mb-4">
                <div className={`flex items-center gap-2 p-2 rounded-lg text-xs ${isDark ? 'bg-white/5' : 'bg-gray-50'}`}>
                  <MapPin className={`w-3 h-3 ${sub}`} />
                  <div>
                    <div className={sub}>Zone</div>
                    <div className={`font-medium ${text}`}>{team.zone}</div>
                  </div>
                </div>
                <div className={`flex items-center gap-2 p-2 rounded-lg text-xs ${isDark ? 'bg-white/5' : 'bg-gray-50'}`}>
                  <Fuel className={`w-3 h-3 ${sub}`} />
                  <div>
                    <div className={sub}>Fuel</div>
                    <div className={`font-orbitron font-medium ${team.fuel > 50 ? 'text-green-400' : 'text-red-400'}`}>{team.fuel}%</div>
                  </div>
                </div>
                <div className={`flex items-center gap-2 p-2 rounded-lg text-xs col-span-2 ${isDark ? 'bg-white/5' : 'bg-gray-50'}`}>
                  <Wrench className={`w-3 h-3 ${sub}`} />
                  <div>
                    <div className={sub}>Equipment</div>
                    <div className="text-green-400 font-medium">✓ {team.equipment}</div>
                  </div>
                </div>
              </div>

              {/* Fuel bar */}
              <div className="mb-3">
                <div className={`h-1.5 rounded-full overflow-hidden ${isDark ? 'bg-white/10' : 'bg-gray-200'}`}>
                  <div className="h-full rounded-full" style={{ width: `${team.fuel}%`, backgroundColor: team.fuel > 50 ? '#22C55E' : team.fuel > 25 ? '#FACC15' : '#EF4444' }} />
                </div>
              </div>

              {/* Active mission */}
              {mission && (
                <div className={`rounded-lg p-2.5 text-xs ${isDark ? 'bg-orange-500/10 border border-orange-500/20' : 'bg-orange-50 border border-orange-200'}`}>
                  <div className="flex items-center gap-1.5 text-orange-400 font-medium">
                    <Shield className="w-3 h-3" /> Active Mission
                  </div>
                  <div className={`mt-1 ${text}`}>{mission.id} — {mission.type} @ Zone {mission.zone}</div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
