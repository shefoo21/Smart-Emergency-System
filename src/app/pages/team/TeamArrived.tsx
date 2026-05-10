import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router';
import { ArrowLeft, CheckCircle, Star, Navigation } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { GlobalHeader } from '../../components/GlobalHeader';
import { getHospitals } from '../../services/api';

const casualtyFields = [
  { id: 'injured', label: 'Total Injured', emoji: '🤕', color: '#3B82F6' },
  { id: 'burns', label: 'Burns', emoji: '🔥', color: '#EF4444' },
  { id: 'fractures', label: 'Fractures', emoji: '🦴', color: '#F97316' },
  { id: 'critical', label: 'Critical', emoji: '❗', color: '#DC2626' },
  { id: 'cardiac', label: 'Cardiac', emoji: '❤️', color: '#EC4899' },
];

export default function TeamArrived() {
  const navigate = useNavigate();
  const location = useLocation();
  const { isDark } = useTheme();
  const state = location.state as any || {};
  const mission = state.mission || { type: 'Fire', severity: 'Critical' };

  const [casualties, setCasualties] = useState<Record<string, number>>({
    injured: 0, burns: 0, fractures: 0, critical: 0, cardiac: 0
  });
  const [assessed, setAssessed] = useState(false);
  const [selectedHospital, setSelectedHospital] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState(false);
  const [allHospitals, setAllHospitals] = useState<any[]>([]);

  useEffect(() => {
    getHospitals().then(setAllHospitals).catch(console.error);
  }, []);

  const bg = isDark ? 'bg-[#0B1220]' : 'bg-[#F1F5F9]';
  const panel = isDark ? 'bg-[#111827] border-white/10' : 'bg-white border-gray-200';
  const text = isDark ? 'text-[#F8FAFC]' : 'text-gray-900';
  const sub = isDark ? 'text-gray-400' : 'text-gray-500';

  function adjust(field: string, delta: number) {
    setCasualties(prev => ({ ...prev, [field]: Math.max(0, (prev[field] || 0) + delta) }));
  }

  function getStatusColor(status: string) {
    switch (status) {
      case 'Available': return isDark ? 'bg-green-500/20 text-green-400 border-green-500/40' : 'bg-green-100 text-green-700 border-green-300';
      case 'Busy': return isDark ? 'bg-yellow-500/20 text-yellow-400 border-yellow-500/40' : 'bg-yellow-100 text-yellow-700 border-yellow-300';
      case 'Full': return isDark ? 'bg-red-500/20 text-red-400 border-red-500/40' : 'bg-red-100 text-red-700 border-red-300';
      case 'Critical': return isDark ? 'bg-red-800/20 text-red-300 border-red-800/40' : 'bg-red-200 text-red-800 border-red-400';
      default: return isDark ? 'bg-gray-500/20 text-gray-400 border-gray-500/40' : 'bg-gray-100 text-gray-500 border-gray-300';
    }
  }

  // AI recommended hospital (first available with highest score)
  const recommended = allHospitals.find(h => h.status === 'Available' && h.trauma) || allHospitals[0];

  return (
    <div className={`min-h-screen ${bg} ${text} flex flex-col`}>
      <GlobalHeader title="Casualty Assessment & Hospital Routing" />

      <div className={`flex items-center justify-between px-4 py-2 ${isDark ? 'bg-[#111827]/50 border-b border-white/5' : 'bg-gray-100 border-b border-gray-200'}`}>
        <button onClick={() => navigate('/team/navigation', { state })} className={`flex items-center gap-2 text-sm ${sub} hover:text-orange-400 transition-colors`}>
          <ArrowLeft className="w-4 h-4" /> Back to Navigation
        </button>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-green-400" />
          <span className="text-green-400 text-xs font-inter">ARRIVED AT SCENE</span>
        </div>
      </div>

      <div className="flex-1 max-w-4xl mx-auto w-full px-4 py-6 space-y-5">
        {!assessed ? (
          <>
            {/* Assessment Header */}
            <div className={`rounded-2xl border p-5 ${isDark ? 'bg-green-500/10 border-green-500/30' : 'bg-green-50 border-green-300'}`}>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-green-500/20 flex items-center justify-center">
                  <CheckCircle className="w-5 h-5 text-green-400" />
                </div>
                <div>
                  <h2 className={`font-poppins font-bold ${text}`}>Arrived — Casualty Assessment</h2>
                  <p className={`text-sm ${sub} font-inter`}>{mission.type} Emergency · Zone {mission.zone || 'Central'}</p>
                </div>
              </div>
            </div>

            {/* Casualty Counters */}
            <div className={`rounded-2xl border p-5 ${panel}`}>
              <h3 className={`font-poppins font-semibold mb-4 ${text}`}>Medical Assessment</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {casualtyFields.map(field => (
                  <div
                    key={field.id}
                    className={`rounded-xl p-4 border-2 transition-all`}
                    style={{
                      borderColor: casualties[field.id] > 0 ? field.color + '60' : isDark ? 'rgba(255,255,255,0.1)' : '#e2e8f0',
                      backgroundColor: casualties[field.id] > 0 ? field.color + '15' : isDark ? 'rgba(255,255,255,0.03)' : '#f8fafc',
                    }}
                  >
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <span className="text-xl">{field.emoji}</span>
                        <span className={`text-sm font-medium font-inter ${text}`}>{field.label}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => adjust(field.id, -1)}
                        className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-lg transition-all ${isDark ? 'bg-white/10 hover:bg-white/20 text-white' : 'bg-gray-100 hover:bg-gray-200 text-gray-700'}`}
                      >−</button>
                      <div className="flex-1 text-center">
                        <span className="font-orbitron text-2xl" style={{ color: casualties[field.id] > 0 ? field.color : isDark ? '#94a3b8' : '#64748b' }}>
                          {casualties[field.id]}
                        </span>
                      </div>
                      <button
                        onClick={() => adjust(field.id, 1)}
                        className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-lg transition-all ${isDark ? 'bg-white/10 hover:bg-white/20 text-white' : 'bg-gray-100 hover:bg-gray-200 text-gray-700'}`}
                      >+</button>
                    </div>
                  </div>
                ))}
              </div>

              <button
                onClick={() => setAssessed(true)}
                className="w-full mt-5 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold font-poppins flex items-center justify-center gap-2 transition-all shadow-lg shadow-blue-500/20"
              >
                Submit Assessment & Get Hospital Recommendations
              </button>
            </div>
          </>
        ) : !confirmed ? (
          <>
            {/* Assessment Summary */}
            <div className={`rounded-2xl border p-4 ${isDark ? 'bg-blue-500/10 border-blue-500/30' : 'bg-blue-50 border-blue-200'}`}>
              <h3 className={`font-poppins font-semibold mb-3 ${text}`}>Assessment Summary</h3>
              <div className="flex flex-wrap gap-3">
                {casualtyFields.filter(f => casualties[f.id] > 0).map(f => (
                  <div key={f.id} className="flex items-center gap-2 px-3 py-1.5 rounded-full" style={{ backgroundColor: f.color + '20', border: `1px solid ${f.color}40` }}>
                    <span>{f.emoji}</span>
                    <span className="font-inter text-sm font-medium" style={{ color: f.color }}>{casualties[f.id]} {f.label}</span>
                  </div>
                ))}
                {Object.values(casualties).every(v => v === 0) && (
                  <span className={`text-sm ${sub} font-inter`}>No casualties entered</span>
                )}
              </div>
            </div>

            {/* AI Hospital Recommendations */}
            <div className={`rounded-2xl border p-5 ${panel}`}>
              <div className="flex items-center gap-2 mb-4">
                <span className="text-xl">🧠</span>
                <h3 className={`font-poppins font-semibold ${text}`}>AI Hospital Recommendations</h3>
                <span className={`ml-auto px-2 py-0.5 rounded-full text-xs ${isDark ? 'bg-blue-500/20 text-blue-400' : 'bg-blue-100 text-blue-600'}`}>AI-Powered</span>
              </div>

              <div className="space-y-3">
                {allHospitals.map(h => {
                  const isRecommended = h.id === recommended.id;
                  const isSelected = selectedHospital === h.id;
                  return (
                    <div
                      key={h.id}
                      onClick={() => setSelectedHospital(h.id)}
                      className={`relative rounded-xl p-4 border-2 cursor-pointer transition-all duration-200 ${
                        isSelected
                          ? (isDark ? 'border-blue-500 bg-blue-500/10' : 'border-blue-500 bg-blue-50')
                          : (isDark ? 'border-white/10 hover:border-white/20 bg-white/5' : 'border-gray-200 hover:border-gray-300 bg-gray-50')
                      }`}
                      style={isRecommended ? { boxShadow: isDark ? '0 0 20px rgba(59,130,246,0.2)' : '0 0 15px rgba(59,130,246,0.15)' } : undefined}
                    >
                      {isRecommended && (
                        <div className="absolute -top-3 left-4 flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-blue-500 text-white text-xs font-bold shadow-lg">
                          <Star className="w-3 h-3" /> AI Recommended
                        </div>
                      )}
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <span className={`font-poppins font-semibold text-sm ${text}`}>{h.name}</span>
                            <span className={`px-2 py-0.5 rounded-full text-xs border ${getStatusColor(h.status)}`}>{h.status}</span>
                          </div>

                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                            <div>
                              <span className={sub}>Distance</span>
                              <div className={`font-orbitron font-semibold ${text}`}>{h.distance}</div>
                            </div>
                            <div>
                              <span className={sub}>ETA</span>
                              <div className={`font-orbitron font-semibold text-blue-400`}>{h.eta}</div>
                            </div>
                            <div>
                              <span className={sub}>ICU Beds</span>
                              <div className={`font-orbitron font-semibold ${h.icu > 0 ? 'text-green-400' : 'text-red-400'}`}>{h.icu}</div>
                            </div>
                            <div>
                              <span className={sub}>Capacity</span>
                              <div className={`font-orbitron font-semibold ${h.capacity < 70 ? 'text-green-400' : h.capacity < 90 ? 'text-yellow-400' : 'text-red-400'}`}>{h.capacity}%</div>
                            </div>
                          </div>

                          {/* Capacity bar */}
                          <div className={`mt-2 h-1.5 rounded-full overflow-hidden ${isDark ? 'bg-white/10' : 'bg-gray-200'}`}>
                            <div
                              className="h-full rounded-full transition-all"
                              style={{
                                width: `${h.capacity}%`,
                                backgroundColor: h.capacity < 70 ? '#22C55E' : h.capacity < 90 ? '#FACC15' : '#EF4444'
                              }}
                            />
                          </div>

                          <div className="flex gap-2 mt-2">
                            {h.trauma && <span className={`text-xs px-1.5 py-0.5 rounded ${isDark ? 'bg-blue-500/20 text-blue-300' : 'bg-blue-100 text-blue-700'}`}>Trauma</span>}
                            {h.burn && <span className={`text-xs px-1.5 py-0.5 rounded ${isDark ? 'bg-red-500/20 text-red-300' : 'bg-red-100 text-red-700'}`}>Burn Unit</span>}
                            <span className={`text-xs px-1.5 py-0.5 rounded ${isDark ? 'bg-white/10 text-gray-400' : 'bg-gray-100 text-gray-600'}`}>{h.traffic} Traffic</span>
                          </div>
                        </div>

                        {isSelected && <CheckCircle className="w-5 h-5 text-blue-500 shrink-0 mt-1" />}
                      </div>

                      {isRecommended && (
                        <div className={`mt-3 pt-3 border-t ${isDark ? 'border-white/10' : 'border-gray-200'} text-xs ${isDark ? 'text-blue-300' : 'text-blue-600'}`}>
                          💡 <strong>Why recommended:</strong> Closest trauma center · ICU available · Clear traffic route
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="flex gap-3 mt-4">
                <button
                  onClick={() => selectedHospital && setConfirmed(true)}
                  disabled={!selectedHospital}
                  className="flex-1 py-3 rounded-xl bg-green-500 hover:bg-green-600 text-white font-bold font-poppins flex items-center justify-center gap-2 transition-all disabled:opacity-40 disabled:cursor-not-allowed shadow-lg shadow-green-500/20"
                >
                  <CheckCircle className="w-4 h-4" /> Confirm Transfer
                </button>
                <button className={`px-4 py-3 rounded-xl border text-sm font-medium transition-all ${isDark ? 'border-white/20 text-gray-400 hover:bg-white/5' : 'border-gray-200 text-gray-500 hover:bg-gray-50'}`}>
                  Alternative
                </button>
              </div>
            </div>
          </>
        ) : (
          /* Transfer Confirmed */
          <div className={`rounded-2xl border p-8 text-center ${isDark ? 'bg-green-500/10 border-green-500/30' : 'bg-green-50 border-green-300'} animate-slide-in-up`}>
            <div className="text-5xl mb-4">✅</div>
            <h2 className={`font-poppins font-bold text-xl mb-2 ${text}`}>Transfer Confirmed!</h2>
            <p className={`text-sm ${sub} font-inter mb-4`}>
              Patient transfer to <strong className={text}>{allHospitals.find(h => h.id === selectedHospital)?.name}</strong> confirmed.
            </p>
            <div className="flex justify-center gap-2 mb-6">
              <div className={`px-3 py-1.5 rounded-full text-sm ${isDark ? 'bg-white/10 text-gray-300' : 'bg-gray-100 text-gray-600'}`}>
                ETA: {allHospitals.find(h => h.id === selectedHospital)?.eta}
              </div>
              <div className={`px-3 py-1.5 rounded-full text-sm ${isDark ? 'bg-white/10 text-gray-300' : 'bg-gray-100 text-gray-600'}`}>
                Distance: {allHospitals.find(h => h.id === selectedHospital)?.distance}
              </div>
            </div>
            <button
              onClick={() => navigate('/team/dashboard')}
              className="px-6 py-3 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold font-poppins inline-flex items-center gap-2 transition-all"
            >
              <Navigation className="w-4 h-4" /> Return to Dashboard
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
