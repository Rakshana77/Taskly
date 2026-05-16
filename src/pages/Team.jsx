import React, { useState, useMemo } from 'react';
import { Search, Filter, Mail, Phone, MoreVertical, Plus, Briefcase, Clock, ChevronDown, ChevronUp } from 'lucide-react';
import { useApp } from '../context/AppContext';
import AddMemberModal from '../components/AddMemberModal';

// ── Mini Component for Employee Card ─────────────────────────────────────────
const EmployeeCard = ({ emp, activeUser, onCall, onMessage, projects, timeLogs, tasks }) => {
  const [expanded, setExpanded] = useState(false);

  // Metrics Calculation (USING LOWERCASE COLUMNS)
  const userProjects = useMemo(() => projects.filter(p => p.memberIds?.includes(emp.id)), [projects, emp.id]);
  
  // Per-Project Breakdown
  const projectBreakdown = useMemo(() => {
    return userProjects.map(p => {
      // Find tasks in this project
      const pTasks = tasks.filter(t => t.projectid === p.id);
      return { id: p.id, name: p.name, color: p.color, tasksCount: pTasks.length };
    });
  }, [userProjects, tasks]);

  return (
    <div className="card" style={{ ...styles.empCard, padding: 0 }}>
      <div style={styles.cardHeader}>
        <div style={{...styles.deptTag, margin: 0}}>{emp.dept || 'Engineering'}</div>
        {activeUser?.role === 'Admin' && (
          <button style={styles.moreButton} title="Edit User">
            <MoreVertical size={18} color="var(--text-muted)" />
          </button>
        )}
      </div>
      
      <div style={styles.cardContent}>
        <h3 style={styles.name}>{emp.name}</h3>
        <p style={styles.role}>{emp.role}</p>
        
        <div style={styles.metricsRow}>
          <div style={styles.metric}>
            <Briefcase size={14} color="var(--text-muted)" />
            <span>{userProjects.length} Projects</span>
          </div>
          <div style={styles.metric}>
            <Clock size={14} color="var(--text-muted)" />
            <span>{emp.status}</span>
          </div>
        </div>
      </div>

      <div style={styles.expandSection}>
        <button style={styles.expandBtn} onClick={() => setExpanded(!expanded)}>
          <span>Project Breakdown</span>
          {expanded ? <ChevronUp size={16}/> : <ChevronDown size={16}/>}
        </button>
        {expanded && (
          <div style={styles.breakdownList}>
            {projectBreakdown.length === 0 ? (
              <p style={{fontSize:'13px', color:'var(--text-muted)'}}>No active projects.</p>
            ) : (
              projectBreakdown.map(p => (
                <div key={p.id} style={styles.breakdownRow}>
                  <div style={{display:'flex', alignItems:'center', gap:'6px'}}>
                    <div style={{width:'8px',height:'8px',borderRadius:'50%',backgroundColor:p.color||'var(--primary)'}} />
                    <span style={{fontSize:'13px', fontWeight:'500'}}>{p.name}</span>
                  </div>
                  <span style={{fontSize:'13px', fontWeight:'600', color:'var(--text-muted)'}}>{p.tasksCount} tasks</span>
                </div>
              ))
            )}
          </div>
        )}
      </div>

      <div style={styles.cardFooter}>
        <button style={styles.footerAction} onClick={() => onMessage(emp.id)}><Mail size={16} /><span>Message</span></button>
        <div style={styles.vDivider} />
        <button style={styles.footerAction} onClick={() => onCall({ ...emp })}><Phone size={16} /><span>Call</span></button>
      </div>
    </div>
  );
};


