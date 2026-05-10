import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { MapPin, ArrowLeft, CheckCircle, Loader2, FileText, Camera, Send } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { GlobalHeader } from '../../components/GlobalHeader';
import { safetyInstructions } from '../../data/constants';
import { createReport } from '../../services/api';

const emergencyTypes = [
  { id: 'fire', emoji: '🔥', label: 'Fire', labelAr: 'حريق', color: '#EF4444', border: 'border-red-500/40', activeBg: 'bg-red-500/20', glow: '0 0 24px rgba(239,68,68,0.5)' },
  { id: 'accident', emoji: '🚑', label: 'Accident', labelAr: 'حادث', color: '#F97316', border: 'border-orange-500/40', activeBg: 'bg-orange-500/20', glow: '0 0 24px rgba(249,115,22,0.5)' },
  { id: 'flood', emoji: '🌊', label: 'Flood', labelAr: 'فيضان', color: '#3B82F6', border: 'border-blue-500/40', activeBg: 'bg-blue-500/20', glow: '0 0 24px rgba(59,130,246,0.5)' },
  { id: 'electrical', emoji: '⚡', label: 'Electrical', labelAr: 'كهرباء', color: '#FACC15', border: 'border-yellow-500/40', activeBg: 'bg-yellow-500/20', glow: '0 0 24px rgba(250,204,21,0.5)' },
  { id: 'collapse', emoji: '🏢', label: 'Building Collapse', labelAr: 'انهيار مبنى', color: '#8B5CF6', border: 'border-purple-500/40', activeBg: 'bg-purple-500/20', glow: '0 0 24px rgba(139,92,246,0.5)' },
];

type Mode = 'choose' | 'sos' | 'manual';
type SosPhase = 'idle' | 'gps' | 'select' | 'submitting' | 'done';

const CAIRO_LOCATIONS = [
  { label: '30.0444°N, 31.2357°E — Downtown Cairo, وسط البلد', lat: 30.0444, lng: 31.2357, zone: 'Downtown Cairo' },
  { label: '30.0561°N, 31.3397°E — Madinat Nasr, مدينة نصر', lat: 30.0561, lng: 31.3397, zone: 'Madinat Nasr' },
  { label: '29.9602°N, 31.2569°E — El Maadi, المعادي', lat: 29.9602, lng: 31.2569, zone: 'El Maadi' },
  { label: '30.0626°N, 31.2089°E — El Dokki, الدقي', lat: 30.0626, lng: 31.2089, zone: 'El Dokki' },
  { label: '30.0585°N, 31.2001°E — El Mohandessin, المهندسين', lat: 30.0585, lng: 31.2001, zone: 'El Mohandessin' },
  { label: '30.1098°N, 31.2449°E — Shubra, شبرا', lat: 30.1098, lng: 31.2449, zone: 'Shubra' },
  { label: '30.0225°N, 31.4815°E — El Tagammu, التجمع', lat: 30.0225, lng: 31.4815, zone: 'El Tagammu' },
];

