import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router';
import {
  LayoutDashboard, Navigation, Hospital, Users, FileText, Settings as SettingsIcon,
  Fuel, Wrench, MapPin, ChevronRight, X, AlertTriangle, CheckCircle, LogOut, Shield,
  Phone, Clock, Bell, ToggleLeft, Search, Activity, Star,
} from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { GlobalHeader } from '../../components/GlobalHeader';
import { getReports, getHospitals, getTeams, updateTeamStatus, updateReportStatus } from '../../services/api';
import { getSocket } from '../../services/socket';
import { MapContainer, TileLayer, Marker, Polyline, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix default Leaflet icon issue with bundlers
if (!(L.Icon.Default.prototype as any)._getIconUrl) {
  L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
    iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
  });
}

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

const statusColors: Record<string, { bg: string; text: string; border: string; dot: string }> = {
  Available: { bg: 'bg-green-500/20', text: 'text-green-400', border: 'border-green-500/40', dot: 'bg-green-400' },
  Assigned: { bg: 'bg-blue-500/20', text: 'text-blue-400', border: 'border-blue-500/40', dot: 'bg-blue-400' },
  Busy: { bg: 'bg-orange-500/20', text: 'text-orange-400', border: 'border-orange-500/40', dot: 'bg-orange-400' },
  'Critical Mission': { bg: 'bg-red-500/20', text: 'text-red-400', border: 'border-red-500/40', dot: 'bg-red-400' },
  'On Route': { bg: 'bg-purple-500/20', text: 'text-purple-400', border: 'border-purple-500/40', dot: 'bg-purple-400' },
  Arrived: { bg: 'bg-teal-500/20', text: 'text-teal-400', border: 'border-teal-500/40', dot: 'bg-teal-400' },
};

const navItems = [
  { id: 'missions', icon: LayoutDashboard, label: 'Missions' },
  { id: 'navigation', icon: Navigation, label: 'Navigation' },
  { id: 'hospitals', icon: Hospital, label: 'Hospitals' },
  { id: 'team', icon: Users, label: 'Team Status' },
  { id: 'reports', icon: FileText, label: 'Reports' },
  { id: 'settings', icon: SettingsIcon, label: 'Settings' },
];

const teamMembers = [
  { id: 1, name: 'Ahmed Sami', role: 'Team Leader', status: 'On Route', avatar: '👨‍🚒' },
  { id: 2, name: 'Mariam Khalil', role: 'Paramedic', status: 'On Route', avatar: '👩‍⚕️' },
  { id: 3, name: 'Karim Hassan', role: 'Driver', status: 'On Route', avatar: '👨‍🔧' },
  { id: 4, name: 'Dina Farouk', role: 'First Responder', status: 'Available', avatar: '👩‍🚒' },
  { id: 5, name: 'Omar Nasser', role: 'Equipment Officer', status: 'Busy', avatar: '👨‍⚕️' },
];

