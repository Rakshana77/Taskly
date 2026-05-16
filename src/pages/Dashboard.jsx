import React from 'react';
import { 
  Users, 
  CheckCircle2, 
  Clock, 
  AlertCircle,
  Plus,
  Filter,
  Sparkles,
  TrendingUp,
  ArrowRight
} from 'lucide-react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, Cell
} from 'recharts';
import MetricCard from '../components/MetricCard';
import { useApp } from '../context/AppContext';
import TaskModal from '../components/TaskModal';
import { useState } from 'react';

const chartData = [
  { name: 'Mon', value: 400 },
  { name: 'Tue', value: 300 },
  { name: 'Wed', value: 600 },
  { name: 'Thu', value: 800 },
  { name: 'Fri', value: 500 },
  { name: 'Sat', value: 900 },
  { name: 'Sun', value: 700 },
];

const teamData = [
  { name: 'Design', efficiency: 94, color: '#2563EB' },
  { name: 'Dev', efficiency: 88, color: '#10B981' },
  { name: 'QA', efficiency: 92, color: '#8B5CF6' },
  { name: 'Sales', efficiency: 76, color: '#F59E0B' },
  { name: 'HR', efficiency: 82, color: '#EC4899' },
];

const Dashboard = ({ onNavigate }) => {
  const { tasks, users, activeUser } = useApp();
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [width, setWidth] = useState(window.innerWidth);

  React.useEffect(() => {
    const handleResize = () => setWidth(window.innerWidth);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const isAdmin = activeUser?.role === 'Admin';
  const completedTasks = tasks.filter(t => t.status === 'done').length;
  const activeIssues = tasks.filter(t => t.priority === 'High' && t.status !== 'done').length;

  const isMobile = width <= 768;
  const isTablet = width > 768 && width <= 1024;

  const gridColumns = isMobile ? '1fr' : isTablet ? '1fr 1fr' : 'repeat(4, 1fr)';
  const chartsColumns = isMobile ? '1fr' : '1.5fr 1fr';

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>{isAdmin ? 'Team Overview' : 'My Productivity'}</h1>
          <p style={styles.subtitle}>Welcome back, {activeUser?.name?.split(' ')[0]}. Here's your focus for today.</p>
        </div>
        <div style={styles.headerActions}>
          <button style={styles.secondaryButton} onClick={() => onNavigate && onNavigate('reports')}>
            <Filter size={18} />{!isMobile && <span>Filter</span>}
          </button>
          {isAdmin && (
            <button style={styles.primaryButton} onClick={() => setTaskModalOpen(true)}>
              <Plus size={18} />{!isMobile && <span>New Task</span>}
            </button>
          )}
        </div>
      </div>

      {isMobile && !isAdmin ? (
        <div style={styles.mobileWorkerContainer}>
          <div style={styles.currentTaskCard} className="card">
            <span style={styles.sectionLabel}>CURRENT FOCUS</span>
            <h2 style={styles.focusTitle}>{tasks.find(t => t.status !== 'done')?.title || 'No active tasks'}</h2>
            <div style={styles.focusMeta}>
              <div style={styles.focusBadge}>{tasks.find(t => t.status !== 'done')?.key || 'WORK-000'}</div>
              <div style={styles.focusTime}><Clock size={14} /> Assigned 2h ago</div>
            </div>
            <div style={styles.mobileActions}>
              <button style={styles.actionBtnPrimary} onClick={() => onNavigate('kanban')}>Update Status</button>
              <button style={styles.actionBtnSecondary} onClick={() => onNavigate('messages')}>Chat Team</button>
            </div>
          </div>

          <div style={styles.quickGrid}>
            <div className="card" style={styles.quickCard} onClick={() => onNavigate('meetings')}>
              <Video color="var(--primary)" />
              <span>Join Meet</span>
            </div>
            <div className="card" style={styles.quickCard} onClick={() => onNavigate('kanban')}>
              <Plus color="var(--success)" />
              <span>Log Time</span>
            </div>
          </div>
          
          <h3 style={styles.sectionTitle}>Recent Insights</h3>
          <div style={styles.aiInsightCard} className="card">
            <div style={styles.insightItem}>
              <Sparkles size={18} color="var(--primary)" />
              <p style={styles.insightText}>You are 15% more productive this week!</p>
            </div>
          </div>
        </div>
      ) : (
        <>
          <div style={{...styles.metricsGrid, gridTemplateColumns: gridColumns}}>
            <MetricCard title="Total Members" value={users.length.toString()} trend="up" trendValue="12" icon={Users} color="#2563EB" onClick={() => onNavigate('team')} />
            <MetricCard title="Tasks Completed" value={completedTasks.toString()} trend="up" trendValue="8" icon={CheckCircle2} color="#10B981" onClick={() => onNavigate('kanban')} />
            <MetricCard title="Avg. Velocity" value="4.2" trend="down" trendValue="3" icon={Clock} color="#F59E0B" />
            <MetricCard title="Active Issues" value={activeIssues.toString()} trend="up" trendValue="4" icon={AlertCircle} color="#EF4444" onClick={() => onNavigate('kanban')} />
          </div>

          <div style={styles.aiInsightCard} className="card">
            <div style={styles.aiHeader}>
              <Sparkles size={20} color="var(--primary)" />
              <h3 style={styles.aiTitle}>Workforce AI™ Insights</h3>
              {!isMobile && <div style={styles.aiBadge}>AI-POWERED</div>}
            </div>
            <div style={styles.aiContent}>
              <div style={styles.insightItem}>
                <TrendingUp size={18} color="var(--success)" />
                <p style={styles.insightText}>
                  <span style={{ fontWeight: '700' }}>Productivity Alert:</span> Engineering velocity has increased by <span style={{ color: 'var(--success)', fontWeight: '700' }}>14%</span> this week.
                </p>
                <ArrowRight size={16} color="var(--text-muted)" cursor="pointer" />
              </div>
              <div style={styles.insightItem}>
                <AlertCircle size={18} color="var(--warning)" />
                <p style={styles.insightText}>
                  <span style={{ fontWeight: '700' }}>Burnout Risk:</span> {users[0]?.name || 'Member'} and 2 others show patterns of high workload.
                </p>
                <ArrowRight size={16} color="var(--text-muted)" style={{ cursor: 'pointer' }} onClick={() => onNavigate && onNavigate('profile')} />
              </div>
            </div>
          </div>

          <div style={{...styles.chartsGrid, gridTemplateColumns: chartsColumns, height: isMobile ? 'auto' : '400px'}}>
            <div className="card" style={styles.mainChartCard}>
              <div style={styles.cardHeader}>
                <h3 style={styles.cardTitle}>Productivity Trend</h3>
                <select style={styles.select}><option>Last 7 Days</option></select>
              </div>
              <div style={{...styles.chartContainer, height: isMobile ? '200px' : 'auto'}}>
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData}>
                    <defs>
                      <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#2563EB" stopOpacity={0.1}/><stop offset="95%" stopColor="#2563EB" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748B' }} dy={10} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748B' }} />
                    <Tooltip contentStyle={{ borderRadius: 'var(--radius-md)', border: 'none', boxShadow: 'var(--shadow-lg)' }} />
                    <Area type="monotone" dataKey="value" stroke="#2563EB" strokeWidth={3} fillOpacity={1} fill="url(#colorValue)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="card" style={styles.sideChartCard}>
              <div style={styles.cardHeader}><h3 style={styles.cardTitle}>Team Efficiency</h3></div>
              <div style={{...styles.chartContainer, height: isMobile ? '200px' : 'auto'}}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={teamData} layout="vertical" margin={{ left: isMobile ? -10 : -20 }}>
                    <XAxis type="number" hide /><YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{ fontSize: 12, fontWeight: 600, fill: '#0F172A' }} />
                    <Tooltip cursor={{ fill: 'transparent' }} />
                    <Bar dataKey="efficiency" radius={[0, 4, 4, 0]} barSize={20}>
                      {teamData.map((entry, index) => (<Cell key={`cell-${index}`} fill={entry.color} />))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </>
      )}

      <TaskModal isOpen={taskModalOpen} onClose={() => setTaskModalOpen(false)} />
    </div>
  );
};

