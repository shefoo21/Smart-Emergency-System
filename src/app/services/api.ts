import axios from 'axios';

const API_BASE = 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE,
  headers: { 'Content-Type': 'application/json' },
});

// ── Auth ─────────────────────────────────────────────────────
export const loginUser = (username: string, password: string) =>
  api.post('/login', { username, password }).then(r => r.data);

// ── Reports ──────────────────────────────────────────────────
export const getReports = () => api.get('/reports').then(r => r.data);

export const createReport = (data: any) => {
  // If there's an image File object in data.image, we must use FormData
  if (data.image instanceof File) {
    const formData = new FormData();
    Object.keys(data).forEach(key => {
      if (data[key] !== undefined && data[key] !== null) {
        formData.append(key, data[key]);
      }
    });
    return api.post('/reports', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }).then(r => r.data);
  }
  // Otherwise, send as JSON
  return api.post('/reports', data).then(r => r.data);
};

export const updateReportStatus = (id: string, data: { status?: string; team_id?: string | null }) =>
  api.put(`/reports/${id}/status`, data).then(r => r.data);

// ── Teams ────────────────────────────────────────────────────
export const getTeams = () => api.get('/teams').then(r => r.data);

export const updateTeamStatus = (id: string, data: { status?: string; active_mission_id?: string | null }) =>
  api.put(`/teams/${id}/status`, data).then(r => r.data);

// ── Hospitals ────────────────────────────────────────────────
export const getHospitals = () => api.get('/hospitals').then(r => r.data);

// ── Dispatch Messages ────────────────────────────────────────
export const getDispatchMessages = () => api.get('/dispatch-messages').then(r => r.data);
export const sendDispatchMessage = (sender: string, message_text: string) =>
  api.post('/dispatch-messages', { sender, message_text }).then(r => r.data);

// ── Notifications ────────────────────────────────────────────
export const getNotifications = () => api.get('/notifications').then(r => r.data);
export const markNotificationsRead = () => api.put('/notifications/read-all').then(r => r.data);
// ── Analytics ────────────────────────────────────────────────
export const getAnalytics = () => api.get('/analytics').then(r => r.data);

export default api;
