import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaBolt, FaUser, FaTachometerAlt, FaSearch, FaCloudUploadAlt, FaFileAlt, FaChartBar, FaInfoCircle, FaBars, FaSun, FaMoon } from "react-icons/fa";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Legend, Cell, AreaChart, Area,
  ComposedChart, LineChart, Line, PieChart, Pie
} from "recharts";
import "./AnalyticsPage.css";
import "./SidebarCollapse.css";
import NotificationBell from "../components/NotificationBell";

const themes = {
  Agriculture: { primary: "#22c55e", secondary: "#facc15", accent: "#92400e", bg: "linear-gradient(135deg, rgba(34,197,94,0.05) 0%, var(--bg-primary) 60%)" },
  Domestic: { primary: "#3b82f6", secondary: "#8b5cf6", accent: "#06b6d4", bg: "linear-gradient(135deg, rgba(59,130,246,0.05) 0%, var(--bg-primary) 60%)" },
  Commercial: { primary: "#f97316", secondary: "#f59e0b", accent: "#374151", bg: "linear-gradient(135deg, rgba(249,115,22,0.05) 0%, var(--bg-primary) 60%)" },
  Industrial: { primary: "#6366f1", secondary: "#14b8a6", accent: "#475569", bg: "linear-gradient(135deg, rgba(99,102,241,0.05) 0%, var(--bg-primary) 60%)" }
};

const ALL_DATA = {
  Agriculture: {
    icon: "🌾", label: "Agriculture (LT-IV)",
    kpi: { fraudRate: "15.6%", total: 2000, detected: 312, accuracy: "100%" },
    seasonalUsage: [ { month: "Jan", usage: 450 }, { month: "Feb", usage: 420 }, { month: "Mar", usage: 300 }, { month: "Apr", usage: 250 }, { month: "May", usage: 200 }, { month: "Jun", usage: 150 }, { month: "Jul", usage: 100 }, { month: "Aug", usage: 120 }, { month: "Sep", usage: 180 }, { month: "Oct", usage: 300 }, { month: "Nov", usage: 400 }, { month: "Dec", usage: 480 } ],
    irrigationVsNon: [ { type: "Summer (Irrig)", value: 85 }, { type: "Winter (Irrig)", value: 30 }, { type: "Winter (Non)", value: 65 } ],
    dayNightPie: [ { name: "Daytime", value: 40 }, { name: "Nighttime", value: 60 } ],
    districtHeatmap: [ { district: "Proddatur", fraud: 67 }, { district: "Kurnool", fraud: 61 }, { district: "Visakha", fraud: 55 }, { district: "Guntur", fraud: 52 }, { district: "Krishna", fraud: 48 }, { district: "Tirupati", fraud: 44 } ],
  },
  Domestic: {
    icon: "🏠", label: "Domestic (LT-I)",
    kpi: { fraudRate: "4.2%", total: 1000, detected: 42, accuracy: "100%" },
    peakHourUsage: [ { hour: "6 AM", usage: 20 }, { hour: "9 AM", usage: 45 }, { hour: "12 PM", usage: 30 }, { hour: "3 PM", usage: 35 }, { hour: "6 PM", usage: 80 }, { hour: "9 PM", usage: 95 }, { hour: "12 AM", usage: 50 }, { hour: "3 AM", usage: 15 } ],
    weekendVsWeekday: [ { dayType: "Weekday", legit: 40, anomalous: 15 }, { dayType: "Weekend", legit: 60, anomalous: 45 } ],
    monthlyConsumption: [ { month: "Jan", total: 300 }, { month: "Feb", total: 320 }, { month: "Mar", total: 400 }, { month: "Apr", total: 550 }, { month: "May", total: 700 }, { month: "Jun", total: 680 }, { month: "Jul", total: 500 }, { month: "Aug", total: 450 }, { month: "Sep", total: 420 }, { month: "Oct", total: 450 }, { month: "Nov", total: 400 }, { month: "Dec", total: 350 } ],
    appliancePattern: [ { pattern: "Continuous AC/Heater", count: 120 }, { pattern: "Mining Rig", count: 45 }, { pattern: "Commercial Fridge", count: 30 }, { pattern: "EV Charge", count: 20 } ]
  },
  Commercial: {
    icon: "🏪", label: "Commercial (LT-II)",
    kpi: { fraudRate: "4.3%", total: 1000, detected: 43, accuracy: "100%" },
    businessHours: [ { time: "8 AM", load: 10 }, { time: "11 AM", load: 70 }, { time: "2 PM", load: 85 }, { time: "5 PM", load: 90 }, { time: "8 PM", load: 60 }, { time: "11 PM", load: 20 }, { time: "2 AM", load: 15 }, { time: "5 AM", load: 5 } ],
    loadVsRevenue: [ { month: "M1", load: 400, revenue: 12000 }, { month: "M2", load: 450, revenue: 13500 }, { month: "M3", load: 600, revenue: 14000 }, { month: "M4", load: 650, revenue: 14200 } ],
    dailyOpenClose: [ { day: "Mon", start: 9, end: 21 }, { day: "Tue", start: 9, end: 21 }, { day: "Sat", start: 9, end: 23 }, { day: "Sun", start: 0, end: 24 } ],
    highConsumptionAlerts: [ { alert: "Off-hours load", severity: 80 }, { alert: "Holiday bypass", severity: 60 }, { alert: "Sub-meter", severity: 40 } ]
  },
  Industrial: {
    icon: "🏭", label: "Industrial (LT-III)",
    kpi: { fraudRate: "2.1%", total: 1000, detected: 21, accuracy: "100%" },
    loadFactor: [ { week: "W1", factor: 0.65 }, { week: "W2", factor: 0.68 }, { week: "W3", factor: 0.95 }, { week: "W4", factor: 0.98 } ],
    machineOperationCycle: [ { time: "0h", power: 100 }, { time: "4h", power: 300 }, { time: "8h", power: 300 }, { time: "12h", power: 50 }, { time: "16h", power: 100 }, { time: "20h", power: 400 }, { time: "24h", power: 400 } ],
    productionVsPower: [ { season: "Q1", production: 500, power: 550 }, { season: "Q2", production: 600, power: 650 }, { season: "Q3", production: 400, power: 800 }, { season: "Q4", production: 450, power: 850 } ],
    transformerLoad: [ { unit: "Tr-A", stress: 45 }, { unit: "Tr-B", stress: 88 }, { unit: "Tr-C", stress: 15 } ]
  }
};

