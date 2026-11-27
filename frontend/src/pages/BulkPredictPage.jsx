import React, { useState, useRef, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  FaBolt, FaBars, FaTachometerAlt, FaSearch, FaFileAlt, FaChartBar, FaInfoCircle,
  FaUser, FaSignOutAlt, FaSun, FaMoon, FaDownload, FaSpinner, FaFileCsv,
  FaCloudUploadAlt, FaCheckCircle, FaExclamationTriangle, FaFilter,
  FaFilePdf, FaBrain, FaMapMarkerAlt
} from "react-icons/fa";
import { FiUploadCloud, FiFile } from "react-icons/fi";
import {
  AreaChart, Area, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar,
  LineChart, Line, PieChart, Pie, XAxis, YAxis, Tooltip as RechartsTooltip,
  Legend, ResponsiveContainer, CartesianGrid, Cell
} from 'recharts';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import "./SidebarCollapse.css";
import "./SidebarCollapse.css";
import "./BulkPredictPage.css";
import NotificationBell from "../components/NotificationBell";

// ── Premium Circular KPI Widget ──
const CircularProgressWidget = ({ value, label, percentage, color }) => {
    const sqSize = 140;
    const strokeWidth = 12;
    const center = sqSize / 2;
    const radius = center - strokeWidth; 
    const dashArray = radius * Math.PI * 2;
    const dashOffset = dashArray - dashArray * (Math.min(percentage, 100) / 100);

    const angleDeg = (Math.min(percentage, 100) / 100) * 360 - 90;
    const angleRad = angleDeg * (Math.PI / 180);
    const arrowX = center + radius * Math.cos(angleRad);
    const arrowY = center + radius * Math.sin(angleRad);

    return (
        <div className="circular-kpi-card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', background: 'var(--bg-secondary)', padding: '25px 10px', borderRadius: '16px', flex: 1 }}>
            <div style={{ position: 'relative', width: sqSize, height: sqSize }}>
                <svg width={sqSize} height={sqSize} viewBox={`0 0 ${sqSize} ${sqSize}`}>
                    {/* Background Ring */}
                    <circle cx={center} cy={center} r={radius} strokeWidth={`${strokeWidth}px`} stroke="var(--border-color)" fill="none" opacity="0.4" />
                    
                    {/* Progress Ring */}
                    <circle cx={center} cy={center} r={radius} strokeWidth={`${strokeWidth}px`} stroke={color} fill="none" strokeDasharray={dashArray} strokeDashoffset={dashOffset} strokeLinecap="butt" style={{ transition: 'stroke-dashoffset 1s ease-out', transformOrigin: 'center', transform: 'rotate(-90deg)' }} />
                    
                    {/* Arrow Head Tip */}
                    {percentage > 0 && (
                       <g transform={`translate(${arrowX}, ${arrowY}) rotate(${angleDeg + 90})`}>
                          <polygon points="-2,-10 8,0 -2,10" fill={color} />
                       </g>
                    )}
                </svg>
                <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.6rem', fontWeight: '800', color: 'var(--text-primary)' }}>
                    {value}
                </div>
            </div>
            <p style={{ marginTop: '20px', color: 'var(--text-secondary)', fontWeight: '700', fontSize: '1rem', letterSpacing: '0.5px' }}>{label}</p>
        </div>
    );
};

// Risk Colors
const COLORS = { HIGH: '#e74c3c', MEDIUM: '#f39c12', LOW: '#2ecc71' };
const CAT_COLORS = { Agriculture: '#3498db', Commercial: '#9b59b6', Domestic: '#1abc9c' };

