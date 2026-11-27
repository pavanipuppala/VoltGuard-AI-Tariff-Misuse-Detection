
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaBolt, FaUser, FaTachometerAlt, FaSearch, FaCloudUploadAlt, FaFileAlt, FaChartBar, FaInfoCircle, FaBars, FaSun, FaMoon } from "react-icons/fa";
import "./PredictPage.css";
import NotificationBell from "../components/NotificationBell";

// ═══════════════════════════════════════════════════════════════════════════════
// CATEGORY CONFIG — Each category has its own thresholds, patterns, logic
// ═══════════════════════════════════════════════════════════════════════════════
const CATEGORY_CONFIG = {
  "Agriculture": {
    label:        "Agriculture (LT-IV)",
    icon:         "🌾",
    color:        "#f5a623",
    normalRange:  "500 – 2,000 kWh/month",
    fraudAbove:   3500,
    description:  "Subsidized irrigation pump connections",
    fraudSignals: [
      "High evening/night usage (pumps don't run after dark)",
      "Continuous 24/7 usage pattern",
      "Usage during non-irrigation seasons (winter)",
      "Load far exceeds sanctioned pump capacity",
    ],
    thresholds: {
      low: 2000, medium: 3000, high: 3500,
      loadHigh: 10,
    },
    calcProb: (units, load) => {
      let p = 0;
      if (units > 3500) p += 45;
      else if (units > 3000) p += 30;
      else if (units > 2000) p += 15;
      if (load >= 10) p += 20;
      else if (load >= 7) p += 10;
      return p;
    },
    getPattern: (prob, units) => {
      if (units > 3500) return "24/7 Non-stop usage — domestic/commercial misuse";
      if (units > 3000) return "Evening peak overuse — pump misuse detected";
      if (units > 2000) return "Load exceeds irrigation requirement";
      return "Normal irrigation pump schedule";
    },
    getSeason: (prob) =>
      prob >= 70 ? "Mismatch" : prob >= 40 ? "Partial" : "Match",
    getTimeOfUse: (prob) => ({
      morning:   prob >= 70 ? 18 : 35,
      afternoon: prob >= 70 ? 15 : 30,
      evening:   prob >= 70 ? 40 : 20,
      night:     prob >= 70 ? 27 : 15,
    }),
  },

  "Domestic": {
    label:        "Domestic (LT-I)",
    icon:         "🏠",
    color:        "#7c8cf8",
    normalRange:  "100 – 400 kWh/month",
    fraudAbove:   800,
    description:  "Residential household connections",
    fraudSignals: [
      "Usage far above normal household consumption",
      "Running commercial appliances on domestic tariff",
      "Consistent usage typical of shop/business",
      "Load exceeds approved household sanctioned load",
    ],
    thresholds: {
      low: 400, medium: 600, high: 800,
      loadHigh: 5,
    },
    calcProb: (units, load) => {
      let p = 0;
      if (units > 800)  p += 45;
      else if (units > 600) p += 28;
      else if (units > 400) p += 12;
      if (load >= 5)  p += 20;
      else if (load >= 3) p += 8;
      return p;
    },
    getPattern: (prob, units) => {
      if (units > 800)  return "Commercial-level consumption on domestic connection";
      if (units > 600)  return "Unusual high usage — possible subletting";
      if (units > 400)  return "Above average household consumption";
      return "Normal household consumption pattern";
    },
    getSeason: (prob) =>
      prob >= 70 ? "Mismatch" : prob >= 40 ? "Partial" : "Match",
    getTimeOfUse: (prob) => ({
      morning:   prob >= 70 ? 20 : 15,
      afternoon: prob >= 70 ? 28 : 20,
      evening:   prob >= 70 ? 35 : 40,
      night:     prob >= 70 ? 17 : 25,
    }),
  },

  "Commercial": {
    label:        "Commercial (LT-II)",
    icon:         "🏪",
    color:        "#2ecc71",
    normalRange:  "300 – 1,500 kWh/month",
    fraudAbove:   3000,
    description:  "Shops, offices, and small business connections",
    fraudSignals: [
      "Usage far exceeds typical commercial activity",
      "24/7 operation unusual for shops (beyond hours)",
      "Industrial-level consumption on commercial tariff",
      "Multiple sub-connections running on single meter",
    ],
    thresholds: {
      low: 1500, medium: 2000, high: 3000,
      loadHigh: 15,
    },
    calcProb: (units, load) => {
      let p = 0;
      if (units > 3000) p += 45;
      else if (units > 2000) p += 28;
      else if (units > 1500) p += 12;
      if (load >= 15) p += 20;
      else if (load >= 10) p += 10;
      return p;
    },
    getPattern: (prob, units) => {
      if (units > 3000) return "Industrial-level usage on commercial tariff";
      if (units > 2000) return "After-hours operation — unusual for commercial";
      if (units > 1500) return "Above-average commercial consumption";
      return "Normal commercial business pattern";
    },
    getSeason: (prob) =>
      prob >= 70 ? "Mismatch" : prob >= 40 ? "Partial" : "Match",
    getTimeOfUse: (prob) => ({
      morning:   prob >= 70 ? 22 : 18,
      afternoon: prob >= 70 ? 30 : 35,
      evening:   prob >= 70 ? 30 : 32,
      night:     prob >= 70 ? 18 : 15,
    }),
  },

  "Industrial": {
    label:        "Industrial (LT-III)",
    icon:         "🏭",
    color:        "#e74c3c",
    normalRange:  "1,000 – 8,000 kWh/month",
    fraudAbove:   15000,
    description:  "Factories, manufacturing units, and industrial connections",
    fraudSignals: [
      "Consumption far beyond declared industrial capacity",
      "Off-hours spike unusual for declared operation",
      "Undeclared machinery running on connection",
      "Sub-metering multiple unauthorized units",
    ],
    thresholds: {
      low: 8000, medium: 12000, high: 15000,
      loadHigh: 100,
    },
    calcProb: (units, load) => {
      let p = 0;
      if (units > 15000) p += 45;
      else if (units > 12000) p += 28;
      else if (units > 8000)  p += 12;
      if (load >= 100) p += 20;
      else if (load >= 75) p += 10;
      return p;
    },
    getPattern: (prob, units) => {
      if (units > 15000) return "Undeclared machinery — exceeds licensed capacity";
      if (units > 12000) return "Overcapacity operation beyond declared use";
      if (units > 8000)  return "Above sanctioned industrial consumption";
      return "Normal industrial operation pattern";
    },
    getSeason: (prob) =>
      prob >= 60 ? "Mismatch" : prob >= 35 ? "Partial" : "Match",
    getTimeOfUse: (prob) => ({
      morning:   prob >= 70 ? 25 : 30,
      afternoon: prob >= 70 ? 28 : 35,
      evening:   prob >= 70 ? 27 : 22,
      night:     prob >= 70 ? 20 : 13,
    }),
  },
};

