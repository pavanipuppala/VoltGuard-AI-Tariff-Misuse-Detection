import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaBolt, FaUser, FaLock, FaEye, FaEyeSlash, FaShieldAlt } from 'react-icons/fa';
import './LoginPage.css';
import NotificationBell from "../components/NotificationBell";

export default function LoginPage() {
  const navigate  = useNavigate();
  const [form, setForm]       = useState({ username: '', password: '' });
  const [showPass, setShowPass] = useState(false);
  const [error, setError]     = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    setError('');
    if (!form.username || !form.password) {
      setError('Please enter username and password!');
      return;
    }
    setLoading(true);

    try {
      const resp = await fetch('http://localhost:5000/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form)
      });
      const data = await resp.json();

      if (data.status === 'success') {
        localStorage.setItem('voltguard_user', JSON.stringify(data.user));
        navigate('/dashboard');
      } else {
        setError(data.error || 'Invalid username or password!');
        setLoading(false);
      }
    } catch (err) {
      setError('Failed to connect to server. Ensure backend is running.');
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      {/* Left Panel */}
      <div className="login-left">
        <div className="login-left-content">
          <div className="login-brand" onClick={() => navigate('/')}>
            <FaBolt className="brand-icon" />
            <span>VoltGuard <strong>Intelligence</strong></span>
          </div>
          <h2>Protecting AP's Power Grid with AI</h2>
          <p>Detect tariff misuse, prevent revenue loss, and secure electricity distribution across Andhra Pradesh.</p>
          <div className="login-features">
            <div className="lf-item">
              <FaShieldAlt /> AI-Powered Fraud Detection
            </div>
            <div className="lf-item">
              <FaShieldAlt /> Real-Time Risk Analysis
            </div>
            <div className="lf-item">
              <FaShieldAlt /> APTRANSCO Authorized System
            </div>
          </div>
          <div className="login-stats">
            <div className="ls-item">
              <h3>5,000+</h3>
              <p>Consumers</p>
            </div>
            <div className="ls-item">
              <h3>397</h3>
              <p>Frauds Found</p>
            </div>
            <div className="ls-item">
              <h3>100%</h3>
              <p>Accuracy</p>
            </div>
          </div>
        </div>
      </div>

      {/* Right Panel */}
      <div className="login-right">
        <div className="login-box">
          <div className="login-header">
            <div className="login-icon">
              <FaBolt />
            </div>
            <h2>Welcome Back</h2>
            <p>Sign in to VoltGuard Intelligence</p>
          </div>

          {/* Demo Credentials */}
          <div className="demo-creds">
            <p>🔑 Demo Credentials:</p>
            <div className="cred-row">
              <span>Admin:</span>
              <code>admin / admin123</code>
            </div>
            <div className="cred-row">
              <span>Officer:</span>
              <code>officer / officer123</code>
            </div>
          </div>

          {/* Form */}
          <div className="login-form">
            <div className="input-group">
              <label>Username</label>
              <div className="input-wrap">
                <FaUser className="input-icon" />
                <input
                  type="text"
                  placeholder="Enter username"
                  value={form.username}
                  onChange={e => setForm({...form, username: e.target.value})}
                  onKeyDown={e => e.key === 'Enter' && handleLogin()}
                />
              </div>
            </div>

            <div className="input-group">
              <label>Password</label>
              <div className="input-wrap">
                <FaLock className="input-icon" />
                <input
                  type={showPass ? 'text' : 'password'}
                  placeholder="Enter password"
                  value={form.password}
                  onChange={e => setForm({...form, password: e.target.value})}
                  onKeyDown={e => e.key === 'Enter' && handleLogin()}
                />
                <button className="eye-btn" onClick={() => setShowPass(!showPass)}>
                  {showPass ? <FaEyeSlash /> : <FaEye />}
                </button>
              </div>
            </div>

            {error && <div className="error-msg">⚠️ {error}</div>}

            <button
              className="login-btn"
              onClick={handleLogin}
              disabled={loading}
            >
              {loading ? (
                <span className="loading-dots">
                  <span />Signing In...
                </span>
              ) : '🔐 Sign In'}
            </button>
          </div>

          <div className="login-footer-text">
            <p>APTRANSCO © 2025 | VoltGuard Intelligence</p>
            <p>B.Tech Final Year Project</p>
          </div>
        </div>
      </div>
    </div>
  );
}