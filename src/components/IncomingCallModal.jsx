import React from 'react';
import { Phone, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const IncomingCallModal = ({ call, onAccept, onReject }) => {
  return (
    <div style={styles.overlay}>
      <motion.div 
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        style={styles.modal}
      >
        <div style={styles.header}>
          <div style={styles.pulse} />
          <span>Incoming Call</span>
        </div>
        
        <div style={styles.body}>
          <div style={styles.avatar}>
             <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${call.caller?.avatar || 'Felix'}`} alt="Caller" />
          </div>
          <h3 style={styles.name}>{call.caller?.name || 'Someone'}</h3>
          <p style={styles.role}>{call.caller?.role || 'Team Member'}</p>
        </div>

        <div style={styles.footer}>
          <button style={styles.rejectBtn} onClick={onReject}>
            <X size={24} color="white" />
          </button>
          <button style={styles.acceptBtn} onClick={onAccept}>
            <Phone size={24} color="white" />
          </button>
        </div>
      </motion.div>
    </div>
  );
};

const styles = {
  overlay: { position: 'fixed', inset: 0, backgroundColor: 'rgba(15,23,42,0.8)', backdropFilter: 'blur(10px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999 },
  modal: { backgroundColor: '#1e293b', padding: '32px', borderRadius: '24px', width: '320px', textAlign: 'center', color: 'white', border: '1px solid rgba(255,255,255,0.1)' },
  avatar: { width: '96px', height: '96px', borderRadius: '50%', margin: '0 auto 16px', border: '4px solid var(--primary)', overflow: 'hidden' },
  name: { fontSize: '20px', fontWeight: '700', marginBottom: '4px' },
  role: { fontSize: '14px', color: 'rgba(255,255,255,0.5)', marginBottom: '32px' },
  footer: { display: 'flex', justifyContent: 'center', gap: '32px' },
  acceptBtn: { width: '64px', height: '64px', borderRadius: '50%', backgroundColor: 'var(--success)', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  rejectBtn: { width: '64px', height: '64px', borderRadius: '50%', backgroundColor: 'var(--danger)', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  pulse: { width: '12px', height: '12px', backgroundColor: 'var(--danger)', borderRadius: '50%', marginBottom: '12px', animation: 'pulse 1.5s infinite' }
};

export default IncomingCallModal;
