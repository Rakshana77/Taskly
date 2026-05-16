import React, { useState, useEffect } from 'react';
import { Zap, Target, Award, Brain, Calendar, Clock, Briefcase, Mail, MapPin, X } from 'lucide-react';
import { RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, ResponsiveContainer } from 'recharts';
import { useApp } from '../context/AppContext';

const skillsData = [
  { subject: 'React', A: 95, fullMark: 100 },
  { subject: 'Node.js', A: 88, fullMark: 100 },
  { subject: 'System Design', A: 82, fullMark: 100 },
  { subject: 'UI/UX', A: 75, fullMark: 100 },
  { subject: 'Leadership', A: 70, fullMark: 100 },
  { subject: 'DevOps', A: 65, fullMark: 100 },
];

const wellnessData = [
  { day: 'Mon', score: 85 },
  { day: 'Tue', score: 82 },
  { day: 'Wed', score: 75 },
  { day: 'Thu', score: 68 },
  { day: 'Fri', score: 72 },
];

const Profile = ({ onNavigate }) => {
  const { activeUser, tasks, loading, updateUserProfile } = useApp();
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editForm, setEditForm] = useState({
    name: '',
    role: '',
    dept: '',
    email: '',
    location: '',
    bio: ''
  });
  
  useEffect(() => {
    if (activeUser) {
      setEditForm({
        name: activeUser.name,
        role: activeUser.role,
        dept: activeUser.dept,
        email: activeUser.email,
        location: activeUser.location || '',
        bio: activeUser.bio || ''
      });
    }
  }, [activeUser]);

  if (loading || !activeUser) {
    return <div style={{padding: '40px', textAlign: 'center', color: 'var(--text-muted)'}}>Loading profile...</div>;
  }

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    await updateUserProfile(editForm);
    setIsEditModalOpen(false);
  };

  const userTasks = tasks.filter(t => t.userIds.includes(activeUser.id));
  const activeProjects = [...new Set(userTasks.map(t => t.title.split(' ')[0]))].slice(0, 3);

  return (
    <div style={styles.container}>
      <div style={styles.profileHeader}>
        <div style={styles.coverPhoto} />
        <div style={styles.headerContent}>
          <div style={styles.headerText}>
            <h1 style={styles.name}>{activeUser.name}</h1>
            <p style={styles.role}>{activeUser.role} • {activeUser.dept} Team</p>
            <div style={styles.meta}>
              <div style={styles.metaItem}><MapPin size={14} /><span>{activeUser.location}</span></div>
              <div style={styles.metaItem}><Mail size={14} /><span>{activeUser.email}</span></div>
              <div style={styles.metaItem}><Calendar size={14} /><span>Joined {activeUser.joined}</span></div>
            </div>
          </div>
          <button style={styles.primaryButton} onClick={() => setIsEditModalOpen(true)}>Edit Profile</button>
        </div>
      </div>

      {/* Edit Profile Modal */}
      {isEditModalOpen && (
        <div style={styles.modalOverlay}>
          <div className="card" style={styles.modalContent}>
            <div style={styles.modalHeader}>
              <h2 style={styles.modalTitle}>Edit Profile</h2>
              <button style={styles.closeBtn} onClick={() => setIsEditModalOpen(false)}><X size={20} /></button>
            </div>
            <form onSubmit={handleSaveProfile} style={styles.form}>
              <div style={styles.formGrid}>
                <div style={styles.inputGroup}>
                  <label style={styles.label}>Full Name</label>
                  <input 
                    type="text" 
                    value={editForm.name} 
                    onChange={e => setEditForm({...editForm, name: e.target.value})} 
                    style={styles.input} 
                    required 
                  />
                </div>
                <div style={styles.inputGroup}>
                  <label style={styles.label}>Email Address</label>
                  <input 
                    type="email" 
                    value={editForm.email} 
                    onChange={e => setEditForm({...editForm, email: e.target.value})} 
                    style={styles.input} 
                    required 
                  />
                </div>
                <div style={styles.inputGroup}>
                  <label style={styles.label}>Job Title</label>
                  <input 
                    type="text" 
                    value={editForm.role} 
                    onChange={e => setEditForm({...editForm, role: e.target.value})} 
                    style={styles.input} 
                    required 
                  />
                </div>
                <div style={styles.inputGroup}>
                  <label style={styles.label}>Department</label>
                  <select 
                    value={editForm.dept} 
                    onChange={e => setEditForm({...editForm, dept: e.target.value})} 
                    style={styles.input}
                  >
                    {['Engineering', 'Product', 'Marketing', 'Design', 'Sales', 'HR', 'Management'].map(d => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                </div>
                <div style={styles.inputGroup}>
                  <label style={styles.label}>Location</label>
                  <input 
                    type="text" 
                    value={editForm.location} 
                    onChange={e => setEditForm({...editForm, location: e.target.value})} 
                    style={styles.input} 
                  />
                </div>
              </div>
              <div style={styles.inputGroup}>
                <label style={styles.label}>Bio</label>
                <textarea 
                  value={editForm.bio} 
                  onChange={e => setEditForm({...editForm, bio: e.target.value})} 
                  style={{...styles.input, height: '80px', resize: 'none'}} 
                />
              </div>
              <div style={styles.modalFooter}>
                <button type="button" style={styles.secondaryBtn} onClick={() => setIsEditModalOpen(false)}>Cancel</button>
                <button type="submit" style={styles.submitBtn}>Save Changes</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div style={styles.contentGrid}>
        <div style={styles.leftCol}>
          <div className="card" style={styles.card}>
            <h3 style={styles.cardTitle}>Performance Breakdown</h3>
            <div style={styles.radarContainer}>
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart cx="50%" cy="50%" outerRadius="80%" data={skillsData}>
                  <PolarGrid stroke="#E2E8F0" />
                  <PolarAngleAxis dataKey="subject" tick={{ fontSize: 10, fill: '#64748B' }} />
                  <Radar name={activeUser.name} dataKey="A" stroke="var(--primary)" fill="var(--primary)" fillOpacity={0.1} />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        <div style={styles.rightCol}>
          <div style={styles.statsRow}>
            <div className="card" style={styles.statBox}><Briefcase size={20} color="var(--primary)" /><span style={styles.statValue}>{activeUser.tasksDone}</span><span style={styles.statLabel}>Tasks Done</span></div>
            <div className="card" style={styles.statBox}><Target size={20} color="var(--success)" /><span style={styles.statValue}>{activeUser.quality}%</span><span style={styles.statLabel}>Success Rate</span></div>
            <div className="card" style={styles.statBox}><Clock size={20} color="var(--info)" /><span style={styles.statValue}>{activeUser.loggedTime}h</span><span style={styles.statLabel}>Logged Time</span></div>
          </div>

          <div className="card" style={styles.card}>
            <h3 style={styles.cardTitle}>Active Projects</h3>
            <div style={styles.projectsList}>
              {activeProjects.map((p, i) => (
                <div key={i} style={styles.projectItem}>
                  <div style={styles.projectInfo}><span style={styles.projectName}>{p} System</span><span style={styles.projectPercent}>{60 + (i * 10)}%</span></div>
                  <div style={styles.projectBar}><div style={{ ...styles.projectFill, width: `${60 + (i * 10)}%` }} /></div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const styles = {
  container: { display: 'flex', flexDirection: 'column', gap: 'var(--space-lg)' },
  profileHeader: { position: 'relative', overflow: 'hidden', borderRadius: 'var(--radius-lg)', backgroundColor: 'white', border: '1px solid var(--border-light)' },
  coverPhoto: { height: '140px', backgroundColor: 'var(--bg-sidebar)', backgroundImage: 'linear-gradient(135deg, var(--bg-sidebar) 0%, var(--primary) 100%)' },
  headerContent: { padding: '0 var(--space-xl) var(--space-lg)', marginTop: '-40px', display: 'flex', alignItems: 'flex-end', gap: 'var(--space-xl)' },
  avatarLarge: { width: '120px', height: '120px', borderRadius: 'var(--radius-lg)', border: '4px solid white', overflow: 'hidden', backgroundColor: 'var(--bg-main)', boxShadow: 'var(--shadow-md)' },
  avatarImg: { width: '100%', height: '100%', objectFit: 'cover' },
  headerText: { flex: 1, paddingBottom: '8px' },
  name: { fontSize: '28px', fontWeight: '700' },
  role: { fontSize: '15px', color: 'var(--text-muted)', marginBottom: '12px' },
  meta: { display: 'flex', gap: '20px' },
  metaItem: { display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', color: 'var(--text-muted)' },
  primaryButton: { backgroundColor: 'var(--primary)', color: 'white', padding: '10px 24px', borderRadius: 'var(--radius-md)', border: 'none', fontWeight: '600', marginBottom: '8px' },
  contentGrid: { display: 'grid', gridTemplateColumns: '1fr 1.8fr', gap: 'var(--space-lg)' },
  leftCol: { display: 'flex', flexDirection: 'column', gap: 'var(--space-lg)' },
  rightCol: { display: 'flex', flexDirection: 'column', gap: 'var(--space-lg)' },
  card: { display: 'flex', flexDirection: 'column' },
  cardTitle: { fontSize: '16px', fontWeight: '600', marginBottom: '12px' },
  radarContainer: { height: '240px', minWidth: 0 },
  statsRow: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 'var(--space-md)' },
  statBox: { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px', padding: 'var(--space-md)' },
  statValue: { fontSize: '20px', fontWeight: '700' },
  statLabel: { fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: '600' },
  projectsList: { display: 'flex', flexDirection: 'column', gap: '16px' },
  projectItem: { display: 'flex', flexDirection: 'column', gap: '8px' },
  projectInfo: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  projectName: { fontSize: '14px', fontWeight: '600' },
  projectPercent: { fontSize: '12px', fontWeight: '700', color: 'var(--primary)' },
  projectBar: { height: '8px', backgroundColor: 'var(--bg-main)', borderRadius: '4px', overflow: 'hidden' },
  projectFill: { height: '100%', backgroundColor: 'var(--primary)' },
  modalOverlay: { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '20px' },
  modalContent: { backgroundColor: 'white', padding: 'var(--space-xl)', borderRadius: 'var(--radius-lg)', width: '100%', maxWidth: '600px', display: 'flex', flexDirection: 'column', gap: 'var(--space-lg)' },
  modalHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  modalTitle: { fontSize: '20px', fontWeight: '700' },
  closeBtn: { background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' },
  form: { display: 'flex', flexDirection: 'column', gap: 'var(--space-lg)' },
  modalFooter: { display: 'flex', justifyContent: 'flex-end', gap: '12px', borderTop: '1px solid var(--border-light)', paddingTop: '20px' },
  secondaryBtn: { padding: '10px 20px', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', background: 'white', fontSize: '14px', fontWeight: '600', cursor: 'pointer' },
  submitBtn: { padding: '10px 24px', border: 'none', borderRadius: 'var(--radius-md)', backgroundColor: 'var(--primary)', color: 'white', fontSize: '14px', fontWeight: '600', cursor: 'pointer' },
  input: { padding: '10px 14px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)', fontSize: '14px', outline: 'none', backgroundColor: 'var(--bg-main)', width: '100%' },
  label: { fontSize: '13px', fontWeight: '600', color: 'var(--text-muted)', marginBottom: '4px' },
};

export default Profile;
