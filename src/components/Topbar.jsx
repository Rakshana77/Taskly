import React, { useState } from 'react';
import { Search, Bell, ChevronDown, Menu } from 'lucide-react';
import { useApp } from '../context/AppContext';
import NotificationPanel from './NotificationPanel';

const Topbar = ({ onNavigate, onToggleSidebar }) => {
  const { activeUser, unreadCount } = useApp();
  const [notifOpen, setNotifOpen] = useState(false);
  const [search, setSearch] = useState('');

  const isMobile = window.innerWidth <= 768;

  const handleSearchKey = (e) => {
    if (e.key === 'Enter' && search.trim()) {
      toast.success(`Searching for: ${search}`, { icon: '🔍' });
      // Logic could be added here to filter the current view or redirect
      if (search.toLowerCase().includes('task')) onNavigate && onNavigate('kanban');
    }
  };

  return (
    <header style={styles.header}>
      <div style={{display:'flex', alignItems:'center', gap:'16px'}}>
        {isMobile && (
          <button style={styles.menuBtn} onClick={onToggleSidebar}>
            <Menu size={24} />
          </button>
        )}
        <div style={{...styles.searchContainer, display: isMobile ? 'none' : 'flex'}}>
          <Search size={18} color="var(--text-muted)" />
        <input
          type="text"
          placeholder="Search tasks, teams, or reports..."
          style={styles.searchInput}
          value={search}
          onChange={e => setSearch(e.target.value)}
          onKeyDown={handleSearchKey}
        />
        <div style={styles.searchShortcut}>⌘K</div>
      </div>
    </div>

    <div style={styles.actions}>
        {/* Notification Bell */}
        <div style={{ position: 'relative' }}>
          <button
            style={styles.iconButton}
            onClick={() => setNotifOpen(prev => !prev)}
            title="Notifications"
          >
            <Bell size={20} color="var(--text-main)" />
            {unreadCount > 0 && (
              <div style={styles.notificationDot}>
                {unreadCount > 9 ? '9+' : unreadCount}
              </div>
            )}
          </button>
          <NotificationPanel isOpen={notifOpen} onClose={() => setNotifOpen(false)} />
        </div>

        <div style={styles.divider} />

        {/* Profile */}
        <div
          style={styles.profile}
          onClick={() => onNavigate && onNavigate('profile')}
          title="Go to My Profile"
        >
          <div style={styles.profileInfo}>
            <span style={styles.profileName}>{activeUser?.name || 'Loading...'}</span>
            <span style={styles.profileRole}>{activeUser?.role || 'User'}</span>
          </div>
          <ChevronDown size={16} color="var(--text-muted)" />
        </div>
      </div>
    </header>
  );
};

const styles = {
  header: { height: '72px', padding: '0 var(--space-md)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', backgroundColor: 'var(--bg-card)', borderBottom: '1px solid var(--border-light)', position: 'sticky', top: 0, zIndex: 10, width: '100%' },
  menuBtn: { background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '8px', color: 'var(--text-main)' },
  searchContainer: { display: 'flex', alignItems: 'center', gap: 'var(--space-sm)', backgroundColor: 'var(--bg-main)', padding: '10px 16px', borderRadius: 'var(--radius-md)', width: '400px', border: '1px solid var(--border-light)' },
  searchInput: { background: 'none', border: 'none', outline: 'none', fontSize: '14px', width: '100%', color: 'var(--text-main)' },
  searchShortcut: { fontSize: '12px', color: 'var(--text-muted)', backgroundColor: 'var(--bg-card)', padding: '2px 6px', borderRadius: '4px', border: '1px solid var(--border)' },
  actions: { display: 'flex', alignItems: 'center', gap: 'var(--space-md)' },
  iconButton: { position: 'relative', background: 'none', border: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '8px', borderRadius: 'var(--radius-sm)', cursor: 'pointer', transition: 'background 0.2s ease' },
  notificationDot: { position: 'absolute', top: '4px', right: '4px', minWidth: '16px', height: '16px', backgroundColor: 'var(--danger)', borderRadius: '8px', border: '2px solid white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '9px', fontWeight: '700', color: 'white', padding: '0 2px' },
  divider: { width: '1px', height: '24px', backgroundColor: 'var(--border)', margin: '0 var(--space-sm)' },
  profile: { display: 'flex', alignItems: 'center', gap: 'var(--space-md)', cursor: 'pointer', padding: '6px 10px', borderRadius: 'var(--radius-md)', transition: 'background 0.2s ease' },
  avatar: { width: '40px', height: '40px', borderRadius: 'var(--radius-full)', overflow: 'hidden', backgroundColor: 'var(--bg-main)' },
  avatarImg: { width: '100%', height: '100%', objectFit: 'cover' },
  profileInfo: { display: 'flex', flexDirection: 'column' },
  profileName: { fontSize: '14px', fontWeight: '600' },
  profileRole: { fontSize: '12px', color: 'var(--text-muted)' },
};

export default Topbar;
