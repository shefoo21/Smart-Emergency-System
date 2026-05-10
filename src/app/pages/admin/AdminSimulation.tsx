import { useState, useRef } from 'react';
import { useTheme } from '../../context/ThemeContext';
import { Zap, PlayCircle, StopCircle, AlertTriangle } from 'lucide-react';
import { createReport } from '../../services/api';

const scenarios = [
  {
    id: 'fire', emoji: '🔥', title: 'Massive Fire',
    desc: 'Large-scale industrial fire with multiple casualties and structural damage.',
    severity: 'Critical', zones: ['Madinat Nasr', 'El Mohandessin'], teams: 6, casualties: 24,
    color: 'from-red-500/20 to-orange-500/10', border: 'border-red-500/30 hover:border-red-400',
    reports: [
      { type: 'Fire', zone: 'Madinat Nasr', sev: 'Critical', lat: 30.0561, lng: 31.3397 },
      { type: 'Fire', zone: 'El Mohandessin', sev: 'Critical', lat: 30.0585, lng: 31.2001 },
      { type: 'Fire', zone: 'Madinat Nasr', sev: 'High', lat: 30.0580, lng: 31.3420 },
    ],
  },
  {
    id: 'flood', emoji: '🌊', title: 'Flash Flood',
    desc: 'Rapid flooding across Shubra and Downtown Cairo. Evacuation required.',
    severity: 'High', zones: ['Shubra', 'Downtown Cairo'], teams: 4, casualties: 12,
    color: 'from-blue-500/20 to-cyan-500/10', border: 'border-blue-500/30 hover:border-blue-400',
    reports: [
      { type: 'Flood', zone: 'Shubra', sev: 'High', lat: 30.1098, lng: 31.2449 },
      { type: 'Flood', zone: 'Downtown Cairo', sev: 'High', lat: 30.0444, lng: 31.2357 },
    ],
  },
  {
    id: 'earthquake', emoji: '🌍', title: 'Earthquake',
    desc: 'Magnitude 6.2 seismic event. Multiple building collapses reported.',
    severity: 'Critical', zones: ['El Zamalek', 'El Dokki', 'El Maadi'], teams: 8, casualties: 45,
    color: 'from-orange-500/20 to-yellow-500/10', border: 'border-orange-500/30 hover:border-orange-400',
    reports: [
      { type: 'Building Collapse', zone: 'El Zamalek', sev: 'Critical', lat: 30.0655, lng: 31.2243 },
      { type: 'Building Collapse', zone: 'El Dokki', sev: 'Critical', lat: 30.0626, lng: 31.2089 },
      { type: 'Building Collapse', zone: 'El Maadi', sev: 'High', lat: 29.9602, lng: 31.2569 },
    ],
  },
  {
    id: 'accident', emoji: '🚗', title: 'Multi-Car Accident',
    desc: 'Highway pile-up involving 12+ vehicles. Multiple injuries reported.',
    severity: 'High', zones: ['El Tagammu'], teams: 3, casualties: 18,
    color: 'from-yellow-500/20 to-amber-500/10', border: 'border-yellow-500/30 hover:border-yellow-400',
    reports: [
      { type: 'Accident', zone: 'El Tagammu', sev: 'Critical', lat: 30.0225, lng: 31.4815 },
      { type: 'Accident', zone: 'El Tagammu', sev: 'High', lat: 30.0210, lng: 31.4800 },
    ],
  },
  {
    id: 'multi', emoji: '⚠️', title: 'Multi-Incident Crisis',
    desc: 'Simultaneous incidents across all Cairo zones. Maximum emergency response.',
    severity: 'Critical', zones: ['All Zones'], teams: 12, casualties: 78,
    color: 'from-purple-500/20 to-red-500/10', border: 'border-purple-500/30 hover:border-purple-400',
    reports: [
      { type: 'Fire', zone: 'Madinat Nasr', sev: 'Critical', lat: 30.0561, lng: 31.3397 },
      { type: 'Flood', zone: 'Shubra', sev: 'High', lat: 30.1098, lng: 31.2449 },
      { type: 'Building Collapse', zone: 'El Dokki', sev: 'Critical', lat: 30.0626, lng: 31.2089 },
      { type: 'Accident', zone: 'El Tagammu', sev: 'High', lat: 30.0225, lng: 31.4815 },
      { type: 'Electrical', zone: 'El Maadi', sev: 'Medium', lat: 29.9602, lng: 31.2569 },
    ],
  },
];

