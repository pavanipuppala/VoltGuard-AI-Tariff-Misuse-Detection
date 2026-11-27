import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaBolt, FaUser, FaTachometerAlt, FaSearch, FaCloudUploadAlt, FaFileAlt, FaChartBar, FaInfoCircle, FaBars, FaSun, FaMoon } from "react-icons/fa";
import './ReportsPage.css';
import "./SidebarCollapse.css";
import NotificationBell from "../components/NotificationBell";

const ALL_CONSUMERS = [
  { id:'AP9999', name:'Ravi Kumar',      area:'Guntur',     cat:'Agriculture', units:4820, load:10,  prob:100, risk:'HIGH',   status:'FRAUD'      },
  { id:'AP8821', name:'Suresh Babu',     area:'Krishna',    cat:'Agriculture', units:4100, load:10,  prob:95,  risk:'HIGH',   status:'FRAUD'      },
  { id:'AP7742', name:'Naidu G',         area:'Kurnool',    cat:'Agriculture', units:3200, load:7,   prob:62,  risk:'MEDIUM', status:'FRAUD'      },
  { id:'AP6631', name:'Lakshmi Devi',    area:'Nellore',    cat:'Agriculture', units:1200, load:5,   prob:18,  risk:'LOW',    status:'LEGITIMATE' },
  { id:'AP5510', name:'Venkat Rao',      area:'Tirupati',   cat:'Agriculture', units:980,  load:3,   prob:5,   risk:'LOW',    status:'LEGITIMATE' },
  { id:'DM1001', name:'Ramesh T',        area:'Vijayawada', cat:'Domestic',    units:950,  load:6,   prob:88,  risk:'HIGH',   status:'FRAUD'      },
  { id:'DM1002', name:'Sunita Rao',      area:'Guntur',     cat:'Domestic',    units:620,  load:4,   prob:45,  risk:'MEDIUM', status:'FRAUD'      },
  { id:'DM1003', name:'Anand K',         area:'Tirupati',   cat:'Domestic',    units:210,  load:2,   prob:10,  risk:'LOW',    status:'LEGITIMATE' },
  { id:'DM1004', name:'Priya S',         area:'Nellore',    cat:'Domestic',    units:180,  load:2,   prob:8,   risk:'LOW',    status:'LEGITIMATE' },
  { id:'CM2001', name:'Sri Traders',     area:'Visakha',    cat:'Commercial',  units:3400, load:18,  prob:91,  risk:'HIGH',   status:'FRAUD'      },
  { id:'CM2002', name:'Kiran Stores',    area:'Ongole',     cat:'Commercial',  units:2100, load:12,  prob:52,  risk:'MEDIUM', status:'FRAUD'      },
  { id:'CM2003', name:'Priya Fashions',  area:'Kurnool',    cat:'Commercial',  units:780,  load:8,   prob:8,   risk:'LOW',    status:'LEGITIMATE' },
  { id:'CM2004', name:'Raju Electronics',area:'Vijayawada', cat:'Commercial',  units:650,  load:6,   prob:12,  risk:'LOW',    status:'LEGITIMATE' },
  { id:'IN3001', name:'Sri Cement Co',   area:'Proddatur',  cat:'Industrial',  units:18500,load:120, prob:94,  risk:'HIGH',   status:'FRAUD'      },
  { id:'IN3002', name:'Venkat Mills',    area:'Kakinada',   cat:'Industrial',  units:5200, load:60,  prob:38,  risk:'LOW',    status:'LEGITIMATE' },
  { id:'IN3003', name:'AP Steel Works',  area:'Vizag',      cat:'Industrial',  units:14200,load:95,  prob:78,  risk:'HIGH',   status:'FRAUD'      },
  { id:'IN3004', name:'Krishna Textiles',area:'Guntur',     cat:'Industrial',  units:7800, load:70,  prob:22,  risk:'LOW',    status:'LEGITIMATE' },
  { id:'AP4421', name:'Balu Reddy',      area:'Kadapa',     cat:'Agriculture', units:3800, load:8,   prob:72,  risk:'HIGH',   status:'FRAUD'      },
  { id:'AP3310', name:'Srinivas P',      area:'Anantapur',  cat:'Agriculture', units:1500, load:5,   prob:20,  risk:'LOW',    status:'LEGITIMATE' },
  { id:'DM2201', name:'Manjula D',       area:'Vizag',      cat:'Domestic',    units:750,  load:5,   prob:68,  risk:'MEDIUM', status:'FRAUD'      },
];

const ITEMS_PER_PAGE = 8;

