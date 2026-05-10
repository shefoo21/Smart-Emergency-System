import { useState, useEffect } from 'react';
import { useTheme } from '../../context/ThemeContext';
import { Radio, Send, CheckCircle, AlertTriangle, Clock, MapPin, X } from 'lucide-react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { getReports, getTeams, getDispatchMessages, sendDispatchMessage, updateReportStatus, updateTeamStatus } from '../../services/api';
import { getSocket } from '../../services/socket';

export default function AdminDispatch() {
  const { isDark } = useTheme();
  const [selectedReport, setSelectedReport] = useState<string | null>(null);
  const [selectedTeam, setSelectedTeam] = useState<string | null>(null);
  const [dispatched, setDispatched] = useState<Record<string, string>>({});
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState<{ from: string; text: string; time: string }[]>([]);
  const [allReports, setAllReports] = useState<any[]>([]);
  const [allTeams, setAllTeams] = useState<any[]>([]);
  const [statusModalTeam, setStatusModalTeam] = useState<any | null>(null);

  // Fix Leaflet icons
  if (!(L.Icon.Default.prototype as any)._getIconUrl) {
    L.Icon.Default.mergeOptions({
      iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
      iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
      shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
    });
  }

  // Fetch initial data
  useEffect(() => {
    getReports().then(setAllReports).catch(console.error);
    getTeams().then(setAllTeams).catch(console.error);
    getDispatchMessages().then((msgs: any[]) => {
      setMessages(msgs.map(m => ({ from: m.sender, text: m.text, time: m.time })));
    }).catch(console.error);
  }, []);

  // Socket: real-time
  useEffect(() => {
    const socket = getSocket();
    socket.on('new_report', (report: any) => setAllReports(prev => [report, ...prev]));
    socket.on('report_updated', (updated: any) => setAllReports(prev => prev.map(r => r.id === updated.id ? updated : r)));
    socket.on('team_updated', (updated: any) => setAllTeams(prev => prev.map(t => t.id === updated.id ? updated : t)));
    socket.on('new_dispatch_message', (msg: any) => {
      setMessages(prev => [...prev, { from: msg.sender, text: msg.text, time: msg.time }]);
    });
    return () => { socket.off('new_report'); socket.off('report_updated'); socket.off('team_updated'); socket.off('new_dispatch_message'); };
  }, []);

  const panel = isDark ? 'bg-[#111827] border-white/10' : 'bg-white border-gray-200';
  const text = isDark ? 'text-[#F8FAFC]' : 'text-gray-900';
  const sub = isDark ? 'text-gray-400' : 'text-gray-500';
  const input = isDark ? 'bg-white/5 border-white/10 text-white placeholder-gray-500' : 'bg-gray-50 border-gray-200 text-gray-800 placeholder-gray-400';

  const pendingReports = allReports.filter(r => r.status === 'Pending' || r.status === 'Assigned');
  const availableTeams = allTeams.filter(t => t.status === 'Available');

  async function dispatch() {
    if (!selectedReport || !selectedTeam) return;
    try {
      // Update report: assign team + set status to Assigned
      await updateReportStatus(selectedReport, { status: 'Assigned', team_id: selectedTeam });
      // Update team: set status to Assigned + set active mission
      await updateTeamStatus(selectedTeam, { status: 'Assigned', active_mission_id: selectedReport });
      // Send dispatch message
      await sendDispatchMessage('Dispatch', `Team ${selectedTeam} dispatched to ${selectedReport}`);

      setDispatched(prev => ({ ...prev, [selectedReport!]: selectedTeam! }));
    } catch (err) {
      console.error('Dispatch failed:', err);
    }
    setSelectedReport(null);
    setSelectedTeam(null);
  }

  async function sendMsg() {
    if (!message.trim()) return;
    try {
      await sendDispatchMessage('Admin', message);
    } catch (err) {
      console.error('Send message failed:', err);
    }
    setMessage('');
  }

  return (
    <div className="p-5 grid grid-cols-1 lg:grid-cols-3 gap-5">
      {/* Reports Queue */}
      <div className={`rounded-2xl border p-5 ${panel}`}>
        <div className="flex items-center gap-2 mb-4">
          <AlertTriangle className="w-4 h-4 text-orange-400" />
          <h2 className={`font-poppins font-semibold ${text}`}>Pending Reports</h2>
          <span className="ml-auto px-2 py-0.5 rounded-full bg-orange-500/20 text-orange-400 text-xs">{pendingReports.length}</span>
        </div>
        <div className="space-y-2">
          {pendingReports.map(r => (
            <button key={r.id} onClick={() => setSelectedReport(s => s === r.id ? null : r.id)}
              className={`w-full text-left p-3 rounded-xl border transition-all ${selectedReport === r.id ? (isDark ? 'border-blue-500 bg-blue-500/10' : 'border-blue-400 bg-blue-50') : (isDark ? 'border-white/10 bg-white/5 hover:border-white/20' : 'border-gray-200 bg-gray-50 hover:border-gray-300')}`}>
              <div className="flex items-center justify-between">
                <span className="font-orbitron text-xs text-blue-400">{r.id}</span>
                <span className={`text-xs px-1.5 py-0.5 rounded ${r.severity === 'Critical' ? 'bg-red-500/20 text-red-400' : r.severity === 'High' ? 'bg-orange-500/20 text-orange-400' : 'bg-yellow-500/20 text-yellow-400'}`}>{r.severity}</span>
              </div>
              <div className={`text-xs font-inter mt-1 ${text}`}>{r.type} — Zone {r.zone}</div>
              <div className={`flex items-center gap-1 text-xs ${sub} mt-0.5`}><Clock className="w-3 h-3" />{r.created}</div>
              {dispatched[r.id] && (
                <div className="flex items-center gap-1 text-xs text-green-400 mt-1">
                  <CheckCircle className="w-3 h-3" /> Assigned: {dispatched[r.id]}
                </div>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Teams & Dispatch */}
      <div className={`rounded-2xl border p-5 ${panel} flex flex-col`}>
        <div className="flex items-center gap-2 mb-4">
          <Radio className="w-4 h-4 text-green-400" />
          <h2 className={`font-poppins font-semibold ${text}`}>All Teams</h2>
          <span className="ml-auto px-2 py-0.5 rounded-full bg-green-500/20 text-green-400 text-xs">{availableTeams.length} Available</span>
        </div>
        <div className="space-y-3 flex-1 overflow-y-auto pr-2 pb-2">
          {allTeams.map(team => (
            <div key={team.id}
              className={`w-full text-left p-3 rounded-xl border transition-all ${selectedTeam === team.id ? (isDark ? 'border-blue-500 bg-blue-500/10' : 'border-blue-400 bg-blue-50') : (isDark ? 'border-white/10 bg-white/5' : 'border-gray-200 bg-gray-50')}`}
            >
              <div className="flex items-center justify-between">
                <span className="font-orbitron text-xs">{team.id}</span>
                <span className={`text-xs px-1.5 py-0.5 rounded-full ${team.status === 'Available' ? 'bg-green-500/20 text-green-400' : team.status === 'On Route' ? 'bg-purple-500/20 text-purple-400' : 'bg-blue-500/20 text-blue-400'}`}>{team.status}</span>
              </div>
              <div className={`text-xs font-inter mt-0.5 ${sub}`}>{team.type} · Zone {team.zone}</div>
              <div className={`flex items-center gap-2 text-xs ${sub} mt-0.5 mb-2`}>
                <span>⛽ {team.fuel}%</span>
                <span><MapPin className="w-3 h-3 inline" /> Zone {team.zone}</span>
              </div>
              <div className="grid grid-cols-2 gap-2 mt-2 pt-2 border-t border-gray-500/20">
                {team.status === 'Available' ? (
                  <button
                    onClick={() => setSelectedTeam(team.id)}
                    className={`col-span-2 py-1.5 rounded-md text-xs font-medium transition-colors ${selectedTeam === team.id ? 'bg-blue-600 text-white' : (isDark ? 'bg-white/10 hover:bg-white/20 text-white' : 'bg-blue-100 hover:bg-blue-200 text-blue-800')}`}
                  >
                    Select for Mission
                  </button>
                ) : (
                  <>
                    <button
                      onClick={() => updateTeamStatus(team.id, { status: 'Available', active_mission_id: null })}
                      className={`py-1.5 rounded-md text-xs font-medium transition-colors ${isDark ? 'bg-orange-500/20 hover:bg-orange-500/30 text-orange-400' : 'bg-orange-100 hover:bg-orange-200 text-orange-800'}`}
                    >
                      Recall from Mission
                    </button>
                    <button
                      onClick={() => setStatusModalTeam(team)}
                      className={`py-1.5 rounded-md text-xs font-medium transition-colors ${isDark ? 'bg-blue-500/20 hover:bg-blue-500/30 text-blue-400' : 'bg-blue-100 hover:bg-blue-200 text-blue-800'}`}
                    >
                      View Status
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
        <button
          onClick={dispatch}
          disabled={!selectedReport || !selectedTeam}
          className="mt-4 w-full py-3 rounded-xl font-bold font-poppins text-white flex items-center justify-center gap-2 transition-all disabled:opacity-40 disabled:cursor-not-allowed bg-blue-600 hover:bg-blue-700 shadow-lg shadow-blue-500/20"
        >
          <Send className="w-4 h-4" />
          {selectedReport && selectedTeam ? `Dispatch ${selectedTeam} → ${selectedReport}` : 'Select Report & Team'}
        </button>
      </div>

      {/* Communication Channel */}
      <div className={`rounded-2xl border p-5 ${panel} flex flex-col`}>
        <div className="flex items-center gap-2 mb-4">
          <Radio className="w-4 h-4 text-blue-400 animate-pulse" />
          <h2 className={`font-poppins font-semibold ${text}`}>Communication</h2>
          <div className="ml-auto flex items-center gap-1">
            <div className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
            <span className="text-xs text-green-400">Open</span>
          </div>
        </div>
        <div className="flex-1 space-y-2 overflow-y-auto scrollbar-thin max-h-72 mb-3">
          {messages.map((msg, i) => (
            <div key={i} className={`p-2.5 rounded-xl text-xs ${msg.from === 'Admin' ? (isDark ? 'bg-blue-500/20 border border-blue-500/30 ml-6' : 'bg-blue-50 border border-blue-200 ml-6') : (isDark ? 'bg-white/5 border border-white/10' : 'bg-gray-50 border border-gray-200')}`}>
              <div className="flex justify-between mb-0.5">
                <span className={`font-medium ${msg.from === 'Dispatch' ? 'text-green-400' : msg.from === 'Admin' ? 'text-blue-400' : sub}`}>{msg.from}</span>
                <span className={`font-orbitron ${sub}`}>{msg.time}</span>
              </div>
              <span className={`font-inter ${text}`}>{msg.text}</span>
            </div>
          ))}
        </div>
        <div className="flex gap-2">
          <input
            value={message}
            onChange={e => setMessage(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && sendMsg()}
            placeholder="Broadcast message..."
            className={`flex-1 px-3 py-2 rounded-xl border text-sm font-inter outline-none ${input}`}
          />
          <button onClick={sendMsg} className="px-3 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white transition-all">
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
      
      {/* Team Status Modal */}
      {statusModalTeam && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={() => setStatusModalTeam(null)}>
          <div className={`w-full max-w-lg rounded-2xl border p-6 animate-slide-in-up ${isDark ? 'bg-[#111827] border-white/10' : 'bg-white border-gray-200'}`} onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className={`font-poppins font-bold text-lg ${text}`}>Team Status: {statusModalTeam.id}</h3>
              <button onClick={() => setStatusModalTeam(null)} className={`p-1.5 rounded-lg ${isDark ? 'hover:bg-white/10' : 'hover:bg-gray-100'}`}><X className="w-5 h-5" /></button>
            </div>
            
            <div className="grid grid-cols-2 gap-4 mb-4 text-sm">
              <div className={`p-3 rounded-xl ${isDark ? 'bg-white/5' : 'bg-gray-50'}`}>
                <div className={sub}>Status</div>
                <div className={`font-medium ${statusModalTeam.status === 'Available' ? 'text-green-400' : 'text-blue-400'}`}>{statusModalTeam.status}</div>
              </div>
              <div className={`p-3 rounded-xl ${isDark ? 'bg-white/5' : 'bg-gray-50'}`}>
                <div className={sub}>Mission</div>
                <div className="font-orbitron">{statusModalTeam.mission || 'None'}</div>
              </div>
              <div className={`p-3 rounded-xl ${isDark ? 'bg-white/5' : 'bg-gray-50'}`}>
                <div className={sub}>Fuel Level</div>
                <div>{statusModalTeam.fuel}%</div>
              </div>
              <div className={`p-3 rounded-xl ${isDark ? 'bg-white/5' : 'bg-gray-50'}`}>
                <div className={sub}>Estimated Arrival</div>
                <div>{statusModalTeam.status === 'Available' ? '—' : '14 mins'}</div>
              </div>
            </div>
            
            {statusModalTeam.lat && statusModalTeam.lng ? (
              <div className="h-64 rounded-xl overflow-hidden border border-white/10">
                <MapContainer center={[statusModalTeam.lat, statusModalTeam.lng]} zoom={14} className="w-full h-full">
                  <TileLayer
                    url={isDark ? 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png' : 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png'}
                  />
                  <Marker position={[statusModalTeam.lat, statusModalTeam.lng]}>
                    <Popup>{statusModalTeam.id} ({statusModalTeam.type})</Popup>
                  </Marker>
                </MapContainer>
              </div>
            ) : (
              <div className={`h-40 flex items-center justify-center rounded-xl border border-dashed ${isDark ? 'border-white/10 text-gray-500' : 'border-gray-300 text-gray-400'}`}>
                No GPS signal available for this team.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