const styles = {
  container: { display: 'flex', flexDirection: 'column', gap: 'var(--space-lg)' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-md)' },
  title: { fontSize: '24px', fontWeight: '700' },
  subtitle: { fontSize: '14px', color: 'var(--text-muted)', marginTop: '4px' },
  headerActions: { display: 'flex', gap: 'var(--space-md)' },
  primaryButton: { backgroundColor: 'var(--primary)', color: 'white', padding: '10px 20px', borderRadius: 'var(--radius-md)', border: 'none', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: '600', fontSize: '14px' },
  secondaryButton: { backgroundColor: 'white', color: 'var(--text-main)', padding: '10px 20px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: '600', fontSize: '14px' },
  metricsGrid: { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 'var(--space-lg)' },
  aiInsightCard: { background: 'linear-gradient(90deg, rgba(37, 99, 235, 0.05) 0%, rgba(16, 185, 129, 0.05) 100%)', border: '1px solid rgba(37, 99, 235, 0.1)', display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' },
  aiHeader: { display: 'flex', alignItems: 'center', gap: '10px' },
  aiTitle: { fontSize: '16px', fontWeight: '700', flex: 1 },
  aiBadge: { fontSize: '10px', fontWeight: '800', letterSpacing: '1px', padding: '4px 8px', borderRadius: '4px', backgroundColor: 'var(--primary)', color: 'white' },
  aiContent: { display: 'flex', flexDirection: 'column', gap: '12px' },
  insightItem: { display: 'flex', alignItems: 'center', gap: '12px', padding: '12px', backgroundColor: 'white', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-light)' },
  insightText: { flex: 1, fontSize: '14px', color: 'var(--text-main)', lineHeight: '1.5' },
  chartsGrid: { display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: 'var(--space-lg)', height: '400px' },
  mainChartCard: { display: 'flex', flexDirection: 'column' },
  sideChartCard: { display: 'flex', flexDirection: 'column' },
  cardHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-lg)' },
  cardTitle: { fontSize: '16px', fontWeight: '600' },
  select: { padding: '6px 12px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)', fontSize: '12px', color: 'var(--text-muted)', outline: 'none' },
  chartContainer: { flex: 1, minHeight: '200px', minWidth: 0 },
  
  /* Mobile Worker Specific */
  mobileWorkerContainer: { display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' },
  currentTaskCard: { borderLeft: '4px solid var(--primary)', display: 'flex', flexDirection: 'column', gap: '12px' },
  sectionLabel: { fontSize: '10px', fontWeight: '800', color: 'var(--primary)', letterSpacing: '0.1em' },
  focusTitle: { fontSize: '20px', fontWeight: '700', lineHeight: '1.2' },
  focusMeta: { display: 'flex', alignItems: 'center', gap: '12px', fontSize: '12px', color: 'var(--text-muted)' },
  focusBadge: { backgroundColor: 'var(--bg-main)', padding: '2px 8px', borderRadius: '4px', fontWeight: '600' },
  focusTime: { display: 'flex', alignItems: 'center', gap: '4px' },
  mobileActions: { display: 'flex', gap: '10px', marginTop: '8px' },
  actionBtnPrimary: { flex: 1, backgroundColor: 'var(--primary)', color: 'white', border: 'none', padding: '12px', borderRadius: 'var(--radius-md)', fontWeight: '600', fontSize: '14px' },
  actionBtnSecondary: { flex: 1, backgroundColor: 'var(--bg-main)', color: 'var(--text-main)', border: '1px solid var(--border)', padding: '12px', borderRadius: 'var(--radius-md)', fontWeight: '600', fontSize: '14px' },
  quickGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-md)' },
  quickCard: { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', padding: '16px', textAlign: 'center', cursor: 'pointer' },
  sectionTitle: { fontSize: '16px', fontWeight: '700', marginTop: '8px' },
};

export default Dashboard;
