import React, { useState } from 'react';
import { Download, Calendar, ChevronRight, TrendingUp, AlertCircle } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { useApp } from '../context/AppContext';
import toast from 'react-hot-toast';

const allTimeRanges = ['Last 3 Months', 'Last 6 Months', 'Last 12 Months'];

const performanceData = {
  'Last 3 Months': [
    { name: 'Apr', velocity: 4.2, quality: 91 },
    { name: 'May', velocity: 5.1, quality: 96 },
    { name: 'Jun', velocity: 4.9, quality: 93 },
  ],
  'Last 6 Months': [
    { name: 'Jan', velocity: 3.2, quality: 94 },
    { name: 'Feb', velocity: 3.8, quality: 92 },
    { name: 'Mar', velocity: 4.5, quality: 95 },
    { name: 'Apr', velocity: 4.2, quality: 91 },
    { name: 'May', velocity: 5.1, quality: 96 },
    { name: 'Jun', velocity: 4.9, quality: 93 },
  ],
  'Last 12 Months': [
    { name: 'Jul', velocity: 2.8, quality: 89 },
    { name: 'Aug', velocity: 3.1, quality: 91 },
    { name: 'Sep', velocity: 3.6, quality: 90 },
    { name: 'Oct', velocity: 3.2, quality: 93 },
    { name: 'Nov', velocity: 3.8, quality: 94 },
    { name: 'Dec', velocity: 4.0, quality: 92 },
    { name: 'Jan', velocity: 3.2, quality: 94 },
    { name: 'Feb', velocity: 3.8, quality: 92 },
    { name: 'Mar', velocity: 4.5, quality: 95 },
    { name: 'Apr', velocity: 4.2, quality: 91 },
    { name: 'May', velocity: 5.1, quality: 96 },
    { name: 'Jun', velocity: 4.9, quality: 93 },
  ],
};

const distributionData = [
  { name: 'Engineering', value: 45, color: '#2563EB' },
  { name: 'Product', value: 25, color: '#10B981' },
  { name: 'Design', value: 15, color: '#8B5CF6' },
  { name: 'Marketing', value: 15, color: '#F59E0B' },
];

