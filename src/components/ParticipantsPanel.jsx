import React, { useState } from 'react';
import { X, Users, Mic, MicOff, Video as VideoIcon, Phone, Shield, MoreVertical, Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import toast from 'react-hot-toast';

const ParticipantsPanel = ({ isOpen, onClose, onCall, participants = [], isHost = false }) => {
  const { activeUser } = useApp();

  if (!isOpen) return null;

  const handleKick = (u) => {
    toast.error(`Kicked ${u.name} from meeting`);
  };

  const handleMute = (u) => {
    toast.success(`Muted ${u.name}`);
  };

  return (
    <div style={S.overlay} onClick={onClose}>
      <div style={S.panel} onClick={e => e.stopPropagation()}>
        <div style={S.hdr}>
          <div style={S.hdrLeft}>
            <Users size={18} color="var(--text-main)"/>
            <h3 style={S.title}>Participants ({participants.length})</h3>
          </div>
          <button style={S.cls} onClick={onClose}><X size={18}/></button>
        </div>

        {isHost && (
          <div style={S.hostBar}>
            <Shield size={14} color="var(--primary)"/>
            <span style={S.hostNote}>Host Controls Active</span>
            <button style={S.muteAllBtn} onClick={() => toast.success('Muted all participants')}>Mute All</button>
          </div>
        )}

        <div style={S.list}>
          {participants.map(u => {
            const isMe = u.id === activeUser.id;
            return (
              <div key={u.id} style={S.item}>
                <div style={S.avaWrap}>
                  <div style={{ ...S.initialBadge, backgroundColor: isMe ? 'var(--primary)' : 'var(--bg-main)', color: isMe ? 'white' : 'var(--text-main)' }}>
                    {u.name[0]}
                  </div>
                  <div style={{...S.statusDot, backgroundColor: isMe ? 'var(--success)' : u.status === 'Active' ? 'var(--success)' : '#94A3B8'}}/>
                </div>
                <div style={S.info}>
                  <span style={S.name}>{u.name} {isMe ? '(You)' : ''}</span>
                  <span style={S.role}>{u.role}</span>
                </div>
                <div style={S.icons}>
                  <Mic size={15} color="#10B981"/>
                  <VideoIcon size={15} color="#10B981"/>
                  {isHost && !isMe ? (
                    <div style={S.hostActions}>
                      <button style={S.actionBtn} onClick={() => handleMute(u)} title="Mute participant"><MicOff size={13}/></button>
                      <button style={{...S.actionBtn, color:'var(--danger)'}} onClick={() => handleKick(u)} title="Kick participant"><Trash2 size={13}/></button>
                    </div>
                  ) : (
                    !isMe && (
                      <button style={S.callBtn} onClick={() => onCall && onCall({ name: u.name, role: u.role })} title="Start private call">
                        <Phone size={13}/>
                      </button>
                    )
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <div style={S.footer}>
          <p style={S.footerNote}>🔒 End-to-end encrypted · WebRTC P2P</p>
        </div>
      </div>
    </div>
  );
};

const S = {
  overlay:{ position:'fixed', inset:0, zIndex:3000, display:'flex', alignItems:'center', justifyContent:'center', backgroundColor:'rgba(0,0,0,0.5)', backdropFilter:'blur(4px)' },
  panel:{ backgroundColor:'white', borderRadius:'var(--radius-lg)', width:'400px', boxShadow:'0 20px 50px rgba(0,0,0,0.2)', overflow:'hidden' },
  hdr:{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'20px 20px 16px', borderBottom:'1px solid var(--border-light)' },
  hdrLeft:{ display:'flex', alignItems:'center', gap:'8px' },
  title:{ fontSize:'16px', fontWeight:'700' },
  cls:{ background:'none', border:'none', cursor:'pointer', color:'var(--text-muted)' },
  list:{ display:'flex', flexDirection:'column', padding:'8px 0', maxHeight:'400px', overflowY:'auto' },
  item:{ display:'flex', alignItems:'center', gap:'12px', padding:'12px 20px', transition:'background 0.15s ease' },
  avaWrap:{ position:'relative', flexShrink:0 },
  initialBadge:{ width:'40px', height:'40px', borderRadius:'50%', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'16px', fontWeight:'700', border:'1px solid var(--border)' },
  statusDot:{ position:'absolute', bottom:'1px', right:'1px', width:'10px', height:'10px', borderRadius:'50%', border:'2px solid white' },
  info:{ flex:1, display:'flex', flexDirection:'column', gap:'2px', minWidth:0 },
  name:{ fontSize:'14px', fontWeight:'600', whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis' },
  role:{ fontSize:'12px', color:'var(--text-muted)' },
  icons:{ display:'flex', alignItems:'center', gap:'10px' },
  hostActions:{ display:'flex', alignItems:'center', gap:'4px', borderLeft:'1px solid var(--border-light)', paddingLeft:'8px' },
  actionBtn:{ display:'flex', alignItems:'center', justifyContent:'center', width:'24px', height:'24px', borderRadius:'4px', border:'none', background:'none', cursor:'pointer', color:'var(--text-muted)', transition:'background 0.2s' },
  callBtn:{ display:'flex', alignItems:'center', justifyContent:'center', width:'26px', height:'26px', borderRadius:'50%', backgroundColor:'var(--bg-main)', border:'none', cursor:'pointer', color:'var(--text-muted)' },
  hostBar:{ display:'flex', alignItems:'center', gap:'8px', padding:'10px 20px', backgroundColor:'rgba(79, 70, 229, 0.05)', borderBottom:'1px solid var(--border-light)' },
  hostNote:{ fontSize:'12px', fontWeight:'600', color:'var(--primary)', flex:1 },
  muteAllBtn:{ padding:'4px 10px', borderRadius:'4px', border:'1px solid var(--primary)', background:'white', color:'var(--primary)', fontSize:'11px', fontWeight:'700', cursor:'pointer' },
  footer:{ padding:'12px 20px', borderTop:'1px solid var(--border-light)', backgroundColor:'var(--bg-main)' },
  footerNote:{ fontSize:'11px', color:'var(--text-muted)', textAlign:'center' },
};

export default ParticipantsPanel;
