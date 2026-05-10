import { useState, useEffect } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, AreaChart, Area, RadarChart, Radar,
  PolarGrid, PolarAngleAxis, PolarRadiusAxis, Legend,
} from 'recharts';
import { useTheme } from '../../context/ThemeContext';
import { getAnalytics } from '../../services/api';

export default function AdminAnalytics() {
  const { isDark } = useTheme();
  const [timeRange, setTimeRange] = useState('today');
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    getAnalytics().then(setData).catch(console.error);
  }, []);

  const panel = isDark ? 'bg-[#111827] border-white/10' : 'bg-white border-gray-200';
  const text = isDark ? 'text-[#F8FAFC]' : 'text-gray-900';
  const sub = isDark ? 'text-gray-400' : 'text-gray-500';
  const gridColor = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)';
  const axisColor = isDark ? '#6b7280' : '#9ca3af';
  const tooltipBg = isDark ? '#1f2937' : '#fff';

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (!active || !payload?.length) return null;
    return (
      <div className="rounded-xl p-3 text-xs" style={{ background: tooltipBg, border: `1px solid ${isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)'}` }}>
        <p className={`font-medium mb-1 ${text}`}>{label}</p>
        {payload.map((p: any) => <p key={p.name} style={{ color: p.color }}>{p.name}: {p.value}</p>)}
      </div>
    );
  };

  const radarData = [
    { subject: 'Response', A: 94, B: 78 },
    { subject: 'Efficiency', A: 88, B: 65 },
    { subject: 'Coverage', A: 76, B: 88 },
    { subject: 'Resources', A: 82, B: 70 },
    { subject: 'Capacity', A: 65, B: 90 },
    { subject: 'Safety', A: 91, B: 75 },
  ];

  if (!data) {
    return (
      <div className="p-5 flex items-center justify-center h-96">
        <div className={`text-sm ${sub} font-inter`}>Loading analytics...</div>
      </div>
    );
  }

  return (
    <div className="p-5 space-y-5">
      {/* Controls */}
      <div className={`rounded-2xl border p-4 flex items-center justify-between ${panel}`}>
        <h2 className={`font-poppins font-bold ${text}`}>📊 Analytics Dashboard</h2>
        <div className="flex gap-2">
          {['today', 'week', 'month'].map(r => (
            <button key={r} onClick={() => setTimeRange(r)}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium capitalize transition-all ${timeRange === r ? (isDark ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30' : 'bg-blue-50 text-blue-600 border border-blue-200') : (isDark ? 'text-gray-500 hover:bg-white/5' : 'text-gray-500 hover:bg-gray-100')}`}>
              {r}
            </button>
          ))}
        </div>
      </div>

      {/* Top KPI Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Total Incidents', value: (data.byType || []).reduce((s: number, t: any) => s + t.value, 0).toString(), trend: '+12%', color: 'text-blue-400' },
          { label: 'Avg Response', value: '9.4min', trend: '-8%', color: 'text-green-400' },
          { label: 'Team Efficiency', value: '91%', trend: '+3%', color: 'text-purple-400' },
          { label: 'Hospital Load', value: `${Math.round((data.hospitalLoad || []).reduce((s: number, h: any) => s + h.load, 0) / Math.max((data.hospitalLoad || []).length, 1))}%`, trend: '+5%', color: 'text-orange-400' },
        ].map(item => (
          <div key={item.label} className={`rounded-2xl border p-4 ${panel}`}>
            <div className={`font-orbitron text-2xl font-bold ${item.color}`}>{item.value}</div>
            <div className={`text-xs ${sub} mt-0.5`}>{item.label}</div>
            <div className={`text-xs mt-1 ${item.trend.startsWith('+') && item.label !== 'Hospital Load' ? 'text-green-400' : item.trend.startsWith('-') ? 'text-green-400' : 'text-red-400'}`}>{item.trend} vs yesterday</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Incidents by Type */}
        <div className={`rounded-2xl border p-5 ${panel}`}>
          <h3 className={`font-poppins font-semibold mb-4 ${text}`}>Incidents by Type</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={data.byType || []} margin={{ top: 0, right: 0, bottom: 0, left: -20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
              <XAxis dataKey="name" tick={{ fill: axisColor, fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: axisColor, fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                {(data.byType || []).map((entry: any, i: number) => <Cell key={i} fill={entry.color} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Incidents by Zone */}
        <div className={`rounded-2xl border p-5 ${panel}`}>
          <h3 className={`font-poppins font-semibold mb-4 ${text}`}>Incidents by Zone</h3>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={data.byZone || []} cx="50%" cy="50%" outerRadius={80} dataKey="incidents" nameKey="zone"
                label={({ zone, incidents }: any) => `${zone}: ${incidents}`} labelLine={{ stroke: axisColor }}>
                {(data.byZone || []).map((entry: any, i: number) => <Cell key={i} fill={entry.color} />)}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Response Time */}
        <div className={`rounded-2xl border p-5 ${panel}`}>
          <h3 className={`font-poppins font-semibold mb-4 ${text}`}>Average Response Time (min)</h3>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={data.responseTime || []} margin={{ top: 0, right: 0, bottom: 0, left: -20 }}>
              <defs>
                <linearGradient id="timeGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
              <XAxis dataKey="hour" tick={{ fill: axisColor, fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: axisColor, fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="time" stroke="#3B82F6" strokeWidth={2} fill="url(#timeGrad)" name="Response Time (min)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Hospital Load */}
        <div className={`rounded-2xl border p-5 ${panel}`}>
          <h3 className={`font-poppins font-semibold mb-4 ${text}`}>Hospital Capacity Load (%)</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={data.hospitalLoad || []} layout="vertical" margin={{ top: 0, right: 20, bottom: 0, left: 60 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={gridColor} horizontal={false} />
              <XAxis type="number" domain={[0, 100]} tick={{ fill: axisColor, fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis type="category" dataKey="name" tick={{ fill: axisColor, fontSize: 10 }} axisLine={false} tickLine={false} width={60} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="load" radius={[0, 6, 6, 0]} name="Load %">
                {(data.hospitalLoad || []).map((entry: any, i: number) => (
                  <Cell key={i} fill={entry.load < 70 ? '#22C55E' : entry.load < 90 ? '#FACC15' : '#EF4444'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Team Efficiency */}
        <div className={`rounded-2xl border p-5 ${panel}`}>
          <h3 className={`font-poppins font-semibold mb-4 ${text}`}>Team Performance</h3>
          <div className="space-y-3">
            {(data.teamEfficiency || []).map((team: any) => (
              <div key={team.team} className="flex items-center gap-3">
                <div className={`font-orbitron text-xs w-16 shrink-0 ${text}`}>{team.team}</div>
                <div className="flex-1">
                  <div className="flex justify-between text-xs mb-1">
                    <span className={sub}>{team.missions} missions</span>
                    <span className={text}>{team.rating}%</span>
                  </div>
                  <div className={`h-1.5 rounded-full overflow-hidden ${isDark ? 'bg-white/10' : 'bg-gray-200'}`}>
                    <div className="h-full rounded-full transition-all" style={{ width: `${team.rating}%`, backgroundColor: team.rating >= 90 ? '#22C55E' : team.rating >= 80 ? '#3B82F6' : '#FACC15' }} />
                  </div>
                </div>
                <div className={`text-xs font-orbitron w-14 text-right ${sub}`}>{team.avgTime}m avg</div>
              </div>
            ))}
          </div>
        </div>

        {/* Radar: Operations vs Benchmark */}
        <div className={`rounded-2xl border p-5 ${panel}`}>
          <h3 className={`font-poppins font-semibold mb-4 ${text}`}>Operations vs Benchmark</h3>
          <ResponsiveContainer width="100%" height={220}>
            <RadarChart data={radarData}>
              <PolarGrid stroke={gridColor} />
              <PolarAngleAxis dataKey="subject" tick={{ fill: axisColor, fontSize: 11 }} />
              <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fill: axisColor, fontSize: 9 }} />
              <Radar name="Current" dataKey="A" stroke="#3B82F6" fill="#3B82F6" fillOpacity={0.2} strokeWidth={2} />
              <Radar name="Benchmark" dataKey="B" stroke="#F97316" fill="#F97316" fillOpacity={0.1} strokeWidth={2} />
              <Legend formatter={(value) => <span style={{ color: axisColor, fontSize: '11px' }}>{value}</span>} />
              <Tooltip content={<CustomTooltip />} />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