export default function TeamDashboard() {
  const navigate = useNavigate();
  const location = useLocation();
  const { isDark } = useTheme();
  const state = location.state as any || {};

  const teamId = state.teamId || 'FIRE-01';
  const [teamStatus, setTeamStatus] = useState<string>(state.emergency ? 'Critical Mission' : 'Available');
  const [activeSection, setActiveSection] = useState('missions');
  const [missionPopup, setMissionPopup] = useState(true);
  const [allReports, setAllReports] = useState<any[]>([]);
  const [allHospitals, setAllHospitals] = useState<any[]>([]);
  const [allTeams, setAllTeams] = useState<any[]>([]);
  const [selectedMission, setSelectedMission] = useState<any>(null);
  const [activeMissionId, setActiveMissionId] = useState<string | null>(null);
  const [hospitalSearch, setHospitalSearch] = useState('');
  const [missionFilter, setMissionFilter] = useState<string | null>(null);
  const [memberFilter, setMemberFilter] = useState<string | null>(null);
  const [memberStatuses, setMemberStatuses] = useState<Record<number, string>>(
    Object.fromEntries(teamMembers.map(m => [m.id, m.status]))
  );
  const [notifSettings, setNotifSettings] = useState({ missions: true, statusUpdates: true, hospitalAlerts: false, criticalOnly: false });
  const [selectedRouteIdx, setSelectedRouteIdx] = useState(0);

  // Fetch data from API
  useEffect(() => {
    getReports().then(data => {
      setAllReports(data);
      if (data.length > 0 && !selectedMission) setSelectedMission(data[0]);
    }).catch(console.error);
    getHospitals().then(setAllHospitals).catch(console.error);
    getTeams().then(setAllTeams).catch(console.error);
  }, []);

  // Socket: real-time
  useEffect(() => {
    const socket = getSocket();
    socket.on('new_report', (report: any) => setAllReports(prev => [report, ...prev]));
    socket.on('report_updated', (updated: any) => setAllReports(prev => prev.map(r => r.id === updated.id ? updated : r)));
    socket.on('team_updated', (updated: any) => setAllTeams(prev => prev.map(t => t.id === updated.id ? updated : t)));
    return () => { socket.off('new_report'); socket.off('report_updated'); socket.off('team_updated'); };
  }, []);

  const bg = isDark ? 'bg-[#0B1220]' : 'bg-[#F1F5F9]';
  const sidebar = isDark ? 'bg-[#111827] border-white/10' : 'bg-white border-gray-200';
  const panel = isDark ? 'bg-[#111827] border-white/10' : 'bg-white border-gray-200';
  const text = isDark ? 'text-[#F8FAFC]' : 'text-gray-900';
  const sub = isDark ? 'text-gray-400' : 'text-gray-500';
  const inputCls = isDark ? 'bg-white/5 border-white/10 text-white placeholder-gray-500' : 'bg-gray-50 border-gray-200 text-gray-800 placeholder-gray-400';

  const sc = statusColors[teamStatus] || statusColors['Available'];
  const typeInfo: Record<string, { emoji: string; color: string }> = {
    Fire: { emoji: '🔥', color: 'text-red-400' }, Accident: { emoji: '🚑', color: 'text-orange-400' },
    Flood: { emoji: '🌊', color: 'text-blue-400' }, Electrical: { emoji: '⚡', color: 'text-yellow-400' },
    'Building Collapse': { emoji: '🏢', color: 'text-purple-400' },
  };

  // Auto-update status badge color on mission accept
  async function acceptMission() {
    if (!selectedMission) return;
    try {
      await updateTeamStatus(teamId, { status: 'On Route', active_mission_id: selectedMission.id });
      await updateReportStatus(selectedMission.id, { status: 'On Route', team_id: teamId });
    } catch (err) {
      console.error('Accept mission failed:', err);
    }
    setTeamStatus('On Route');
    setActiveMissionId(selectedMission.id);
    setMissionPopup(false);
    navigate('/team/navigation', { state: { teamId, mission: selectedMission } });
  }

  async function changeStatus(newStatus: string) {
    setTeamStatus(newStatus);
    if (newStatus === 'Available') setActiveMissionId(null);
    try {
      await updateTeamStatus(teamId, { status: newStatus === 'Critical Mission' ? 'Critical' : newStatus, active_mission_id: newStatus === 'Available' ? null : activeMissionId });
    } catch (err) {
      console.error('Status change failed:', err);
    }
  }

  const filteredHospitals = allHospitals.filter(h =>
    !hospitalSearch || h.name.toLowerCase().includes(hospitalSearch.toLowerCase())
  );

  const hospitalStatusColor: Record<string, string> = {
    Available: 'bg-green-500/20 text-green-400 border-green-500/30',
    Busy: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
    Full: 'bg-red-500/20 text-red-400 border-red-500/30',
  };

  // ── Section Renderers ──────────────────────────────────────────────────────

  function renderMissions() {
    return (
      <div className="space-y-5">
        {/* Top Status Bar */}
        <div className={`rounded-2xl border p-4 ${panel}`}>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            {[
              { label: 'Team ID', value: teamId, icon: <Shield className="w-4 h-4" /> },
              { label: 'Team Type', value: 'Fire Unit', icon: '🔥' },
              { label: 'Zone', value: 'Madinat Nasr', icon: <MapPin className="w-4 h-4" /> },
              { label: 'Fuel Level', value: '85%', icon: <Fuel className="w-4 h-4" /> },
              { label: 'Equipment', value: '✓ Operational', icon: <Wrench className="w-4 h-4" /> },
            ].map(item => (
              <div key={item.label} className={`rounded-xl p-3 ${isDark ? 'bg-white/5' : 'bg-gray-50'}`}>
                <div className={`text-xs ${sub} flex items-center gap-1 mb-1`}>{item.icon} {item.label}</div>
                <div className={`text-sm font-semibold font-orbitron ${text}`}>{item.value}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Status Selector */}
        <div className={`rounded-2xl border p-4 ${panel}`}>
          <h3 className={`text-sm font-semibold font-poppins ${text} mb-3`}>Current Status</h3>
          <div className="flex flex-wrap gap-2">
            {Object.keys(statusColors).map(s => {
              const sColor = statusColors[s];
              const isActive = missionFilter === s;
              return (
                <button
                  key={s}
                  onClick={() => setMissionFilter(isActive ? null : s)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all flex items-center gap-1.5 ${
                    isActive
                      ? `${sColor.bg} ${sColor.text} ${sColor.border} scale-105 shadow-md`
                      : (isDark ? 'bg-white/5 text-gray-500 border-white/10 hover:bg-white/10' : 'bg-gray-100 text-gray-500 border-gray-200 hover:bg-gray-200')
                  }`}
                >
                  {isActive && <div className={`w-1.5 h-1.5 rounded-full ${sColor.dot} animate-pulse`} />}
                  {s}
                </button>
              );
            })}
          </div>
          {activeMissionId && (
            <div className={`mt-3 flex items-center gap-2 text-xs font-inter px-3 py-2 rounded-lg ${isDark ? 'bg-orange-500/10 border border-orange-500/30 text-orange-400' : 'bg-orange-50 border border-orange-200 text-orange-600'}`}>
              <Activity className="w-3 h-3" />
              Active Mission: <span className="font-orbitron font-bold">{activeMissionId}</span>
            </div>
          )}
        </div>

        {/* Mission List */}
        <div className={`rounded-2xl border p-5 ${panel}`}>
          <h2 className={`font-poppins font-semibold mb-4 ${text}`}>Active Missions</h2>
          <div className="space-y-3">
            {allReports.filter(r => r.status !== 'Completed' && (!missionFilter || r.status === missionFilter)).map(report => {
              const ti = typeInfo[report.type] || { emoji: '🆘', color: 'text-gray-400' };
              return (
                <div key={report.id}
                  className={`flex items-center justify-between p-3 rounded-xl border transition-all cursor-pointer ${isDark ? 'bg-white/5 border-white/10 hover:border-orange-500/30 hover:bg-orange-500/5' : 'bg-gray-50 border-gray-200 hover:border-orange-300'}`}
                  onClick={() => { setSelectedMission(report); setMissionPopup(true); }}>
                  <div className="flex items-center gap-3">
                    <span className="text-xl">{ti.emoji}</span>
                    <div>
                      <div className={`font-orbitron text-sm ${text}`}>{report.id}</div>
                      <div className={`text-xs ${sub}`}>{report.type} — {report.zone}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className={`text-right hidden sm:block`}>
                      <div className={`font-orbitron text-sm ${report.severity === 'Critical' ? 'text-red-400' : report.severity === 'High' ? 'text-orange-400' : 'text-yellow-400'}`}>P:{report.priority}</div>
                      <div className={`text-xs ${sub}`}>{report.severity}</div>
                    </div>
                    <span className={`px-2 py-0.5 rounded-full text-xs border ${statusColors[report.status]?.bg || 'bg-gray-500/20'} ${statusColors[report.status]?.text || 'text-gray-400'} ${statusColors[report.status]?.border || 'border-gray-500/40'}`}>
                      {report.status}
                    </span>
                    <ChevronRight className={`w-4 h-4 ${sub}`} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  function renderNavigation() {
    const activeMission = activeMissionId ? allReports.find(r => r.id === activeMissionId) : allReports[0];
    return (
      <div className="space-y-4">
        <div className={`rounded-2xl border p-5 ${panel}`}>
          <div className="flex items-center gap-3 mb-4">
            <div className="w-8 h-8 rounded-lg bg-blue-500/20 flex items-center justify-center">
              <Navigation className="w-4 h-4 text-blue-400" />
            </div>
            <h2 className={`font-poppins font-semibold ${text}`}>Live Navigation</h2>
            {activeMissionId && (
              <span className="ml-auto px-2 py-0.5 rounded-full text-xs bg-orange-500/20 text-orange-400 border border-orange-500/30">MISSION ACTIVE</span>
            )}
          </div>

          {activeMission ? (
            <div className="space-y-4">
              <div className={`rounded-xl p-4 ${isDark ? 'bg-orange-500/10 border border-orange-500/30' : 'bg-orange-50 border border-orange-200'}`}>
                <div className="flex items-center justify-between mb-2">
                  <span className={`text-xs font-medium ${isDark ? 'text-orange-300' : 'text-orange-700'}`}>Current Destination</span>
                  <span className={`font-orbitron text-sm text-orange-400`}>{activeMission.id}</span>
                </div>
                <div className={`text-sm font-semibold ${text}`}>{activeMission.zone}</div>
                <div className={`text-xs ${sub} mt-1`}>{activeMission.gps}</div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                {[
                  { label: 'ETA', value: '~12 min', color: 'text-blue-400' },
                  { label: 'Distance', value: '4.8 km', color: 'text-green-400' },
                  { label: 'Speed', value: '65 km/h', color: 'text-purple-400' },
                ].map(item => (
                  <div key={item.label} className={`rounded-xl p-3 text-center ${isDark ? 'bg-white/5' : 'bg-gray-50'}`}>
                    <div className={`font-orbitron font-bold ${item.color}`}>{item.value}</div>
                    <div className={`text-xs ${sub} mt-1`}>{item.label}</div>
                  </div>
                ))}
              </div>

              <button
                onClick={() => navigate('/team/navigation', { state: { teamId, mission: activeMission } })}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-blue-500 to-indigo-500 hover:from-blue-600 hover:to-indigo-600 text-white font-bold font-poppins flex items-center justify-center gap-2 transition-all shadow-lg shadow-blue-500/25"
              >
                <Navigation className="w-4 h-4" /> Open Live Map
              </button>
            </div>
          ) : (
            <div className={`text-center py-8 ${sub} font-inter text-sm`}>
              No active mission. Accept a mission to start navigation.
            </div>
          )}
        </div>

        <div className={`rounded-2xl border p-5 ${panel}`}>
          <h3 className={`font-poppins font-semibold mb-3 ${text}`}>Route Traffic</h3>
          <div className="space-y-2">
            {[
              { road: 'Salah Salem Road', status: 'Clear', color: '#22C55E', dist: '2.1 km' },
              { road: 'El Urubah Road', status: 'Moderate', color: '#FACC15', dist: '1.3 km' },
              { road: 'Abbas El Akkad', status: 'Heavy', color: '#EF4444', dist: '0.6 km' },
              { road: 'Destination Area', status: 'Clear', color: '#22C55E', dist: '0.3 km' },
            ].map(s => (
              <div key={s.road} className={`flex items-center justify-between px-3 py-2 rounded-xl ${isDark ? 'bg-white/5' : 'bg-gray-50'}`}>
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: s.color }} />
                  <span className={`text-sm font-inter ${text}`}>{s.road}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`text-xs ${sub}`}>{s.dist}</span>
                  <span className="text-xs font-medium" style={{ color: s.color }}>{s.status}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  function renderHospitals() {
    return (
      <div className="space-y-4">
        <div className={`rounded-2xl border p-4 ${panel}`}>
          <div className="flex items-center gap-3 mb-4">
            <div className="w-8 h-8 rounded-lg bg-green-500/20 flex items-center justify-center">
              <Hospital className="w-4 h-4 text-green-400" />
            </div>
            <h2 className={`font-poppins font-semibold ${text}`}>Nearby Hospitals</h2>
          </div>
          <div className="relative">
            <Search className={`absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 ${sub}`} />
            <input
              value={hospitalSearch}
              onChange={e => setHospitalSearch(e.target.value)}
              placeholder="Search hospitals..."
              className={`w-full pl-10 pr-4 py-2.5 rounded-xl border text-sm font-inter outline-none ${inputCls}`}
            />
          </div>
        </div>

        <div className="space-y-3">
          {filteredHospitals.slice(0, 8).map(h => (
            <div key={h.id} className={`rounded-2xl border p-4 transition-all ${panel} ${h.status === 'Available' ? (isDark ? 'border-green-500/20' : 'border-green-200') : h.status === 'Full' ? (isDark ? 'border-red-500/20' : 'border-red-200') : ''}`}>
              <div className="flex items-start justify-between mb-3">
                <div>
                  <div className={`font-poppins font-semibold text-sm ${text}`}>{h.name}</div>
                  <div className={`text-xs ${sub} mt-0.5`}>{h.nameAr}</div>
                  <div className={`flex items-center gap-3 mt-1 text-xs ${sub}`}>
                    <span>📍 {h.distance}</span>
                    <span className="text-blue-400 font-orbitron">{h.eta}</span>
                  </div>
                </div>
                <span className={`px-2.5 py-1 rounded-full text-xs font-medium border ${hospitalStatusColor[h.status] || 'bg-gray-500/20 text-gray-400 border-gray-500/30'}`}>
                  {h.status}
                </span>
              </div>
              <div className="mb-3">
                <div className="flex justify-between text-xs mb-1">
                  <span className={sub}>Capacity</span>
                  <span className={`font-orbitron ${h.capacity < 70 ? 'text-green-400' : h.capacity < 90 ? 'text-yellow-400' : 'text-red-400'}`}>{h.capacity}%</span>
                </div>
                <div className={`h-1.5 rounded-full overflow-hidden ${isDark ? 'bg-white/10' : 'bg-gray-200'}`}>
                  <div className="h-full rounded-full transition-all" style={{ width: `${h.capacity}%`, backgroundColor: h.capacity < 70 ? '#22C55E' : h.capacity < 90 ? '#FACC15' : '#EF4444' }} />
                </div>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex gap-1.5">
                  {h.trauma && <span className={`text-xs px-1.5 py-0.5 rounded ${isDark ? 'bg-blue-500/20 text-blue-300' : 'bg-blue-100 text-blue-700'}`}>Trauma</span>}
                  {h.burn && <span className={`text-xs px-1.5 py-0.5 rounded ${isDark ? 'bg-red-500/20 text-red-300' : 'bg-red-100 text-red-700'}`}>Burn</span>}
                  <span className={`text-xs px-1.5 py-0.5 rounded ${isDark ? 'bg-white/10 text-gray-400' : 'bg-gray-100 text-gray-600'}`}>ICU: {h.icu}</span>
                </div>
                {h.status === 'Available' && (
                  <button className="text-xs px-3 py-1 rounded-lg bg-green-500/20 text-green-400 border border-green-500/30 hover:bg-green-500/30 transition-all font-medium">
                    Route Here
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  function renderTeamStatus() {
    return (
      <div className="space-y-4">
        <div className={`rounded-2xl border p-5 ${panel}`}>
          <div className="flex items-center gap-3 mb-4">
            <div className="w-8 h-8 rounded-lg bg-orange-500/20 flex items-center justify-center">
              <Users className="w-4 h-4 text-orange-400" />
            </div>
            <h2 className={`font-poppins font-semibold ${text}`}>Team Status</h2>
            <span className={`ml-auto text-xs ${sub}`}>{teamMembers.length} members</span>
          </div>

          {/* My Status */}
          <div className={`rounded-xl p-4 mb-4 ${isDark ? 'bg-orange-500/10 border border-orange-500/30' : 'bg-orange-50 border border-orange-200'}`}>
            <div className="flex items-center justify-between mb-2">
              <span className={`text-sm font-semibold font-poppins ${text}`}>My Status</span>
              <div className="flex items-center gap-2">
                <span className={`px-2.5 py-1 rounded-full text-xs font-medium border flex items-center gap-1.5 ${sc.bg} ${sc.text} ${sc.border}`}>
                  <div className={`w-1.5 h-1.5 rounded-full ${sc.dot} animate-pulse`} />
                  {teamStatus}
                </span>
                <select
                  value={teamStatus}
                  onChange={e => changeStatus(e.target.value)}
                  className={`text-xs px-2 py-1 rounded-lg border outline-none ${sc.bg} ${sc.text} ${sc.border} ${isDark ? 'bg-transparent' : 'bg-transparent'}`}
                >
                  {Object.keys(statusColors).map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              {Object.keys(statusColors).map(s => {
                const sColor = statusColors[s];
                const isActive = memberFilter === s;
                return (
                  <button key={s} onClick={() => setMemberFilter(isActive ? null : s)}
                    className={`px-2.5 py-1 rounded-full text-xs font-medium border transition-all ${
                      isActive
                        ? `${sColor.bg} ${sColor.text} ${sColor.border} ring-1 ring-offset-1 ${isDark ? 'ring-offset-[#111827]' : 'ring-offset-orange-50'} ring-current`
                        : (isDark ? 'bg-white/5 text-gray-500 border-white/10 hover:bg-white/10' : 'bg-gray-100 text-gray-500 border-gray-200 hover:bg-gray-200')
                    }`}
                  >
                    {s}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-3">
            {teamMembers.filter(m => !memberFilter || (memberStatuses[m.id] || m.status) === memberFilter).map(member => {
              const mStatus = memberStatuses[member.id] || member.status;
              const mColor = statusColors[mStatus] || statusColors['Available'];
              return (
                <div key={member.id} className={`flex items-center justify-between p-3 rounded-xl border transition-all ${isDark ? 'bg-white/5 border-white/10' : 'bg-gray-50 border-gray-200'}`}>
                  <div className="flex items-center gap-3">
                    <div className="text-2xl">{member.avatar}</div>
                    <div>
                      <div className={`text-sm font-semibold font-poppins ${text}`}>{member.name}</div>
                      <div className={`text-xs ${sub}`}>{member.role}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <select
                      value={mStatus}
                      onChange={e => setMemberStatuses(prev => ({ ...prev, [member.id]: e.target.value }))}
                      className={`text-xs px-2 py-1 rounded-lg border outline-none ${mColor.bg} ${mColor.text} ${mColor.border} ${isDark ? 'bg-transparent' : 'bg-transparent'}`}
                    >
                      {Object.keys(statusColors).map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className={`rounded-2xl border p-5 ${panel}`}>
          <h3 className={`font-poppins font-semibold mb-3 ${text}`}>Team Overview</h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {Object.keys(statusColors).slice(0, 4).map(s => {
              const sColor = statusColors[s];
              const count = Object.values(memberStatuses).filter(v => v === s).length + (teamStatus === s ? 1 : 0);
              return (
                <div key={s} className={`rounded-xl p-3 ${isDark ? 'bg-white/5' : 'bg-gray-50'}`}>
                  <div className={`flex items-center gap-1.5 mb-1`}>
                    <div className={`w-2 h-2 rounded-full ${sColor.dot}`} />
                    <span className={`text-xs ${sub}`}>{s}</span>
                  </div>
                  <div className={`font-orbitron font-bold ${sColor.text}`}>{count}</div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  function renderReports() {
    return (
      <div className="space-y-4">
        <div className={`rounded-2xl border p-5 ${panel}`}>
          <div className="flex items-center gap-3 mb-4">
            <div className="w-8 h-8 rounded-lg bg-blue-500/20 flex items-center justify-center">
              <FileText className="w-4 h-4 text-blue-400" />
            </div>
            <h2 className={`font-poppins font-semibold ${text}`}>Mission Reports</h2>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-3 mb-4">
            {[
              { label: 'Total', value: allReports.length, color: 'text-blue-400' },
              { label: 'Active', value: allReports.filter(r => r.status !== 'Completed').length, color: 'text-orange-400' },
              { label: 'Completed', value: allReports.filter(r => r.status === 'Completed').length, color: 'text-green-400' },
            ].map(s => (
              <div key={s.label} className={`rounded-xl p-3 text-center ${isDark ? 'bg-white/5' : 'bg-gray-50'}`}>
                <div className={`font-orbitron font-bold text-xl ${s.color}`}>{s.value}</div>
                <div className={`text-xs ${sub} mt-1`}>{s.label}</div>
              </div>
            ))}
          </div>

          <div className="space-y-2">
            {allReports.map(report => {
              const ti = typeInfo[report.type] || { emoji: '🆘', color: 'text-gray-400' };
              return (
                <div key={report.id} className={`p-3 rounded-xl border transition-all ${isDark ? 'bg-white/5 border-white/10 hover:bg-white/8' : 'bg-gray-50 border-gray-200 hover:bg-gray-100'}`}>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <span className="text-lg">{ti.emoji}</span>
                      <div>
                        <div className={`font-orbitron text-sm ${text} flex items-center gap-2`}>
                          {report.id}
                          {report.team === teamId && <span className="px-1.5 py-0.5 rounded text-xs bg-orange-500/20 text-orange-400">My Mission</span>}
                        </div>
                        <div className={`text-xs ${sub} mt-0.5`}>{report.type} — {report.zone}</div>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <span className={`px-2 py-0.5 rounded-full text-xs border ${statusColors[report.status]?.bg || 'bg-gray-500/20'} ${statusColors[report.status]?.text || 'text-gray-400'} ${statusColors[report.status]?.border || 'border-gray-500/40'}`}>
                        {report.status}
                      </span>
                      <div className={`text-xs ${sub} mt-1`}>{report.created}</div>
                    </div>
                  </div>
                  {report.completion && (
                    <div className={`flex items-center gap-1 mt-2 text-xs text-green-400`}>
                      <CheckCircle className="w-3 h-3" /> Completed at {report.completion}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  function renderSettings() {
    return (
      <div className="space-y-4">
        <div className={`rounded-2xl border p-5 ${panel}`}>
          <div className="flex items-center gap-3 mb-5">
            <div className="w-8 h-8 rounded-lg bg-gray-500/20 flex items-center justify-center">
              <SettingsIcon className="w-4 h-4 text-gray-400" />
            </div>
            <h2 className={`font-poppins font-semibold ${text}`}>Team Settings</h2>
          </div>

          <div className="space-y-3">
            <h3 className={`text-xs uppercase tracking-widest ${sub} font-medium mb-2`}>Notification Preferences</h3>
            {[
              { key: 'missions', label: 'New Mission Alerts', desc: 'Get notified when a new mission is assigned' },
              { key: 'statusUpdates', label: 'Status Update Pings', desc: 'Receive pings when mission status changes' },
              { key: 'hospitalAlerts', label: 'Hospital Capacity Alerts', desc: 'Alert when hospitals reach high capacity' },
              { key: 'criticalOnly', label: 'Critical Alerts Only', desc: 'Only show critical priority notifications' },
            ].map(item => (
              <div key={item.key} className={`flex items-center justify-between p-4 rounded-xl border ${isDark ? 'border-white/10 bg-white/5' : 'border-gray-200 bg-gray-50'}`}>
                <div>
                  <div className={`text-sm font-medium ${text}`}>{item.label}</div>
                  <div className={`text-xs ${sub} font-inter`}>{item.desc}</div>
                </div>
                <button
                  onClick={() => setNotifSettings(prev => ({ ...prev, [item.key]: !prev[item.key as keyof typeof prev] }))}
                  className={`relative w-10 rounded-full transition-all duration-200 ${(notifSettings as any)[item.key] ? 'bg-orange-500' : 'bg-gray-600'}`}
                  style={{ height: '22px' }}
                >
                  <div className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-all duration-200 ${(notifSettings as any)[item.key] ? 'left-5' : 'left-0.5'}`} />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className={`rounded-2xl border p-5 ${panel}`}>
          <h3 className={`text-xs uppercase tracking-widest ${sub} font-medium mb-4`}>Team Info</h3>
          <div className="space-y-3">
            {[
              { label: 'Team ID', value: teamId },
              { label: 'Unit Type', value: 'Fire Response Unit' },
              { label: 'Zone', value: 'Madinat Nasr' },
              { label: 'Shift', value: '08:00 — 20:00' },
              { label: 'Station', value: 'Fire Station #7, Cairo' },
            ].map(item => (
              <div key={item.label} className={`flex justify-between items-center py-2 border-b ${isDark ? 'border-white/5' : 'border-gray-100'} last:border-0`}>
                <span className={`text-sm ${sub} font-inter`}>{item.label}</span>
                <span className={`text-sm font-semibold font-orbitron ${text}`}>{item.value}</span>
              </div>
            ))}
          </div>
        </div>

        <button
          onClick={() => navigate('/team/login')}
          className={`w-full py-3 rounded-xl border text-sm font-medium flex items-center justify-center gap-2 transition-all ${isDark ? 'border-red-500/30 text-red-400 hover:bg-red-500/10' : 'border-red-200 text-red-500 hover:bg-red-50'}`}
        >
          <LogOut className="w-4 h-4" /> Logout
        </button>
      </div>
    );
  }

  const sectionRenderers: Record<string, () => JSX.Element> = {
    missions: renderMissions,
    navigation: renderNavigation,
    hospitals: renderHospitals,
    team: renderTeamStatus,
    reports: renderReports,
    settings: renderSettings,
  };

  return (
    <div className={`min-h-screen ${bg} ${text} flex flex-col`}>
      <GlobalHeader title={`Team ${teamId} — Dashboard`} />

      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <aside className={`hidden md:flex flex-col w-56 border-r shrink-0 ${sidebar}`}>
          {/* Team Info */}
          <div className={`p-4 border-b ${isDark ? 'border-white/10' : 'border-gray-200'}`}>
            <div className="flex items-center gap-2 mb-3">
              <div className="w-8 h-8 rounded-lg bg-orange-500/20 flex items-center justify-center">
                <Shield className="w-4 h-4 text-orange-400" />
              </div>
              <div>
                <div className={`font-orbitron text-sm font-bold ${text}`}>{teamId}</div>
                <div className={`text-xs ${sub}`}>Fire Response Unit</div>
              </div>
            </div>
            <button
              onClick={() => setActiveSection('team')}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border transition-all ${sc.bg} ${sc.text} ${sc.border} hover:opacity-80`}
            >
              <div className={`w-1.5 h-1.5 rounded-full ${sc.dot} animate-pulse`} />
              {teamStatus}
            </button>
          </div>

          {/* Nav */}
          <nav className="flex-1 p-3 space-y-1">
            {navItems.map(item => (
              <button
                key={item.id}
                onClick={() => setActiveSection(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-inter transition-all ${activeSection === item.id
                  ? (isDark ? 'bg-orange-500/20 text-orange-300 border border-orange-500/30' : 'bg-orange-50 text-orange-600 border border-orange-200')
                  : (isDark ? `${sub} hover:bg-white/5 hover:text-white` : `${sub} hover:bg-gray-100`)}`}
              >
                <item.icon className="w-4 h-4" />
                {item.label}
                {item.id === 'missions' && activeMissionId && (
                  <div className="ml-auto w-2 h-2 rounded-full bg-orange-400 animate-pulse" />
                )}
              </button>
            ))}
          </nav>

          <div className={`p-3 border-t ${isDark ? 'border-white/10' : 'border-gray-200'}`}>
            <button onClick={() => navigate('/team/login')} className={`w-full flex items-center gap-2 px-3 py-2 rounded-xl text-sm ${sub} hover:text-red-400 transition-colors`}>
              <LogOut className="w-4 h-4" /> Logout
            </button>
          </div>
        </aside>

        {/* Mobile bottom nav */}
        <div className={`md:hidden fixed bottom-0 left-0 right-0 z-30 flex items-center justify-around px-2 py-2 border-t ${isDark ? 'bg-[#111827] border-white/10' : 'bg-white border-gray-200'}`}>
          {navItems.map(item => (
            <button key={item.id} onClick={() => setActiveSection(item.id)}
              className={`flex flex-col items-center gap-0.5 px-2 py-1 rounded-xl transition-all ${activeSection === item.id ? (isDark ? 'text-orange-400' : 'text-orange-600') : sub}`}>
              <item.icon className="w-5 h-5" />
              <span className="text-xs">{item.label.split(' ')[0]}</span>
            </button>
          ))}
        </div>

        {/* Main */}
        <main className="flex-1 overflow-y-auto scrollbar-thin p-5 pb-20 md:pb-5 space-y-5">
          {(sectionRenderers[activeSection] || renderMissions)()}
        </main>
      </div>

      {/* Mission Popup */}
      {missionPopup && selectedMission && (() => {
        const myTeam = allTeams.find(t => t.id === teamId);
        const tPos: [number, number] = myTeam && myTeam.lat ? [myTeam.lat, myTeam.lng] : [30.05, 31.20];
        const mPos: [number, number] = selectedMission.lat ? [selectedMission.lat, selectedMission.lng] : [30.0444, 31.2357];
        const center: [number, number] = [(tPos[0] + mPos[0]) / 2, (tPos[1] + mPos[1]) / 2];

        // Generate 3 slightly different routes
        const routes = [
          { id: 0, label: 'Fastest Route', type: 'Shortest Time', time: '~12 min', dist: '4.8 km', color: '#3B82F6', points: [tPos, [center[0] + 0.015, center[1] - 0.01], mPos] as [number, number][] },
          { id: 1, label: 'Shortest Route', type: 'Shortest Distance', time: '~15 min', dist: '4.1 km', color: '#22C55E', points: [tPos, mPos] as [number, number][] },
          { id: 2, label: 'Alternative Route', type: 'Avoids Traffic', time: '~14 min', dist: '5.3 km', color: '#F59E0B', points: [tPos, [center[0] - 0.015, center[1] + 0.01], mPos] as [number, number][] },
        ];

        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <div className={`w-full max-w-3xl rounded-2xl border p-6 animate-slide-in-up flex flex-col md:flex-row gap-6 ${isDark ? 'bg-[#111827] border-orange-500/40' : 'bg-white border-orange-400'}`}
              style={{ boxShadow: isDark ? '0 0 40px rgba(249,115,22,0.2)' : '0 8px 40px rgba(0,0,0,0.15)' }}>
              
              {/* Left Column: Details & Routes */}
              <div className="flex-1 space-y-5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="w-5 h-5 text-orange-400 animate-pulse" />
                    <span className={`font-poppins font-bold ${text}`}>Incoming Mission</span>
                  </div>
                  <button onClick={() => setMissionPopup(false)} className={`md:hidden p-1 rounded-lg ${isDark ? 'hover:bg-white/10' : 'hover:bg-gray-100'}`}>
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="space-y-2 mb-3">
                  {[
                    { label: 'Incident', value: `${selectedMission.type} Emergency` },
                    { label: 'Priority Score', value: `${selectedMission.priority}/100`, accent: true },
                    { label: 'Severity', value: selectedMission.severity },
                    { label: 'Zone', value: selectedMission.zone },
                  ].map(item => (
                    <div key={item.label} className={`flex justify-between items-center py-1 border-b ${isDark ? 'border-white/5' : 'border-gray-100'} last:border-0`}>
                      <span className={`text-xs ${sub} font-inter`}>{item.label}</span>
                      <span className={`text-sm font-semibold font-inter ${item.accent ? 'text-orange-400 font-orbitron' : text}`}>{item.value}</span>
                    </div>
                  ))}
                </div>

                <h3 className={`text-sm font-bold font-poppins mb-2 ${text}`}>Select Route</h3>
                <div className="space-y-2">
                  {routes.map(route => (
                    <div
                      key={route.id}
                      onClick={() => setSelectedRouteIdx(route.id)}
                      className={`cursor-pointer p-3 rounded-xl border-2 transition-all flex items-center justify-between ${selectedRouteIdx === route.id ? (isDark ? 'border-blue-500 bg-blue-500/10' : 'border-blue-400 bg-blue-50') : (isDark ? 'border-white/10 bg-white/5 hover:border-white/30' : 'border-gray-200 bg-gray-50 hover:border-gray-300')}`}
                    >
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <div className="w-3 h-3 rounded-full" style={{ backgroundColor: route.color }} />
                          <span className={`text-sm font-bold ${text}`}>{route.label}</span>
                        </div>
                        <div className={`text-xs font-medium ${sub}`}>{route.type}</div>
                      </div>
                      <div className="text-right">
                        <div className={`font-orbitron font-bold text-sm`} style={{ color: route.color }}>{route.time}</div>
                        <div className={`text-xs ${sub}`}>{route.dist}</div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex gap-3 pt-2">
                  <button onClick={acceptMission} className="flex-1 py-2.5 rounded-xl bg-green-500 hover:bg-green-600 text-white font-semibold font-poppins flex items-center justify-center gap-2 transition-all">
                    <CheckCircle className="w-4 h-4" /> Accept Mission
                  </button>
                  <button onClick={() => setMissionPopup(false)} className={`px-4 py-2.5 rounded-xl border text-sm font-medium transition-all ${isDark ? 'border-white/20 text-gray-400 hover:bg-white/5' : 'border-gray-200 text-gray-500 hover:bg-gray-50'}`}>
                    Reject
                  </button>
                </div>
              </div>

              {/* Right Column: Map */}
              <div className="flex-1 h-64 md:h-auto min-h-[300px] relative rounded-xl overflow-hidden border border-white/10">
                <button onClick={() => setMissionPopup(false)} className={`absolute top-2 right-2 z-[1000] p-1.5 rounded-lg bg-black/50 text-white hover:bg-black/70 hidden md:block`}>
                  <X className="w-4 h-4" />
                </button>
                <MapContainer center={center} zoom={13} className="w-full h-full" zoomControl={false}>
                  <TileSwitch isDark={isDark} />
                  
                  {/* Routes */}
                  {routes.map(r => (
                    <Polyline
                      key={r.id}
                      positions={r.points}
                      color={r.color}
                      weight={selectedRouteIdx === r.id ? 6 : 3}
                      opacity={selectedRouteIdx === r.id ? 1 : 0.4}
                      dashArray={selectedRouteIdx === r.id ? undefined : '5, 10'}
                    />
                  ))}
                  
                  <Marker position={tPos} icon={createIcon('🚒', 24)} />
                  <Marker position={mPos} icon={createIcon(typeInfo[selectedMission.type]?.emoji || '🆘', 28)}>
                    <Popup>{selectedMission.type} Emergency</Popup>
                  </Marker>
                </MapContainer>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
