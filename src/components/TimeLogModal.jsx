import React, { useState } from 'react';
import { Clock, Plus, X, Check } from 'lucide-react';
import { useApp } from '../context/AppContext';
import toast from 'react-hot-toast';

const TimeLogModal = ({ task, onClose }) => {
  const { logTime, getTaskTimeLogs, users } = useApp();
  const [hours, setHours] = useState('');
  const [note, setNote] = useState('');
  const logs = getTaskTimeLogs(task.id);
  const totalLogged = logs.reduce((s, l) => s + l.hours, 0);
  const pct = task.estimatedHours > 0 ? Math.min(100, Math.round((totalLogged / task.estimatedHours) * 100)) : 0;

  const submit = (e) => {
    e.preventDefault();
    if (!hours || parseFloat(hours) <= 0) return toast.error('Enter valid hours');
    logTime(task.id, hours, note);
    setHours(''); setNote('');
  };

  return (
    <div style={S.overlay} onClick={onClose}>
      <div style={S.modal} onClick={e => e.stopPropagation()}>
        <div style={S.hdr}>
          <div>
            <span style={S.key}>{task.key}</span>
            <h3 style={S.ttl}>{task.title}</h3>
          </div>
          <button style={S.cls} onClick={onClose}><X size={18}/></button>
        </div>

        <div style={S.progress}>
          <div style={S.pRow}>
            <span style={S.pLabel}>Time Tracked</span>
            <span style={S.pVal}>{totalLogged}h / {task.estimatedHours}h estimated</span>
          </div>
          <div style={S.bar}><div style={{...S.fill, width:`${pct}%`, backgroundColor: pct>90?'#EF4444':pct>60?'#F59E0B':'var(--primary)'}}/></div>
          <span style={S.pct}>{pct}% complete</span>
        </div>

        <form onSubmit={submit} style={S.form}>
          <h4 style={S.sh}>Log Work</h4>
          <div style={S.row}>
            <div style={S.grp}>
              <label style={S.lbl}>Hours Spent</label>
              <input type="number" step="0.5" min="0.5" value={hours} onChange={e=>setHours(e.target.value)} placeholder="e.g. 2.5" style={S.inp}/>
            </div>
            <div style={S.grp}>
              <label style={S.lbl}>Description</label>
              <input value={note} onChange={e=>setNote(e.target.value)} placeholder="What did you work on?" style={S.inp}/>
            </div>
          </div>
          <button type="submit" style={S.btn}><Clock size={14}/>Log Time</button>
        </form>

        <div style={S.logList}>
          <h4 style={S.sh}>Work Log ({logs.length})</h4>
          {logs.length === 0 && <p style={S.empty}>No time logged yet.</p>}
          {logs.map(l => {
            const u = users.find(u => u.id === l.userId);
            return (
              <div key={l.id} style={S.logItem}>
                <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${u?.avatar}`} style={S.ava}/>
                <div style={S.logInfo}>
                  <span style={S.logUser}>{u?.name}</span>
                  <span style={S.logNote}>{l.note || '—'}</span>
                </div>
                <div style={S.logMeta}>
                  <span style={S.logHrs}>{l.hours}h</span>
                  <span style={S.logDate}>{l.date}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

const S = {
  overlay:{position:'fixed',inset:0,backgroundColor:'rgba(0,0,0,0.4)',display:'flex',alignItems:'center',justifyContent:'center',zIndex:2000,backdropFilter:'blur(4px)'},
  modal:{backgroundColor:'white',borderRadius:'var(--radius-lg)',width:'560px',maxHeight:'85vh',overflowY:'auto',boxShadow:'0 25px 50px rgba(0,0,0,0.2)'},
  hdr:{display:'flex',justifyContent:'space-between',alignItems:'flex-start',padding:'24px 24px 0'},
  key:{fontSize:'12px',fontWeight:'700',color:'var(--primary)',textTransform:'uppercase',letterSpacing:'0.5px'},
  ttl:{fontSize:'18px',fontWeight:'700',marginTop:'4px'},
  cls:{background:'none',border:'none',cursor:'pointer',color:'var(--text-muted)',padding:'4px'},
  progress:{padding:'20px 24px',backgroundColor:'var(--bg-main)',margin:'16px 24px',borderRadius:'var(--radius-md)'},
  pRow:{display:'flex',justifyContent:'space-between',marginBottom:'8px'},
  pLabel:{fontSize:'13px',fontWeight:'600',color:'var(--text-muted)'},
  pVal:{fontSize:'13px',fontWeight:'700'},
  bar:{height:'8px',backgroundColor:'#E2E8F0',borderRadius:'4px',overflow:'hidden',marginBottom:'6px'},
  fill:{height:'100%',borderRadius:'4px',transition:'width 0.4s ease'},
  pct:{fontSize:'12px',color:'var(--text-muted)'},
  form:{padding:'0 24px 16px',display:'flex',flexDirection:'column',gap:'12px'},
  sh:{fontSize:'14px',fontWeight:'700',marginTop:'8px'},
  row:{display:'flex',gap:'12px'},
  grp:{display:'flex',flexDirection:'column',gap:'6px',flex:1},
  lbl:{fontSize:'12px',fontWeight:'600',color:'var(--text-muted)'},
  inp:{padding:'8px 12px',border:'1px solid var(--border)',borderRadius:'var(--radius-md)',fontSize:'14px',outline:'none',backgroundColor:'var(--bg-main)'},
  btn:{display:'flex',alignItems:'center',gap:'6px',padding:'9px 18px',backgroundColor:'var(--primary)',color:'white',border:'none',borderRadius:'var(--radius-md)',fontWeight:'600',fontSize:'13px',cursor:'pointer',width:'fit-content'},
  logList:{padding:'0 24px 24px',display:'flex',flexDirection:'column',gap:'8px'},
  empty:{fontSize:'13px',color:'var(--text-muted)',textAlign:'center',padding:'16px'},
  logItem:{display:'flex',alignItems:'center',gap:'12px',padding:'10px 12px',backgroundColor:'var(--bg-main)',borderRadius:'var(--radius-md)'},
  ava:{width:'28px',height:'28px',borderRadius:'50%',objectFit:'cover'},
  logInfo:{flex:1,display:'flex',flexDirection:'column',gap:'2px'},
  logUser:{fontSize:'13px',fontWeight:'600'},
  logNote:{fontSize:'12px',color:'var(--text-muted)'},
  logMeta:{display:'flex',flexDirection:'column',alignItems:'flex-end',gap:'2px'},
  logHrs:{fontSize:'13px',fontWeight:'700',color:'var(--primary)'},
  logDate:{fontSize:'11px',color:'var(--text-muted)'},
};

export default TimeLogModal;
