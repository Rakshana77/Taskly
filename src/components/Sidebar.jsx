import { 
  LayoutDashboard, 
  Users, 
  Kanban, 
  BarChart3, 
  MessageSquare, 
  Settings, 
  LogOut,
  Zap,
  Video,
  FolderKanban,
  X
} from 'lucide-react';

import { useApp } from '../context/AppContext';

const navItems = [
  { id: 'dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { id: 'projects',  icon: FolderKanban,    label: 'Projects' },
  { id: 'kanban',   icon: Kanban,          label: 'Kanban' },
  { id: 'team',     icon: Users,           label: 'Team' },
  { id: 'meetings', icon: Video,           label: 'Meetings' },
  { id: 'reports',  icon: BarChart3,       label: 'Reports' },
  { id: 'messages', icon: MessageSquare,   label: 'Messages' },
  { id: 'settings', icon: Settings,        label: 'Settings' },
];

const Sidebar = ({ activePage, onNavigate, onLogout, isOpen, onClose }) => {
  const context = useApp();
  const activeUser = context?.activeUser;
  const isMobile = window.innerWidth <= 768;

  const sidebarStyle = {
    ...styles.sidebar,
    ...(isMobile ? {
      position: 'fixed',
      left: isOpen ? 0 : '-280px',
      zIndex: 1000,
      width: '280px',
      transition: 'left 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
      boxShadow: isOpen ? '20px 0 50px rgba(0,0,0,0.5)' : 'none',
    } : {
      width: '260px'
    })
  };

  return (
    <>
      {isMobile && isOpen && <div onClick={onClose} style={styles.overlay} />}
      <aside style={sidebarStyle}>
        <div style={styles.logoContainer}>
          <div style={{display:'flex', alignItems:'center', gap:'12px', flex: 1}}>
            <div style={styles.logoIcon}>
              <Zap size={20} color="white" fill="white" />
            </div>
            <span style={styles.logoText}>Workforce</span>
          </div>
          {isMobile && <button onClick={onClose} style={styles.closeBtn}><X size={20} color="white" /></button>}
        </div>

        <nav style={styles.nav}>
          {navItems
            .filter(item => {
              if (activeUser?.role !== 'Admin') {
                return !['settings', 'reports'].includes(item.id);
              }
              return true;
            })
            .map((item, index) => (
            <div 
              key={index} 
              onClick={() => { onNavigate(item.id); if(isMobile) onClose(); }}
              style={{
                ...styles.navItem,
                ...(activePage === item.id ? styles.navItemActive : {})
              }}
            >
              <item.icon size={20} strokeWidth={activePage === item.id ? 2.5 : 2} />
              <span style={styles.navLabel}>{item.label}</span>
            </div>
          ))}
        </nav>

        <div style={styles.footer}>
          <div 
            style={{ 
              ...styles.navItem, 
              ...(activePage === 'profile' ? styles.navItemActive : {}) 
            }}
            onClick={() => { onNavigate('profile'); if(isMobile) onClose(); }}
          >
            <div style={styles.avatarFooter}>
              <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${activeUser?.avatar || 'Felix'}`} alt="User" style={styles.avatarImg} />
            </div>
            <span style={styles.navLabel}>My Profile</span>
          </div>
          <div style={{ ...styles.navItem, color: '#F87171', cursor: 'pointer' }} onClick={onLogout}>
            <LogOut size={20} />
            <span style={styles.navLabel}>Logout</span>
          </div>
        </div>
      </aside>
    </>
  );
};

const styles = {
  sidebar: {
    backgroundColor: 'var(--bg-sidebar)',
    color: 'var(--text-on-dark)',
    display: 'flex',
    flexDirection: 'column',
    padding: 'var(--space-lg)',
    height: '100vh',
    position: 'sticky',
    top: 0,
    flexShrink: 0,
  },
  overlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    zIndex: 999,
    backdropFilter: 'blur(4px)',
  },
  closeBtn: {
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    padding: '4px',
  },
  logoContainer: {
    display: 'flex',
    alignItems: 'center',
    marginBottom: 'var(--space-xl)',
    padding: '0 var(--space-sm)',
  },
  logoIcon: {
    backgroundColor: 'var(--primary)',
    width: '32px',
    height: '32px',
    borderRadius: 'var(--radius-sm)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoText: {
    fontSize: '20px',
    fontWeight: '700',
    letterSpacing: '-0.5px',
  },
  nav: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    gap: 'var(--space-xs)',
  },
  navItem: {
    display: 'flex',
    alignItems: 'center',
    gap: 'var(--space-md)',
    padding: 'var(--space-md)',
    borderRadius: 'var(--radius-md)',
    cursor: 'pointer',
    color: '#94A3B8',
    transition: 'all 0.2s ease',
  },
  navItemActive: {
    backgroundColor: 'rgba(37, 99, 235, 0.1)',
    color: 'var(--primary)',
  },
  navLabel: {
    fontSize: '14px',
    fontWeight: '500',
  },
  footer: {
    borderTop: '1px solid rgba(255, 255, 255, 0.05)',
    paddingTop: 'var(--space-lg)',
    display: 'flex',
    flexDirection: 'column',
    gap: 'var(--space-xs)',
  },
  avatarFooter: {
    width: '24px',
    height: '24px',
    borderRadius: '50%',
    overflow: 'hidden',
  },
  avatarImg: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
  }
};

export default Sidebar;
