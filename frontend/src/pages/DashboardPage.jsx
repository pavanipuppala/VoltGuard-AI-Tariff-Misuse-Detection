import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  FaBolt,
  FaShieldAlt,
  FaExclamationTriangle,
  FaCheckCircle,
  FaChartBar,
  FaSearch, FaCloudUploadAlt,
  FaFileAlt,
  FaSignOutAlt,
  FaUser,
  FaTachometerAlt,
  FaInfoCircle,
  FaBars,
  FaSun,
  FaMoon
} from "react-icons/fa";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import "./DashboardPage.css";
import "./SidebarCollapse.css";
import NotificationBell from "../components/NotificationBell";

const COLORS = ["#a29bfe", "#f39c12"];

const barData = [
  { name: "Morning", Fraud: 20, Legitimate: 29 },
  { name: "Afternoon", Fraud: 15, Legitimate: 21 },
  { name: "Evening", Fraud: 42, Legitimate: 26 },
  { name: "Night", Fraud: 23, Legitimate: 24 },
];

const recentAlerts = [
  {
    id: "AP9999",
    category: "Agriculture",
    risk: "HIGH",
    prob: "100%",
    status: "FRAUD",
  },
  {
    id: "AP8821",
    category: "Agriculture",
    risk: "HIGH",
    prob: "95%",
    status: "FRAUD",
  },
  {
    id: "AP7742",
    category: "Agriculture",
    risk: "MEDIUM",
    prob: "62%",
    status: "FRAUD",
  },
  {
    id: "AP6631",
    category: "Agriculture",
    risk: "LOW",
    prob: "18%",
    status: "LEGITIMATE",
  },
  {
    id: "AP5510",
    category: "Domestic",
    risk: "LOW",
    prob: "5%",
    status: "LEGITIMATE",
  },
];

