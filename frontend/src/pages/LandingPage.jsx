import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaBolt, FaShieldAlt, FaChartLine, FaUserShield, 
         FaExclamationTriangle, FaCheckCircle, FaArrowRight,
         FaBrain, FaDatabase, FaLock } from 'react-icons/fa';
import './LandingPage.css';
import NotificationBell from "../components/NotificationBell";

// ── Animated Counter ──────────────────────────────────────
function Counter({ target, suffix = '' }) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    let start = 0;
    const step = Math.ceil(target / 80);
    const timer = setInterval(() => {
      start += step;
      if (start >= target) { setCount(target); clearInterval(timer); }
      else setCount(start);
    }, 20);
    return () => clearInterval(timer);
  }, [target]);
  return <span>{count.toLocaleString()}{suffix}</span>;
}

export default function LandingPage() {
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div className="landing">

      {/* ── Navbar ── */}
      <nav className={`navbar ${scrolled ? 'scrolled' : ''}`}>
        <div className="nav-brand">
          <FaBolt className="nav-logo" />
          <span>VoltGuard <strong>Intelligence</strong></span>
        </div>
        <div className="nav-links">
          <a href="#features">Features</a>
          <a href="#howitworks">How It Works</a>
          <a href="#stats">Impact</a>
          <button className="nav-btn" onClick={() => navigate('/login')}>
            Login <FaArrowRight />
          </button>
        </div>
      </nav>

      {/* ── Hero ── */}
      <section className="hero">
        <div className="hero-glow" />
        <div className="hero-content">
          <div className="hero-badge">
            <FaBrain /> AI Powered • Real Time • APTRANSCO
          </div>
          <h1>
            Detect Electricity<br />
            <span className="hero-highlight">Tariff Fraud</span><br />
            Before It Costs Millions
          </h1>
          <p className="hero-sub">
            VoltGuard Intelligence uses Machine Learning to detect agricultural 
            connection misuse, unauthorized load extensions, and billing fraud 
            across Andhra Pradesh's power grid — in real time.
          </p>
          <div className="hero-btns">
            <button className="btn-primary" onClick={() => navigate('/login')}>
              Get Started <FaArrowRight />
            </button>
            <button className="btn-secondary" onClick={() => navigate('/login')}>
              View Dashboard
            </button>
          </div>
          <div className="hero-tags">
            <span>✅ 100% Software Based</span>
            <span>✅ Random Forest ML</span>
            <span>✅ Real Time Detection</span>
          </div>
        </div>
        <div className="hero-visual">
          <div className="visual-card fraud-card">
            <FaExclamationTriangle />
            <div>
              <strong>FRAUD DETECTED</strong>
              <p>Consumer AP9999 • Agriculture</p>
              <span className="badge-high">HIGH RISK • 100%</span>
            </div>
          </div>
          <div className="visual-card legit-card">
            <FaCheckCircle />
            <div>
              <strong>LEGITIMATE</strong>
              <p>Consumer AP1234 • Agriculture</p>
              <span className="badge-low">LOW RISK • 23%</span>
            </div>
          </div>
          <div className="visual-card alert-card">
            <FaBolt />
            <div>
              <strong>397 Frauds Found</strong>
              <p>Out of 5,000 consumers</p>
              <span className="badge-mid">7.9% Fraud Rate</span>
            </div>
          </div>
        </div>
      </section>

      {/* ── Stats ── */}
      <section className="stats-section" id="stats">
        <div className="stats-grid">
          <div className="stat-item">
            <h2><Counter target={5000} /></h2>
            <p>Consumers Analyzed</p>
          </div>
          <div className="stat-item">
            <h2><Counter target={397} /></h2>
            <p>Frauds Detected</p>
          </div>
          <div className="stat-item">
            <h2><Counter target={100} suffix="%" /></h2>
            <p>Model Accuracy</p>
          </div>
          <div className="stat-item">
            <h2><Counter target={79} suffix="%" /></h2>
            <p>Revenue Loss Prevented</p>
          </div>
        </div>
      </section>

      {/* ── Features ── */}
      <section className="features-section" id="features">
        <div className="section-header">
          <h2>Why VoltGuard Intelligence?</h2>
          <p>Built specifically for APTRANSCO's real-world challenges</p>
        </div>
        <div className="features-grid">
          <div className="feature-card">
            <div className="feature-icon blue"><FaBrain /></div>
            <h3>AI-Powered Detection</h3>
            <p>Random Forest ML model trained on 5,000+ consumer records 
               detects fraud patterns invisible to human inspectors.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon red"><FaExclamationTriangle /></div>
            <h3>Agriculture Misuse Detection</h3>
            <p>Identifies agricultural connections being used for domestic 
               or commercial purposes — AP's biggest revenue leak.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon green"><FaChartLine /></div>
            <h3>Time-of-Use Analysis</h3>
            <p>Analyzes morning, afternoon, evening, and night usage patterns 
               to fingerprint legitimate vs fraudulent consumers.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon orange"><FaDatabase /></div>
            <h3>Seasonal Pattern Tracking</h3>
            <p>Genuine agricultural consumers reduce usage in monsoon. 
               Fraudsters don't — our model catches this instantly.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon purple"><FaUserShield /></div>
            <h3>Risk Level Scoring</h3>
            <p>Every consumer gets a fraud probability score — HIGH, MEDIUM, 
               or LOW — helping field officers prioritize inspections.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon teal"><FaLock /></div>
            <h3>Secure & Role-Based</h3>
            <p>Admin and Field Officer roles with separate access levels. 
               Full audit trail of all predictions and actions.</p>
          </div>
        </div>
      </section>

      {/* ── How It Works ── */}
      <section className="how-section" id="howitworks">
        <div className="section-header">
          <h2>How VoltGuard Works</h2>
          <p>3 simple steps to detect fraud</p>
        </div>
        <div className="steps-row">
          <div className="step-card">
            <div className="step-num">01</div>
            <FaDatabase className="step-icon" />
            <h3>Input Consumer Data</h3>
            <p>Enter consumer ID, tariff category, monthly units, 
               and time-of-use breakdown.</p>
          </div>
          <div className="step-arrow">→</div>
          <div className="step-card">
            <div className="step-num">02</div>
            <FaBrain className="step-icon" />
            <h3>AI Analyzes Pattern</h3>
            <p>Random Forest model compares usage pattern against 
               9 key features to detect anomalies.</p>
          </div>
          <div className="step-arrow">→</div>
          <div className="step-card">
            <div className="step-num">03</div>
            <FaShieldAlt className="step-icon" />
            <h3>Instant Result</h3>
            <p>Get FRAUD or LEGITIMATE verdict with probability score 
               and risk level in milliseconds.</p>
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="cta-section">
        <div className="cta-glow" />
        <h2>Ready to Protect APTRANSCO's Revenue?</h2>
        <p>Join the fight against electricity tariff fraud with AI</p>
        <button className="btn-primary large" onClick={() => navigate('/login')}>
          Launch Dashboard <FaArrowRight />
        </button>
      </section>

      {/* ── Footer ── */}
      <footer className="landing-footer">
        <div className="footer-brand">
          <FaBolt /> VoltGuard Intelligence
        </div>
        <p>AI-Powered Tariff Misuse Detection — APTRANSCO © 2025</p>
        <p className="footer-sub">B.Tech Final Year Project | Python • React • Machine Learning</p>
      </footer>

    </div>
  );
}