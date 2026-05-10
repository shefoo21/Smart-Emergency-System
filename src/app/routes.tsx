import { createBrowserRouter, Navigate } from 'react-router';
import RoleSelection from './pages/RoleSelection';
import CitizenPortal from './pages/citizen/CitizenPortal';
import CitizenTracking from './pages/citizen/CitizenTracking';
import TeamLogin from './pages/team/TeamLogin';
import TeamDashboard from './pages/team/TeamDashboard';
import TeamNavigation from './pages/team/TeamNavigation';
import TeamArrived from './pages/team/TeamArrived';
import AdminLogin from './pages/admin/AdminLogin';
import AdminLayout from './pages/admin/AdminLayout';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminMap from './pages/admin/AdminMap';
import AdminReports from './pages/admin/AdminReports';
import AdminHospitals from './pages/admin/AdminHospitals';
import AdminAnalytics from './pages/admin/AdminAnalytics';
import AdminSimulation from './pages/admin/AdminSimulation';
import AdminSettings from './pages/admin/AdminSettings';
import AdminDispatch from './pages/admin/AdminDispatch';
import AdminTeams from './pages/admin/AdminTeams';

export const router = createBrowserRouter([
  { path: '/', Component: RoleSelection },
  { path: '/citizen', Component: CitizenPortal },
  { path: '/citizen/tracking', Component: CitizenTracking },
  { path: '/team/login', Component: TeamLogin },
  { path: '/team/dashboard', Component: TeamDashboard },
  { path: '/team/navigation', Component: TeamNavigation },
  { path: '/team/arrived', Component: TeamArrived },
  { path: '/admin/login', Component: AdminLogin },
  {
    path: '/admin',
    Component: AdminLayout,
    children: [
      { index: true, Component: AdminDashboard },
      { path: 'map', Component: AdminMap },
      { path: 'reports', Component: AdminReports },
      { path: 'dispatch', Component: AdminDispatch },
      { path: 'teams', Component: AdminTeams },
      { path: 'hospitals', Component: AdminHospitals },
      { path: 'analytics', Component: AdminAnalytics },
      { path: 'simulation', Component: AdminSimulation },
      { path: 'settings', Component: AdminSettings },
    ],
  },
  { path: '*', element: <Navigate to="/" replace /> },
]);
