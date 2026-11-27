import React, { useState, useEffect } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate, Outlet } from "react-router-dom";

import LandingPage   from "./pages/LandingPage";
import LoginPage     from "./pages/LoginPage";
import DashboardPage from "./pages/DashboardPage";
import PredictPage   from "./pages/PredictPage";
import BulkPredictPage from "./pages/BulkPredictPage";
import ReportsPage   from "./pages/ReportsPage";
import AnalyticsPage from "./pages/AnalyticsPage";
import AboutPage     from "./pages/AboutPage";
import UserManagementPage from "./pages/UserManagementPage";
import AuditTrailPage from "./pages/AuditTrailPage";
import ConsumerProfilePage from "./pages/ConsumerProfilePage";
import Sidebar from "./components/Sidebar";

// ─── Auth Guard ───────────────────────────────────────────
function ProtectedRoute({ children }) {
  const user = localStorage.getItem("voltguard_user");
  if (!user) return <Navigate to="/login" replace />;
  return children;
}

// ─── Main Layout Wrapper ──────────────────────────────────
function MainLayout({ theme, setTheme, collapsed, setCollapsed }) {
  return (
    <div className="dashboard">
      <Sidebar collapsed={collapsed} setCollapsed={setCollapsed} />
      <main className={`main-content ${collapsed ? 'collapsed' : ''}`}>
        <Outlet context={{ theme, setTheme }} />
      </main>
    </div>
  );
}

// ─── App ──────────────────────────────────────────────────
export default function App() {
  const [theme, setTheme] = useState(
    localStorage.getItem('voltguard_theme') || 'dark'
  );
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const dashProps = { theme, setTheme, collapsed, setCollapsed };

  return (
    <Router>
      <Routes>

        {/* Public Routes */}
        <Route path="/"      element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />

        {/* Protected Routes inside Global Layout */}
        <Route element={<ProtectedRoute><MainLayout theme={theme} setTheme={setTheme} collapsed={collapsed} setCollapsed={setCollapsed} /></ProtectedRoute>}>
          <Route path="/dashboard" element={<DashboardPage theme={theme} setTheme={setTheme} />} />
          <Route path="/predict" element={<PredictPage theme={theme} setTheme={setTheme} />} />
          <Route path="/bulk-upload" element={<BulkPredictPage theme={theme} setTheme={setTheme} />} />
          <Route path="/reports" element={<ReportsPage theme={theme} setTheme={setTheme} />} />
          <Route path="/analytics" element={<AnalyticsPage theme={theme} setTheme={setTheme} />} />
          <Route path="/users" element={<UserManagementPage theme={theme} setTheme={setTheme} />} />
          <Route path="/audit" element={<AuditTrailPage theme={theme} setTheme={setTheme} />} />
          <Route path="/about" element={<AboutPage theme={theme} setTheme={setTheme} />} />
          <Route path="/consumer/:id" element={<ConsumerProfilePage theme={theme} setTheme={setTheme} />} />
        </Route>

        {/* Unknown → Landing */}
        <Route path="*" element={<Navigate to="/" replace />} />

      </Routes>
    </Router>
  );
}