export default function DashboardPage({ theme, setTheme }) {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [stats, setStats] = useState({
    total: 5000,
    fraud: 397,
    legitimate: 4603,
    accuracy: 75,
  });

  useEffect(() => {
    const stored = localStorage.getItem("voltguard_user");
    if (!stored) {
      navigate("/login");
      return;
    }
    setUser(JSON.parse(stored));
  }, [navigate]);

  const toggleTheme = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
    localStorage.setItem('voltguard_theme', newTheme);
  };

  const pieData = [
    { name: "Legitimate", value: stats.legitimate },
    { name: "Fraud", value: stats.fraud },
  ];

  return (
    <>
      {/* ── Main Content ── */}
        {/* Header */}
        <div className="dash-header">
          <div>
            <h1>Dashboard</h1>
            <p>
              Welcome back, <strong>{user?.name}</strong> — {user?.role}
            </p>
          </div>
          <div className="dash-header-right" style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
            <div className="aptransco-badge">
              <FaShieldAlt /> APTRANSCO
            </div>
            <NotificationBell />
            <button className="theme-toggle-btn" onClick={toggleTheme} title="Toggle Theme">
              {theme === 'light' ? <FaMoon /> : <FaSun />}
            </button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="dash-stats">
          <div className="dash-card blue">
            <div className="dc-icon">
              <FaUser />
            </div>
            <div>
              <h3>{stats.total.toLocaleString()}</h3>
              <p>Total Consumers</p>
            </div>
          </div>
          <div className="dash-card red">
            <div className="dc-icon">
              <FaExclamationTriangle />
            </div>
            <div>
              <h3>{stats.fraud}</h3>
              <p>Fraud Detected</p>
            </div>
          </div>
          <div className="dash-card green">
            <div className="dc-icon">
              <FaCheckCircle />
            </div>
            <div>
              <h3>{stats.legitimate.toLocaleString()}</h3>
              <p>Legitimate</p>
            </div>
          </div>
          <div className="dash-card orange">
            <div className="dc-icon">
              <FaShieldAlt />
            </div>
            <div>
              <h3>{stats.accuracy}%</h3>
              <p>Model Accuracy</p>
            </div>
          </div>
        </div>

        {/* Charts Row */}
        <div className="dash-charts">
          {/* Pie Chart */}
          <div className="chart-card">
            <h3>🥧 Consumer Distribution</h3>
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={70}
                  outerRadius={110}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {pieData.map((_, i) => (
                    <Cell key={i} fill={COLORS[i]} stroke="none" />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    background: "var(--bg-secondary)",
                    border: "1px solid var(--border-color)",
                    borderRadius: "8px",
                    color: "var(--text-primary)",
                  }}
                />
                <Legend
                  formatter={(value) => (
                    <span style={{ color: "var(--text-secondary)", fontSize: "0.85rem" }}>
                      {value}
                    </span>
                  )}
                />
              </PieChart>
            </ResponsiveContainer>
            {/* Center Label */}
            <div className="pie-center-label">
              <span className="pcl-fraud">397 Fraud</span>
              <span className="pcl-divider">|</span>
              <span className="pcl-legit">4603 Legit</span>
            </div>
          </div>

          {/* Bar Chart */}
          <div className="chart-card">
            <h3>📊 Time-of-Use Pattern (%)</h3>
            <ResponsiveContainer width="90%" height={240}>
              <BarChart data={barData} barCategoryGap="35%" barSize={28}>
                <defs>
                  <linearGradient id="fraudGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#f39c12" stopOpacity={1} />
                    <stop offset="100%" stopColor="#d68910" stopOpacity={0.8} />
                  </linearGradient>
                  <linearGradient id="legitGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#a29bfe" stopOpacity={1} />
                    <stop offset="100%" stopColor="#6c5ce7" stopOpacity={0.8} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="var(--border-color)"
                  vertical={false}
                />
                <XAxis
                  dataKey="name"
                  stroke="#5d9cec"
                  tick={{ fill: "var(--text-secondary)", fontSize: 12 }}
                  axisLine={{ stroke: "var(--border-color)" }}
                  tickLine={false}
                />
                <YAxis
                  stroke="#5d9cec"
                  tick={{ fill: "var(--text-secondary)", fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => `${v}%`}
                />
                <Tooltip
                  contentStyle={{
                    background: "var(--bg-secondary)",
                    border: "1px solid var(--border-color)",
                    borderRadius: "8px",
                    color: "var(--text-primary)",
                  }}
                  formatter={(value) => [`${value}%`]}
                  cursor={{ fill: "rgba(52,152,219,0.05)" }}
                />
                <Bar
                  dataKey="Legitimate"
                  fill="url(#legitGrad)"
                  radius={[6, 6, 0, 0]}
                />
                <Bar
                  dataKey="Fraud"
                  fill="url(#fraudGrad)"
                  radius={[6, 6, 0, 0]}
                />
                <Legend
                  formatter={(value) => (
                    <span style={{ color: "var(--text-secondary)", fontSize: "0.85rem" }}>
                      {value}
                    </span>
                  )}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

      {/* Recent Alerts */}
        <div className="alerts-card">
          <div className="alerts-header">
            <h3>🚨 Recent Fraud Alerts</h3>
            <button
              className="view-all-btn"
              onClick={() => navigate("/reports")}
            >
              View All Reports →
            </button>
          </div>
          <table className="alerts-table">
            <thead>
              <tr>
                <th>Consumer ID</th>
                <th>Category</th>
                <th>Risk Level</th>
                <th>Fraud Probability</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {recentAlerts.map((a, i) => (
                <tr key={i}>
                  <td>
                    <strong>{a.id}</strong>
                  </td>
                  <td>{a.category}</td>
                  <td>
                    <span className={`risk-tag ${a.risk.toLowerCase()}`}>
                      {a.risk}
                    </span>
                  </td>
                  <td>
                    <strong>{a.prob}</strong>
                  </td>
                  <td>
                    <span
                      className={`status-tag ${a.status === "FRAUD" ? "fraud" : "legit"}`}
                    >
                      {a.status}
                    </span>
                  </td>
                  <td>
                    <button
                      className="action-btn"
                      onClick={() => navigate("/predict")}
                    >
                      Investigate
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
    </>
  );
}