export default function ReportsPage({ theme, setTheme }) {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('voltguard_user') || '{}');
  const toggleTheme = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
    localStorage.setItem('voltguard_theme', newTheme);
  };

  const [search,     setSearch]     = useState('');
  const [filterCat,  setFilterCat]  = useState('All');
  const [filterRisk, setFilterRisk] = useState('All');
  const [filterStat, setFilterStat] = useState('All');
  const [page,       setPage]       = useState(1);
  const [sortBy,     setSortBy]     = useState('prob');
  const [sortDir,    setSortDir]    = useState('desc');

  // ── Filter + Search ──
  let filtered = ALL_CONSUMERS.filter(c => {
    const matchSearch = c.id.toLowerCase().includes(search.toLowerCase()) ||
                        c.name.toLowerCase().includes(search.toLowerCase()) ||
                        c.area.toLowerCase().includes(search.toLowerCase());
    const matchCat    = filterCat  === 'All' || c.cat    === filterCat;
    const matchRisk   = filterRisk === 'All' || c.risk   === filterRisk;
    const matchStat   = filterStat === 'All' || c.status === filterStat;
    return matchSearch && matchCat && matchRisk && matchStat;
  });

  // ── Sort ──
  filtered = [...filtered].sort((a, b) => {
    let av = a[sortBy], bv = b[sortBy];
    if (typeof av === 'string') av = av.toLowerCase();
    if (typeof bv === 'string') bv = bv.toLowerCase();
    if (av < bv) return sortDir === 'asc' ? -1 : 1;
    if (av > bv) return sortDir === 'asc' ?  1 : -1;
    return 0;
  });

  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE);
  const paginated  = filtered.slice((page-1)*ITEMS_PER_PAGE, page*ITEMS_PER_PAGE);

  function handleSort(col) {
    if (sortBy === col) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortBy(col); setSortDir('desc'); }
    setPage(1);
  }

  function handleFilterChange() { setPage(1); }

  // ── Export CSV ──
  function exportCSV() {
    const headers = ['Consumer ID','Name','Area','Category','Units','Load(kW)','Fraud%','Risk','Status'];
    const rows    = filtered.map(c =>
      [c.id, c.name, c.area, c.cat, c.units, c.load, c.prob, c.risk, c.status].join(',')
    );
    const csv  = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href     = url;
    a.download = 'voltguard_reports.csv';
    a.click();
    URL.revokeObjectURL(url);
  }

  const fraudCount = filtered.filter(c => c.status === 'FRAUD').length;
  const legitCount = filtered.filter(c => c.status === 'LEGITIMATE').length;

  return (
    <>
      {/* ── Main ── */}
        <div className="topbar">
          <div>
            <div className="page-title">📋 Reports</div>
            <div className="page-sub">All consumer fraud detection records</div>
          </div>
          <div style={{ display:'flex', gap:10, alignItems:'center' }}>
            <button className="export-btn" onClick={exportCSV}>
              ⬇ Export CSV
            </button>
            <span className="badge">🛡 APTRANSCO</span>
            <NotificationBell />
            <button className="theme-toggle-btn" onClick={toggleTheme} title="Toggle Theme">
              {theme === 'light' ? <FaMoon /> : <FaSun />}
            </button>
          </div>
        </div>

        <div className="content">

          {/* ── Summary Cards ── */}
          <div className="summary-cards">
            <div className="sum-card total">
              <h3>{filtered.length}</h3>
              <p>Total Records</p>
            </div>
            <div className="sum-card fraud">
              <h3>{fraudCount}</h3>
              <p>Fraud Cases</p>
            </div>
            <div className="sum-card legit">
              <h3>{legitCount}</h3>
              <p>Legitimate</p>
            </div>
            <div className="sum-card rate">
              <h3>{filtered.length ? Math.round(fraudCount/filtered.length*100) : 0}%</h3>
              <p>Fraud Rate</p>
            </div>
          </div>

          {/* ── Filters ── */}
          <div className="filters-bar">
            <input
              className="search-input"
              placeholder="🔍 Search by ID, Name, or Area..."
              value={search}
              onChange={e => { setSearch(e.target.value); handleFilterChange(); }}
            />
            <select className="filter-select"
              value={filterCat}
              onChange={e => { setFilterCat(e.target.value); handleFilterChange(); }}>
              <option value="All">All Categories</option>
              <option value="Agriculture">🌾 Agriculture</option>
              <option value="Domestic">🏠 Domestic</option>
              <option value="Commercial">🏪 Commercial</option>
              <option value="Industrial">🏭 Industrial</option>
            </select>
            <select className="filter-select"
              value={filterRisk}
              onChange={e => { setFilterRisk(e.target.value); handleFilterChange(); }}>
              <option value="All">All Risk Levels</option>
              <option value="HIGH">🔴 HIGH</option>
              <option value="MEDIUM">🟡 MEDIUM</option>
              <option value="LOW">🟢 LOW</option>
            </select>
            <select className="filter-select"
              value={filterStat}
              onChange={e => { setFilterStat(e.target.value); handleFilterChange(); }}>
              <option value="All">All Status</option>
              <option value="FRAUD">⚠ FRAUD</option>
              <option value="LEGITIMATE">✓ LEGITIMATE</option>
            </select>
            <button className="clear-btn"
              onClick={() => { setSearch(''); setFilterCat('All'); setFilterRisk('All'); setFilterStat('All'); setPage(1); }}>
              ✕ Clear
            </button>
          </div>

          {/* ── Table ── */}
          <div className="table-card">
            <table className="reports-table">
              <thead>
                <tr>
                  {[
                    { key:'id',     label:'Consumer ID' },
                    { key:'name',   label:'Name'        },
                    { key:'area',   label:'Area'        },
                    { key:'cat',    label:'Category'    },
                    { key:'units',  label:'Units (kWh)' },
                    { key:'load',   label:'Load (kW)'   },
                    { key:'prob',   label:'Fraud %'     },
                    { key:'risk',   label:'Risk'        },
                    { key:'status', label:'Status'      },
                    { key:'action', label:'Action'      },
                  ].map(col => (
                    <th key={col.key}
                      onClick={() => col.key !== 'action' && handleSort(col.key)}
                      className={col.key !== 'action' ? 'sortable' : ''}
                    >
                      {col.label}
                      {sortBy === col.key && (
                        <span className="sort-arrow">{sortDir === 'asc' ? ' ↑' : ' ↓'}</span>
                      )}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {paginated.length === 0 ? (
                  <tr>
                    <td colSpan={10} className="no-data">No records found</td>
                  </tr>
                ) : paginated.map((c, i) => (
                  <tr key={i} className={c.status === 'FRAUD' ? 'row-fraud' : ''}>
                    <td>
                      <strong 
                        style={{ color: '#3498db', cursor: 'pointer', textDecoration: 'underline' }} 
                        onClick={() => navigate(`/consumer/${c.id}`)}
                      >
                        {c.id}
                      </strong>
                    </td>
                    <td>{c.name}</td>
                    <td>{c.area}</td>
                    <td>
                      <span className="cat-tag">
                        {c.cat === 'Agriculture' ? '🌾' :
                         c.cat === 'Domestic'    ? '🏠' :
                         c.cat === 'Commercial'  ? '🏪' : '🏭'}
                        {' '}{c.cat}
                      </span>
                    </td>
                    <td>{c.units.toLocaleString()}</td>
                    <td>{c.load}</td>
                    <td>
                      <div className="prob-mini">
                        <div className="prob-mini-bar"
                          style={{
                            width: c.prob + '%',
                            background: c.prob >= 70 ? '#e74c3c' : c.prob >= 40 ? '#f39c12' : '#2ecc71'
                          }}
                        />
                        <span>{c.prob}%</span>
                      </div>
                    </td>
                    <td>
                      <span className={`risk-tag risk-${c.risk.toLowerCase()}`}>
                        {c.risk}
                      </span>
                    </td>
                    <td>
                      <span className={`status-tag ${c.status === 'FRAUD' ? 'st-fraud' : 'st-legit'}`}>
                        {c.status === 'FRAUD' ? '⚠ FRAUD' : '✓ LEGIT'}
                      </span>
                    </td>
                    <td>
                      <button className="investigate-btn"
                        onClick={() => navigate('/predict')}>
                        🔍 Investigate
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* ── Pagination ── */}
          {totalPages > 1 && (
            <div className="pagination">
              <button
                className="page-btn"
                disabled={page === 1}
                onClick={() => setPage(p => p-1)}
              >← Prev</button>
              {Array.from({ length: totalPages }, (_, i) => i+1).map(p => (
                <button
                  key={p}
                  className={`page-btn ${page === p ? 'page-active' : ''}`}
                  onClick={() => setPage(p)}
                >{p}</button>
              ))}
              <button
                className="page-btn"
                disabled={page === totalPages}
                onClick={() => setPage(p => p+1)}
              >Next →</button>
              <span className="page-info">
                Showing {(page-1)*ITEMS_PER_PAGE+1}–{Math.min(page*ITEMS_PER_PAGE, filtered.length)} of {filtered.length}
              </span>
            </div>
          )}

        </div>
    </>
  );
}