import React from 'react';
import { 
  LayoutDashboard, 
  Kanban, 
  MessageSquare, 
  Video, 
  User 
} from 'lucide-react';

const BottomNav = ({ activePage, onNavigate }) => {
  const isMobile = window.innerWidth <= 768;

  if (!isMobile) return null;

  const items = [
    { id: 'dashboard', icon: LayoutDashboard, label: 'Home' },
    { id: 'kanban',    icon: Kanban,          label: 'Tasks' },
    { id: 'meetings',  icon: Video,           label: 'Meet' },
    { id: 'messages',  icon: MessageSquare,   label: 'Chat' },
    { id: 'profile',   icon: User,            label: 'Profile' },
  ];

  return (
    <nav style={styles.nav}>
      {items.map((item) => (
        <button 
          key={item.id}
          onClick={() => onNavigate(item.id)}
          style={{
            ...styles.item,
            color: activePage === item.id ? 'var(--primary)' : 'var(--text-muted)',
          }}
        >
          <item.icon size={20} strokeWidth={activePage === item.id ? 2.5 : 2} />
          <span style={{
            ...styles.label,
            fontWeight: activePage === item.id ? '700' : '500',
          }}>
            {item.label}
          </span>
          {activePage === item.id && <div style={styles.activeIndicator} />}
        </button>
      ))}
    </nav>
  );
};

const styles = {
  nav: {
    position: 'fixed',
    bottom: 0,
    left: 0,
    right: 0,
    height: '70px',
    backgroundColor: 'var(--bg-card)',
    borderTop: '1px solid var(--border-light)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingBottom: 'env(safe-area-inset-bottom)',
    zIndex: 1000,
    boxShadow: '0 -10px 30px rgba(0,0,0,0.05)',
  },
  item: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '4px',
    background: 'none',
    border: 'none',
    flex: 1,
    height: '100%',
    justifyContent: 'center',
    position: 'relative',
    transition: 'all 0.2s ease',
  },
  label: {
    fontSize: '10px',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
  },
  activeIndicator: {
    position: 'absolute',
    top: 0,
    width: '20px',
    height: '3px',
    backgroundColor: 'var(--primary)',
    borderRadius: '0 0 4px 4px',
  }
};

export default BottomNav;
