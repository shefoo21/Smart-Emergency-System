import { useState, useEffect } from 'react';
import { Search, CheckCircle, XCircle, LayoutGrid, List } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { getHospitals } from '../../services/api';

const statusConfig: Record<string, { label: string; bg: string; text: string; border: string; dot: string }> = {
  Available: { label: '🟢 Available', bg: 'bg-green-500/15', text: 'text-green-400', border: 'border-green-500/30', dot: 'bg-green-400' },
  Busy: { label: '🟡 Busy', bg: 'bg-yellow-500/15', text: 'text-yellow-400', border: 'border-yellow-500/30', dot: 'bg-yellow-400' },
  Full: { label: '🔴 Full', bg: 'bg-red-500/15', text: 'text-red-400', border: 'border-red-500/30', dot: 'bg-red-400' },
  Critical: { label: '⚫ Critical', bg: 'bg-red-900/20', text: 'text-red-300', border: 'border-red-900/40', dot: 'bg-red-900' },
};

export default function AdminHospitals() {
  const { isDark } = useTheme();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('All');
  const [viewMode, setViewMode] = useState<'cards' | 'table'>('cards');
  const [allHospitals, setAllHospitals] = useState<any[]>([]);

  useEffect(() => {
    getHospitals().then(setAllHospitals).catch(console.error);
  }, []);

  const panel = isDark ? 'bg-[#111827] border-white/10' : 'bg-white border-gray-200';
  const text = isDark ? 'text-[#F8FAFC]' : 'text-gray-900';
  const sub = isDark ? 'text-gray-400' : 'text-gray-500';
  const input = isDark ? 'bg-white/5 border-white/10 text-white placeholder-gray-500' : 'bg-gray-50 border-gray-200 text-gray-800 placeholder-gray-400';

  const filtered = allHospitals.filter(h => {
    const matchSearch = !search || h.name.toLowerCase().includes(search.toLowerCase());
    const matchFilter = filter === 'All' || h.status === filter;
    return matchSearch && matchFilter;
  });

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
              placeholder="Search hospitals..."
              className={`w-full pl-10 pr-4 py-2.5 rounded-xl border text-sm font-inter outline-none ${input}`}
            />
          </div>
          <div className="flex gap-2">
            <select value={filter} onChange={e => setFilter(e.target.value)} className={`px-3 py-2.5 rounded-xl border text-sm font-inter outline-none ${input}`}>
              {['All', 'Available', 'Busy', 'Full', 'Critical'].map(s => <option key={s}>{s}</option>)}
            </select>
            <button onClick={() => setViewMode('cards')} className={`p-2.5 rounded-xl border transition-all ${viewMode === 'cards' ? (isDark ? 'bg-blue-500/20 border-blue-500/30 text-blue-400' : 'bg-blue-50 border-blue-200 text-blue-600') : (isDark ? 'border-white/10 text-gray-500 hover:bg-white/5' : 'border-gray-200 text-gray-400 hover:bg-gray-50')}`}>
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button onClick={() => setViewMode('table')} className={`p-2.5 rounded-xl border transition-all ${viewMode === 'table' ? (isDark ? 'bg-blue-500/20 border-blue-500/30 text-blue-400' : 'bg-blue-50 border-blue-200 text-blue-600') : (isDark ? 'border-white/10 text-gray-500 hover:bg-white/5' : 'border-gray-200 text-gray-400 hover:bg-gray-50')}`}>
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Stats bar */}
        <div className="flex gap-4 mt-3 flex-wrap text-xs font-inter">
          {['Available', 'Busy', 'Full', 'Critical'].map(s => {
            const count = allHospitals.filter(h => h.status === s).length;
            const cfg = statusConfig[s];
            return (
              <button key={s} onClick={() => setFilter(f => f === s ? 'All' : s)} className={`flex items-center gap-1.5 transition-colors ${cfg.text}`}>
                <div className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
                {s}: {count}
              </button>
            );
          })}
        </div>
      </div>

      {viewMode === 'cards' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map(h => {
            const sc = statusConfig[h.status] || statusConfig['Available'];
            return (
              <div key={h.id} className={`rounded-2xl border-2 p-5 transition-all ${panel} ${sc.border}`}
                style={{ boxShadow: isDark && h.status === 'Available' ? '0 0 15px rgba(34,197,94,0.08)' : 'none' }}>
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className={`font-poppins font-bold text-sm ${text}`}>{h.name}</h3>
                    <div className={`flex items-center gap-2 mt-1 text-xs ${sub}`}>
                      <span>📍 {h.distance}</span>
                      <span>·</span>
                      <span className="text-blue-400 font-orbitron">{h.eta}</span>
                    </div>
                  </div>
                  <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${sc.bg} ${sc.text} ${sc.border}`}>
                    <div className={`w-1.5 h-1.5 rounded-full ${sc.dot} animate-pulse`} />
                    {h.status}
                  </div>
                </div>

                {/* Capacity bar */}
                <div className="mb-4">
                  <div className="flex justify-between text-xs mb-1">
                    <span className={sub}>Hospital Capacity</span>
                    <span className={`font-orbitron ${h.capacity < 70 ? 'text-green-400' : h.capacity < 90 ? 'text-yellow-400' : 'text-red-400'}`}>{h.capacity}%</span>
                  </div>
                  <div className={`h-2 rounded-full overflow-hidden ${isDark ? 'bg-white/10' : 'bg-gray-200'}`}>
                    <div
                      className="h-full rounded-full transition-all"
                      style={{ width: `${h.capacity}%`, backgroundColor: h.capacity < 70 ? '#22C55E' : h.capacity < 90 ? '#FACC15' : '#EF4444' }}
                    />
                  </div>
                </div>

                <div className="mb-4">
                  <div className="flex justify-between text-xs mb-1">
                    <span className={sub}>ER Load</span>
                    <span className={`font-orbitron ${h.er < 70 ? 'text-green-400' : h.er < 90 ? 'text-yellow-400' : 'text-red-400'}`}>{h.er}%</span>
                  </div>
                  <div className={`h-1.5 rounded-full overflow-hidden ${isDark ? 'bg-white/10' : 'bg-gray-200'}`}>
                    <div className="h-full rounded-full" style={{ width: `${h.er}%`, backgroundColor: h.er < 70 ? '#22C55E' : h.er < 90 ? '#FACC15' : '#EF4444' }} />
                  </div>
                </div>

                {/* Details grid */}
                <div className="grid grid-cols-2 gap-2 text-xs mb-4">
                  {[
                    { label: 'ICU Beds', value: h.icu, good: h.icu > 5 },
                    { label: 'Ambulances', value: h.ambulance, good: h.ambulance > 0 },
                    { label: 'Traffic', value: h.traffic, good: h.traffic === 'Clear' },
                  ].map(item => (
                    <div key={item.label} className={`rounded-lg p-2 ${isDark ? 'bg-white/5' : 'bg-gray-50'}`}>
                      <div className={sub}>{item.label}</div>
                      <div className={`font-semibold ${typeof item.value === 'number' ? 'font-orbitron' : 'font-inter'} ${item.good ? 'text-green-400' : 'text-red-400'}`}>{item.value}</div>
                    </div>
                  ))}
                  <div className={`rounded-lg p-2 ${isDark ? 'bg-white/5' : 'bg-gray-50'}`}>
                    <div className={sub}>Ambulances</div>
                    <div className={`font-orbitron font-semibold ${h.ambulance > 0 ? 'text-green-400' : 'text-red-400'}`}>{h.ambulance}</div>
                  </div>
                </div>

                {/* Tags */}
                <div className="flex flex-wrap gap-1.5">
                  {h.trauma && <span className={`text-xs px-2 py-0.5 rounded-full ${isDark ? 'bg-blue-500/20 text-blue-300' : 'bg-blue-100 text-blue-700'}`}>Trauma Center</span>}
                  {h.burn && <span className={`text-xs px-2 py-0.5 rounded-full ${isDark ? 'bg-red-500/20 text-red-300' : 'bg-red-100 text-red-700'}`}>Burn Unit</span>}
                  {h.icu > 10 && <span className={`text-xs px-2 py-0.5 rounded-full ${isDark ? 'bg-purple-500/20 text-purple-300' : 'bg-purple-100 text-purple-700'}`}>ICU+</span>}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className={`rounded-2xl border overflow-hidden ${panel}`}>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className={`border-b ${isDark ? 'border-white/10 bg-white/5' : 'border-gray-200 bg-gray-50'}`}>
                  {['Hospital', 'Distance', 'ETA', 'Capacity', 'ER Load', 'ICU', 'Trauma', 'Burn', 'Ambul.', 'Traffic', 'Status'].map(h => (
                    <th key={h} className={`px-4 py-3 text-left text-xs font-medium uppercase tracking-wide ${sub} whitespace-nowrap`}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map(h => {
                  const sc = statusConfig[h.status] || statusConfig['Available'];
                  return (
                    <tr key={h.id} className={`border-b ${isDark ? 'border-white/5 hover:bg-white/5' : 'border-gray-100 hover:bg-gray-50'} transition-all`}>
                      <td className="px-4 py-3 font-medium font-poppins text-xs whitespace-nowrap">{h.name}</td>
                      <td className="px-4 py-3 text-xs font-inter">{h.distance}</td>
                      <td className="px-4 py-3 text-xs font-orbitron text-blue-400">{h.eta}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <div className={`w-16 h-1.5 rounded-full ${isDark ? 'bg-white/10' : 'bg-gray-200'}`}>
                            <div className="h-full rounded-full" style={{ width: `${h.capacity}%`, backgroundColor: h.capacity < 70 ? '#22C55E' : h.capacity < 90 ? '#FACC15' : '#EF4444' }} />
                          </div>
                          <span className="text-xs font-orbitron">{h.capacity}%</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-xs font-orbitron">{h.er}%</td>
                      <td className="px-4 py-3 text-xs font-orbitron">{h.icu}</td>
                      <td className="px-4 py-3">{h.trauma ? <CheckCircle className="w-4 h-4 text-green-400" /> : <XCircle className="w-4 h-4 text-red-400" />}</td>
                      <td className="px-4 py-3">{h.burn ? <CheckCircle className="w-4 h-4 text-green-400" /> : <XCircle className="w-4 h-4 text-red-400" />}</td>
                      <td className="px-4 py-3 text-xs font-orbitron">{h.ambulance}</td>
                      <td className="px-4 py-3 text-xs">{h.traffic}</td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-0.5 rounded-full text-xs border ${sc.bg} ${sc.text} ${sc.border}`}>{h.status}</span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
