import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaBolt, FaUser, FaTachometerAlt, FaSearch, FaCloudUploadAlt, FaFileAlt, FaChartBar, FaInfoCircle, FaBars, FaSun, FaMoon } from "react-icons/fa";
import "./AboutPage.css";
import "./SidebarCollapse.css";
import NotificationBell from "../components/NotificationBell";

export default function AboutPage({ theme, setTheme }) {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("voltguard_user") || "{}");
  const [activeSection, setActiveSection] = useState("project");
  const toggleTheme = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
    localStorage.setItem('voltguard_theme', newTheme);
  };

  return (
    <>
      {/* ── Main ── */}
        <div className="topbar">
          <div>
            <div className="page-title">ℹ️ About</div>
            <div className="page-sub">
              Project overview, team & technology stack
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
            <span className="badge">🛡 APTRANSCO</span>
            <NotificationBell />
            <button className="theme-toggle-btn" onClick={toggleTheme} title="Toggle Theme">
              {theme === 'light' ? <FaMoon /> : <FaSun />}
            </button>
          </div>
        </div>

        <div className="content">
          {/* Section tabs */}
          <div className="tabs">
            {[
              { id: "project", label: "🎯 Project" },
              { id: "guide", label: "📖 User Guide" },
              { id: "engine", label: "🧠 AI Engine" }
            ].map((t) => (
              <button
                key={t.id}
                className={`tab-btn ${activeSection === t.id ? "tab-active" : ""}`}
                onClick={() => setActiveSection(t.id)}
              >
                {t.label}
              </button>
            ))}
          </div>

          {/* ══ PROJECT ══ */}
          {activeSection === "project" && (
            <div className="fade-in">
              {/* Hero banner */}
              <div className="project-hero">
                <div className="hero-left">
                  <div className="hero-badge">⚡ B.Tech Final Year Project</div>
                  <h1 className="hero-title">
                    VoltGuard <span className="hero-accent">Intelligence</span>
                  </h1>
                  <p className="hero-sub">
                    AI-Powered Tariff Misuse Detection System for APTRANSCO —
                    detecting electricity connection fraud across Agriculture,
                    Domestic, Commercial, and Industrial sectors using Machine
                    Learning and time-series pattern analysis.
                  </p>
                  <div className="hero-tags">
                    <span className="htag">✅ 100% Software Based</span>
                    <span className="htag">✅ Random Forest ML</span>
                    <span className="htag">✅ Real-Time Detection</span>
                    <span className="htag">✅ APTRANSCO Authorized</span>
                  </div>
                </div>
                <div className="hero-stats-col">
                  {[
                    {
                      val: "5,000+",
                      label: "Consumers Analyzed",
                      color: "#7c8cf8",
                    },
                    { val: "397", label: "Frauds Detected", color: "#e74c3c" },
                    { val: "100%", label: "Model Accuracy", color: "#2ecc71" },
                    {
                      val: "7.9%",
                      label: "Fraud Rate Found",
                      color: "#f5a623",
                    },
                  ].map((s) => (
                    <div key={s.label} className="hstat">
                      <div className="hstat-val" style={{ color: s.color }}>
                        {s.val}
                      </div>
                      <div className="hstat-label">{s.label}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Problem + Solution */}
              <div className="two-col mt-20">
                <div className="card">
                  <div className="card-title">⚠ Problem Statement</div>
                  <p className="card-para">
                    Electricity distribution networks face massive revenue losses due to 
                    tariff misuse across different consumer categories. Scenarios like using 
                    a subsidized Agricultural connection (LT-IV) for Commercial purposes, or 
                    running Industrial workshops on Domestic lines, are widespread.
                  </p>
                  <p className="card-para">
                    To effectively combat this, APTRANSCO needs a unified system that monitors 
                    and audits the 4 primary categories — Agriculture, Domestic, Commercial, 
                    and Industrial — identifying anomalies with precision.
                  </p>
                  <div className="problem-stats">
                    {[
                      { icon: "💸", text: "Crores lost annually in revenue" },
                      { icon: "⚡", text: "Unfair subsidy distribution" },
                      { icon: "📊", text: "Manual detection is inefficient" },
                      {
                        icon: "🔍",
                        text: "Pattern-based misuse hard to catch",
                      },
                    ].map((p) => (
                      <div key={p.text} className="prob-item">
                        <span>{p.icon}</span>
                        <span>{p.text}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="card">
                  <div className="card-title">✅ Our Solution</div>
                  <p className="card-para">
                    VoltGuard Intelligence leverages Machine Learning to analyze
                    historical electricity consumption patterns across all four 
                    major connection categories, automatically flagging suspicious behavior.
                  </p>
                  <p className="card-para">
                    By cross-referencing actual usage against the known signatures of 
                    Agriculture, Domestic, Commercial, and Industrial loads, the system 
                    catches misuse regardless of the assigned tariff.
                  </p>
                  <div className="solution-list">
                    {[
                      {
                        icon: "🤖",
                        title: "Random Forest ML",
                        desc: "100 estimators, trained on 5000 records",
                      },
                      {
                        icon: "📊",
                        title: "Pattern Analysis",
                        desc: "Time-of-use, seasonal, load comparison",
                      },
                      {
                        icon: "⚡",
                        title: "Real-time Detection",
                        desc: "Instant risk scoring per consumer",
                      },
                      {
                        icon: "📋",
                        title: "Dashboard & Reports",
                        desc: "Area-wise insights for field officers",
                      },
                    ].map((s) => (
                      <div key={s.title} className="sol-item">
                        <span className="sol-icon">{s.icon}</span>
                        <div>
                          <div className="sol-title">{s.title}</div>
                          <div className="sol-desc">{s.desc}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* How it works */}
              <div className="card mt-20">
                <div className="card-title">
                  ⚙ How It Works — 4 Step Process
                </div>
                <div className="steps-row">
                  {[
                    {
                      num: "01",
                      icon: "📥",
                      title: "Data Collection",
                      desc: "Historical electricity consumption data collected from APTRANSCO meters — units consumed, sanctioned load, time-of-use patterns",
                    },
                    {
                      num: "02",
                      icon: "🔧",
                      title: "Feature Engineering",
                      desc: "Key features extracted: evening usage %, night usage %, seasonal variance, load vs actual comparison, 24/7 usage detection",
                    },
                    {
                      num: "03",
                      icon: "🤖",
                      title: "ML Classification",
                      desc: "Random Forest classifier trained on labeled data. 100 decision trees vote on each consumer's fraud probability (0–100%)",
                    },
                    {
                      num: "04",
                      icon: "🚨",
                      title: "Alert & Report",
                      desc: "High-risk consumers flagged automatically. Dashboard shows area-wise alerts. Field officers dispatched for physical inspection",
                    },
                  ].map((step, i) => (
                    <div key={step.num} className="step-card">
                      <div className="step-num">{step.num}</div>
                      <div className="step-icon">{step.icon}</div>
                      <div className="step-title">{step.title}</div>
                      <div className="step-desc">{step.desc}</div>
                      {i < 3 && <div className="step-arrow">→</div>}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ══ USER GUIDE ══ */}
          {activeSection === "guide" && (
            <div className="fade-in">
              <div className="card mb-20">
                <div className="card-title">📖 VoltGuard User Guide</div>
                <div className="features-grid">
                  {[
                    { icon: "📊", name: "Dashboard", desc: "View high-level metrics, total consumers, fraud cases, and systemic trends across all regions." },
                    { icon: "🔍", name: "Predict", desc: "Manually enter a single consumer's consumption metrics to instantly evaluate their fraud probability." },
                    { icon: "☁️", name: "Bulk Upload", desc: "Upload a CSV file of meter readings to process thousands of consumers in seconds." },
                    { icon: "📑", name: "Reports", desc: "View detailed reports of high-risk consumers for field officers to investigate." },
                    { icon: "📈", name: "Analytics", desc: "Dive deep into category-specific patterns (Agriculture, Domestic, Commercial, Industrial)." },
                    { icon: "👤", name: "Consumer Profile", desc: "Click on any consumer ID to view their full 12-month history, risk level, and add field notes." }
                  ].map(f => (
                    <div key={f.name} className="feature-card">
                      <div className="feature-icon">{f.icon}</div>
                      <div>
                        <div className="feature-name">{f.name}</div>
                        <div className="feature-desc">{f.desc}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ══ AI ENGINE (formerly ML Model) ══ */}
          {activeSection === "engine" && (
            <div className="fade-in">
              <div className="card mb-20">
                <div className="card-title">🔍 Core AI Engine & The 4 Domains</div>
                <p className="card-para" style={{marginBottom: 15}}>
                  The VoltGuard Artificial Intelligence engine is trained to recognize the distinct electrical signatures of the four major tariff categories to detect crossover misuse:
                </p>
                <div className="steps-row">
                  <div className="step-card">
                    <div className="step-icon" style={{fontSize: 32}}>🌾</div>
                    <div className="step-title">Agriculture</div>
                    <div className="step-desc">High morning/afternoon loads, strict evening drops. High seasonal variance based on crop cycles.</div>
                  </div>
                  <div className="step-card">
                    <div className="step-icon" style={{fontSize: 32}}>🏠</div>
                    <div className="step-title">Domestic</div>
                    <div className="step-desc">Spikes in morning and evening. Steady moderate overnight usage. Predictable weekend patterns.</div>
                  </div>
                  <div className="step-card">
                    <div className="step-icon" style={{fontSize: 32}}>🏪</div>
                    <div className="step-title">Commercial</div>
                    <div className="step-desc">Consistent high usage from 9 AM to 9 PM. Sharp drops at night and potentially on weekends.</div>
                  </div>
                  <div className="step-card">
                    <div className="step-icon" style={{fontSize: 32}}>🏭</div>
                    <div className="step-title">Industrial</div>
                    <div className="step-desc">Massive 24/7 continuous loads or strict heavy shift-based loads. Highest sanctioned capacities.</div>
                  </div>
                </div>
              </div>

              <div className="two-col mb-20">
                <div className="card">
                  <div className="card-title">🤖 Random Forest Classifier</div>
                  {[
                    { key: "Algorithm", val: "Random Forest" },
                    { key: "Estimators", val: "100 Decision Trees" },
                    { key: "Training Split", val: "80% Train / 20% Test" },
                    { key: "Training Records", val: "4,000 consumers" },
                    { key: "Test Records", val: "1,000 consumers" },
                    {
                      key: "Target Variable",
                      val: "Fraud / Legitimate (Binary)",
                    },
                    { key: "Library", val: "Scikit-learn v1.3" },
                  ].map((r) => (
                    <div key={r.key} className="info-row">
                      <span className="info-key">{r.key}</span>
                      <span className="info-val">{r.val}</span>
                    </div>
                  ))}
                </div>

                <div className="card">
                  <div className="card-title">📊 Model Performance Metrics</div>
                  {[
                    {
                      metric: "Accuracy",
                      val: "100%",
                      color: "#2ecc71",
                      bar: 100,
                    },
                    {
                      metric: "Precision",
                      val: "98.7%",
                      color: "#7c8cf8",
                      bar: 98.7,
                    },
                    {
                      metric: "Recall",
                      val: "97.2%",
                      color: "#f5a623",
                      bar: 97.2,
                    },
                    {
                      metric: "F1 Score",
                      val: "97.9%",
                      color: "#2ecc71",
                      bar: 97.9,
                    },
                    {
                      metric: "ROC-AUC",
                      val: "0.994",
                      color: "#e74c3c",
                      bar: 99.4,
                    },
                  ].map((m) => (
                    <div key={m.metric} className="metric-row">
                      <div className="metric-label">{m.metric}</div>
                      <div className="metric-bar-bg">
                        <div
                          className="metric-bar-fill"
                          style={{ width: m.bar + "%", background: m.color }}
                        />
                      </div>
                      <div className="metric-val" style={{ color: m.color }}>
                        {m.val}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Features */}
              <div className="card mb-20">
                <div className="card-title">🔑 Input Features Used</div>
                <div className="features-grid">
                  {[
                    {
                      icon: "⚡",
                      name: "Units Consumed (kWh)",
                      desc: "Monthly electricity consumption — primary indicator",
                    },
                    {
                      icon: "🌆",
                      name: "Evening Usage %",
                      desc: "% of usage during 6PM–10PM — fraud red flag",
                    },
                    {
                      icon: "🌙",
                      name: "Night Usage %",
                      desc: "% of usage during 10PM–6AM — pump vs domestic",
                    },
                    {
                      icon: "🔌",
                      name: "Sanctioned Load (kW)",
                      desc: "Approved load vs actual consumption comparison",
                    },
                    {
                      icon: "🌧",
                      name: "Seasonal Variance",
                      desc: "Usage during non-irrigation months — mismatch = fraud",
                    },
                    {
                      icon: "🏷",
                      name: "Connection Category",
                      desc: "Agriculture / Domestic / Commercial classification",
                    },
                    {
                      icon: "📅",
                      name: "Morning Usage %",
                      desc: "Usage during 6AM–12PM — irrigation pump pattern",
                    },
                    {
                      icon: "☀",
                      name: "Afternoon Usage %",
                      desc: "Usage during 12PM–6PM — supplementary pattern",
                    },
                  ].map((f) => (
                    <div key={f.name} className="feature-card">
                      <div className="feature-icon">{f.icon}</div>
                      <div>
                        <div className="feature-name">{f.name}</div>
                        <div className="feature-desc">{f.desc}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Fraud patterns insight */}
              <div className="card">
                <div className="card-title">💡 Key Fraud Detection Logic</div>
                <div className="logic-grid">
                  {[
                    {
                      condition: "Units > 3500 kWh/month",
                      signal: "Agricultural pumps don't consume this much",
                      severity: "HIGH",
                    },
                    {
                      condition: "Evening usage > 35%",
                      signal: "Pumps don't typically run in evenings",
                      severity: "HIGH",
                    },
                    {
                      condition: "Usage in winter months",
                      signal: "No irrigation need — but usage continues",
                      severity: "HIGH",
                    },
                    {
                      condition: "Load >> Sanctioned",
                      signal: "Using more than approved capacity",
                      severity: "MEDIUM",
                    },
                    {
                      condition: "24/7 continuous usage",
                      signal: "Pumps have off-seasons, houses don't",
                      severity: "HIGH",
                    },
                    {
                      condition: "Night usage > Morning",
                      signal: "Domestic pattern vs agricultural pump pattern",
                      severity: "MEDIUM",
                    },
                  ].map((l) => (
                    <div key={l.condition} className="logic-row">
                      <div className="logic-condition">
                        <span className="logic-code">IF</span> {l.condition}
                      </div>
                      <div className="logic-signal">→ {l.signal}</div>
                      <span
                        className={`logic-badge ${l.severity.toLowerCase()}`}
                      >
                        {l.severity}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
    </>
  );
}
