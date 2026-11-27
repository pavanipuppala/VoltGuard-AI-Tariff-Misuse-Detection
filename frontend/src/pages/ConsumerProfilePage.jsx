import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  FaBolt, FaUser, FaTachometerAlt, FaSearch, FaCloudUploadAlt, 
  FaFileAlt, FaChartBar, FaInfoCircle, FaBars, FaSun, FaMoon, 
  FaArrowLeft, FaIdCard, FaClipboardList, FaCheckCircle, 
  FaExclamationTriangle, FaCommentDots 
} from "react-icons/fa";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';
import NotificationBell from "../components/NotificationBell";
import "./SidebarCollapse.css";
import "./ConsumerProfilePage.css";

export default function ConsumerProfilePage({ theme, setTheme, collapsed, setCollapsed }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('voltguard_user') || '{}');
  
  const [consumerData, setConsumerData] = useState(null);
  const [historyData, setHistoryData] = useState([]);
  const [notes, setNotes] = useState([]);
  const [newNote, setNewNote] = useState('');
  const [loading, setLoading] = useState(true);

  // For 12 Month Mock Usage
  const [usageData, setUsageData] = useState([]);

  useEffect(() => {
    fetchProfileData();
  }, [id]);

  const fetchProfileData = async () => {
    setLoading(true);
    try {
      // 1. Fetch Consumer Basic Info
      const resInfo = await fetch(`http://localhost:5000/api/consumer/${id}`);
      const info = await resInfo.json();
      
      if (info.status === 'success') {
        setConsumerData(info.consumer);
        generateMockUsageData(info.consumer.units);
      } else {
        // Fallback for demo if it doesn't exist in DB yet
        setConsumerData({
          id, category: 'Unknown', units: 0, load_kw: 0, 
          risk_level: 'UNKNOWN', status: 'UNKNOWN'
        });
        generateMockUsageData(100);
      }

      // 2. Fetch History
      const resHist = await fetch(`http://localhost:5000/api/consumer/${id}/history`);
      const hist = await resHist.json();
      if (hist.status === 'success') setHistoryData(hist.history);

      // 3. Fetch Notes
      const resNotes = await fetch(`http://localhost:5000/api/consumer/${id}/notes`);
      const notesData = await resNotes.json();
      if (notesData.status === 'success') setNotes(notesData.notes);

    } catch (err) {
      console.error("Error fetching data:", err);
    } finally {
      setLoading(false);
    }
  };

  const generateMockUsageData = (baseUnits) => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const data = months.map(m => {
      // Simulate typical summer/winter variations (+/- 30%)
      const variation = (Math.random() * 0.6) - 0.3; 
      return {
        month: m,
        units: Math.round(baseUnits * (1 + variation))
      };
    });
    setUsageData(data);
  };

  const handleSaveNote = async () => {
    if (!newNote.trim()) return;
    
    try {
      const res = await fetch(`http://localhost:5000/api/consumer/${id}/notes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ author: user.name || 'Admin', note: newNote })
      });
      const result = await res.json();
      if (result.status === 'success') {
        setNewNote('');
        fetchProfileData(); // Refresh notes
      }
    } catch (err) {
      console.error("Error saving note:", err);
    }
  };

  const toggleTheme = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
    localStorage.setItem('voltguard_theme', newTheme);
  };

  const navItems = [
    { icon:<FaTachometerAlt />, label:'Dashboard',  path:'/dashboard' },
    { icon:<FaSearch />,        label:'Predict',    path:'/predict'   },
    { icon:<FaCloudUploadAlt />,label:'Bulk Upload',path:'/bulk-upload'},
    { icon:<FaFileAlt />,       label:'Reports',    path:'/reports'   },
    { icon:<FaChartBar />,      label:'Analytics',  path:'/analytics' },
    { icon:<FaInfoCircle />,    label:'About',      path:'/about'     },
  ];

  return (
    <>
      {/* ── Main ── */}
        <div className="topbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
            <button className="back-btn" onClick={() => navigate(-1)}>
              <FaArrowLeft /> Back
            </button>
            <div>
              <div className="page-title">Consumer Profile</div>
              <div className="page-sub">ID: {id}</div>
            </div>
          </div>
          <div style={{ display:'flex', gap:10, alignItems:'center' }}>
            <span className="badge">🛡 APTRANSCO</span>
            <NotificationBell />
            <button className="theme-toggle-btn" onClick={toggleTheme}>
              {theme === 'light' ? <FaMoon /> : <FaSun />}
            </button>
          </div>
        </div>

        <div className="content profile-content">
          {loading ? (
            <div className="loading-spinner">Loading Consumer Data...</div>
          ) : (
            <>
              {/* Top Details Card */}
              <div className="profile-details-card">
                <div className="pd-header">
                  <FaIdCard className="pd-icon" /> 
                  <h2>{consumerData?.name || `Consumer ${id}`}</h2>
                  <span className={`pd-status badge-${consumerData?.risk_level?.toLowerCase()}`}>
                    {consumerData?.risk_level === 'HIGH' ? <FaExclamationTriangle/> : <FaCheckCircle/>}
                    {consumerData?.risk_level} RISK
                  </span>
                </div>
                <div className="pd-grid">
                  <div className="pd-item">
                    <label>Consumer ID</label>
                    <p>{id}</p>
                  </div>
                  <div className="pd-item">
                    <label>Category</label>
                    <p>{consumerData?.category}</p>
                  </div>
                  <div className="pd-item">
                    <label>Sanctioned Load</label>
                    <p>{consumerData?.load_kw} kW</p>
                  </div>
                  <div className="pd-item">
                    <label>Current Status</label>
                    <p className={`status-text ${consumerData?.status === 'FRAUD' ? 'text-danger' : 'text-success'}`}>
                      {consumerData?.status}
                    </p>
                  </div>
                </div>
              </div>

              {/* Chart & History Grid */}
              <div className="profile-grid-2">
                {/* 12 Month Usage Chart */}
                <div className="chart-container-card">
                  <h3>12 Month Usage History</h3>
                  <div style={{ width: '100%', height: 300 }}>
                    <ResponsiveContainer>
                      <LineChart data={usageData} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                        <XAxis dataKey="month" stroke="var(--text-secondary)" fontSize={12} />
                        <YAxis stroke="var(--text-secondary)" fontSize={12} />
                        <Tooltip 
                          contentStyle={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}
                        />
                        <Line type="monotone" dataKey="units" stroke="#3498db" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Prediction History Table */}
                <div className="history-container-card">
                  <h3>Previous Predictions History</h3>
                  <div className="history-table-wrapper">
                    <table className="profile-table">
                      <thead>
                        <tr>
                          <th>Date</th>
                          <th>Category</th>
                          <th>Fraud %</th>
                          <th>Risk</th>
                        </tr>
                      </thead>
                      <tbody>
                        {historyData.length === 0 ? (
                          <tr><td colSpan={4} style={{textAlign: 'center'}}>No history available</td></tr>
                        ) : (
                          historyData.map((h, i) => (
                            <tr key={i}>
                              <td>{new Date(h.timestamp).toLocaleDateString()}</td>
                              <td>{h.tariff_category}</td>
                              <td>
                                <span className={h.fraud_probability >= 70 ? 'text-danger' : ''}>
                                  {h.fraud_probability}%
                                </span>
                              </td>
                              <td>
                                <span className={`risk-tag risk-${h.risk_level.toLowerCase()}`}>{h.risk_level}</span>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>

              {/* Field Officer Notes */}
              <div className="notes-container-card">
                <h3><FaClipboardList /> Field Officer Notes</h3>
                
                <div className="notes-add-box">
                  <textarea 
                    placeholder="Add an investigation note or update on this consumer..."
                    value={newNote}
                    onChange={(e) => setNewNote(e.target.value)}
                    rows={3}
                  ></textarea>
                  <button className="save-note-btn" onClick={handleSaveNote}>
                    <FaCommentDots /> Save Note
                  </button>
                </div>

                <div className="notes-list">
                  {notes.length === 0 ? (
                    <p className="no-notes">No notes available for this consumer.</p>
                  ) : (
                    notes.map((note) => (
                      <div key={note.id} className="note-card">
                        <div className="note-header">
                          <span className="note-author"><FaUser/> {note.author}</span>
                          <span className="note-date">{new Date(note.timestamp).toLocaleString()}</span>
                        </div>
                        <div className="note-body">
                          {note.note}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

            </>
          )}
        </div>
    </>
  );
}