// ── Main Page ───────────────────────────────────────────────────────────────
const Team = ({ onCall, onMessage }) => {
  const { users, activeUser, setUsers, projects, tasks } = useApp();
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleAddSuccess = (newUser) => {
    // Refreshing users is handled by the optimistic update in api.createUser 
    // but we can add it here too if needed.
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>Team Directory</h1>
          <p style={styles.subtitle}>Manage and view all {users.length} team members.</p>
        </div>
        <div style={styles.headerActions}>
          <div style={styles.searchBox}>
            <Search size={18} color="var(--text-muted)" />
            <input type="text" placeholder="Search team..." style={styles.searchInput} />
          </div>
          {activeUser?.role === 'Admin' && (
            <button style={styles.primaryButton} onClick={() => setIsModalOpen(true)}>
              <Plus size={18} /><span>Add Member</span>
            </button>
          )}
        </div>
      </div>

      <AddMemberModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onSuccess={handleAddSuccess}
      />

      <div style={styles.grid}>
        {users.map((emp) => (
          <EmployeeCard 
            key={emp.id} 
            emp={emp} 
            activeUser={activeUser} 
            onCall={onCall}
            onMessage={onMessage}
            projects={projects}
            tasks={tasks}
          />
        ))}
      </div>
    </div>
  );
};

const styles = {
  container: { display: 'flex', flexDirection: 'column', gap: 'var(--space-lg)' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-md)' },
  title: { fontSize: '24px', fontWeight: '800', letterSpacing:'-0.02em' },
  subtitle: { fontSize: '14px', color: 'var(--text-muted)', marginTop: '4px' },
  headerActions: { display: 'flex', gap: 'var(--space-md)' },
  searchBox: { display: 'flex', alignItems: 'center', gap: 'var(--space-sm)', backgroundColor: 'white', padding: '10px 16px', borderRadius: 'var(--radius-full)', border: '1px solid var(--border)', width: '320px' },
  searchInput: { border: 'none', outline: 'none', fontSize: '14px', width: '100%', background:'transparent' },
  primaryButton: { backgroundColor: 'var(--primary)', color: 'white', padding: '10px 20px', borderRadius: 'var(--radius-full)', border: 'none', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: '600', fontSize: '14px', cursor: 'pointer' },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 'var(--space-lg)' },
  empCard: { display: 'flex', flexDirection: 'column', overflow: 'hidden' },
  cardHeader: { padding: 'var(--space-lg)', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' },
  moreButton: { background: 'none', border: 'none', padding: '4px', cursor: 'pointer' },
  cardContent: { padding: '0 var(--space-lg) var(--space-md)', display: 'flex', flexDirection: 'column', gap: '6px' },
  name: { fontSize: '18px', fontWeight: '700' },
  role: { fontSize: '14px', color: 'var(--text-muted)' },
  deptTag: { fontSize: '12px', fontWeight: '600', color: 'var(--primary)', backgroundColor: 'var(--success-light)', padding: '4px 10px', borderRadius: 'var(--radius-full)', width: 'fit-content', marginTop: '4px' },
  metricsRow: { display: 'flex', gap: '16px', marginTop: '12px', paddingTop: '12px', borderTop: '1px dashed var(--border)' },
  metric: { display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', fontWeight: '600', color: 'var(--text-main)' },
  expandSection: { backgroundColor: '#F8FAFC', borderTop: '1px solid var(--border-light)' },
  expandBtn: { width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px var(--space-lg)', background: 'none', border: 'none', fontSize: '13px', fontWeight: '600', color: 'var(--text-muted)', cursor: 'pointer' },
  breakdownList: { padding: '0 var(--space-lg) 12px', display: 'flex', flexDirection: 'column', gap: '8px' },
  breakdownRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  cardFooter: { borderTop: '1px solid var(--border)', display: 'flex', alignItems: 'center', backgroundColor: 'white' },
  footerAction: { flex: 1, padding: '14px', background: 'none', border: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', fontSize: '13px', fontWeight: '600', color: 'var(--text-muted)', cursor:'pointer' },
  vDivider: { width: '1px', height: '24px', backgroundColor: 'var(--border)' },
};

export default Team;