export default function BulkPredictPage({ theme, setTheme }) {
  const navigate = useNavigate();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [user, setUser] = useState(null);
  
  // Upload States
  const [dragActive, setDragActive] = useState(false);
  const [file, setFile] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');
  const inputRef = useRef(null);
  
  // Processing Animation States
  const [processingStage, setProcessingStage] = useState(0); // 0: Idle, 1: Validating, 2: Loading ML, 3: Processing, 4: Complete
  const [results, setResults] = useState(null);

  // Filter States
  const [filterRisk, setFilterRisk] = useState('ALL');
  const [filterCategory, setFilterCategory] = useState('ALL');
  const [filterDistrict, setFilterDistrict] = useState('ALL');
  const [minProb, setMinProb] = useState(0);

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

  // ── Drag & Drop ──
  const handleDrag = (e) => {
    e.preventDefault(); e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") setDragActive(true);
    else if (e.type === "dragleave") setDragActive(false);
  };
  const handleDrop = (e) => {
    e.preventDefault(); e.stopPropagation();
    setDragActive(false); setErrorMsg('');
    if (e.dataTransfer.files && e.dataTransfer.files[0]) processFileSelection(e.dataTransfer.files[0]);
  };
  
  // MOCK DATA FOR BROWSER SUBAGENT TESTING
  const mockFileUpload = () => {
    fetch('/test_bulk_v2.csv')
      .then(res => res.blob())
      .then(blob => {
        const testFile = new File([blob], "test_bulk_v2.csv", { type: "text/csv" });
        processFileSelection(testFile);
      });
  };
  const handleChange = (e) => {
    e.preventDefault(); setErrorMsg('');
    if (e.target.files && e.target.files[0]) processFileSelection(e.target.files[0]);
  };
  const processFileSelection = (selectedFile) => {
    if(selectedFile.name.endsWith('.csv')) { setFile(selectedFile); } 
    else { setErrorMsg('Only .csv files are allowed.'); }
  };
  const onButtonClick = () => inputRef.current.click();
  const clearFile = () => { setFile(null); setResults(null); setErrorMsg(''); setProcessingStage(0); };

  // ── Processing Animation Flow ──
  const handleUploadAndPredict = async () => {
    if (!file) return;
    setErrorMsg('');
    setResults(null);
    setProcessingStage(1); // Validating

    setTimeout(() => setProcessingStage(2), 800);  // Simulating Loading ML Model
    setTimeout(() => triggerRealApiCall(), 1600); // Trigger real API
  };

  const triggerRealApiCall = async () => {
    setProcessingStage(3); // Processing Records
    const formData = new FormData();
    formData.append('file', file);
    formData.append('username', user?.username || '');
    formData.append('role', user?.role || '');

    try {
      const response = await fetch('http://localhost:5000/api/bulk-predict', {
        method: 'POST', body: formData,
      });
      const data = await response.json();
      if(data.status === 'success') {
        setTimeout(() => {
            setResults(data.results);
            setProcessingStage(4); // Complete
        }, 1000);
      } else {
        setErrorMsg(data.message || 'Error processing file.');
        setProcessingStage(0);
      }
    } catch(err) {
      setErrorMsg('Failed to connect to the server.');
      setProcessingStage(0);
    }
  };

  // ── Data Processing & Filtering ──
  const filteredData = useMemo(() => {
    if (!results) return [];
    return results.filter(r => {
      const matchRisk = filterRisk === 'ALL' || r.risk_level === filterRisk;
      const matchCat = filterCategory === 'ALL' || r.category === filterCategory;
      const matchDist = filterDistrict === 'ALL' || r.district === filterDistrict;
      const matchProb = r.fraud_probability >= minProb;
      return matchRisk && matchCat && matchDist && matchProb;
    });
  }, [results, filterRisk, filterCategory, filterDistrict, minProb]);

  // ── KPIs & Metrics ──
  const kpis = useMemo(() => {
    if (!results) return null;
    let high = 0, med = 0, low = 0, totalProb = 0;
    results.forEach(r => {
        if(r.risk_level === 'HIGH') high++;
        else if (r.risk_level === 'MEDIUM') med++;
        else low++;
        totalProb += r.fraud_probability;
    });
    return {
        total: results.length,
        frauds: high + med,
        high, med, low,
        avgProb: (totalProb / results.length).toFixed(1)
    };
  }, [results]);

  // ── Chart Data Prep ──
  const riskGaugeData = useMemo(() => {
     if(!kpis) return [];
     return [
       { name: 'High Risk', frauds: kpis.high, fill: COLORS.HIGH },
       { name: 'Medium Risk', frauds: kpis.med, fill: COLORS.MEDIUM },
       { name: 'Low Risk', frauds: kpis.low, fill: COLORS.LOW }
     ].filter(d => d.frauds > 0);
  }, [kpis]);

  const radarData = useMemo(() => {
      if(!results) return [];
      const cats = {};
      results.forEach(r => {
          if(!cats[r.category]) cats[r.category] = { Fraud: 0, Legit: 0 };
          if(r.status === 'FRAUD') cats[r.category].Fraud++;
          else cats[r.category].Legit++;
      });
      return Object.keys(cats).map(k => ({ 
          subject: k, 
          Fraud: cats[k].Fraud, 
          Legit: cats[k].Legit,
          fullMark: Math.max(cats[k].Fraud, cats[k].Legit) * 1.5 || 100
      }));
  }, [results]);

  const districtData = useMemo(() => {
     if(!results) return [];
     const dists = {};
     results.forEach(r => {
         if(!dists[r.district]) dists[r.district] = 0;
         if(r.status === 'FRAUD') dists[r.district]++;
     });
     // Sort by highest fraud
     return Object.keys(dists).map(k => ({ name: k, Frauds: dists[k] })).sort((a,b) => b.Frauds - a.Frauds).slice(0, 5); // Top 5 districts
  }, [results]);
  
  const histogramData = useMemo(() => {
      if(!results) return [];
      const bins = {'0-20%':0, '21-40%':0, '41-60%':0, '61-80%':0, '81-100%':0};
      results.forEach(r => {
         const p = r.fraud_probability;
         if(p<=20) bins['0-20%']++;
         else if (p<=40) bins['21-40%']++;
         else if (p<=60) bins['41-60%']++;
         else if (p<=80) bins['61-80%']++;
         else bins['81-100%']++;
      });
      return Object.keys(bins).map(k => ({ range: k, Consumers: bins[k] }));
  }, [results]);

  // ── Smart Insights ──
  const generateInsights = () => {
      if(!kpis || !results) return [];
      const insights = [];
      insights.push(`Out of ${kpis.total} consumers processed, ${kpis.frauds} potential frauds were detected.`);
      if(kpis.high > 0) insights.push(`URGENT: ${kpis.high} consumers flagged as HIGH RISK requiring immediate field inspection.`);
      
      const worstDist = districtData.length > 0 ? districtData[0] : null;
      if(worstDist && worstDist.Frauds > 0) insights.push(`The district of ${worstDist.name} currently shows the highest concentration of tariff misuse (${worstDist.Frauds} cases).`);
      
      return insights;
  };

  // ── Highest Probability Targets ──
  const highestProbabilityTargets = useMemo(() => {
     if(!results) return [];
     return [...results].sort((a,b) => b.fraud_probability - a.fraud_probability).slice(0, 5);
  }, [results]);

  // ── Downloads ──
  const downloadBackendCSV = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/download-bulk-report', { method: 'GET' });
      if(response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url; a.download = 'VoltGuard_Full_Report.csv';
        document.body.appendChild(a); a.click(); window.URL.revokeObjectURL(url);
      } else setErrorMsg('Failed to download full report.');
    } catch(err) { setErrorMsg('Failed to connect to the server.'); }
  };

  const downloadFilteredCSV = () => {
     const headers = "Consumer ID,Category,District,Units,Connection Load (kW),Morning%,Afternoon%,Evening%,Night%,Seasonal Var,Bill,Fraud Prob.,Risk,Status\n";
     const rows = filteredData.map(r => 
        `${r.consumer_id},${r.category},${r.district},${r.units},${r.connection_load_kw},${r.morning_pct},${r.afternoon_pct},${r.evening_pct},${r.night_pct},${r.seasonal_variation},${r.bill_amount},${r.fraud_probability},${r.risk_level},${r.status}`
     ).join('\n');
     
     const blob = new Blob([headers + rows], { type: 'text/csv' });
     const url = window.URL.createObjectURL(blob);
     const a = document.createElement('a');
     a.href = url; a.download = `VoltGuard_Filtered_Report.csv`;
     document.body.appendChild(a); a.click(); window.URL.revokeObjectURL(url);
  };

  const downloadExecutiveSummaryPDF = () => {
    const doc = new jsPDF();
    doc.setFont("helvetica", "bold");
    doc.setFontSize(20);
    doc.text("VoltGuard Intelligence - Executive Summary", 14, 22);
    
    doc.setFontSize(12);
    doc.setFont("helvetica", "normal");
    doc.text(`Generated by: ${user?.name} (${user?.role})`, 14, 32);
    doc.text(`Total Records Processed: ${kpis.total}`, 14, 40);
    doc.text(`Total Frauds Detected: ${kpis.frauds} (${kpis.high} High, ${kpis.med} Medium)`, 14, 48);
    doc.text(`Average Fraud Probability: ${kpis.avgProb}%`, 14, 56);
    
    doc.setFont("helvetica", "bold");
    doc.text("Top 5 Critical High-Risk Consumers", 14, 75);
    
    const tableData = highestProbabilityTargets.map(r => [
        r.consumer_id, r.district, r.category, `${r.fraud_probability}%`, r.units
    ]);

    doc.autoTable({
      startY: 80,
      head: [['Consumer ID', 'District', 'Category', 'Fraud Prob.', 'Units']],
      body: tableData,
      theme: 'grid',
      headStyles: { fillColor: [44, 62, 80] },
      styles: { fontSize: 10 }
    });

    doc.save("VoltGuard_Executive_Summary.pdf");
  };


  return (
    <>
      {/* ── Main Content ── */}
        <div className="topbar">
          <div>
            <h1 className="page-title">Bulk Upload & Predict</h1>
            <p className="page-sub">Enterprise Dashboard for Bulk Fraud Detection Analysis</p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
            <div className="badge"><FaBolt /> APTRANSCO</div>
            <NotificationBell />
            <button className="theme-toggle-btn" onClick={toggleTheme} title="Toggle Theme">
              {theme === 'light' ? <FaMoon /> : <FaSun />}
            </button>
          </div>
        </div>

        <div className="content bulk-content">
          
          {/* Default Upload View */}
          {processingStage === 0 && !results && (
            <div className="upload-container enterprise-upload">
              <form id="form-file-upload" onDragEnter={handleDrag} onSubmit={(e) => e.preventDefault()}>
                <input ref={inputRef} type="file" id="input-file-upload" accept=".csv" onChange={handleChange} />
                <label id="label-file-upload" htmlFor="input-file-upload" className={dragActive ? "drag-active" : "" }>
                  <div className="upload-content">
                    {file ? (
                       <>
                          <FiFile className="fi-upload-icon-success"/>
                          <p className="file-name-text">{file.name}</p>
                          <button type="button" className="clear-file-btn" onClick={clearFile}>Remove File</button>
                       </>
                    ):(
                       <>
                          <FiUploadCloud className="fi-upload-icon"/>
                          <p>Drag and drop your <strong>.csv</strong> file here to process records</p>
                          <button className="upload-btn" onClick={onButtonClick}>Browse Files</button>
                          
                          {/* DEV HELPER FOR AUTOMATED TESTING */}
                          <div style={{marginTop: '20px'}}>
                             <button type="button" className="btn-secondary" style={{padding: '5px 10px', fontSize: '12px'}} onClick={mockFileUpload}>
                                Dev: Auto-Load CSV
                             </button>
                          </div>
                       </>
                    )}
                  </div> 
                </label>
                { dragActive && <div id="drag-file-element" onDragEnter={handleDrag} onDragLeave={handleDrag} onDragOver={handleDrag} onDrop={handleDrop}></div> }
              </form>

              {errorMsg && <div className="error-alert"><FaExclamationTriangle/> {errorMsg}</div>}

              {file && (
                <div className="action-row">
                  <button className="predict-bulk-btn" onClick={handleUploadAndPredict}>
                    Run Predictions
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Animated Processing Flow */}
          {processingStage > 0 && processingStage < 4 && (
             <div className="processing-container">
                 <FaBrain className="processing-icon pulse" />
                 <h2>AI Model is Analyzing Data</h2>
                 <div className="steps-container">
                    <div className={`proc-step ${processingStage >= 1 ? 'active' : ''}`}>
                       {processingStage > 1 ? <FaCheckCircle className="chk"/> : (processingStage === 1 ? <FaSpinner className="spin"/> : <div className="circle"></div>)}
                       <span>Validating CSV Structure</span>
                    </div>
                    <div className={`proc-step ${processingStage >= 2 ? 'active' : ''}`}>
                       {processingStage > 2 ? <FaCheckCircle className="chk"/> : (processingStage === 2 ? <FaSpinner className="spin"/> : <div className="circle"></div>)}
                       <span>Loading Random Forest Model</span>
                    </div>
                    <div className={`proc-step ${processingStage >= 3 ? 'active' : ''}`}>
                       {processingStage > 3 ? <FaCheckCircle className="chk"/> : (processingStage === 3 ? <FaSpinner className="spin"/> : <div className="circle"></div>)}
                       <span>Scoring Fraud Probabilities</span>
                    </div>
                 </div>
             </div>
          )}

          {/* ── Enterprise V2 Dashboard View ── */}
          {processingStage === 4 && results && kpis && (
            <div className="dashboard-view fade-in">
                <div className="dashboard-header">
                   <h2><FaChartBar/> Analysis Complete Dashboard</h2>
                   <div className="advanced-downloads">
                      <button className="dl-btn csv-btn" onClick={downloadBackendCSV}><FaFileCsv/> Full Report</button>
                      <button className="dl-btn pdf-btn" onClick={downloadExecutiveSummaryPDF}><FaFilePdf/> Executive Summary</button>
                   </div>
                </div>

                {/* 1. Circular KPI Widgets */}
                <div className="kpi-grid" style={{ gap: '30px' }}>
                    <CircularProgressWidget 
                        label="Total Records" 
                        value={kpis.total} 
                        percentage={100} 
                        color="#9b59b6" /* Purple */
                    />
                    <CircularProgressWidget 
                        label="Frauds Detected" 
                        value={kpis.frauds} 
                        percentage={(kpis.frauds / (kpis.total || 1)) * 100} 
                        color="#3498db" /* Blue */
                    />
                    <CircularProgressWidget 
                        label="High Risk" 
                        value={kpis.high} 
                        percentage={(kpis.high / (kpis.total || 1)) * 100} 
                        color="#e74c3c" /* Red/Pink */
                    />
                    <CircularProgressWidget 
                        label="Avg Probability" 
                        value={`${kpis.avgProb}%`} 
                        percentage={parseFloat(kpis.avgProb) || 0} 
                        color="#1abc9c" /* Teal */
                    />
                </div>

                {/* 6. AI Insights Panel */}
                <div className="ai-insights-panel">
                    <h3><FaBrain/> AI Summary & Insights</h3>
                    <ul>
                       {generateInsights().map((ins, idx) => <li key={idx}>{ins}</li>)}
                    </ul>
                </div>

                {/* Grid for Charts & Top 5 */}
                <div className="charts-grid upper-grid">
                   {/* 2. Semi-Circle Gauge (Risk Distribution) */}
                   <div className="chart-card">
                       <h4>Risk Distribution (Gauge)</h4>
                       <div className="chart-wrapper" style={{display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
                         <ResponsiveContainer width="100%" height="80%">
                            <PieChart>
                               <Pie 
                                  data={riskGaugeData} 
                                  cx="50%" cy="80%" 
                                  startAngle={180} endAngle={0} 
                                  innerRadius="60%" outerRadius="80%" 
                                  dataKey="frauds" stroke="none" paddingAngle={2}
                               >
                                 {riskGaugeData.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.fill} />)}
                               </Pie>
                               <RechartsTooltip cursor={{fill: 'var(--bg-secondary)'}} contentStyle={{backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)', color: 'var(--text-primary)'}}/>
                               <Legend verticalAlign="bottom" height={36}/>
                            </PieChart>
                         </ResponsiveContainer>
                       </div>
                   </div>

                   {/* 7. Highest Probability Targets */}
                   <div className="top-5-card">
                       <h4>🔍 Highest Probability Suspects</h4>
                       <div className="top-5-list">
                          {highestProbabilityTargets.length === 0 ? <p className="no-risk">No records processed yet.</p> : 
                           highestProbabilityTargets.map((r, i) => (
                             <div className="top-item" key={i} style={{ borderLeft: `4px solid ${COLORS[r.risk_level] || '#fff'}`, paddingLeft: '10px' }}>
                                <div className="t-id">{r.consumer_id} <span className="t-dist">({r.district} - {r.category})</span></div>
                                <div className="t-prob" style={{color: COLORS[r.risk_level]}}>{r.fraud_probability}% Prob.</div>
                             </div>
                           ))}
                       </div>
                   </div>
                </div>

                {/* Lower Charts Grid */}
                <div className="charts-grid lower-grid">
                   {/* 3. Area Chart (Probability Spread) */}
                   <div className="chart-card">
                       <h4>Fraud Probability Spread (Area)</h4>
                       <div className="chart-wrapper">
                         <ResponsiveContainer width="100%" height="100%">
                             <AreaChart data={histogramData} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
                                <defs>
                                  <linearGradient id="colorConsumers" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#3498db" stopOpacity={0.8}/>
                                    <stop offset="95%" stopColor="#3498db" stopOpacity={0}/>
                                  </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border-color)"/>
                                <XAxis dataKey="range" stroke="var(--text-secondary)" fontSize={12} />
                                <YAxis stroke="var(--text-secondary)" fontSize={12}/>
                                <RechartsTooltip cursor={{fill: 'var(--bg-secondary)'}} contentStyle={{backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)', color: 'var(--text-primary)'}}/>
                                <Area type="monotone" dataKey="Consumers" stroke="#2980b9" fillOpacity={1} fill="url(#colorConsumers)" />
                             </AreaChart>
                         </ResponsiveContainer>
                       </div>
                   </div>

                   {/* 4. Radar Chart (Category Comparison) */}
                   <div className="chart-card">
                       <h4>Category Comparison (Radar)</h4>
                       <div className="chart-wrapper">
                         <ResponsiveContainer width="100%" height="100%">
                             <RadarChart cx="50%" cy="50%" outerRadius="70%" data={radarData}>
                                <PolarGrid stroke="var(--border-color)"/>
                                <PolarAngleAxis dataKey="subject" stroke="var(--text-secondary)" fontSize={12}/>
                                <PolarRadiusAxis angle={30} domain={[0, 'dataMax']} stroke="var(--text-secondary)"/>
                                <Radar name="Fraud" dataKey="Fraud" stroke="#e74c3c" fill="#e74c3c" fillOpacity={0.6} />
                                <Radar name="Legit" dataKey="Legit" stroke="#2ecc71" fill="#2ecc71" fillOpacity={0.6} />
                                <Legend />
                                <RechartsTooltip contentStyle={{backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)', color: 'var(--text-primary)'}}/>
                             </RadarChart>
                         </ResponsiveContainer>
                       </div>
                   </div>

                   {/* 5. Line Chart Mapping (District Trends) */}
                   <div className="chart-card">
                       <h4><FaMapMarkerAlt/> District Fraud Trend (Top 5)</h4>
                       <div className="chart-wrapper">
                         <ResponsiveContainer width="100%" height="100%">
                             <LineChart data={districtData} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border-color)"/>
                                <XAxis dataKey="name" stroke="var(--text-secondary)" fontSize={12}/>
                                <YAxis stroke="var(--text-secondary)" fontSize={12}/>
                                <RechartsTooltip cursor={{fill: 'var(--bg-secondary)'}} contentStyle={{backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)', color: 'var(--text-primary)'}}/>
                                <Line type="monotone" dataKey="Frauds" stroke="#f39c12" strokeWidth={3} dot={{ r: 6, fill: '#e67e22' }} activeDot={{ r: 8 }} />
                             </LineChart>
                         </ResponsiveContainer>
                       </div>
                   </div>
                </div>

                {/* 9. Advanced Filters */}
                <div className="filter-panel">
                   <div className="filter-header"><FaFilter/> Filter Results</div>
                   <div className="filter-controls">
                      <select value={filterRisk} onChange={(e)=>setFilterRisk(e.target.value)}>
                         <option value="ALL">All Risk Levels</option>
                         <option value="HIGH">High Risk Only</option>
                         <option value="MEDIUM">Medium Risk Only</option>
                         <option value="LOW">Low Risk Only</option>
                      </select>
                      <select value={filterCategory} onChange={(e)=>setFilterCategory(e.target.value)}>
                         <option value="ALL">All Categories</option>
                         <option value="Agriculture">Agriculture</option>
                         <option value="Commercial">Commercial</option>
                         <option value="Domestic">Domestic</option>
                      </select>
                      <select value={filterDistrict} onChange={(e)=>setFilterDistrict(e.target.value)}>
                         <option value="ALL">All Districts</option>
                         {Array.from(new Set(results.map(r=>r.district))).map(d => <option key={d} value={d}>{d}</option>)}
                      </select>
                      <div className="slider-wrap">
                         <label>Min Probability: {minProb}%</label>
                         <input type="range" min="0" max="100" value={minProb} onChange={(e)=>setMinProb(parseInt(e.target.value))} />
                      </div>
                      <button className="dl-btn csv-btn small" onClick={downloadFilteredCSV} title="Download the currently filtered table"><FaDownload/> Export Filtered</button>
                   </div>
                </div>

                {/* Filtered Data Table */}
                <div className="results-container">
                    <div className="table-wrapper">
                        <table className="bulk-table">
                        <thead>
                            <tr>
                                <th>Consumer ID</th>
                                <th>District</th>
                                <th>Category</th>
                                <th>Units (kW)</th>
                                <th>Eve / Night %</th>
                                <th>Fraud Prob.</th>
                                <th>Risk Level</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredData.length === 0 ? (
                               <tr><td colSpan="7" style={{textAlign:'center', padding:'30px'}}>No records match applied filters.</td></tr>
                            ) : (
                               filteredData.map((row, i) => (
                                <tr key={i} className={row.status === 'FRAUD' ? 'row-fraud' : ''}>
                                    <td><strong>{row.consumer_id}</strong></td>
                                    <td>{row.district}</td>
                                    <td><span className="cat-badge">{row.category}</span></td>
                                    <td>{row.units} <span className="kw-sub">({row.connection_load_kw}kW)</span></td>
                                    <td>{row.evening_pct}% / {row.night_pct}%</td>
                                    <td>
                                    <div className="prob-mini-wrap">
                                        <div className="prob-mini-track">
                                        <div className="prob-mini-fill" style={{ width:`${row.fraud_probability}%`, background: row.fraud_probability > 70 ? '#e74c3c' : row.fraud_probability > 40 ? '#f39c12' : '#2ecc71' }}></div>
                                        </div>
                                        <span>{row.fraud_probability}%</span>
                                    </div>
                                    </td>
                                    <td>
                                        <span className={`risk-tag risk-${row.risk_level.toLowerCase()}`}>{row.risk_level}</span>
                                    </td>
                                </tr>
                               ))
                            )}
                        </tbody>
                        </table>
                    </div>
                </div>

                <div className="action-row reset-row">
                    <button className="btn-secondary" onClick={clearFile}>Upload Different File</button>
                </div>
            </div>
          )}

        </div>
    </>
  );
}
