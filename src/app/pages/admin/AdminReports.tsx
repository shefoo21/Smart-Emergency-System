import { useState, useEffect } from 'react';
import { Search, Filter, X, MapPin, User, Phone, Clock, FileText } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { getReports } from '../../services/api';
import { getSocket } from '../../services/socket';

const statusColors: Record<string, string> = {
  Pending: 'bg-gray-500/20 text-gray-400 border-gray-500/30',
  Assigned: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  'On Route': 'bg-purple-500/20 text-purple-400 border-purple-500/30',
  Arrived: 'bg-teal-500/20 text-teal-400 border-teal-500/30',
  Completed: 'bg-green-500/20 text-green-400 border-green-500/30',
};

const typeEmoji: Record<string, string> = {
  Fire: '🔥', Accident: '🚑', Flood: '🌊', Electrical: '⚡', 'Building Collapse': '🏢',
};

export default function AdminReports() {
  const { isDark } = useTheme();
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('All');
  const [filterType, setFilterType] = useState('All');
  const [selectedReport, setSelectedReport] = useState<any | null>(null);
  const [allReports, setAllReports] = useState<any[]>([]);

  useEffect(() => {
    getReports().then(setAllReports).catch(console.error);
  }, []);

  useEffect(() => {
    const socket = getSocket();
    socket.on('new_report', (report: any) => {
      setAllReports(prev => [report, ...prev]);
    });
    socket.on('report_updated', (updated: any) => {
      setAllReports(prev => prev.map(r => r.id === updated.id ? updated : r));
    });
    return () => { socket.off('new_report'); socket.off('report_updated'); };
  }, []);

  const panel = isDark ? 'bg-[#111827] border-white/10' : 'bg-white border-gray-200';
  const text = isDark ? 'text-[#F8FAFC]' : 'text-gray-900';
  const sub = isDark ? 'text-gray-400' : 'text-gray-500';
  const input = isDark ? 'bg-white/5 border-white/10 text-white placeholder-gray-500' : 'bg-gray-50 border-gray-200 text-gray-800 placeholder-gray-400';

  const filtered = allReports.filter(r => {
    const matchSearch = !search || r.id.includes(search) || (r.citizen || '').toLowerCase().includes(search.toLowerCase()) || (r.zone || '').toLowerCase().includes(search.toLowerCase());
    const matchStatus = filterStatus === 'All' || r.status === filterStatus;
    const matchType = filterType === 'All' || r.type === filterType;
    return matchSearch && matchStatus && matchType;
  });

  const statuses = ['All', 'Pending', 'Assigned', 'On Route', 'Arrived', 'Completed'];
  const types = ['All', 'Fire', 'Accident', 'Flood', 'Electrical', 'Building Collapse'];

  return (
    <div className="p-5 space-y-5">
      {/* Header */}
      <div className={`rounded-2xl border p-5 ${panel}`}>
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className={`absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 ${sub}`} />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search by ID, citizen, zone..."
              className={`w-full pl-10 pr-4 py-2.5 rounded-xl border text-sm font-inter outline-none ${input}`}
            />
          </div>
          <div className="flex gap-2 flex-wrap">
            <select
              value={filterStatus}
              onChange={e => setFilterStatus(e.target.value)}
              className={`px-3 py-2.5 rounded-xl border text-sm font-inter outline-none ${input}`}
            >
              {statuses.map(s => <option key={s} value={s} className={isDark ? 'bg-[#111827] text-white' : ''}>{s}</option>)}
            </select>
            <select
              value={filterType}
              onChange={e => setFilterType(e.target.value)}
              className={`px-3 py-2.5 rounded-xl border text-sm font-inter outline-none ${input}`}
            >
              {types.map(t => <option key={t} value={t} className={isDark ? 'bg-[#111827] text-white' : ''}>{t}</option>)}
            </select>
          </div>
        </div>

        {/* Stats */}
        <div className="flex gap-4 mt-4 flex-wrap">
          {['All', 'Pending', 'On Route', 'Completed'].map(s => {
            const count = s === 'All' ? allReports.length : allReports.filter(r => r.status === s).length;
            return (
              <button key={s} onClick={() => setFilterStatus(s)} className={`text-xs font-inter transition-colors ${filterStatus === s ? 'text-blue-400 font-semibold' : sub}`}>
                {s}: <span className="font-orbitron">{count}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Table */}
      <div className={`rounded-2xl border overflow-hidden ${panel}`}>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className={`border-b ${isDark ? 'border-white/10 bg-white/5' : 'border-gray-200 bg-gray-50'}`}>
                {['ID', 'Citizen', 'Type', 'Zone', 'Severity', 'Priority', 'Team', 'Status', 'Created', 'Actions'].map(h => (
                  <th key={h} className={`px-4 py-3 text-left text-xs font-medium uppercase tracking-wide ${sub} whitespace-nowrap`}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((report, i) => (
                <tr key={report.id}
                  className={`border-b cursor-pointer transition-all ${isDark ? 'border-white/5 hover:bg-white/5' : 'border-gray-100 hover:bg-gray-50'}`}
                  onClick={() => setSelectedReport(report)}
                >
                  <td className="px-4 py-3">
                    <span className="font-orbitron text-xs text-blue-400">{report.id}</span>
                  </td>
                  <td className="px-4 py-3">
                    <div className={`font-inter text-xs ${text}`}>{report.citizen}</div>
                    <div className={`font-inter text-xs ${sub}`}>{report.phone}</div>
                  </td>
                  <td className="px-4 py-3">
                    <span className="flex items-center gap-1.5 text-xs whitespace-nowrap">
                      {typeEmoji[report.type]} {report.type}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`text-xs font-inter ${sub}`}>{report.zone}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`text-xs font-medium ${report.severity === 'Critical' ? 'text-red-400' : report.severity === 'High' ? 'text-orange-400' : report.severity === 'Medium' ? 'text-yellow-400' : 'text-green-400'}`}>
                      {report.severity}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`font-orbitron text-xs ${report.priority >= 80 ? 'text-red-400' : report.priority >= 60 ? 'text-orange-400' : 'text-yellow-400'}`}>
                      {report.priority}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`text-xs font-inter ${report.team ? 'text-blue-400' : sub}`}>{report.team || '—'}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded-full text-xs border ${statusColors[report.status] || ''}`}>{report.status}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`font-orbitron text-xs ${sub}`}>{report.created}</span>
                  </td>
                  <td className="px-4 py-3">
                    <button className="text-xs text-blue-400 hover:text-blue-300 font-inter" onClick={e => { e.stopPropagation(); setSelectedReport(report); }}>
                      View →
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Report Modal */}
      {selectedReport && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={() => setSelectedReport(null)}>
          <div
            className={`w-full max-w-2xl rounded-2xl border p-6 max-h-[90vh] overflow-y-auto animate-slide-in-up ${isDark ? 'bg-[#111827] border-white/10' : 'bg-white border-gray-200'}`}
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-3">
                <span className="text-2xl">{typeEmoji[selectedReport.type]}</span>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-orbitron text-blue-400 font-bold">{selectedReport.id}</span>
                    <span className={`px-2 py-0.5 rounded-full text-xs border ${statusColors[selectedReport.status]}`}>{selectedReport.status}</span>
                  </div>
                  <div className={`text-sm ${sub}`}>{selectedReport.type} Emergency</div>
                </div>
              </div>
              <button onClick={() => setSelectedReport(null)} className={`p-2 rounded-xl ${isDark ? 'hover:bg-white/10' : 'hover:bg-gray-100'}`}>
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-5">
              {[
                { icon: User, label: 'Citizen', value: selectedReport.citizen },
                { icon: Phone, label: 'Phone', value: selectedReport.phone },
                { icon: MapPin, label: 'GPS', value: selectedReport.gps },
                { icon: Clock, label: 'Created', value: selectedReport.created },
                { icon: FileText, label: 'Team', value: selectedReport.team || 'Unassigned' },
                { icon: Clock, label: 'Arrival', value: selectedReport.arrival || 'Pending' },
              ].map(item => (
                <div key={item.label} className={`p-3 rounded-xl ${isDark ? 'bg-white/5' : 'bg-gray-50'}`}>
                  <div className={`flex items-center gap-1.5 text-xs ${sub} mb-1`}>
                    <item.icon className="w-3 h-3" /> {item.label}
                  </div>
                  <div className={`text-sm font-inter ${text}`}>{item.value}</div>
                </div>
              ))}
            </div>

            <div className={`rounded-xl p-4 mb-5 ${isDark ? 'bg-white/5' : 'bg-gray-50'}`}>
              <div className={`text-xs ${sub} mb-2`}>Description</div>
              <p className={`text-sm font-inter ${text}`}>{selectedReport.description}</p>
            </div>

            {/* Image/evidence */}
            <div className="mb-5">
              {selectedReport.image_url ? (
                <div className={`rounded-xl overflow-hidden border ${isDark ? 'border-white/10' : 'border-gray-200'}`}>
                  <img src={`http://localhost:5000${selectedReport.image_url}`} alt="Evidence" className="w-full h-auto max-h-64 object-cover" />
                </div>
              ) : (
                <div className={`rounded-xl border-2 border-dashed p-4 text-center ${isDark ? 'border-white/10' : 'border-gray-300'}`}>
                  <div className={`text-2xl mb-1`}>📷</div>
                  <div className={`text-xs ${sub}`}>Photo Evidence</div>
                  <div className={`text-xs ${sub}`}>(Not uploaded)</div>
                </div>
              )}
            </div>

            {/* Timeline */}
            <div>
              <div className={`text-xs font-medium ${sub} mb-3 uppercase tracking-wide`}>Timeline</div>
              <div className="space-y-2">
                {[
                  { step: 'Report Created', time: selectedReport.created, done: true },
                  { step: 'Priority Calculated', time: selectedReport.created, done: true },
                  { step: 'Team Assigned', time: selectedReport.team ? selectedReport.created : null, done: !!selectedReport.team },
                  { step: 'Team On Route', time: selectedReport.status === 'On Route' || selectedReport.status === 'Arrived' || selectedReport.status === 'Completed' ? '—' : null, done: ['On Route', 'Arrived', 'Completed'].includes(selectedReport.status) },
                  { step: 'Team Arrived', time: selectedReport.arrival || null, done: !!selectedReport.arrival },
                  { step: 'Mission Completed', time: selectedReport.completion || null, done: !!selectedReport.completion },
                ].map(item => (
                  <div key={item.step} className="flex items-center gap-3 text-xs">
                    <div className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${item.done ? 'bg-green-500 text-white' : (isDark ? 'bg-white/10 text-gray-500' : 'bg-gray-200 text-gray-400')}`}>
                      {item.done ? '✓' : '○'}
                    </div>
                    <span className={`flex-1 font-inter ${item.done ? text : sub}`}>{item.step}</span>
                    <span className={`font-orbitron ${sub}`}>{item.time || '—'}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}