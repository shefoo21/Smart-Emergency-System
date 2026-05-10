import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router';
import { ArrowLeft, Phone, MapPin, Clock, CheckCircle, Circle, Truck, AlertCircle } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { GlobalHeader } from '../../components/GlobalHeader';
import { safetyInstructions } from '../../data/constants';

const statusSteps = [
  { key: 'received', label: 'Report Received', labelAr: 'تم استلام التقرير', icon: '✅' },
  { key: 'calculated', label: 'Priority Calculated', labelAr: 'تم حساب الأولوية', icon: '🧠' },
  { key: 'assigned', label: 'Team Assigned', labelAr: 'تم تعيين الفريق', icon: '👥' },
  { key: 'onway', label: 'Team On The Way', labelAr: 'الفريق في الطريق', icon: '🚑' },
  { key: 'arrived', label: 'Team Arrived', labelAr: 'وصل الفريق', icon: '📍' },
  { key: 'completed', label: 'Mission Completed', labelAr: 'اكتملت المهمة', icon: '🏁' },
];

export default function CitizenTracking() {
  const navigate = useNavigate();
  const location = useLocation();
  const { isDark } = useTheme();
  const state = location.state as any || {};

  const [currentStep, setCurrentStep] = useState(0);
  const [eta, setEta] = useState(847); // seconds
  const [language] = useState<'en' | 'ar'>('en');

  const incidentType = state.type || 'fire';
  const reportId = `RPT-${Math.floor(Math.random() * 900 + 100)}`;
  const priorityScore = Math.floor(Math.random() * 30 + 65);
  const assignedTeam = incidentType === 'fire' ? 'FIRE-01' : incidentType === 'accident' ? 'AMB-03' : incidentType === 'flood' ? 'RESCUE-02' : 'UNIT-05';

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentStep(prev => (prev < statusSteps.length - 1 ? prev + 1 : prev));
    }, 4000);
    const etaInterval = setInterval(() => {
      setEta(prev => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => { clearInterval(interval); clearInterval(etaInterval); };
  }, []);

  const etaMin = Math.floor(eta / 60);
  const etaSec = eta % 60;

  const bg = isDark ? 'bg-[#0B1220]' : 'bg-[#F1F5F9]';
  const panel = isDark ? 'bg-[#111827] border-white/10' : 'bg-white border-gray-200';
  const text = isDark ? 'text-[#F8FAFC]' : 'text-gray-900';
  const sub = isDark ? 'text-gray-400' : 'text-gray-500';

  const severityColors: Record<string, string> = { fire: 'text-red-400', accident: 'text-orange-400', flood: 'text-blue-400', electrical: 'text-yellow-400', collapse: 'text-purple-400' };
  const typeEmojis: Record<string, string> = { fire: '🔥', accident: '🚑', flood: '🌊', electrical: '⚡', collapse: '🏢' };

  return (
    <div className={`min-h-screen ${bg} ${text} flex flex-col`}>
      <GlobalHeader title="Live Report Tracking" compact />

      <div className={`flex items-center justify-between px-4 py-2 ${isDark ? 'bg-[#111827]/50 border-b border-white/5' : 'bg-gray-100 border-b border-gray-200'}`}>
        <button onClick={() => navigate('/citizen')} className={`flex items-center gap-2 text-sm ${sub} hover:text-blue-400 transition-colors`}>
          <ArrowLeft className="w-4 h-4" /> New Report
        </button>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
          <span className="text-green-400 text-xs font-inter">Live Tracking Active</span>
        </div>
      </div>

      <div className="flex-1 max-w-3xl mx-auto w-full px-4 py-6 space-y-5">
        {/* Report Card */}
        <div className={`rounded-2xl border p-5 ${panel}`}>
          <div className="flex items-start justify-between mb-5">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className={`font-orbitron text-lg ${severityColors[incidentType] || 'text-blue-400'}`}>{reportId}</span>
                <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${isDark ? 'bg-green-500/20 text-green-400' : 'bg-green-100 text-green-700'}`}>Active</span>
              </div>
              <div className={`flex items-center gap-2 text-sm ${sub}`}>
                <span>{typeEmojis[incidentType]}</span>
                <span className="font-inter capitalize">{state.type || incidentType} Emergency</span>
              </div>
            </div>
            <div className="text-right">
              <div className={`text-xs ${sub} mb-1`}>Priority Score</div>
              <div className={`font-orbitron text-2xl ${priorityScore >= 80 ? 'text-red-400' : priorityScore >= 60 ? 'text-orange-400' : 'text-yellow-400'}`}>
                {priorityScore}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: 'Assigned Team', value: assignedTeam, icon: '👥' },
              { label: 'ETA', value: `${etaMin}m ${etaSec.toString().padStart(2, '0')}s`, icon: '⏱️', isEta: true },
              { label: 'Report ID', value: reportId, icon: '📋' },
              { label: 'Status', value: statusSteps[currentStep].label, icon: '📊' },
            ].map(item => (
              <div key={item.label} className={`rounded-xl p-3 ${isDark ? 'bg-white/5' : 'bg-gray-50'}`}>
                <div className={`text-xs ${sub} mb-1`}>{item.icon} {item.label}</div>
                <div className={`text-sm font-semibold font-inter ${item.isEta ? 'font-orbitron text-blue-400' : text}`}>{item.value}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Live Status Timeline */}
        <div className={`rounded-2xl border p-5 ${panel}`}>
          <h2 className={`font-poppins font-semibold mb-5 ${text}`}>Live Status Timeline</h2>
          <div className="relative">
            {statusSteps.map((step, i) => {
              const isDone = i < currentStep;
              const isActive = i === currentStep;
              return (
                <div key={step.key} className="flex gap-4 pb-5 last:pb-0">
                  {/* Line */}
                  <div className="flex flex-col items-center">
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center text-sm transition-all duration-500 ${
                        isDone ? 'bg-green-500 text-white' : isActive ? 'bg-blue-500 text-white animate-pulse' : (isDark ? 'bg-white/10 text-gray-500' : 'bg-gray-200 text-gray-400')
                      }`}
                    >
                      {isDone ? '✓' : isActive ? step.icon : i + 1}
                    </div>
                    {i < statusSteps.length - 1 && (
                      <div className={`w-0.5 flex-1 mt-1 min-h-4 transition-all duration-500 ${isDone ? 'bg-green-500' : (isDark ? 'bg-white/10' : 'bg-gray-200')}`} />
                    )}
                  </div>
                  <div className="flex-1 pt-1">
                    <div className={`font-inter text-sm font-medium transition-colors duration-300 ${isDone ? 'text-green-400' : isActive ? text : sub}`}>
                      {step.label}
                    </div>
                    <div className={`font-inter text-xs ${sub} mt-0.5`} dir="rtl">{step.labelAr}</div>
                    {isActive && (
                      <div className="flex items-center gap-1.5 mt-2 text-blue-400 text-xs animate-pulse">
                        <Clock className="w-3 h-3" /> In progress...
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Safety Instructions */}
        <div className={`rounded-2xl border p-5 ${isDark ? 'bg-amber-500/10 border-amber-500/30' : 'bg-amber-50 border-amber-300'}`}>
          <h3 className={`font-poppins font-semibold mb-4 ${isDark ? 'text-amber-300' : 'text-amber-700'}`}>
            ⚠️ Safety Instructions / تعليمات السلامة
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <p className={`text-xs font-medium mb-2 ${sub} uppercase tracking-wide`}>English</p>
              <ul className="space-y-2">
                {(safetyInstructions[incidentType]?.en || []).map((ins, i) => (
                  <li key={i} className={`text-sm font-inter flex items-start gap-2 ${isDark ? 'text-amber-200' : 'text-amber-800'}`}>
                    <span className="text-amber-400 shrink-0">•</span>{ins}
                  </li>
                ))}
              </ul>
            </div>
            <div dir="rtl">
              <p className={`text-xs font-medium mb-2 ${sub} uppercase tracking-wide`}>العربية</p>
              <ul className="space-y-2">
                {(safetyInstructions[incidentType]?.ar || []).map((ins, i) => (
                  <li key={i} className={`text-sm font-inter flex items-start gap-2 ${isDark ? 'text-amber-200' : 'text-amber-800'}`}>
                    <span className="text-amber-400 shrink-0">•</span>{ins}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Contact */}
        <div className={`rounded-2xl border p-4 flex items-center justify-between ${panel}`}>
          <div className={`text-sm font-inter ${sub}`}>Need immediate help?</div>
          <a href="tel:911" className="flex items-center gap-2 px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-xl text-sm font-semibold transition-all">
            <Phone className="w-4 h-4" /> Call 911
          </a>
        </div>
      </div>
    </div>
  );
}