const CustomTooltip = ({ active, payload, label, suffix="" }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background:"var(--bg-secondary)", border:"1px solid var(--border-color)", borderRadius:10, padding:"10px 16px", fontSize:13, boxShadow:"0 8px 32px rgba(0,0,0,0.6)", color:"var(--text-primary)", minWidth:120, pointerEvents:"none", zIndex:100 }}>
      <div style={{ color:"var(--text-secondary)", marginBottom:8, fontWeight:700, borderBottom:"1px solid var(--border-color)", paddingBottom:6 }}>{label}</div>
      {payload.map((p,i) => (
        <div key={i} style={{ display:"flex", justifyContent:"space-between", gap:16, marginBottom:3 }}>
          <span style={{ color: p.color || p.fill || "var(--text-secondary)" }}>● {p.name}</span>
          <span style={{ color:"var(--text-primary)", fontWeight:700 }}>{p.value}{suffix}</span>
        </div>
      ))}
    </div>
  );
};

const AgricultureCharts = ({ data, theme }) => (
  <div className="fade-in">
    <div className="two-col">
      <div className="card" style={{ borderColor: theme.primary+"33" }}>
        <div className="card-title" style={{color: theme.primary}}>Seasonal Usage Trend (Area Chart)</div>
        <ResponsiveContainer width="100%" height={260}>
          <AreaChart data={data.seasonalUsage} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="agrGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={theme.primary} stopOpacity={0.8}/>
                <stop offset="95%" stopColor={theme.primary} stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" vertical={false}/>
            <XAxis dataKey="month" tick={{fill:"var(--text-secondary)", fontSize:12}} stroke="var(--border-color)" />
            <YAxis tick={{fill:"var(--text-secondary)", fontSize:12}} stroke="var(--border-color)" />
            <Tooltip content={<CustomTooltip />} />
            <Area type="monotone" dataKey="usage" name="Energy Usage" stroke={theme.primary} fillOpacity={1} fill="url(#agrGrad)" />
          </AreaChart>
        </ResponsiveContainer>
        <div className="insight-box" style={{borderColor: theme.accent, color: theme.secondary}}>💡 High Winter Usage Anomaly: Pumps running without seasonal irrigation need.</div>
      </div>
      <div className="card" style={{ borderColor: theme.primary+"33" }}>
        <div className="card-title" style={{color: theme.primary}}>District-wise Agricultural Fraud Heatmap</div>
        <ResponsiveContainer width="100%" height={260}>
          <BarChart data={data.districtHeatmap} layout="vertical" margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
             <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" horizontal={false}/>
             <XAxis type="number" tick={{fill:"var(--text-secondary)", fontSize:12}} stroke="var(--border-color)" />
             <YAxis type="category" dataKey="district" tick={{fill:"var(--text-secondary)", fontSize:12}} stroke="var(--border-color)" width={80}/>
             <Tooltip content={<CustomTooltip />} />
             <Bar dataKey="fraud" name="Fraud Cases" radius={[0, 4, 4, 0]}>
               {data.districtHeatmap.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={index === 0 ? theme.accent : theme.secondary} />
               ))}
             </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
    <div className="two-col">
      <div className="card" style={{ borderColor: theme.primary+"33" }}>
        <div className="card-title" style={{color: theme.primary}}>Daytime vs Nighttime Usage (Pie Chart)</div>
        <ResponsiveContainer width="100%" height={260}>
          <PieChart>
            <Pie data={data.dayNightPie} cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value" stroke="none" label>
               {data.dayNightPie.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={index === 0 ? theme.secondary : theme.accent} />
               ))}
            </Pie>
            <Tooltip content={<CustomTooltip suffix="%" />} />
            <Legend wrapperStyle={{color:"var(--text-secondary)", fontSize:13}} />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <div className="card" style={{ borderColor: theme.primary+"33" }}>
        <div className="card-title" style={{color: theme.primary}}>Irrigation vs Non-Irrigation Usage</div>
        <ResponsiveContainer width="100%" height={260}>
          <BarChart data={data.irrigationVsNon} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
             <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" vertical={false}/>
             <XAxis dataKey="type" tick={{fill:"var(--text-secondary)", fontSize:12}} stroke="var(--border-color)" />
             <YAxis tick={{fill:"var(--text-secondary)", fontSize:12}} stroke="var(--border-color)" />
             <Tooltip content={<CustomTooltip />} />
             <Bar dataKey="value" name="Usage Volume" radius={[4, 4, 0, 0]}>
               {data.irrigationVsNon.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={index === 0 ? theme.primary : index === 1 ? theme.secondary : theme.accent} />
               ))}
             </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  </div>
);

