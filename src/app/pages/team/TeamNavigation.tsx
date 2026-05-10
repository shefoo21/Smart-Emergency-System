import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router';
import { ArrowLeft, MapPin, Navigation, Zap, PhoneCall, AlertTriangle } from 'lucide-react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useTheme } from '../../context/ThemeContext';
import { GlobalHeader } from '../../components/GlobalHeader';
import { getTeams, getReports } from '../../services/api';
import { getSocket } from '../../services/socket';

// Fix default Leaflet icon issue with bundlers
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

function createIcon(emoji: string, size = 28) {
  return L.divIcon({
    html: `<div style="font-size:${size}px;line-height:1;text-align:center;filter:drop-shadow(0 2px 4px rgba(0,0,0,0.5))">${emoji}</div>`,
    className: '',
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  });
}

function TileSwitch({ isDark }: { isDark: boolean }) {
  const map = useMap();
  useEffect(() => { setTimeout(() => map.invalidateSize(), 200); }, [isDark]);
  return (
    <TileLayer
      attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a>'
      url={
        isDark
          ? 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png'
          : 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png'
      }
    />
  );
}

const typeEmoji: Record<string, string> = {
  Fire: '🔥', Accident: '🚑', Flood: '🌊', Electrical: '⚡', 'Building Collapse': '🏢',
};

const trafficSegments = [
  { label: 'Salah Salem Road', color: '#22C55E', status: 'Clear', distance: '2.8km' },
  { label: 'Abbas El Akkad St', color: '#FACC15', status: 'Moderate', distance: '1.2km' },
  { label: 'Omar Ibn Al Khattab', color: '#EF4444', status: 'Heavy', distance: '0.8km' },
  { label: 'Destination Street', color: '#22C55E', status: 'Clear', distance: '0.3km' },
];