// ═══════════════════════════════════════════════════════════════════════════════
// MOCK DATA — covers all 4 categories
// ═══════════════════════════════════════════════════════════════════════════════
const MOCK_RESULTS = {
  // Agriculture
  "AP9999": { prob:100, risk:"HIGH",   status:"FRAUD",      units:4820, load:10,  cat:"Agriculture", name:"Ravi Kumar",    area:"Guntur",     season:"Mismatch", evening:"High",   night:"High"   },
  "AP8821": { prob:95,  risk:"HIGH",   status:"FRAUD",      units:4100, load:10,  cat:"Agriculture", name:"Suresh Babu",   area:"Krishna",    season:"Mismatch", evening:"High",   night:"Medium" },
  "AP6631": { prob:18,  risk:"LOW",    status:"LEGITIMATE", units:1200, load:5,   cat:"Agriculture", name:"Lakshmi Devi",  area:"Nellore",    season:"Match",    evening:"Low",    night:"Normal" },
  // Domestic
  "DM1001": { prob:88,  risk:"HIGH",   status:"FRAUD",      units:950,  load:6,   cat:"Domestic",    name:"Ramesh T",      area:"Vijayawada", season:"Mismatch", evening:"High",   night:"High"   },
  "DM1002": { prob:45,  risk:"MEDIUM", status:"FRAUD",      units:620,  load:4,   cat:"Domestic",    name:"Sunita Rao",    area:"Guntur",     season:"Partial",  evening:"Medium", night:"Medium" },
  "DM1003": { prob:10,  risk:"LOW",    status:"LEGITIMATE", units:210,  load:2,   cat:"Domestic",    name:"Anand K",       area:"Tirupati",   season:"Match",    evening:"Low",    night:"Low"    },
  // Commercial
  "CM2001": { prob:91,  risk:"HIGH",   status:"FRAUD",      units:3400, load:18,  cat:"Commercial",  name:"Sri Traders",   area:"Visakha",    season:"Mismatch", evening:"High",   night:"High"   },
  "CM2002": { prob:52,  risk:"MEDIUM", status:"FRAUD",      units:2100, load:12,  cat:"Commercial",  name:"Kiran Stores",  area:"Ongole",     season:"Partial",  evening:"Medium", night:"Medium" },
  "CM2003": { prob:8,   risk:"LOW",    status:"LEGITIMATE", units:780,  load:8,   cat:"Commercial",  name:"Priya Fashions",area:"Kurnool",    season:"Match",    evening:"Low",    night:"Low"    },
  // Industrial
  "IN3001": { prob:94,  risk:"HIGH",   status:"FRAUD",      units:18500,load:120, cat:"Industrial",  name:"Sri Cement Co", area:"Proddatur",  season:"Mismatch", evening:"High",   night:"High"   },
  "IN3002": { prob:38,  risk:"LOW",    status:"LEGITIMATE", units:5200, load:60,  cat:"Industrial",  name:"Venkat Mills",  area:"Kakinada",   season:"Match",    evening:"Low",    night:"Normal" },
};