const DomesticCharts = ({ data, theme }) => (
  <div className="fade-in">
    <div className="two-col">
      <div className="card" style={{ borderColor: theme.primary+"33" }}>
        <div className="card-title" style={{color: theme.primary}}>Peak Hour Usage (Line Chart)</div>
        <ResponsiveContainer width="100%" height={260}>
          <LineChart data={data.peakHourUsage} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" vertical={false}/>
            <XAxis dataKey="hour" tick={{fill:"var(--text-secondary)", fontSize:12}} stroke="var(--border-color)" />
            <YAxis tick={{fill:"var(--text-secondary)", fontSize:12}} stroke="var(--border-color)" />
            <Tooltip content={<CustomTooltip />} />
             <Line type="monotone" dataKey="usage" name="Power Usage" stroke={theme.primary} strokeWidth={3} dot={{ fill: theme.primary, strokeWidth: 2 }} activeDot={{ r: 8 }} />
          </LineChart>
        </ResponsiveContainer>
        <div className="insight-box" style={{borderColor: theme.accent, color: theme.secondary}}>💡 Evening peak detection aligns with normal lifestyle, but late-night spikes suggest potential crypto mining or commercial appliances.</div>
      </div>
      <div className="card" style={{ borderColor: theme.primary+"33" }}>
        <div className="card-title" style={{color: theme.primary}}>Monthly Consumption Trend</div>
        <ResponsiveContainer width="100%" height={260}>
          <AreaChart data={data.monthlyConsumption} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="domGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={theme.secondary} stopOpacity={0.8}/>
                <stop offset="95%" stopColor={theme.secondary} stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" vertical={false}/>
            <XAxis dataKey="month" tick={{fill:"var(--text-secondary)", fontSize:12}} stroke="var(--border-color)" />
            <YAxis tick={{fill:"var(--text-secondary)", fontSize:12}} stroke="var(--border-color)" />
            <Tooltip content={<CustomTooltip />} />
            <Area type="monotone" dataKey="total" name="Consumption" stroke={theme.secondary} fillOpacity={1} fill="url(#domGrad)" />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
    <div className="two-col">
      <div className="card" style={{ borderColor: theme.primary+"33" }}>
        <div className="card-title" style={{color: theme.primary}}>Weekend vs Weekday Load Comparison</div>
        <ResponsiveContainer width="100%" height={260}>
          <BarChart data={data.weekendVsWeekday} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
             <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" vertical={false}/>
             <XAxis dataKey="dayType" tick={{fill:"var(--text-secondary)", fontSize:12}} stroke="var(--border-color)" />
             <YAxis tick={{fill:"var(--text-secondary)", fontSize:12}} stroke="var(--border-color)" />
             <Tooltip content={<CustomTooltip />} />
             <Legend wrapperStyle={{color:"var(--text-secondary)", fontSize:13}} />
             <Bar dataKey="legit" stackId="a" name="Legitimate Load" fill={theme.primary} radius={[0, 0, 0, 0]} />
             <Bar dataKey="anomalous" stackId="a" name="Anomalous Spike" fill={theme.accent} radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <div className="card" style={{ borderColor: theme.primary+"33" }}>
        <div className="card-title" style={{color: theme.primary}}>Appliance Pattern Detection Chart</div>
        <ResponsiveContainer width="100%" height={260}>
          <BarChart data={data.appliancePattern} layout="vertical" margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
             <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" horizontal={false}/>
             <XAxis type="number" tick={{fill:"var(--text-secondary)", fontSize:12}} stroke="var(--border-color)" />
             <YAxis type="category" dataKey="pattern" tick={{fill:"var(--text-secondary)", fontSize:11}} stroke="var(--border-color)" width={140}/>
             <Tooltip content={<CustomTooltip />} />
             <Bar dataKey="count" name="Identified Instances" fill={theme.secondary} radius={[0, 4, 4, 0]}>
                {data.appliancePattern.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={index === 1 ? theme.accent : theme.secondary} />
               ))}
             </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  </div>
);

