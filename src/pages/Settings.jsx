import React, { useState } from 'react';
import { User, Bell, Shield, Globe, CreditCard, HelpCircle, Save, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import toast from 'react-hot-toast';

const settingsSections = [
  { id: 'profile', title: 'Account Profile', icon: User },
  { id: 'notifications', title: 'Notifications', icon: Bell },
  { id: 'security', title: 'Security & Privacy', icon: Shield },
  { id: 'workspace', title: 'Workspace Settings', icon: Globe },
  { id: 'billing', title: 'Billing & Plans', icon: CreditCard },
  { id: 'support', title: 'Support', icon: HelpCircle },
];

const Settings = () => {
  const { settings, saveSettings, toggleNotificationSetting, activeUser } = useApp();
  const [activeSection, setActiveSection] = useState('profile');
  const [form, setForm] = useState({
    name: activeUser?.name || '',
    email: activeUser?.email || '',
    role: activeUser?.role || '',
    dept: activeUser?.dept || 'Engineering',
  });

  const handleSave = () => {
    saveSettings(form);
  };

  const handleCancel = () => {
    setForm({
      name: activeUser?.name || '',
      email: activeUser?.email || '',
      role: activeUser?.role || '',
      dept: activeUser?.dept || 'Engineering',
    });
    toast('Changes discarded', { icon: '↩️' });
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h1 style={styles.title}>Settings</h1>
        <p style={styles.subtitle}>Manage your account and workspace preferences.</p>
      </div>

      <div style={styles.content}>
        {/* Sidebar Nav */}
        <div className="card" style={styles.sidebar}>
          {settingsSections.map((s) => (
            <div
              key={s.id}
              onClick={() => setActiveSection(s.id)}
              style={{ ...styles.navItem, ...(s.id === activeSection ? styles.navItemActive : {}) }}
            >
              <s.icon size={18} />
              <span>{s.title}</span>
            </div>
          ))}
        </div>

        {/* Main Panel */}
        <div className="card" style={styles.main}>
          {activeSection === 'profile' && (
            <>
              <div style={styles.section}>
                <h3 style={styles.sectionTitle}>Personal Information</h3>
                <div style={styles.formGrid}>
                  <div style={styles.inputGroup}>
                    <label style={styles.label}>Full Name</label>
                    <input
                      type="text"
                      value={form.name}
                      onChange={e => setForm(p => ({ ...p, name: e.target.value }))}
                      style={styles.input}
                    />
                  </div>
                  <div style={styles.inputGroup}>
                    <label style={styles.label}>Email Address</label>
                    <input
                      type="email"
                      value={form.email}
                      onChange={e => setForm(p => ({ ...p, email: e.target.value }))}
                      style={styles.input}
                    />
                  </div>
                  <div style={styles.inputGroup}>
                    <label style={styles.label}>Job Title</label>
                    <input
                      type="text"
                      value={form.role}
                      onChange={e => setForm(p => ({ ...p, role: e.target.value }))}
                      style={styles.input}
                    />
                  </div>
                  <div style={styles.inputGroup}>
                    <label style={styles.label}>Department</label>
                    <select
                      value={form.dept}
                      onChange={e => setForm(p => ({ ...p, dept: e.target.value }))}
                      style={styles.input}
                    >
                      {['Engineering', 'Product', 'Marketing', 'Design', 'Sales', 'HR'].map(d => (
                        <option key={d} value={d}>{d}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              <div style={styles.divider} />
            </>
          )}

          {activeSection === 'notifications' && (
            <div style={styles.section}>
              <h3 style={styles.sectionTitle}>Email Notifications</h3>
              <div style={styles.toggleGroup}>
                {[
                  { key: 'taskUpdates', label: 'Task Updates', desc: 'Receive an email when someone assigns or comments on your tasks.' },
                  { key: 'weeklyReports', label: 'Weekly Performance Reports', desc: "A summary of your team's productivity and achievements." },
                  { key: 'securityAlerts', label: 'Security Alerts', desc: 'Critical notifications about your account security.' },
                ].map(({ key, label, desc }) => (
                  <div key={key} style={styles.toggleItem}>
                    <div style={styles.toggleText}>
                      <span style={styles.toggleLabel}>{label}</span>
                      <p style={styles.toggleDesc}>{desc}</p>
                    </div>
                    <div
                      onClick={() => toggleNotificationSetting(key)}
                      style={{
                        ...styles.switchTrack,
                        backgroundColor: settings.notifications[key] ? 'var(--primary)' : '#CBD5E1',
                      }}
                    >
                      <div style={{ ...styles.switchThumb, transform: settings.notifications[key] ? 'translateX(18px)' : 'translateX(0)' }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeSection === 'security' && (
            <div style={styles.section}>
              <h3 style={styles.sectionTitle}>Security & Privacy</h3>
              <div style={styles.formGrid}>
                <div style={styles.inputGroup}>
                  <label style={styles.label}>Current Password</label>
                  <input type="password" placeholder="••••••••" style={styles.input} />
                </div>
                <div style={styles.inputGroup}>
                  <label style={styles.label}>New Password</label>
                  <input type="password" placeholder="••••••••" style={styles.input} />
                </div>
              </div>
              <button
                style={{ ...styles.primaryButton, marginTop: '8px', width: 'fit-content' }}
                onClick={() => toast.success('Password updated successfully')}
              >
                Update Password
              </button>
            </div>
          )}

          {activeSection === 'workspace' && (
            <div style={styles.section}>
              <h3 style={styles.sectionTitle}>Workspace Settings</h3>
              <div style={styles.formGrid}>
                <div style={styles.inputGroup}>
                  <label style={styles.label}>Organization Name</label>
                  <input type="text" defaultValue="Workforce AI Inc." style={styles.input} />
                </div>
                <div style={styles.inputGroup}>
                  <label style={styles.label}>Timezone</label>
                  <select style={styles.input}>
                    <option>Asia/Kolkata (UTC+5:30)</option>
                    <option>America/New_York (UTC-5)</option>
                    <option>Europe/London (UTC+0)</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {activeSection === 'billing' && (
            <div style={styles.section}>
              <h3 style={styles.sectionTitle}>Current Plan</h3>
              <div style={styles.planCard}>
                <div>
                  <h4 style={{ fontSize: '18px', fontWeight: '700' }}>Pro Plan</h4>
                  <p style={{ color: 'var(--text-muted)', fontSize: '14px', marginTop: '4px' }}>$49/month · Up to 100 team members</p>
                </div>
                <button style={styles.primaryButton} onClick={() => toast('Redirecting to billing portal...', { icon: '💳' })}>
                  Manage Billing
                </button>
              </div>
            </div>
          )}

          {activeSection === 'support' && (
            <div style={styles.section}>
              <h3 style={styles.sectionTitle}>Get Help</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <button style={styles.supportBtn} onClick={() => toast('Opening documentation...', { icon: '📄' })}>📄 View Documentation</button>
                <button style={styles.supportBtn} onClick={() => toast('Starting live chat...', { icon: '💬' })}>💬 Live Chat Support</button>
                <button style={styles.supportBtn} onClick={() => toast.success('Feedback submitted. Thank you!')}>📝 Submit Feedback</button>
              </div>
            </div>
          )}

          <div style={styles.footer}>
            <button style={styles.secondaryButton} onClick={handleCancel}><X size={16} />Cancel</button>
            <button style={styles.primaryButton} onClick={handleSave}><Save size={16} />Save Changes</button>
          </div>
        </div>
      </div>
    </div>
  );
};

const styles = {
  container: { display: 'flex', flexDirection: 'column', gap: 'var(--space-lg)' },
  header: { marginBottom: 'var(--space-md)' },
  title: { fontSize: '24px', fontWeight: '700' },
  subtitle: { fontSize: '14px', color: 'var(--text-muted)', marginTop: '4px' },
  content: { display: 'grid', gridTemplateColumns: '260px 1fr', gap: 'var(--space-lg)' },
  sidebar: { padding: 'var(--space-md)', display: 'flex', flexDirection: 'column', gap: '4px', alignSelf: 'start' },
  navItem: { display: 'flex', alignItems: 'center', gap: '12px', padding: '12px', borderRadius: 'var(--radius-md)', cursor: 'pointer', color: 'var(--text-muted)', fontSize: '14px', fontWeight: '500', transition: 'all 0.2s ease' },
  navItemActive: { backgroundColor: 'var(--bg-main)', color: 'var(--primary)', fontWeight: '600' },
  main: { padding: 'var(--space-xl)', display: 'flex', flexDirection: 'column', gap: 'var(--space-xl)' },
  section: { display: 'flex', flexDirection: 'column', gap: 'var(--space-lg)' },
  sectionTitle: { fontSize: '18px', fontWeight: '700' },
  formGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-lg)' },
  inputGroup: { display: 'flex', flexDirection: 'column', gap: '8px' },
  label: { fontSize: '13px', fontWeight: '600', color: 'var(--text-muted)' },
  input: { padding: '10px 14px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)', fontSize: '14px', outline: 'none', backgroundColor: 'var(--bg-main)', width: '100%' },
  divider: { height: '1px', backgroundColor: 'var(--border-light)' },
  toggleGroup: { display: 'flex', flexDirection: 'column', gap: 'var(--space-lg)' },
  toggleItem: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  toggleText: { display: 'flex', flexDirection: 'column', gap: '2px' },
  toggleLabel: { fontSize: '14px', fontWeight: '600' },
  toggleDesc: { fontSize: '12px', color: 'var(--text-muted)' },
  switchTrack: { width: '40px', height: '22px', borderRadius: '11px', position: 'relative', cursor: 'pointer', transition: 'background 0.2s ease', flexShrink: 0 },
  switchThumb: { width: '16px', height: '16px', backgroundColor: 'white', borderRadius: '50%', position: 'absolute', top: '3px', left: '3px', transition: 'transform 0.2s ease', boxShadow: '0 1px 3px rgba(0,0,0,0.3)' },
  footer: { display: 'flex', justifyContent: 'flex-end', gap: 'var(--space-md)', paddingTop: 'var(--space-lg)', borderTop: '1px solid var(--border-light)', marginTop: 'auto' },
  primaryButton: { backgroundColor: 'var(--primary)', color: 'white', padding: '10px 20px', borderRadius: 'var(--radius-md)', border: 'none', fontWeight: '600', fontSize: '14px', display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer' },
  secondaryButton: { backgroundColor: 'white', color: 'var(--text-main)', padding: '10px 20px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)', fontWeight: '600', fontSize: '14px', display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer' },
  planCard: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '20px', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', backgroundColor: 'var(--bg-main)' },
  supportBtn: { padding: '14px 20px', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', backgroundColor: 'white', fontSize: '14px', fontWeight: '500', textAlign: 'left', cursor: 'pointer' },
};

export default Settings;