export default function TeamNavigation() {
  const navigate = useNavigate();
  const location = useLocation();
  const { isDark } = useTheme();
  const state = location.state as any || {};
  const mission = state.mission || { id: 'RPT-001', type: 'Fire', zone: 'Madinat Nasr', severity: 'Critical', priority: 95, lat: 30.0561, lng: 31.3397 };
  const teamId = state.teamId || 'FIRE-01';

  const [eta, setEta] = useState(720);
  const [teamPos, setTeamPos] = useState<[number, number] | null>(null);
  const [incidentPos, setIncidentPos] = useState<[number, number] | null>(
    mission.lat && mission.lng ? [mission.lat, mission.lng] : [30.0444, 31.2357]
  );

  const bg = isDark ? 'bg-[#0B1220]' : 'bg-[#F1F5F9]';
  const panel = isDark ? 'bg-[#111827] border-white/10' : 'bg-white border-gray-200';
  const text = isDark ? 'text-[#F8FAFC]' : 'text-gray-900';
  const sub = isDark ? 'text-gray-400' : 'text-gray-500';

  useEffect(() => {
    const etaInterval = setInterval(() => setEta(p => p > 0 ? p - 1 : 0), 1000);
    return () => clearInterval(etaInterval);
  }, []);

  useEffect(() => {
    // Fetch initial team and incident positions
    getTeams().then(teams => {
      const myTeam = teams.find((t: any) => t.id === teamId);
      if (myTeam && myTeam.lat && myTeam.lng) {
        setTeamPos([myTeam.lat, myTeam.lng]);
      } else {
        // Fallback team pos
        setTeamPos([30.0500, 31.2000]);
      }
    }).catch(console.error);

    getReports().then(reports => {
      const myReport = reports.find((r: any) => r.id === mission.id);
      if (myReport && myReport.lat && myReport.lng) {
        setIncidentPos([myReport.lat, myReport.lng]);
      }
    }).catch(console.error);
  }, [teamId, mission.id]);

  useEffect(() => {
    const socket = getSocket();
    socket.on('team_updated', (u: any) => {
      if (u.id === teamId && u.lat && u.lng) setTeamPos([u.lat, u.lng]);
    });
    socket.on('report_updated', (u: any) => {
      if (u.id === mission.id && u.lat && u.lng) setIncidentPos([u.lat, u.lng]);
    });
    return () => { socket.off('team_updated'); socket.off('report_updated'); };
  }, [teamId, mission.id]);

  const etaMin = Math.floor(eta / 60);
  const etaSec = eta % 60;
  
  // Center map on team or incident
  const center = teamPos || incidentPos || [30.0444, 31.2357];

  return (
    <div className={`min-h-screen ${bg} ${text} flex flex-col`}>
      <GlobalHeader title="Live Navigation & Mission" />

      <div className={`flex items-center justify-between px-4 py-2 ${isDark ? 'bg-[#111827]/50 border-b border-white/5' : 'bg-gray-100 border-b border-gray-200'}`}>
        <button onClick={() => navigate('/team/dashboard')} className={`flex items-center gap-2 text-sm ${sub} hover:text-orange-400 transition-colors`}>
          <ArrowLeft className="w-4 h-4" /> Dashboard
        </button>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-orange-400 animate-pulse" />
          <span className="text-orange-400 text-xs font-inter">MISSION ACTIVE</span>
        </div>
      </div>

      <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
        {/* Map (left) */}
        <div className="flex-1 relative min-h-64" style={{ zIndex: 0 }}>
          <MapContainer center={center as [number, number]} zoom={13} className="absolute inset-0 w-full h-full" style={{ zIndex: 0 }}>
            <TileSwitch isDark={isDark} />
            
            {incidentPos && (
              <Marker position={incidentPos} icon={createIcon(typeEmoji[mission.type] || '🆘', 30)}>
                <Popup>
                  <div style={{ minWidth: 150 }}>
                    <strong>{mission.id}</strong> — {mission.type}<br/>
                    Zone: {mission.zone}<br/>
                    Severity: <strong style={{color: '#EF4444'}}>{mission.severity}</strong>
                  </div>
                </Popup>
              </Marker>
            )}

            {teamPos && (
              <Marker position={teamPos} icon={createIcon('🚒', 28)}>
                <Popup>
                  <div>
                    <strong>{teamId}</strong><br/>
                    Status: On Route
                  </div>
                </Popup>
              </Marker>
            )}
          </MapContainer>

          {/* Map legend */}
          <div className={`absolute bottom-4 left-4 rounded-xl p-3 backdrop-blur-md text-xs space-y-1.5 ${isDark ? 'bg-[#111827]/90 border border-white/10' : 'bg-white/90 border border-gray-200'}`} style={{ zIndex: 1000 }}>
            {trafficSegments.map(s => (
              <div key={s.label} className="flex items-center gap-2">
                <div className="w-3 h-1.5 rounded" style={{ backgroundColor: s.color }} />
                <span className={sub}>{s.label}</span>
                <span className={`font-medium`} style={{ color: s.color }}>{s.status}</span>
              </div>
            ))}
          </div>

          {/* Vehicle label */}
          <div className="absolute top-4 left-4 px-3 py-1.5 rounded-full bg-orange-500 text-white text-xs font-bold shadow-lg" style={{ zIndex: 1000 }}>
            🚒 {teamId}
          </div>
        </div>

        {/* Mission Details (right) */}
        <div className={`w-full md:w-80 border-l overflow-y-auto scrollbar-thin ${isDark ? 'border-white/10 bg-[#111827]' : 'border-gray-200 bg-white'}`}>
          <div className="p-5 space-y-4">
            <h2 className={`font-poppins font-bold ${text}`}>Mission Details</h2>

            {/* ETA */}
            <div className={`rounded-xl p-4 text-center ${isDark ? 'bg-orange-500/10 border border-orange-500/30' : 'bg-orange-50 border border-orange-200'}`}>
              <div className={`text-xs ${sub} mb-1`}>ETA TO INCIDENT</div>
              <div className="font-orbitron text-3xl text-orange-400">{etaMin}:{etaSec.toString().padStart(2, '0')}</div>
            </div>

            {/* Details */}
            <div className="space-y-2">
              {[
                { label: 'Type', value: `${mission.type} Emergency` },
                { label: 'Severity', value: mission.severity, color: mission.severity === 'Critical' ? 'text-red-400' : 'text-orange-400' },
                { label: 'Victim Estimate', value: '~8 people' },
                { label: 'Priority Score', value: `${mission.priority}/100`, mono: true },
                { label: 'Zone', value: `${mission.zone}` },
              ].map(item => (
                <div key={item.label} className={`flex justify-between py-2 border-b ${isDark ? 'border-white/5' : 'border-gray-100'} last:border-0`}>
                  <span className={`text-sm ${sub}`}>{item.label}</span>
                  <span className={`text-sm font-semibold ${item.color || text} ${item.mono ? 'font-orbitron' : 'font-inter'}`}>{item.value}</span>
                </div>
              ))}
            </div>

            {/* Traffic */}
            <div>
              <h3 className={`text-xs font-medium mb-2 ${sub} uppercase tracking-wide`}>Traffic Conditions</h3>
              <div className="space-y-1.5">
                {trafficSegments.map(s => (
                  <div key={s.label} className="flex items-center justify-between text-xs">
                    <span className={sub}>{s.label}</span>
                    <div className="flex items-center gap-1.5">
                      <div className="w-2 h-2 rounded-full" style={{ backgroundColor: s.color }} />
                      <span style={{ color: s.color }}>{s.status}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-2 pt-2">
              <button
                onClick={() => navigate('/team/arrived', { state: { teamId: state.teamId, mission } })}
                className="w-full py-3 rounded-xl bg-green-500 hover:bg-green-600 text-white font-bold font-poppins flex items-center justify-center gap-2 transition-all"
              >
                <MapPin className="w-4 h-4" /> Arrived at Scene
              </button>
              <button className="w-full py-2.5 rounded-xl bg-orange-500/20 border border-orange-500/30 text-orange-400 font-medium text-sm flex items-center justify-center gap-2 hover:bg-orange-500/30 transition-all">
                <PhoneCall className="w-4 h-4" /> Request Support
              </button>
              <button className="w-full py-2.5 rounded-xl bg-red-500/20 border border-red-500/30 text-red-400 font-medium text-sm flex items-center justify-center gap-2 hover:bg-red-500/30 transition-all">
                <Zap className="w-4 h-4" /> Emergency Override
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}