const CommercialCharts = ({ data, theme }) => (
  <div className="fade-in">
    <div className="two-col">
      <div className="card" style={{ borderColor: theme.primary+"33" }}>
        <div className="card-title" style={{color: theme.primary}}>Business Hours Usage Chart</div>
        <ResponsiveContainer width="100%" height={260}>
          <ComposedChart data={data.businessHours} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="comGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={theme.primary} stopOpacity={0.6}/>
                <stop offset="95%" stopColor={theme.primary} stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" vertical={false}/>
            <XAxis dataKey="time" tick={{fill:"var(--text-secondary)", fontSize:12}} stroke="var(--border-color)" />
            <YAxis tick={{fill:"var(--text-secondary)", fontSize:12}} stroke="var(--border-color)" />
            <Tooltip content={<CustomTooltip />} />
            <Area type="monotone" dataKey="load" name="Power Load" fill="url(#comGrad)" stroke="none" />
            <Line type="step" dataKey="load" name="Trend" stroke={theme.secondary} strokeWidth={2} dot={false} />
          </ComposedChart>
        </ResponsiveContainer>
        <div className="insight-box" style={{borderColor: theme.accent, color: theme.secondary}}>💡 Late night load detected outside standard business hours (11 PM - 5 AM).</div>
      </div>
      <div className="card" style={{ borderColor: theme.primary+"33" }}>
        <div className="card-title" style={{color: theme.primary}}>Load vs Revenue Correlation Graph</div>
        <ResponsiveContainer width="100%" height={260}>
          <ComposedChart data={data.loadVsRevenue} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
             <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" vertical={false}/>
             <XAxis dataKey="month" tick={{fill:"var(--text-secondary)", fontSize:12}} stroke="var(--border-color)" />
             <YAxis yAxisId="left" tick={{fill:"var(--text-secondary)", fontSize:12}} stroke="var(--border-color)" />
             <YAxis yAxisId="right" orientation="right" tick={{fill:"var(--text-secondary)", fontSize:12}} stroke="var(--border-color)" />
             <Tooltip content={<CustomTooltip />} />
             <Legend wrapperStyle={{color:"var(--text-secondary)", fontSize:13}} />
             <Bar yAxisId="left" dataKey="load" name="Actual Load (kW)" fill={theme.accent} radius={[4, 4, 0, 0]} barSize={30} />
             <Line yAxisId="right" type="monotone" dataKey="revenue" name="Billed Revenue (₹)" stroke={theme.primary} strokeWidth={3} dot={{r:6}} />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </div>
    <div className="two-col">
      <div className="card" style={{ borderColor: theme.primary+"33" }}>
        <div className="card-title" style={{color: theme.primary}}>Daily Opening/Closing Pattern Chart</div>
        <ResponsiveContainer width="100%" height={260}>
          <BarChart data={data.dailyOpenClose} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
             <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" vertical={false}/>
             <XAxis dataKey="day" tick={{fill:"var(--text-secondary)", fontSize:12}} stroke="var(--border-color)" />
             <YAxis tick={{fill:"var(--text-secondary)", fontSize:12}} stroke="var(--border-color)" domain={[0, 24]} ticks={[0,6,12,18,24]} />
             <Tooltip content={<CustomTooltip />} />
             <Bar dataKey="end" name="Closing Hour" fill={theme.primary} radius={[4, 4, 0, 0]}>
                 {data.dailyOpenClose.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.end >= 23 ? theme.accent : theme.primary} />
               ))}
             </Bar>
             <Bar dataKey="start" name="Opening Hour" fill={theme.secondary} radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <div className="card" style={{ borderColor: theme.primary+"33" }}>
        <div className="card-title" style={{color: theme.primary}}>High Consumption Alert Timeline</div>
        <ResponsiveContainer width="100%" height={260}>
          <BarChart data={data.highConsumptionAlerts} layout="vertical" margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
             <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" horizontal={false}/>
             <XAxis type="number" tick={{fill:"var(--text-secondary)", fontSize:12}} stroke="var(--border-color)" />
             <YAxis type="category" dataKey="alert" tick={{fill:"var(--text-secondary)", fontSize:12}} stroke="var(--border-color)" width={110} />
             <Tooltip content={<CustomTooltip />} />
             <Bar dataKey="severity" name="Severity Score" fill={theme.accent} radius={[0, 4, 4, 0]}>
                {data.highConsumptionAlerts.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.severity > 70 ? theme.accent : theme.secondary} />
               ))}
             </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  </div>
);

