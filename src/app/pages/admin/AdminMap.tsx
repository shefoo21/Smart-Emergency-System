import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useTheme } from '../../context/ThemeContext';
import { Layers, Users, AlertCircle, Hospital } from 'lucide-react';
import { getReports, getTeams, getHospitals } from '../../services/api';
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

const typeEmoji: Record<string, string> = {
  Fire: '🔥', Accident: '🚑', Flood: '🌊', Electrical: '⚡', 'Building Collapse': '🏢',
};
const teamEmoji: Record<string, string> = {
  'Fire Unit': '🚒', Ambulance: '🚑', Rescue: '⛑️', Police: '🚔', 'Rescue Team': '⛑️',
};

// Component to dynamically set dark tile layer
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

export default function AdminMap() {
  const { isDark } = useTheme();
  const [reports, setReports] = useState<any[]>([]);
  const [teams, setTeams] = useState<any[]>([]);
  const [hospitals, setHospitals] = useState<any[]>([]);
  const [layers, setLayers] = useState({ incidents: true, teams: true, hospitals: true });

  const text = isDark ? 'text-[#F8FAFC]' : 'text-gray-900';
  const sub = isDark ? 'text-gray-400' : 'text-gray-500';
  const panel = isDark ? 'bg-[#111827]/90 border-white/10' : 'bg-white/90 border-gray-200';

  useEffect(() => {
    getReports().then(setReports).catch(console.error);
    getTeams().then(setTeams).catch(console.error);
    getHospitals().then(setHospitals).catch(console.error);
  }, []);

  useEffect(() => {
    const socket = getSocket();
    socket.on('new_report', (r: any) => setReports(prev => [r, ...prev]));
    socket.on('report_updated', (u: any) => setReports(prev => prev.map(r => r.id === u.id ? u : r)));
    socket.on('team_updated', (u: any) => setTeams(prev => prev.map(t => t.id === u.id ? u : t)));
    return () => { socket.off('new_report'); socket.off('report_updated'); socket.off('team_updated'); };
  }, []);

  const toggleLayer = (key: keyof typeof layers) => setLayers(l => ({ ...l, [key]: !l[key] }));

  // Cairo center
  const center: [number, number] = [30.0444, 31.2357];

  return (
    <div className={`h-full flex flex-col ${isDark ? 'bg-[#0B1220]' : 'bg-[#F1F5F9]'}`} style={{ minHeight: 'calc(100vh - 64px)' }}>
      {/* Header */}
      <div className={`flex items-center justify-between px-5 py-3 border-b ${isDark ? 'bg-[#111827] border-white/10' : 'bg-white border-gray-200'}`}>
        <h2 className={`font-poppins font-bold ${text}`}>🗺️ Live City Map</h2>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
          <span className="text-green-400 text-xs font-inter">Real-time</span>
        </div>
      </div>

      {/* Map container */}
      <div className="flex-1 relative" style={{ zIndex: 0 }}>
        <MapContainer center={center} zoom={12} className="absolute inset-0 w-full h-full" style={{ zIndex: 0 }}>
          <TileSwitch isDark={isDark} />

          {/* Incident markers */}
          {layers.incidents && reports.filter(r => r.status !== 'Completed' && r.lat && r.lng).map(report => (
            <Marker key={report.id} position={[report.lat, report.lng]} icon={createIcon(typeEmoji[report.type] || '🆘', 30)}>
              <Popup>
                <div style={{ minWidth: 180 }}>
                  <strong>{report.id}</strong> — {report.type}<br />
                  <span style={{ color: '#6b7280' }}>Zone: {report.zone}</span><br />
                  <span style={{ color: report.severity === 'Critical' ? '#EF4444' : '#F97316' }}>
                    Severity: {report.severity} | Priority: {report.priority}
                  </span><br />
                  <span>Status: <strong>{report.status}</strong></span>
                  {report.team && <><br />Team: <strong>{report.team}</strong></>}
                </div>
              </Popup>
            </Marker>
          ))}

          {/* Team markers */}
          {layers.teams && teams.filter(t => t.lat && t.lng).map(team => (
            <Marker key={team.id} position={[team.lat, team.lng]} icon={createIcon(teamEmoji[team.type] || '🚔', 26)}>
              <Popup>
                <div style={{ minWidth: 150 }}>
                  <strong>{team.id}</strong> — {team.type}<br />
                  Zone: {team.zone}<br />
                  Status: <strong>{team.status}</strong><br />
                  Fuel: {team.fuel}%
                  {team.mission && <><br />Mission: <strong>{team.mission}</strong></>}
                </div>
              </Popup>
            </Marker>
          ))}

          {/* Hospital markers */}
          {layers.hospitals && hospitals.filter(h => h.lat && h.lng).map(h => (
            <Marker key={h.id} position={[h.lat, h.lng]} icon={createIcon('🏥', 26)}>
              <Popup>
                <div style={{ minWidth: 180 }}>
                  <strong>{h.name}</strong><br />
                  Status: <strong style={{ color: h.status === 'Available' ? '#22C55E' : h.status === 'Full' ? '#EF4444' : '#FACC15' }}>{h.status}</strong><br />
                  Capacity: {h.capacity}% | ER: {h.er}%<br />
                  ICU: {h.icu} | Ambulances: {h.ambulance}
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>

        {/* Layer controls */}
        <div className={`absolute top-4 right-4 rounded-xl border p-3 space-y-2 backdrop-blur-md ${panel}`} style={{ minWidth: '160px', zIndex: 1000 }}>
          <div className={`flex items-center gap-1.5 text-xs font-medium ${text} mb-2`}>
            <Layers className="w-3.5 h-3.5" /> Map Layers
          </div>
          {(Object.entries(layers) as [keyof typeof layers, boolean][]).map(([key, val]) => (
            <label key={key} className="flex items-center gap-2 cursor-pointer">
              <div
                className={`w-3.5 h-3.5 rounded border transition-all ${val ? 'bg-blue-500 border-blue-500' : (isDark ? 'border-white/30' : 'border-gray-300')}`}
                onClick={() => toggleLayer(key)}
              >
                {val && <svg className="w-full h-full text-white" viewBox="0 0 12 12"><path d="M2 6l3 3 5-5" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" /></svg>}
              </div>
              <span className={`text-xs font-inter capitalize ${sub}`}>{key}</span>
            </label>
          ))}
        </div>

        {/* Stats overlay */}
        <div className={`absolute top-4 left-4 rounded-xl border p-3 backdrop-blur-md ${panel}`} style={{ zIndex: 1000 }}>
          <div className="grid grid-cols-2 gap-3 text-xs">
            {[
              { icon: AlertCircle, label: 'Incidents', value: reports.filter(r => r.status !== 'Completed').length.toString(), color: 'text-red-400' },
              { icon: Users, label: 'Teams', value: teams.length.toString(), color: 'text-blue-400' },
              { icon: Hospital, label: 'Hospitals', value: hospitals.length.toString(), color: 'text-green-400' },
            ].map(item => (
              <div key={item.label} className="flex items-center gap-1.5">
                <item.icon className={`w-3 h-3 ${item.color}`} />
                <div>
                  <div className={`font-orbitron font-bold ${item.color}`}>{item.value}</div>
                  <div className={sub}>{item.label}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Legend */}
        <div className={`absolute bottom-4 left-4 rounded-xl border p-3 backdrop-blur-md ${panel}`} style={{ zIndex: 1000 }}>
          <div className={`text-xs font-medium ${text} mb-2`}>Legend</div>
          <div className="space-y-1.5 text-xs">
            {[
              { emoji: '🔥', label: 'Fire' }, { emoji: '🚑', label: 'Accident' },
              { emoji: '🌊', label: 'Flood' }, { emoji: '⚡', label: 'Electrical' },
              { emoji: '🏢', label: 'Collapse' }, { emoji: '🏥', label: 'Hospital' },
              { emoji: '🚒', label: 'Fire Unit' }, { emoji: '⛑️', label: 'Rescue' },
            ].map(item => (
              <div key={item.label} className="flex items-center gap-2">
                <span>{item.emoji}</span>
                <span className={sub}>{item.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}