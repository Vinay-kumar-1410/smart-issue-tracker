import { useCallback, useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { useAuth } from './hooks/useAuth';
import { adminService } from './services/adminService';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardPage from './pages/DashboardPage';
import IssuesPage from './pages/IssuesPage';
import IssueDetailPage from './pages/IssueDetailPage';
import AdminUsersPage from './pages/AdminUsersPage';
import AdminSetupPage from './pages/AdminSetupPage';
import AnalyticsPage from './pages/AnalyticsPage';
import NotificationsPage from './pages/NotificationsPage';

function AppRoutes() {
  const { user } = useAuth();
  const [unreadCount, setUnreadCount] = useState(0);

  const refreshUnread = useCallback(() => {
    if (!user) {
      setUnreadCount(0);
      return;
    }
    adminService.getUnreadCount()
      .then((res) => setUnreadCount(res.unreadCount || 0))
      .catch(() => {});
  }, [user]);

  useEffect(() => {
    refreshUnread();
    if (!user) return;
    const timer = setInterval(refreshUnread, 15000);
    return () => clearInterval(timer);
  }, [user, refreshUnread]);

  return (
    <>
      <Navbar unreadCount={unreadCount} />
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        <Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
        <Route path="/issues" element={<ProtectedRoute><IssuesPage /></ProtectedRoute>} />
        <Route path="/issues/:id" element={<ProtectedRoute><IssueDetailPage onRefreshNotifications={refreshUnread} /></ProtectedRoute>} />
        <Route path="/notifications" element={<ProtectedRoute><NotificationsPage onRefreshNotifications={refreshUnread} /></ProtectedRoute>} />

        <Route path="/admin/users" element={<ProtectedRoute allowedRoles={['ADMIN']}><AdminUsersPage /></ProtectedRoute>} />
        <Route path="/admin/setup" element={<ProtectedRoute allowedRoles={['ADMIN']}><AdminSetupPage /></ProtectedRoute>} />
        <Route path="/analytics" element={<ProtectedRoute allowedRoles={['ADMIN']}><AnalyticsPage /></ProtectedRoute>} />

        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  );
}