const IndustrialCharts = ({ data, theme }) => (
  <div className="fade-in">
    <div className="two-col">
      <div className="card" style={{ borderColor: theme.primary+"33" }}>
        <div className="card-title" style={{color: theme.primary}}>Machine Operation Cycle Pattern</div>
        <ResponsiveContainer width="100%" height={260}>
          <AreaChart data={data.machineOperationCycle} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="indGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={theme.primary} stopOpacity={0.8}/>
                <stop offset="95%" stopColor={theme.primary} stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" vertical={false}/>
            <XAxis dataKey="time" tick={{fill:"var(--text-secondary)", fontSize:12}} stroke="var(--border-color)" />
            <YAxis tick={{fill:"var(--text-secondary)", fontSize:12}} stroke="var(--border-color)" />
            <Tooltip content={<CustomTooltip />} />
            <Area type="step" dataKey="power" name="Power Consumption (kW)" stroke={theme.primary} strokeWidth={2} fillOpacity={1} fill="url(#indGrad)" />
          </AreaChart>
        </ResponsiveContainer>
        <div className="insight-box" style={{borderColor: theme.accent, color: theme.secondary}}>💡 Unusual 3rd shift operation recorded between 20h and 24h, indicating undeclared continuous manufacturing.</div>
      </div>
      <div className="card" style={{ borderColor: theme.primary+"33" }}>
        <div className="card-title" style={{color: theme.primary}}>Load Factor Analysis Chart</div>
        <ResponsiveContainer width="100%" height={260}>
          <LineChart data={data.loadFactor} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" vertical={false}/>
            <XAxis dataKey="week" tick={{fill:"var(--text-secondary)", fontSize:12}} stroke="var(--border-color)" />
            <YAxis tick={{fill:"var(--text-secondary)", fontSize:12}} stroke="var(--border-color)" domain={[0, 1.2]} />
            <Tooltip content={<CustomTooltip />} />
             <Line type="monotone" dataKey="factor" name="Load Factor" stroke={theme.secondary} strokeWidth={3} dot={{ fill: theme.secondary, r: 6 }} activeDot={{ r: 8 }} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
    <div className="two-col">
      <div className="card" style={{ borderColor: theme.primary+"33" }}>
        <div className="card-title" style={{color: theme.primary}}>Production Season vs Power Usage Chart</div>
        <ResponsiveContainer width="100%" height={260}>
          <ComposedChart data={data.productionVsPower} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
             <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" vertical={false}/>
             <XAxis dataKey="season" tick={{fill:"var(--text-secondary)", fontSize:12}} stroke="var(--border-color)" />
             <YAxis yAxisId="left" tick={{fill:"var(--text-secondary)", fontSize:12}} stroke="var(--border-color)" />
             <YAxis yAxisId="right" orientation="right" tick={{fill:"var(--text-secondary)", fontSize:12}} stroke="var(--border-color)" />
             <Tooltip content={<CustomTooltip />} />
             <Legend wrapperStyle={{color:"var(--text-secondary)", fontSize:13}} />
             <Bar yAxisId="left" dataKey="production" name="Declared Production (Tons)" fill={theme.secondary} radius={[4, 4, 0, 0]} barSize={40} />
             <Line yAxisId="right" type="monotone" dataKey="power" name="Power Usage (MWh)" stroke={theme.accent} strokeWidth={3} dot={{r:6}} />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
      <div className="card" style={{ borderColor: theme.primary+"33" }}>
        <div className="card-title" style={{color: theme.primary}}>Transformer Load Stress Analysis</div>
        <ResponsiveContainer width="100%" height={260}>
          <BarChart data={data.transformerLoad} layout="vertical" margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
             <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" horizontal={false}/>
             <XAxis type="number" tick={{fill:"var(--text-secondary)", fontSize:12}} stroke="var(--border-color)" domain={[0, 100]} />
             <YAxis type="category" dataKey="unit" tick={{fill:"var(--text-secondary)", fontSize:12}} stroke="var(--border-color)" width={110}/>
             <Tooltip content={<CustomTooltip suffix="%" />} />
             <Bar dataKey="stress" name="Load Stress %" fill={theme.primary} radius={[0, 4, 4, 0]}>
                {data.transformerLoad.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.stress > 80 ? theme.accent : theme.primary} />
               ))}
             </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  </div>
);