export default function AdminSimulation() {
  const { isDark } = useTheme();
  const [activeScenario, setActiveScenario] = useState<string | null>(null);
  const [running, setRunning] = useState(false);
  const [events, setEvents] = useState<{ time: string; msg: string }[]>([]);
  const [progress, setProgress] = useState(0);
  const intervalRef = useRef<any>(null);

  const panel = isDark ? 'bg-[#111827] border-white/10' : 'bg-white border-gray-200';
  const text = isDark ? 'text-[#F8FAFC]' : 'text-gray-900';
  const sub = isDark ? 'text-gray-400' : 'text-gray-500';

  async function startSimulation(scenarioId: string) {
    const scenario = scenarios.find(s => s.id === scenarioId);
    if (!scenario) return;

    setActiveScenario(scenarioId);
    setRunning(true);
    setEvents([]);
    setProgress(0);

    const steps = scenario.reports;
    let i = 0;

    const simEvents = [
      `${scenario.emoji} ${scenario.title} scenario initiated`,
      ...steps.map((r, idx) => `Inserting report: ${r.type} emergency in ${r.zone}`),
      `AI: Recommend deploying ${scenario.teams} teams`,
      `Dispatch system notified — broadcasting alerts`,
      `Hospitals in affected zones on standby`,
      `✅ Simulation complete — ${steps.length} reports injected`,
    ];

    const totalSteps = simEvents.length;

    intervalRef.current = setInterval(async () => {
      if (i >= totalSteps) {
        clearInterval(intervalRef.current);
        setRunning(false);
        return;
      }

      const now = new Date().toLocaleTimeString('en-US', { hour12: false });
      setEvents(prev => [{ time: now, msg: simEvents[i] }, ...prev]);
      setProgress(Math.round(((i + 1) / totalSteps) * 100));

      // Actually insert reports into DB (offset by 1 for the init message)
      const reportIdx = i - 1;
      if (reportIdx >= 0 && reportIdx < steps.length) {
        const r = steps[reportIdx];
        try {
          await createReport({
            citizen_name: `SIM — ${scenario.title}`,
            phone: '',
            emergency_type: r.type,
            zone: r.zone,
            gps_location: `${r.lat}°N, ${r.lng}°E`,
            severity: r.sev,
            priority_score: r.sev === 'Critical' ? Math.floor(Math.random() * 10 + 90) : Math.floor(Math.random() * 20 + 65),
            description: `[SIMULATION] ${scenario.title} — ${r.type} in ${r.zone}`,
            lat: r.lat,
            lng: r.lng,
          });
        } catch (err) {
          console.error('Simulation report insert failed:', err);
        }
      }

      i++;
    }, 1200);
  }

  function stopSimulation() {
    if (intervalRef.current) clearInterval(intervalRef.current);
    setRunning(false);
    setActiveScenario(null);
    setEvents([]);
    setProgress(0);
  }

  const active = scenarios.find(s => s.id === activeScenario);

  return (
    <div className="p-5 space-y-5">
      {/* Header */}
      <div className={`rounded-2xl border p-5 ${panel}`}>
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div>
            <h2 className={`font-poppins font-bold text-lg ${text}`}>⚡ Simulation Center</h2>
            <p className={`text-sm ${sub} font-inter mt-1`}>Launch tactical disaster simulations — reports are inserted into the real database</p>
          </div>
          {running && (
            <button onClick={stopSimulation} className="flex items-center gap-2 px-4 py-2 rounded-xl bg-red-500/20 border border-red-500/30 text-red-400 font-medium text-sm hover:bg-red-500/30 transition-all">
              <StopCircle className="w-4 h-4" /> Stop Simulation
            </button>
          )}
        </div>

        {!running && !activeScenario && (
          <div className="mt-5 text-center py-6">
            <div className="w-20 h-20 rounded-2xl bg-red-500/20 border border-red-500/30 flex items-center justify-center mx-auto mb-4 animate-pulse">
              <Zap className="w-10 h-10 text-red-400" />
            </div>
            <h3 className={`font-poppins font-bold text-xl mb-2 ${text}`}>🚨 START DISASTER SIMULATION</h3>
            <p className={`text-sm ${sub} mb-4`}>Select a scenario below to begin — reports will appear in ALL dashboards in real time</p>
          </div>
        )}
      </div>

      {/* Scenario Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
        {scenarios.map(scenario => {
          const isActive = activeScenario === scenario.id;
          return (
            <button
              key={scenario.id}
              onClick={() => !running && startSimulation(scenario.id)}
              disabled={running && activeScenario !== scenario.id}
              className={`relative rounded-2xl p-5 border-2 text-left transition-all duration-300 ${isDark ? `bg-gradient-to-br ${scenario.color}` : `bg-gradient-to-br ${scenario.color}`} ${scenario.border} ${isActive ? 'scale-105' : 'hover:scale-103'} ${running && !isActive ? 'opacity-40 cursor-not-allowed' : ''}`}
              style={isActive ? { boxShadow: isDark ? '0 0 25px rgba(239,68,68,0.3)' : '0 0 20px rgba(239,68,68,0.2)' } : undefined}
            >
              {isActive && running && (
                <div className="absolute top-2 right-2 w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse" />
              )}
              <div className="text-3xl mb-3">{scenario.emoji}</div>
              <div className={`font-poppins font-bold text-sm mb-1 ${text}`}>{scenario.title}</div>
              <div className={`text-xs ${sub} font-inter mb-3`}>{scenario.desc}</div>
              <div className="space-y-1 text-xs">
                <div className="flex justify-between">
                  <span className={sub}>Severity</span>
                  <span className={scenario.severity === 'Critical' ? 'text-red-400' : 'text-orange-400'}>{scenario.severity}</span>
                </div>
                <div className="flex justify-between">
                  <span className={sub}>Reports</span>
                  <span className={`font-orbitron ${text}`}>{scenario.reports.length}</span>
                </div>
                <div className="flex justify-between">
                  <span className={sub}>Est. Casualties</span>
                  <span className={`font-orbitron text-red-400`}>{scenario.casualties}</span>
                </div>
              </div>
              {!running && (
                <div className="mt-3 flex items-center gap-1.5 text-xs text-blue-400">
                  <PlayCircle className="w-3.5 h-3.5" /> Launch
                </div>
              )}
            </button>
          );
        })}
      </div>

      {/* Simulation Running */}
      {(running || events.length > 0) && active && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className={`rounded-2xl border p-5 ${isDark ? 'bg-red-500/10 border-red-500/30' : 'bg-red-50 border-red-200'}`}>
            <div className="flex items-center gap-3 mb-4">
              <AlertTriangle className={`w-5 h-5 ${running ? 'text-red-400 animate-pulse' : 'text-green-400'}`} />
              <h3 className={`font-poppins font-bold ${text}`}>
                {running ? '🔴 SIMULATION RUNNING' : '✅ SIMULATION COMPLETE'}
              </h3>
            </div>
            <div className={`text-xl mb-3`}>{active.emoji} {active.title}</div>
            <div className="grid grid-cols-2 gap-3 mb-4">
              {[
                { label: 'Severity', value: active.severity },
                { label: 'Zones', value: active.zones.join(', ') },
                { label: 'Reports Injected', value: active.reports.length.toString() },
                { label: 'Casualties', value: active.casualties.toString() },
              ].map(item => (
                <div key={item.label} className={`rounded-xl p-3 ${isDark ? 'bg-black/30' : 'bg-white/60'}`}>
                  <div className={`text-xs ${sub}`}>{item.label}</div>
                  <div className={`text-sm font-semibold font-inter ${text}`}>{item.value}</div>
                </div>
              ))}
            </div>
            {running && (
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className={sub}>Simulation Progress</span>
                  <span className="text-red-400 font-orbitron">{progress}%</span>
                </div>
                <div className={`h-2 rounded-full overflow-hidden ${isDark ? 'bg-black/30' : 'bg-red-200'}`}>
                  <div className="h-full bg-red-500 rounded-full transition-all duration-1000" style={{ width: `${progress}%` }} />
                </div>
              </div>
            )}
          </div>

          <div className={`rounded-2xl border p-5 ${panel}`}>
            <div className="flex items-center gap-2 mb-4">
              <div className={`w-2 h-2 rounded-full ${running ? 'bg-red-500 animate-pulse' : 'bg-green-400'}`} />
              <h3 className={`font-poppins font-semibold ${text}`}>Simulation Event Feed</h3>
            </div>
            <div className="space-y-2 max-h-64 overflow-y-auto scrollbar-thin">
              {events.length === 0 ? (
                <div className={`text-center py-8 text-sm ${sub}`}>Starting simulation...</div>
              ) : events.map((e, i) => (
                <div key={i} className={`flex gap-3 p-2 rounded-lg text-xs animate-slide-in-up ${isDark ? 'bg-white/5' : 'bg-gray-50'}`}>
                  <span className={`font-orbitron shrink-0 ${sub}`}>{e.time}</span>
                  <span className={`font-inter ${text}`}>{e.msg}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}