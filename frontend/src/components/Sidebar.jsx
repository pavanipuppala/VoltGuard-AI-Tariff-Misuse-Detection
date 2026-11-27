import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  FaBolt, FaBars, FaTachometerAlt,
  FaSearch, FaCloudUploadAlt, FaFileAlt, FaChartBar,
  FaInfoCircle, FaSignOutAlt, FaUser
} from 'react-icons/fa';
import './Sidebar.css';

export default function Sidebar({ collapsed, setCollapsed }) {
  const navigate  = useNavigate();
  const location  = useLocation();
  const user      = JSON.parse(localStorage.getItem('voltguard_user') || '{}');

  const handleLogout = () => {
    localStorage.removeItem('voltguard_user');
    navigate('/');
  };

  const navItems = [
    { icon: <FaTachometerAlt />, label: 'Dashboard', path: '/dashboard' },
    { icon: <FaSearch />,        label: 'Predict',   path: '/predict'   },
    { icon: <FaCloudUploadAlt />, label: "Bulk Upload",    path: "/bulk-upload" },
    { icon: <FaFileAlt />,       label: 'Reports',   path: '/reports'   },
    { icon: <FaChartBar />,      label: 'Analytics', path: '/analytics' },
    { icon: <FaInfoCircle />,    label: 'About',     path: '/about'     },
  ];

  return (
    <aside className={`sidebar ${collapsed ? 'collapsed' : ''}`}>

      {/* Brand + Toggle */}
      <div className="sidebar-brand">
        <div className="brand-left">
          <FaBolt className="sb-logo" />
          {!collapsed && <span>VoltGuard</span>}
        </div>
        <button
          className="toggle-btn"
          onClick={() => setCollapsed(!collapsed)}
          title={collapsed ? 'Expand' : 'Collapse'}
        >
          <FaBars />
        </button>
      </div>

      {/* Nav Items */}
      <nav className="sidebar-nav">
        {navItems.map((item) => (
          <button
            key={item.path}
            className={`nav-item ${location.pathname === item.path ? 'active' : ''}`}
            onClick={() => navigate(item.path)}
            title={collapsed ? item.label : ''}
          >
            <span className="nav-icon">{item.icon}</span>
            {!collapsed && <span className="nav-label">{item.label}</span>}
          </button>
        ))}

        {user?.role === 'Admin' && (
          <>
            <div className="nav-divider" style={{height:'1px', background:'var(--border-color)', margin:'10px 0'}}></div>
            <button
              className={`nav-item ${location.pathname === '/users' ? 'active' : ''}`}
              onClick={() => navigate('/users')}
              title={collapsed ? 'Users' : ''}
            >
              <span className="nav-icon"><FaUser /></span>
              {!collapsed && <span className="nav-label">Users</span>}
            </button>
            <button
              className={`nav-item ${location.pathname === '/audit' ? 'active' : ''}`}
              onClick={() => navigate('/audit')}
              title={collapsed ? 'Audit' : ''}
            >
              <span className="nav-icon"><FaFileAlt /></span>
              {!collapsed && <span className="nav-label">Audit</span>}
            </button>
          </>
        )}
      </nav>

      {/* Bottom User + Logout */}
      <div className="sidebar-bottom">
        <div className={`sidebar-user ${collapsed ? 'centered' : ''}`}>
          <FaUser className="su-icon" />
          {!collapsed && (
            <div>
              <p className="su-name">{user?.name}</p>
              <p className="su-role">{user?.role}</p>
            </div>
          )}
        </div>
        <button
          className={`logout-btn ${collapsed ? 'icon-only' : ''}`}
          onClick={handleLogout}
          title="Logout"
        >
          <FaSignOutAlt />
          {!collapsed && <span>Logout</span>}
        </button>
      </div>

    </aside>
  );
}