export default function AnalyticsPage({ theme: globalTheme, setTheme }) {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("voltguard_user") || "{}");
  const [activeCategory, setActiveCategory] = useState("Agriculture");
  const toggleTheme = () => {
    const newTheme = globalTheme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
    localStorage.setItem('voltguard_theme', newTheme);
  };

  const D = ALL_DATA[activeCategory];
  const theme = themes[activeCategory];

  function logout() {
    localStorage.removeItem("voltguard_user");
    navigate("/login");
  }

  return (
    <>
      {/* ── Main ── */}
        <div className="topbar">
          <div>
            <div className="page-title">📈 Analytics</div>
            <div className="page-sub">Category-wise fraud insights — all connection types</div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
            <span className="badge">🛡 APTRANSCO</span>
            <NotificationBell />
            <button className="theme-toggle-btn" onClick={toggleTheme} title="Toggle Theme">
              {globalTheme === 'light' ? <FaMoon /> : <FaSun />}
            </button>
          </div>
        </div>

        <div className="content">
          <div className="category-selector">
            <span className="cs-label">📂 Category:</span>
            {Object.keys(ALL_DATA).map(key => (
              <button
                key={key}
                className={`cs-btn ${activeCategory===key?"cs-active":""}`}
                style={ activeCategory===key ? { borderColor:themes[key].primary, background:themes[key].primary+"18", color:themes[key].primary } : {} }
                onClick={() => setActiveCategory(key)}
              >
                {ALL_DATA[key].icon} {key}
              </button>
            ))}
          </div>

          <div className="cat-strip" style={{ borderColor:theme.primary+"44", background:theme.primary+"0d", transition: "all 0.4s ease" }}>
            <span style={{color:theme.primary, fontWeight:700, fontSize:14}}>{D.icon} {D.label}</span>
            <div className="cat-strip-kpis">
              <span>Total: <strong style={{color:theme.primary}}>{D.kpi.total}</strong></span>
              <span>Fraud: <strong style={{color:theme.accent}}>{D.kpi.detected}</strong></span>
              <span>Rate: <strong style={{color:theme.secondary}}>{D.kpi.fraudRate}</strong></span>
              <span>Accuracy: <strong style={{color:theme.primary}}>{D.kpi.accuracy}</strong></span>
            </div>
          </div>

          <div className="kpi-row">
            {[
              { icon:"⚠",  label:"Fraud Rate",      val:D.kpi.fraudRate, color:theme.accent, bg:theme.accent+"1f" },
              { icon:"👥", label:"Total Consumers", val:D.kpi.total,     color:theme.secondary, bg:theme.secondary+"1f" },
              { icon:"⚡", label:"Frauds Detected", val:D.kpi.detected,  color:theme.primary, bg:theme.primary+"1f" },
              { icon:"🎯", label:"Model Accuracy",  val:D.kpi.accuracy,  color:theme.secondary, bg:theme.secondary+"1f" },
            ].map(k => (
              <div className="kpi-card" key={k.label} style={{ borderColor: k.bg }}>
                <div className="kpi-icon" style={{background:k.bg}}>{k.icon}</div>
                <div>
                  <div className="kpi-val" style={{color:k.color}}>{k.val}</div>
                  <div className="kpi-label">{k.label}</div>
                </div>
              </div>
            ))}
          </div>

          <div style={{ marginTop: 24 }}>
             {activeCategory === "Agriculture" && <AgricultureCharts data={D} theme={theme} />}
             {activeCategory === "Domestic" && <DomesticCharts data={D} theme={theme} />}
             {activeCategory === "Commercial" && <CommercialCharts data={D} theme={theme} />}
             {activeCategory === "Industrial" && <IndustrialCharts data={D} theme={theme} />}
          </div>
          
        </div>
    </>
  );
}