const Reports = () => {
  const { tasks, users } = useApp();
  const [timeRange, setTimeRange] = useState('Last 6 Months');
  const [showRangePicker, setShowRangePicker] = useState(false);
  const [detailDept, setDetailDept] = useState(null);

  const deptRows = [
    { dept: 'Engineering', projects: 24, budget: '82%', budgetNum: 82, perf: '+12.4%', status: 'Stable', members: users.filter(u=>u.dept==='Engineering') },
    { dept: 'Product Design', projects: 12, budget: '64%', budgetNum: 64, perf: '+8.2%', status: 'Growing', members: users.filter(u=>u.dept==='Product') },
    { dept: 'Marketing', projects: 8, budget: '95%', budgetNum: 95, perf: '-2.1%', status: 'At Risk', members: users.filter(u=>u.dept==='Marketing') },
    { dept: 'Customer Success', projects: 15, budget: '42%', budgetNum: 42, perf: '+15.8%', status: 'Stable', members: [] },
  ];

  const handleExport = () => {
    const csvRows = [
      ['Department', 'Active Projects', 'Budget Usage', 'Performance', 'Status'],
      ['Engineering', '24', '82%', '+12.4%', 'Stable'],
      ['Product Design', '12', '64%', '+8.2%', 'Growing'],
      ['Marketing', '8', '95%', '-2.1%', 'At Risk'],
      ['Customer Success', '15', '42%', '+15.8%', 'Stable'],
    ];
    const csv = csvRows.map(r => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `workforce-report-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('📊 Report exported as CSV');
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>Advanced Analytics</h1>
          <p style={styles.subtitle}>Detailed breakdown of organization performance and metrics.</p>
        </div>
        <div style={styles.headerActions}>
          <div style={{ position: 'relative' }}>
            <button style={styles.secondaryButton} onClick={() => setShowRangePicker(p => !p)}>
              <Calendar size={18} />
              <span>{timeRange}</span>
            </button>
            {showRangePicker && (
              <div style={styles.dropdown}>
                {allTimeRanges.map(r => (
                  <div key={r} style={{ ...styles.dropdownItem, color: r === timeRange ? 'var(--primary)' : 'var(--text-main)' }}
                    onClick={() => { setTimeRange(r); setShowRangePicker(false); }}>
                    {r}
                  </div>
                ))}
              </div>
            )}
          </div>
          <button style={styles.primaryButton} onClick={handleExport}>
            <Download size={18} />
            <span>Export Report</span>
          </button>
        </div>
      </div>

      <div style={styles.topGrid}>
        <div className="card" style={styles.mainLineChartCard}>
          <div style={styles.cardHeader}>
            <h3 style={styles.cardTitle}>Performance Velocity vs. Code Quality</h3>
            <div style={styles.legend}>
              <div style={styles.legendItem}><div style={{ ...styles.legendDot, backgroundColor: '#2563EB' }} /><span>Velocity</span></div>
              <div style={styles.legendItem}><div style={{ ...styles.legendDot, backgroundColor: '#10B981' }} /><span>Quality</span></div>
            </div>
          </div>
          <div style={styles.chartContainer}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={performanceData[timeRange]}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748B' }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748B' }} />
                <Tooltip contentStyle={{ borderRadius: 'var(--radius-md)', border: 'none', boxShadow: 'var(--shadow-lg)' }} />
                <Line type="monotone" dataKey="velocity" stroke="#2563EB" strokeWidth={3} dot={{ r: 4, fill: '#2563EB' }} activeDot={{ r: 6 }} />
                <Line type="monotone" dataKey="quality" stroke="#10B981" strokeWidth={3} dot={{ r: 4, fill: '#10B981' }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card" style={styles.pieChartCard}>
          <div style={styles.cardHeader}><h3 style={styles.cardTitle}>Resource Distribution</h3></div>
          <div style={styles.chartContainer}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={distributionData} cx="50%" cy="50%" innerRadius={55} outerRadius={75} paddingAngle={5} dataKey="value">
                  {distributionData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div style={styles.pieLegend}>
            {distributionData.map((item, i) => (
              <div key={i} style={styles.pieLegendItem}>
                <div style={{ ...styles.legendDot, backgroundColor: item.color }} />
                <span style={styles.pieLegendName}>{item.name}</span>
                <span style={styles.pieLegendValue}>{item.value}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="card" style={styles.tableCard}>
        <div style={styles.cardHeader}>
          <h3 style={styles.cardTitle}>Departmental Growth & ROI</h3>
          <span style={styles.viewAll} onClick={() => setDetailDept(deptRows[0])}>
            View Details <ChevronRight size={14} />
          </span>
        </div>
        <table style={styles.table}>
          <thead>
            <tr style={styles.tableHeadRow}>
              {['Department', 'Active Projects', 'Budget Usage', 'Performance', 'Status'].map(h => (
                <th key={h} style={styles.th}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {[
              { dept: 'Engineering', projects: 24, budget: '82%', perf: '+12.4%', status: 'Stable' },
              { dept: 'Product Design', projects: 12, budget: '64%', perf: '+8.2%', status: 'Growing' },
              { dept: 'Marketing', projects: 8, budget: '95%', perf: '-2.1%', status: 'At Risk' },
              { dept: 'Customer Success', projects: 15, budget: '42%', perf: '+15.8%', status: 'Stable' },
            ].map((row, i) => (
              <tr key={i} style={styles.tableRow} onClick={() => setDetailDept(row)} title="Click for details">
                <td style={styles.td}>{row.dept}</td>
                <td style={styles.td}>{row.projects}</td>
                <td style={styles.td}>
                  <div style={styles.progressContainer}>
                    <div style={{ ...styles.progressBar, width: row.budget }} />
                    <span style={styles.progressText}>{row.budget}</span>
                  </div>
                </td>
                <td style={{ ...styles.td, color: row.perf.startsWith('+') ? 'var(--success)' : 'var(--danger)', fontWeight: '600' }}>{row.perf}</td>
                <td style={styles.td}>
                  <div style={{
                    ...styles.badge,
                    backgroundColor: row.status === 'Stable' ? 'rgba(16,185,129,0.1)' : row.status === 'Growing' ? 'rgba(37,99,235,0.1)' : 'rgba(239,68,68,0.1)',
                    color: row.status === 'Stable' ? 'var(--success)' : row.status === 'Growing' ? 'var(--primary)' : 'var(--danger)',
                  }}>{row.status}</div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Department Drill-down Modal */}
      {detailDept && (
        <div style={{position:'fixed',inset:0,backgroundColor:'rgba(0,0,0,0.45)',display:'flex',alignItems:'center',justifyContent:'center',zIndex:2000,backdropFilter:'blur(4px)'}} onClick={() => setDetailDept(null)}>
          <div style={{backgroundColor:'white',borderRadius:'var(--radius-lg)',width:'600px',maxHeight:'80vh',overflowY:'auto',boxShadow:'0 25px 50px rgba(0,0,0,0.2)',padding:'32px'}} onClick={e=>e.stopPropagation()}>
            <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:'24px'}}>
              <div>
                <h2 style={{fontSize:'20px',fontWeight:'700'}}>{detailDept.dept}</h2>
                <p style={{fontSize:'13px',color:'var(--text-muted)',marginTop:'4px'}}>{detailDept.projects} projects · {detailDept.budget} budget used · {detailDept.perf} performance</p>
              </div>
              <button style={{background:'none',border:'none',cursor:'pointer',fontSize:'20px',color:'var(--text-muted)'}} onClick={() => setDetailDept(null)}>✕</button>
            </div>
            <div style={{display:'flex',flexDirection:'column',gap:'12px'}}>
              {(detailDept.members.length > 0 ? detailDept.members : users.slice(0,2)).map(u => (
                <div key={u.id} style={{display:'flex',alignItems:'center',gap:'14px',padding:'14px',border:'1px solid var(--border-light)',borderRadius:'var(--radius-md)'}}>
                  <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${u.avatar}`} style={{width:'44px',height:'44px',borderRadius:'50%',objectFit:'cover'}}/>
                  <div style={{flex:1}}>
                    <div style={{fontSize:'14px',fontWeight:'700'}}>{u.name}</div>
                    <div style={{fontSize:'12px',color:'var(--text-muted)',marginTop:'2px'}}>{u.role}</div>
                  </div>
                  <div style={{display:'flex',gap:'24px',textAlign:'center'}}>
                    <div><div style={{fontSize:'16px',fontWeight:'800',color:'var(--primary)'}}>{u.tasksDone}</div><div style={{fontSize:'11px',color:'var(--text-muted)'}}>Tasks Done</div></div>
                    <div><div style={{fontSize:'16px',fontWeight:'800',color:'var(--success)'}}>{u.loggedTime}h</div><div style={{fontSize:'11px',color:'var(--text-muted)'}}>Time Logged</div></div>
                    <div><div style={{fontSize:'16px',fontWeight:'800',color:'var(--text-main)'}}>{u.velocity}</div><div style={{fontSize:'11px',color:'var(--text-muted)'}}>Velocity</div></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const styles = {
  container: { display: 'flex', flexDirection: 'column', gap: 'var(--space-lg)' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-md)' },
  title: { fontSize: '24px', fontWeight: '700' },
  subtitle: { fontSize: '14px', color: 'var(--text-muted)', marginTop: '4px' },
  headerActions: { display: 'flex', gap: 'var(--space-md)', position: 'relative' },
  primaryButton: { backgroundColor: 'var(--primary)', color: 'white', padding: '10px 20px', borderRadius: 'var(--radius-md)', border: 'none', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: '600', fontSize: '14px', cursor: 'pointer' },
  secondaryButton: { backgroundColor: 'white', color: 'var(--text-main)', padding: '10px 20px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: '600', fontSize: '14px', cursor: 'pointer' },
  dropdown: { position: 'absolute', top: '48px', left: 0, backgroundColor: 'white', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)', boxShadow: 'var(--shadow-lg)', zIndex: 50, overflow: 'hidden', minWidth: '160px' },
  dropdownItem: { padding: '12px 16px', fontSize: '14px', cursor: 'pointer', transition: 'background 0.15s ease' },
  topGrid: { display: 'grid', gridTemplateColumns: '1.8fr 1fr', gap: 'var(--space-lg)', height: '380px' },
  mainLineChartCard: { display: 'flex', flexDirection: 'column' },
  pieChartCard: { display: 'flex', flexDirection: 'column' },
  cardHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-lg)' },
  cardTitle: { fontSize: '16px', fontWeight: '600' },
  legend: { display: 'flex', gap: '16px' },
  legendItem: { display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: 'var(--text-muted)' },
  legendDot: { width: '8px', height: '8px', borderRadius: '50%' },
  chartContainer: { flex: 1, minHeight: '200px', minWidth: 0 },
  pieLegend: { display: 'flex', flexDirection: 'column', gap: '8px', marginTop: 'var(--space-md)' },
  pieLegendItem: { display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px' },
  pieLegendName: { flex: 1, color: 'var(--text-muted)' },
  pieLegendValue: { fontWeight: '600' },
  tableCard: { marginTop: 'var(--space-md)' },
  viewAll: { fontSize: '13px', color: 'var(--primary)', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '4px', cursor: 'pointer' },
  table: { width: '100%', borderCollapse: 'collapse', marginTop: 'var(--space-md)' },
  tableHeadRow: { borderBottom: '1px solid var(--border-light)' },
  th: { textAlign: 'left', padding: '12px 16px', fontSize: '13px', color: 'var(--text-muted)', fontWeight: '600' },
  tableRow: { borderBottom: '1px solid var(--border-light)', transition: 'background 0.2s ease' },
  td: { padding: '16px', fontSize: '14px', color: 'var(--text-main)' },
  progressContainer: { display: 'flex', alignItems: 'center', gap: '12px' },
  progressBar: { height: '6px', backgroundColor: 'var(--primary)', borderRadius: '3px' },
  progressText: { fontSize: '12px', fontWeight: '600', color: 'var(--text-muted)' },
  badge: { padding: '4px 10px', borderRadius: 'var(--radius-full)', fontSize: '12px', fontWeight: '600', width: 'fit-content' },
};

export default Reports;