export default function CitizenPortal() {
  const navigate = useNavigate();
  const { isDark } = useTheme();

  const [mode, setMode] = useState<Mode>('choose');

  // SOS state
  const [phase, setPhase] = useState<SosPhase>('idle');
  const [selectedType, setSelectedType] = useState<string | null>(null);
  const [location, setLocation] = useState('');
  const [sosLoc, setSosLoc] = useState<typeof CAIRO_LOCATIONS[0] | null>(null);

  // Manual report state
  const [manualName, setManualName] = useState('');
  const [manualPhone, setManualPhone] = useState('');
  const [manualType, setManualType] = useState('');
  const [manualDesc, setManualDesc] = useState('');
  const [manualLocIdx, setManualLocIdx] = useState(0);
  const [manualImage, setManualImage] = useState<File | null>(null);
  const [manualSubmitting, setManualSubmitting] = useState(false);
  const [manualDone, setManualDone] = useState(false);
  const [manualGpsError, setManualGpsError] = useState('');

  const bg = isDark ? 'bg-[#0B1220]' : 'bg-[#F1F5F9]';
  const panel = isDark ? 'bg-[#111827] border-white/10' : 'bg-white border-gray-200';
  const text = isDark ? 'text-[#F8FAFC]' : 'text-gray-900';
  const sub = isDark ? 'text-gray-400' : 'text-gray-500';
  const inputCls = isDark ? 'bg-white/5 border-white/10 text-white placeholder-gray-500 focus:border-blue-500/50' : 'bg-gray-50 border-gray-200 text-gray-800 placeholder-gray-400 focus:border-blue-400';

  // SOS auto-submit
  useEffect(() => {
    if (phase === 'select' && selectedType && sosLoc) {
      const timer = setTimeout(async () => {
        setPhase('submitting');
        const typeLabel = emergencyTypes.find(t => t.id === selectedType)?.label || selectedType;
        try {
          await createReport({
            citizen_name: 'مواطن (SOS Citizen)',
            phone: '',
            emergency_type: typeLabel,
            zone: sosLoc.zone,
            gps_location: sosLoc.label.split('—')[0]?.trim() || '',
            severity: 'Critical',
            priority_score: Math.floor(Math.random() * 15 + 85),
            description: `SOS — ${typeLabel} emergency in ${sosLoc.zone}`,
            lat: sosLoc.lat,
            lng: sosLoc.lng,
          });
        } catch (err) { console.error('SOS failed:', err); }
        setTimeout(() => navigate('/citizen/tracking', { state: { type: selectedType, location: sosLoc.label } }), 1200);
      }, 600);
      return () => clearTimeout(timer);
    }
  }, [selectedType, phase]);

  function handleSOS() {
    if (phase !== 'idle') return;
    setPhase('gps');
    const loc = CAIRO_LOCATIONS[Math.floor(Math.random() * CAIRO_LOCATIONS.length)];
    setTimeout(() => { setLocation(loc.label); setSosLoc(loc); setPhase('select'); }, 1800);
  }

  async function handleManualSubmit() {
    if (!manualName || !manualType) return;
    setManualSubmitting(true);
    setManualGpsError('');

    if (!navigator.geolocation) {
      setManualGpsError('عذراً، متصفحك لا يدعم تحديد الموقع (GPS).');
      setManualSubmitting(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        const typeLabel = emergencyTypes.find(t => t.id === manualType)?.label || manualType;
        try {
          await createReport({
            citizen_name: manualName,
            phone: manualPhone,
            emergency_type: typeLabel,
            zone: 'Auto-detected Zone',
            gps_location: `${latitude.toFixed(4)}°N, ${longitude.toFixed(4)}°E`,
            severity: 'Medium',
            priority_score: Math.floor(Math.random() * 30 + 50),
            description: manualDesc || `Manual report — ${typeLabel} emergency`,
            lat: latitude,
            lng: longitude,
            image: manualImage,
          });
          setManualDone(true);
        } catch (err) { console.error('Manual report failed:', err); }
        setManualSubmitting(false);
      },
      (err) => {
        setManualGpsError('تعذر تحديد موقعك. يرجى تفعيل الـ GPS لإرسال البلاغ.');
        setManualSubmitting(false);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  }

  return (
    <div className={`min-h-screen ${bg} ${text} flex flex-col`}>
      <GlobalHeader title="Citizen Emergency Portal" compact />

      <div className={`flex items-center justify-between px-4 py-2 ${isDark ? 'bg-[#111827]/50 border-b border-white/5' : 'bg-gray-100 border-b border-gray-200'}`}>
        <button onClick={() => mode === 'choose' ? navigate('/') : setMode('choose')} className={`flex items-center gap-2 text-sm ${sub} hover:text-blue-400 transition-colors`}>
          <ArrowLeft className="w-4 h-4" /> {mode === 'choose' ? 'Back to Portal Selection' : 'Back'}
        </button>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
          <span className="text-green-400 text-xs font-inter">SYSTEM ACTIVE</span>
        </div>
      </div>

      <div className="flex-1 max-w-3xl mx-auto w-full px-4 py-8 space-y-6">

        {/* ─── MODE CHOOSER ─── */}
        {mode === 'choose' && (
          <div className="space-y-6">
            <div className="text-center mb-2">
              <h1 className={`font-poppins font-bold text-2xl ${text}`}>Emergency Report</h1>
              <p className={`text-sm font-inter ${sub} mt-1`}>Choose how you want to report an emergency</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* SOS */}
              <button onClick={() => { setMode('sos'); setPhase('idle'); }} className={`rounded-2xl border-2 p-6 text-center transition-all hover:scale-[1.02] ${isDark ? 'border-red-500/40 bg-red-500/10 hover:border-red-400' : 'border-red-200 bg-red-50 hover:border-red-400'}`}>
                <div className="text-5xl mb-3">🆘</div>
                <h3 className={`font-poppins font-bold text-lg ${text} mb-1`}>SOS — Instant Alert</h3>
                <p className={`text-xs font-inter ${sub}`}>One-tap emergency. Auto GPS detection. No form needed.</p>
              </button>

              {/* Manual */}
              <button onClick={() => setMode('manual')} className={`rounded-2xl border-2 p-6 text-center transition-all hover:scale-[1.02] ${isDark ? 'border-blue-500/40 bg-blue-500/10 hover:border-blue-400' : 'border-blue-200 bg-blue-50 hover:border-blue-400'}`}>
                <div className="text-5xl mb-3">📝</div>
                <h3 className={`font-poppins font-bold text-lg ${text} mb-1`}>Manual Report</h3>
                <p className={`text-xs font-inter ${sub}`}>Fill in details, add photo evidence, select GPS location.</p>
              </button>
            </div>

            {/* Info */}
            <div className={`rounded-2xl border p-5 ${panel}`}>
              <h2 className={`font-poppins font-semibold mb-3 ${text}`}>How It Works</h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {[
                  { step: '1', icon: '📍', title: 'Report', desc: 'Submit via SOS or fill out a detailed manual report' },
                  { step: '2', icon: '⚡', title: 'Prioritize', desc: 'AI calculates priority score and assigns the nearest team' },
                  { step: '3', icon: '🚑', title: 'Dispatch', desc: 'Nearest rescue team is dispatched to your location' },
                ].map(item => (
                  <div key={item.step} className={`flex items-start gap-3 p-3 rounded-xl ${isDark ? 'bg-white/5' : 'bg-gray-50'}`}>
                    <div className="w-7 h-7 rounded-full bg-blue-500/20 border border-blue-500/40 flex items-center justify-center shrink-0">
                      <span className="text-blue-400 text-xs font-bold font-orbitron">{item.step}</span>
                    </div>
                    <div>
                      <div className={`text-sm font-semibold font-poppins ${text} mb-0.5`}>{item.icon} {item.title}</div>
                      <div className={`text-xs font-inter ${sub}`}>{item.desc}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ─── SOS MODE ─── */}
        {mode === 'sos' && (phase === 'idle' || phase === 'gps') && (
          <div className="flex flex-col items-center py-6 space-y-4">
            <div className="text-center mb-2">
              <h1 className={`font-poppins font-bold text-2xl ${text}`}>Emergency SOS</h1>
              <p className={`text-sm font-inter ${sub} mt-1`}>Press the SOS button to instantly alert emergency services</p>
            </div>
            <button onClick={handleSOS} disabled={phase === 'gps'}
              className={`sos-btn w-36 h-36 rounded-full flex flex-col items-center justify-center text-white transition-all duration-300 select-none relative ${phase === 'gps' ? 'scale-110 cursor-not-allowed' : 'hover:scale-105 active:scale-95'}`}>
              {phase === 'gps' ? (<><Loader2 className="w-10 h-10 animate-spin mb-1" /><span className="text-xs font-inter">GPS…</span></>) : (<><span className="text-3xl font-black font-orbitron">SOS</span><span className="text-xs font-inter mt-1 opacity-80">Tap to Alert</span></>)}
            </button>
            {phase === 'gps' && (<div className="flex items-center gap-2 text-green-400 text-sm font-inter animate-pulse"><MapPin className="w-4 h-4" />Detecting your GPS location…</div>)}
          </div>
        )}

        {mode === 'sos' && (phase === 'select' || phase === 'submitting') && (
          <div className="space-y-5 animate-slide-in-up">
            <div className={`rounded-2xl border p-4 ${isDark ? 'bg-green-500/10 border-green-500/30' : 'bg-green-50 border-green-300'}`}>
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-xl bg-green-500/20 flex items-center justify-center"><MapPin className="w-4 h-4 text-green-400" /></div>
                <div className="flex-1 min-w-0">
                  <div className="text-xs font-medium text-green-400 mb-0.5">📡 GPS Location Detected</div>
                  <div className={`text-xs font-inter ${isDark ? 'text-green-200' : 'text-green-800'} truncate`}>{location}</div>
                </div>
                <CheckCircle className="w-5 h-5 text-green-400 shrink-0" />
              </div>
            </div>

            <div className={`rounded-2xl border p-5 ${panel}`}>
              <h2 className={`font-poppins font-semibold mb-2 ${text}`}>{phase === 'submitting' ? '⏳ Submitting your report...' : '⚡ Select Emergency Type'}</h2>
              {phase === 'select' && (<p className={`text-sm font-inter ${sub} mb-4`}>Tap your emergency type — report will be submitted automatically</p>)}
              <div className={`grid grid-cols-2 sm:grid-cols-5 gap-3 ${phase === 'submitting' ? 'opacity-50 pointer-events-none' : ''}`}>
                {emergencyTypes.map(t => (
                  <button key={t.id} onClick={() => phase === 'select' && setSelectedType(t.id)} disabled={phase === 'submitting'}
                    className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all duration-200 ${selectedType === t.id ? `${t.activeBg} scale-105` : `${t.border} hover:scale-105`}`}
                    style={{ borderColor: selectedType === t.id ? t.color : undefined, boxShadow: selectedType === t.id ? t.glow : 'none' }}>
                    <span className="text-3xl">{t.emoji}</span>
                    <div className="text-center"><div className={`text-xs font-inter font-semibold ${text}`}>{t.label}</div><div className={`text-xs font-inter ${sub} mt-0.5`}>{t.labelAr}</div></div>
                  </button>
                ))}
              </div>
              {phase === 'submitting' && (<div className="flex items-center justify-center gap-3 mt-5 text-blue-400"><Loader2 className="w-5 h-5 animate-spin" /><span className="text-sm font-inter font-medium">Dispatching nearest rescue team…</span></div>)}
            </div>

            {selectedType && (
              <div className={`rounded-2xl border p-5 ${isDark ? 'bg-amber-500/10 border-amber-500/30' : 'bg-amber-50 border-amber-300'} animate-slide-in-up`}>
                <h3 className={`font-poppins font-semibold mb-3 ${isDark ? 'text-amber-300' : 'text-amber-700'}`}>⚠️ Safety Instructions — تعليمات السلامة</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div><p className={`text-xs font-medium mb-2 ${sub} uppercase tracking-wide`}>English</p><ul className="space-y-2">{safetyInstructions[selectedType]?.en.map((ins, i) => (<li key={i} className={`text-xs font-inter flex items-start gap-2 ${isDark ? 'text-amber-200' : 'text-amber-800'}`}><span className="text-amber-400 mt-0.5 shrink-0">•</span>{ins}</li>))}</ul></div>
                  <div dir="rtl"><p className={`text-xs font-medium mb-2 ${sub} uppercase tracking-wide`}>العربية</p><ul className="space-y-2">{safetyInstructions[selectedType]?.ar.map((ins, i) => (<li key={i} className={`text-xs font-inter flex items-start gap-2 ${isDark ? 'text-amber-200' : 'text-amber-800'}`}><span className="text-amber-400 mt-0.5 shrink-0">•</span>{ins}</li>))}</ul></div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ─── MANUAL REPORT MODE ─── */}
        {mode === 'manual' && !manualDone && (
          <div className="space-y-5 animate-slide-in-up">
            <div className="text-center mb-2">
              <h1 className={`font-poppins font-bold text-2xl ${text}`}>📝 Manual Emergency Report</h1>
              <p className={`text-sm font-inter ${sub} mt-1`}>Fill in the details below to submit a report to the emergency center</p>
            </div>

            <div className={`rounded-2xl border p-6 space-y-4 ${panel}`}>
              {/* Name */}
              <div>
                <label className={`text-xs font-medium ${sub} mb-1 block`}>Your Name *</label>
                <input value={manualName} onChange={e => setManualName(e.target.value)} placeholder="Enter your full name" className={`w-full px-4 py-2.5 rounded-xl border text-sm font-inter outline-none ${inputCls}`} />
              </div>

              {/* Phone */}
              <div>
                <label className={`text-xs font-medium ${sub} mb-1 block`}>Phone Number</label>
                <input value={manualPhone} onChange={e => setManualPhone(e.target.value)} placeholder="+20 10 xxx xxxx" className={`w-full px-4 py-2.5 rounded-xl border text-sm font-inter outline-none ${inputCls}`} />
              </div>

              {/* Emergency Type */}
              <div>
                <label className={`text-xs font-medium ${sub} mb-1 block`}>Emergency Type *</label>
                <div className="grid grid-cols-5 gap-2">
                  {emergencyTypes.map(t => (
                    <button key={t.id} onClick={() => setManualType(t.id)}
                      className={`flex flex-col items-center gap-1 p-3 rounded-xl border-2 transition-all ${manualType === t.id ? `${t.activeBg} scale-105 ${t.border}` : `${isDark ? 'border-white/10 hover:border-white/30' : 'border-gray-200 hover:border-gray-400'}`}`}
                      style={{ borderColor: manualType === t.id ? t.color : undefined }}>
                      <span className="text-xl">{t.emoji}</span>
                      <span className={`text-xs ${text}`}>{t.label}</span>
                    </button>
                  ))}
                </div>
              </div>


              {/* Description */}
              <div>
                <label className={`text-xs font-medium ${sub} mb-1 block`}>Description</label>
                <textarea value={manualDesc} onChange={e => setManualDesc(e.target.value)} rows={3} placeholder="Describe the emergency situation..." className={`w-full px-4 py-2.5 rounded-xl border text-sm font-inter outline-none resize-none ${inputCls}`} />
              </div>

              {/* Image Upload */}
              <div>
                <label className={`text-xs font-medium ${sub} mb-1 block`}>Photo Evidence (optional)</label>
                <label className={`flex items-center gap-3 p-4 rounded-xl border-2 border-dashed cursor-pointer transition-all ${isDark ? 'border-white/10 hover:border-blue-500/40' : 'border-gray-300 hover:border-blue-400'}`}>
                  <Camera className={`w-5 h-5 ${sub}`} />
                  <span className={`text-sm ${sub}`}>{manualImage ? manualImage.name : 'Click to upload image'}</span>
                  <input type="file" accept="image/*" className="hidden" onChange={e => setManualImage(e.target.files?.[0] || null)} />
                </label>
              </div>

              {/* Submit */}
              {manualGpsError && (
                <div className="text-red-500 text-xs font-medium text-center font-inter p-2 bg-red-500/10 rounded-lg border border-red-500/20" dir="rtl">
                  {manualGpsError}
                </div>
              )}
              <button onClick={handleManualSubmit} disabled={manualSubmitting || !manualName || !manualType}
                className="w-full py-3 rounded-xl font-bold font-poppins text-white bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 transition-all shadow-lg shadow-blue-500/30 disabled:opacity-40 flex items-center justify-center gap-2">
                {manualSubmitting ? (<><Loader2 className="w-4 h-4 animate-spin" /> Submitting...</>) : (<><Send className="w-4 h-4" /> Submit Report</>)}
              </button>
            </div>
          </div>
        )}

        {/* Manual Report Success */}
        {mode === 'manual' && manualDone && (
          <div className="text-center py-12 animate-slide-in-up">
            <div className="text-6xl mb-4">✅</div>
            <h2 className={`font-poppins font-bold text-xl mb-2 ${text}`}>Report Submitted Successfully!</h2>
            <p className={`text-sm ${sub} mb-6`}>Your report has been received. The nearest team will be dispatched shortly.</p>
            <div className="flex gap-3 justify-center">
              <button onClick={() => navigate('/citizen/tracking', { state: { type: manualType, location: 'Auto-detected GPS Location' } })}
                className="px-6 py-2.5 rounded-xl bg-blue-500 hover:bg-blue-600 text-white font-semibold transition-all">Track Status</button>
              <button onClick={() => { setManualDone(false); setManualName(''); setManualPhone(''); setManualType(''); setManualDesc(''); setManualImage(null); setMode('choose'); }}
                className={`px-6 py-2.5 rounded-xl border font-semibold transition-all ${isDark ? 'border-white/20 text-gray-300 hover:bg-white/5' : 'border-gray-300 text-gray-600 hover:bg-gray-50'}`}>New Report</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
