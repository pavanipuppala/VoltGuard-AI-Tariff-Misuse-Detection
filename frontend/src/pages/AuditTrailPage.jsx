import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { FaHistory, FaCheckCircle, FaExclamationTriangle, FaSearch, FaCloudUploadAlt, FaBolt, FaUser, FaTachometerAlt, FaFileAlt, FaChartBar, FaInfoCircle, FaBars, FaSun, FaMoon } from "react-icons/fa";
import "./UserManagementPage.css"; // Reuse styling for simplicity
import "./SidebarCollapse.css";
import NotificationBell from "../components/NotificationBell";

export default function AuditTrailPage({ theme, setTheme }) {
  const navigate = useNavigate();
  const currentUser = JSON.parse(localStorage.getItem("voltguard_user") || "{}");
  const [logs, setLogs] = useState([]);
  const toggleTheme = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
    localStorage.setItem('voltguard_theme', newTheme);
  };

  useEffect(() => {
    if (currentUser.role !== "Admin") {
      navigate("/dashboard");
      return;
    }
    const fetchLogs = async () => {
      try {
        const res = await fetch("http://localhost:5000/api/audit");
        const data = await res.json();
        if (data.status === "success") setLogs(data.logs);
      } catch (err) {
        console.error("Failed to load audit logs", err);
      }
    };
    fetchLogs();
  }, [currentUser, navigate]);

  const getActionIcon = (action) => {
    if (action.includes("Login")) return <FaCheckCircle style={{ color: '#2ecc71' }} />;
    if (action.includes("Predict")) return <FaSearch style={{ color: '#7c8cf8' }} />;
    if (action.includes("User") || action.includes("Password")) return <FaExclamationTriangle style={{ color: '#f5a623' }} />;
    return <FaHistory />;
  };

  return (
    <>
        <div className="topbar">
          <div>
            <div className="page-title"><FaHistory /> Audit Trail</div>
            <div className="page-sub">Comprehensive log of all user activities and predictions</div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
            <button className="btn-primary" onClick={() => navigate('/dashboard')}>Back to Dashboard</button>
            <NotificationBell />
            <button className="theme-toggle-btn" onClick={toggleTheme} title="Toggle Theme">
              {theme === 'light' ? <FaMoon /> : <FaSun />}
            </button>
          </div>
        </div>

        <div className="content">
          <div className="card">
            <div className="card-title">📜 Action History</div>
            <table className="users-table">
              <thead>
                <tr>
                  <th>Timestamp</th>
                  <th>Action</th>
                  <th>User</th>
                  <th>Role</th>
                  <th>Details</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((log) => (
                  <tr key={log.id}>
                    <td style={{ color: 'var(--text-secondary)', fontSize: '12px' }}>{log.timestamp}</td>
                    <td>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 600 }}>
                        {getActionIcon(log.action)} {log.action}
                      </span>
                    </td>
                    <td><strong>{log.username}</strong></td>
                    <td>
                      <span className={`role-tag ${log.role === 'Admin' ? 'admin' : 'officer'}`}>
                        {log.role}
                      </span>
                    </td>
                    <td style={{ color: 'var(--text-secondary)' }}>{log.details}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
    </>
  );
}
