import React from 'react';
import { Bell, X, CheckCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { motion, AnimatePresence } from 'framer-motion';

const NotificationPanel = ({ isOpen, onClose }) => {
  const { notifications, markAllRead, dismissNotification, unreadCount } = useApp();

  if (!isOpen) return null;

  const typeColors = { task: 'var(--primary)', comment: 'var(--success)', reminder: 'var(--warning)' };

  return (
    <>
      <div style={styles.backdrop} onClick={onClose} />
      <AnimatePresence>
        <motion.div
          initial={{ opacity: 0, y: -10, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -10 }}
          style={styles.panel}
        >
          <div style={styles.header}>
            <div style={styles.headerLeft}>
              <Bell size={18} color="var(--text-main)" />
              <h3 style={styles.title}>Notifications</h3>
              {unreadCount > 0 && <span style={styles.badge}>{unreadCount}</span>}
            </div>
            <div style={styles.headerRight}>
              <button style={styles.actionBtn} onClick={markAllRead} title="Mark all as read">
                <CheckCheck size={16} />
                <span>Mark all read</span>
              </button>
            </div>
          </div>

          <div style={styles.list}>
            {notifications.length === 0 ? (
              <div style={styles.empty}>
                <Bell size={32} color="var(--text-muted)" />
                <p>You're all caught up!</p>
              </div>
            ) : (
              notifications.map(n => (
                <div key={n.id} style={{ ...styles.item, backgroundColor: n.read ? 'transparent' : 'rgba(37,99,235,0.04)' }}>
                  <div style={{ ...styles.dot, backgroundColor: n.read ? 'transparent' : typeColors[n.type] }} />
                  <div style={styles.itemContent}>
                    <p style={styles.itemText}>{n.text}</p>
                    <span style={styles.itemTime}>{n.time}</span>
                  </div>
                  <button style={styles.dismissBtn} onClick={() => dismissNotification(n.id)}>
                    <X size={14} />
                  </button>
                </div>
              ))
            )}
          </div>
        </motion.div>
      </AnimatePresence>
    </>
  );
};

const styles = {
  backdrop: { position: 'fixed', inset: 0, zIndex: 99 },
  panel: { position: 'absolute', top: '80px', right: '24px', width: '380px', backgroundColor: 'white', borderRadius: 'var(--radius-lg)', boxShadow: '0 20px 40px rgba(0,0,0,0.15)', border: '1px solid var(--border-light)', zIndex: 100, overflow: 'hidden' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 20px', borderBottom: '1px solid var(--border-light)' },
  headerLeft: { display: 'flex', alignItems: 'center', gap: '8px' },
  title: { fontSize: '15px', fontWeight: '700' },
  badge: { backgroundColor: 'var(--danger)', color: 'white', fontSize: '11px', fontWeight: '700', padding: '2px 6px', borderRadius: '10px' },
  headerRight: { display: 'flex', gap: '8px' },
  actionBtn: { background: 'none', border: 'none', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: 'var(--primary)', fontWeight: '600', cursor: 'pointer', padding: '4px 8px', borderRadius: 'var(--radius-sm)' },
  list: { maxHeight: '360px', overflowY: 'auto' },
  item: { display: 'flex', alignItems: 'flex-start', gap: '12px', padding: '14px 20px', borderBottom: '1px solid var(--border-light)', transition: 'background 0.15s ease' },
  dot: { width: '8px', height: '8px', borderRadius: '50%', flexShrink: 0, marginTop: '5px' },
  itemContent: { flex: 1 },
  itemText: { fontSize: '13px', lineHeight: '1.5', color: 'var(--text-main)' },
  itemTime: { fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px', display: 'block' },
  dismissBtn: { background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', padding: '2px', flexShrink: 0 },
  empty: { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px', padding: '40px 20px', color: 'var(--text-muted)', fontSize: '14px' },
};

export default NotificationPanel;