// Category-specific quick test IDs
const QUICK_TEST_IDS = {
  "Agriculture": ["AP9999", "AP8821", "AP6631"],
  "Domestic":    ["DM1001", "DM1002", "DM1003"],
  "Commercial":  ["CM2001", "CM2002", "CM2003"],
  "Industrial":  ["IN3001", "IN3002"],
};

export default function PredictPage({ theme, setTheme }) {
  const navigate = useNavigate();
  const user     = JSON.parse(localStorage.getItem("voltguard_user") || "{}");
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  const toggleTheme = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
    localStorage.setItem('voltguard_theme', newTheme);
  };

  const [consumerId, setConsumerId] = useState("");
  const [units,      setUnits]      = useState("");
  const [load,       setLoad]       = useState("");
  const [category,   setCategory]   = useState("Agriculture");
  const [loading,    setLoading]    = useState(false);
  const [result,     setResult]     = useState(null);
  const [error,      setError]      = useState("");

  const cfg = CATEGORY_CONFIG[category];

  // ── Handle category change — reset form ────────────────────────────────────
  function handleCategoryChange(e) {
    setCategory(e.target.value);
    setResult(null);
    setError("");
    setUnits("");
    setLoad("");
    setConsumerId("");
  }

  // ── Predict ────────────────────────────────────────────────────────────────
  async function handlePredict(e) {
    e.preventDefault();
    setError("");
    setResult(null);

    if (!consumerId.trim()) { setError("Consumer ID is required"); return; }
    if (!units || isNaN(units) || Number(units) < 0) { setError("Enter valid units consumed"); return; }
    if (!load  || isNaN(load)  || Number(load)  < 0) { setError("Enter valid sanctioned load"); return; }

    setLoading(true);

    try {
      const payload = {
        consumer_id: consumerId.toUpperCase().trim(),
        tariff_category: category,
        monthly_units: Number(units),
        connection_load_kw: Number(load),
        usage_morning: 15, // defaulting time-of-use for mock API purposes
        usage_afternoon: 20,
        usage_evening: 35,
        usage_night: 30,
        seasonal_variation: 0,
        bill_amount: Number(units) * 5, // mock calculation
        username: user.username,
        role: user.role
      };

      const res = await fetch("http://localhost:5000/predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const data = await res.json();

      if (data.status === "success") {
        // Build response object compatible with existing UI
        const prob = data.fraud_probability;
        const u = Number(units);
        const l = Number(load);
        
        setResult({
          prob,
          risk: data.risk_level,
          status: data.prediction,
          units: u,
          load: l,
          cat: category,
          name: "Consumer " + payload.consumer_id,
          area: "Unknown",
          season: cfg.getSeason(prob),
          evening: prob >= 70 ? "High" : prob >= 40 ? "Medium" : "Low",
          night: prob >= 70 ? "High" : prob >= 40 ? "Medium" : "Normal",
          pattern: cfg.getPattern(prob, u),
          timeOfUse: cfg.getTimeOfUse(prob)
        });
      } else {
        setError(data.error || "Prediction failed");
      }
    } catch (err) {
      console.error(err);
      setError("Server error. Is the backend running?");
    }
    
    setLoading(false);
  }

  function handleReset() {
    setResult(null);
    setConsumerId("");
    setUnits("");
    setLoad("");
    setError("");
  }

  const resultCfg = result ? CATEGORY_CONFIG[result.cat] : cfg;
  const quickIds  = QUICK_TEST_IDS[category] || [];

  return (
    <>
      {/* ── Main ── */}
        <div className="topbar">
          <div>
            <div className="page-title">🔍 Predict</div>
            <div className="page-sub">Fraud detection for all connection categories</div>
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
          <div className="predict-grid">

            {/* ══ LEFT: Form ══ */}
            <div className="predict-left">
              <div className="card">
                <div className="card-title">⚡ Consumer Analysis</div>
                <p className="card-desc">Select category and enter details to run fraud detection</p>

                <form onSubmit={handlePredict} className="predict-form">

                  {error && <div className="error-msg">⚠ {error}</div>}

                  {/* Consumer ID */}
                  <div className="form-group">
                    <label className="form-label">Consumer ID</label>
                    <input
                      className="form-input"
                      placeholder={`e.g. ${category === "Agriculture" ? "AP9999" : category === "Domestic" ? "DM1001" : category === "Commercial" ? "CM2001" : "IN3001"}`}
                      value={consumerId}
                      onChange={e => setConsumerId(e.target.value)}
                    />
                  </div>

                  {/* Category — MAIN SELECTOR */}
                  <div className="form-group">
                    <label className="form-label">Connection Category</label>
                    <select
                      className="form-input"
                      value={category}
                      onChange={handleCategoryChange}
                    >
                      <option value="Agriculture">🌾 Agriculture (LT-IV)</option>
                      <option value="Domestic">🏠 Domestic (LT-I)</option>
                      <option value="Commercial">🏪 Commercial (LT-II)</option>
                      <option value="Industrial">🏭 Industrial (LT-III)</option>
                    </select>
                  </div>

                  {/* Category info box */}
                  <div className="cat-info-box" style={{ borderColor: cfg.color + "44", background: cfg.color + "11" }}>
                    <div className="cat-info-header">
                      <span style={{ color: cfg.color }}>{cfg.icon} {cfg.label}</span>
                      <span className="cat-normal-range">Normal: {cfg.normalRange}</span>
                    </div>
                    <div className="cat-info-desc">{cfg.description}</div>
                  </div>

                  {/* Units */}
                  <div className="form-group">
                    <label className="form-label">
                      Units Consumed (kWh)
                      <span className="field-hint"> — Normal for {cfg.label.split(" ")[0]}: {cfg.normalRange}</span>
                    </label>
                    <input
                      className="form-input"
                      type="number" min="0"
                      placeholder={`e.g. ${category === "Agriculture" ? "1200" : category === "Domestic" ? "250" : category === "Commercial" ? "800" : "5000"}`}
                      value={units}
                      onChange={e => setUnits(e.target.value)}
                    />
                  </div>

                  {/* Load */}
                  <div className="form-group">
                    <label className="form-label">
                      Sanctioned Load (kW)
                      <span className="field-hint"> — High if &gt;{cfg.thresholds.loadHigh} kW</span>
                    </label>
                    <input
                      className="form-input"
                      type="number" min="0"
                      placeholder={`e.g. ${category === "Agriculture" ? "5" : category === "Domestic" ? "2" : category === "Commercial" ? "10" : "50"}`}
                      value={load}
                      onChange={e => setLoad(e.target.value)}
                    />
                  </div>

                  <button type="submit" className="predict-btn" disabled={loading}>
                    {loading ? "⟳ Running Model..." : "🔍 Run Detection"}
                  </button>

                  {result && (
                    <button type="button" className="reset-btn" onClick={handleReset}>
                      ↺ Reset
                    </button>
                  )}
                </form>
              </div>

              {/* Quick Test — shows IDs for selected category */}
              <div className="card" style={{ marginTop: 16 }}>
                <div className="card-title">⚡ Quick Test — {cfg.icon} {category}</div>
                <div className="quick-ids">
                  {quickIds.map(id => {
                    const d = MOCK_RESULTS[id];
                    return (
                      <button
                        key={id}
                        className={`quick-id-btn ${d.status === "FRAUD" ? "fraud-btn" : "legit-btn"}`}
                        onClick={() => {
                          setConsumerId(id);
                          setUnits(String(d.units));
                          setLoad(String(d.load));
                          setCategory(d.cat);
                        }}
                      >
                        <span className="qid">{id}</span>
                        <span className="qstatus">{d.status === "FRAUD" ? "⚠" : "✓"} {d.risk}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Fraud signals for selected category */}
                <div className="fraud-signals">
                  <div className="signals-title">⚠ Fraud Signals for {cfg.icon} {category}:</div>
                  {cfg.fraudSignals.map((s, i) => (
                    <div key={i} className="signal-item">
                      <span className="signal-dot" style={{ background: cfg.color }} />
                      {s}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* ══ RIGHT: Result ══ */}
            <div className="predict-right">

              {!result && !loading && (
                <div className="empty-state">
                  <div className="empty-icon">🔍</div>
                  <div className="empty-title">Enter Consumer Details</div>
                  <div className="empty-sub">Select category, fill the form, and run detection</div>
                  {/* Category cards */}
                  <div className="cat-overview-grid">
                    {Object.entries(CATEGORY_CONFIG).map(([key, c]) => (
                      <div
                        key={key}
                        className={`cat-overview-card ${category === key ? "cat-selected" : ""}`}
                        style={{ borderColor: category === key ? c.color : "transparent" }}
                        onClick={() => { setCategory(key); setResult(null); }}
                      >
                        <div className="co-icon">{c.icon}</div>
                        <div className="co-label" style={{ color: category === key ? c.color : undefined }}>
                          {key}
                        </div>
                        <div className="co-range">{c.normalRange}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {loading && (
                <div className="loading-state">
                  <div className="spinner">⚡</div>
                  <div className="loading-title">Running ML Model...</div>
                  <div className="loading-sub">
                    Analyzing {resultCfg.icon} {category} consumption patterns
                  </div>
                  <div className="loading-steps">
                    <div className="lstep done">✓ Loading consumer data</div>
                    <div className="lstep done">✓ Extracting {category} features</div>
                    <div className="lstep active pulse">⟳ Running Random Forest classifier</div>
                    <div className="lstep">○ Generating risk score</div>
                  </div>
                </div>
              )}

              {result && (() => {
                const rc  = CATEGORY_CONFIG[result.cat];
                const tou = result.timeOfUse || rc.getTimeOfUse(result.prob);
                const touBars = [
                  { label: "Morning",   val: tou.morning   },
                  { label: "Afternoon", val: tou.afternoon },
                  { label: "Evening",   val: tou.evening   },
                  { label: "Night",     val: tou.night     },
                ];
                const maxTou = Math.max(...touBars.map(b => b.val));

                return (
                  <div className="result-wrap fade-in">

                    {/* ── Main result card ── */}
                    <div className={`result-card ${result.status === "FRAUD" ? "result-fraud" : "result-legit"}`}>
                      <div className="result-header">
                        <div>
                          <div className="result-id">{consumerId.toUpperCase()}</div>
                          <div className="result-name">
                            {result.name} • {result.area}
                          </div>
                          <div className="result-cat-badge" style={{ color: rc.color, background: rc.color + "18", border: `1px solid ${rc.color}44` }}>
                            {rc.icon} {rc.label}
                          </div>
                        </div>
                        <div className={`result-verdict ${result.status === "FRAUD" ? "verdict-fraud" : "verdict-legit"}`}>
                          {result.status === "FRAUD" ? "⚠ FRAUD" : "✓ LEGITIMATE"}
                        </div>
                      </div>

                      {/* Probability meter */}
                      <div className="prob-section">
                        <div className="prob-label-row">
                          <span>Fraud Probability</span>
                          <span className="prob-value">{result.prob}%</span>
                        </div>
                        <div className="prob-track">
                          <div
                            className="prob-fill"
                            style={{
                              width: result.prob + "%",
                              background:
                                result.prob >= 70
                                  ? "linear-gradient(90deg,#e74c3c,#c0392b)"
                                  : result.prob >= 40
                                  ? "linear-gradient(90deg,#e67e22,#d35400)"
                                  : "linear-gradient(90deg,#2ecc71,#27ae60)",
                            }}
                          />
                          <div className="prob-markers">
                            <span style={{ left: "40%" }} className="pm">40</span>
                            <span style={{ left: "70%" }} className="pm">70</span>
                          </div>
                        </div>
                        <div className="prob-legend">
                          <span style={{ color: "#2ecc71" }}>● Safe (0–39%)</span>
                          <span style={{ color: "#e67e22" }}>● Suspicious (40–69%)</span>
                          <span style={{ color: "#e74c3c" }}>● Fraud (70–100%)</span>
                        </div>
                      </div>

                      <div className="risk-badge-row">
                        <span className={`risk-tag risk-${result.risk.toLowerCase()}`}>
                          Risk: {result.risk}
                        </span>
                        <span className="cat-badge" style={{ color: rc.color, borderColor: rc.color + "55", background: rc.color + "11" }}>
                          {rc.icon} {result.cat}
                        </span>
                      </div>
                    </div>

                    {/* ── Detail cards ── */}
                    <div className="detail-grid">
                      <div className="detail-card">
                        <div className="detail-icon">⚡</div>
                        <div className="detail-val">{result.units.toLocaleString()}</div>
                        <div className="detail-label">Units (kWh)</div>
                        <div className="detail-sub" style={{ color: result.units > rc.thresholds.high ? "#e74c3c" : "#2ecc71" }}>
                          {result.units > rc.thresholds.high ? "⚠ Very High" : result.units > rc.thresholds.medium ? "⚡ High" : "✓ Normal"}
                        </div>
                      </div>
                      <div className="detail-card">
                        <div className="detail-icon">🔌</div>
                        <div className="detail-val">{result.load} kW</div>
                        <div className="detail-label">Sanctioned Load</div>
                        <div className="detail-sub" style={{ color: result.load > rc.thresholds.loadHigh ? "#e74c3c" : "#2ecc71" }}>
                          {result.load > rc.thresholds.loadHigh ? "⚠ Exceeded" : "✓ Within limit"}
                        </div>
                      </div>
                      <div className="detail-card">
                        <div className="detail-icon">🌙</div>
                        <div className="detail-val">{result.night}</div>
                        <div className="detail-label">Night Usage</div>
                      </div>
                      <div className="detail-card">
                        <div className="detail-icon">🌆</div>
                        <div className="detail-val">{result.evening}</div>
                        <div className="detail-label">Evening Peak</div>
                      </div>
                    </div>

                    {/* ── Pattern + Season ── */}
                    <div className="info-cards-row">
                      <div className="info-mini-card">
                        <div className="info-mini-label">Detected Pattern</div>
                        <div className="info-mini-val">📊 {result.pattern}</div>
                      </div>
                      <div className="info-mini-card">
                        <div className="info-mini-label">Category Match</div>
                        <div className={`info-mini-val ${result.season === "Mismatch" ? "text-red" : result.season === "Partial" ? "text-orange" : "text-green"}`}>
                          {result.season === "Mismatch"
                            ? `⚠ Usage doesn't match ${result.cat} pattern`
                            : result.season === "Partial"
                            ? `⚡ Partially matches ${result.cat} usage`
                            : `✓ Normal ${result.cat} pattern`}
                        </div>
                      </div>
                    </div>

                    {/* ── Time-of-Use chart ── */}
                    <div className="mini-chart-card">
                      <div className="mini-chart-title">
                        📊 Time-of-Use Pattern — {rc.icon} {result.cat}
                      </div>
                      <div className="mini-bars">
                        {touBars.map(b => (
                          <div key={b.label} className="mini-bar-group">
                            <div className="mini-bar-pair">
                              <div
                                className="mini-bar fraud-bar"
                                style={{
                                  height: Math.round((b.val / maxTou) * 60) + "px",
                                  background: rc.color,
                                }}
                                title={`${b.label}: ${b.val}%`}
                              />
                            </div>
                            <div className="mini-bar-label">{b.label}</div>
                          </div>
                        ))}
                      </div>
                      <div className="mini-legend">
                        <span style={{ color: rc.color }}>
                          <span className="dot" style={{ background: rc.color }} />
                          {result.cat} Usage Distribution
                        </span>
                      </div>
                    </div>

                    {/* ── Category-specific fraud signals ── */}
                    {result.status === "FRAUD" && (
                      <div className="fraud-signals-result">
                        <div className="fsr-title">⚠ {rc.icon} {result.cat} Fraud Indicators Detected:</div>
                        {rc.fraudSignals.slice(0, 2).map((s, i) => (
                          <div key={i} className="fsr-item">
                            <span className="fsr-dot" />
                            {s}
                          </div>
                        ))}
                      </div>
                    )}

                    {/* ── Actions ── */}
                    <div className="result-actions">
                      <button className="action-btn reports-btn" onClick={() => navigate("/reports")}>
                        📋 View All Reports
                      </button>
                      <button className="action-btn reset-action-btn" onClick={handleReset}>
                        🔍 Check Another
                      </button>
                    </div>

                  </div>
                );
              })()}

            </div>
          </div>
        </div>
    </>
  );
}