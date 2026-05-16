import React, { useState, useEffect } from 'react';
import { X, Briefcase, Users, Calendar, AlignLeft } from 'lucide-react';
import { useApp } from '../context/AppContext';
import toast from 'react-hot-toast';

const PROJECT_COLORS = ['#2563EB','#10B981','#F59E0B','#8B5CF6','#EF4444','#EC4899','#06B6D4'];

const CreateProjectModal = ({ isOpen, onClose }) => {
  const { addProject, users, activeUser } = useApp();
  const [form, setForm] = useState({
    name: '', key: '', description: '', color: PROJECT_COLORS[0],
    lead: '', memberIds: [], dueDate: '', status: 'Active',
  });

  // Set initial lead once users/activeUser are available
  useEffect(() => {
    if (isOpen && !form.lead) {
      setForm(p => ({ ...p, lead: activeUser?.id || users[0]?.id || '' }));
    }
  }, [isOpen, users, activeUser]);

  if (!isOpen) return null;

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const handleNameChange = (name) => {
    const key = name.toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0, 6);
    setForm(p => ({ ...p, name, key }));
  };

  const toggleMember = (id) => {
    setForm(p => ({
      ...p,
      memberIds: p.memberIds.includes(id) ? p.memberIds.filter(m => m !== id) : [...p.memberIds, id],
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.key.trim()) {
      toast.error('Please enter project name and key');
      return;
    }
    const finalMemberIds = form.memberIds.length ? form.memberIds : [form.lead];
    addProject({ ...form, memberIds: finalMemberIds });
    onClose();
    setForm({ name:'', key:'', description:'', color: PROJECT_COLORS[0], lead: activeUser?.id || '', memberIds:[], dueDate:'', status:'Active' });
  };

  return (
    <div style={S.overlay} onClick={onClose}>
      <div style={S.modal} onClick={e => e.stopPropagation()}>
        <div style={S.hdr}>
          <h2 style={S.title}>Create New Project</h2>
          <button style={S.cls} onClick={onClose}><X size={20}/></button>
        </div>

        <form onSubmit={handleSubmit} style={S.form}>
          {/* Name + Key */}
          <div style={S.row}>
            <div style={S.grp}>
              <label style={S.lbl}>Project Name *</label>
              <input value={form.name} onChange={e => handleNameChange(e.target.value)}
                placeholder="e.g. Mobile App v2" style={S.inp} autoFocus />
            </div>
            <div style={{ ...S.grp, flex:'0 0 120px' }}>
              <label style={S.lbl}>Key *</label>
              <input value={form.key} onChange={e => set('key', e.target.value.toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,6))}
                placeholder="e.g. MOB" style={{ ...S.inp, fontFamily:'monospace', fontWeight:'700', letterSpacing:'1px' }} />
            </div>
          </div>

          {/* Lead + Status */}
          <div style={S.row}>
            <div style={S.grp}>
              <label style={S.lbl}>Project Lead</label>
              <select value={form.lead || ""} onChange={e => set('lead', e.target.value ? parseInt(e.target.value) : "")} style={S.inp}>
                <option value="">Select a Lead</option>
                {users.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
              </select>
            </div>
            <div style={S.grp}>
              <label style={S.lbl}>Status</label>
              <select value={form.status} onChange={e => set('status', e.target.value)} style={S.inp}>
                {['Active','On Hold','Completed'].map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>

          {/* Members */}
          <div style={S.grp}>
            <label style={S.lbl}>Add Members ({form.memberIds.length} selected)</label>
            <div style={S.memberGrid}>
              {users.map(u => {
                const isSelected = form.memberIds.includes(u.id);
                return (
                  <div key={u.id} onClick={() => toggleMember(u.id)}
                    style={{ ...S.memberChip, 
                      borderColor: isSelected ? form.color : 'var(--border)',
                      borderWidth: '1px',
                      borderStyle: 'solid',
                      backgroundColor: isSelected ? `${form.color}15` : 'white',
                    }}>
                    <div style={{ ...S.memberInitial, backgroundColor: isSelected ? form.color : 'var(--bg-main)', color: isSelected ? 'white' : 'var(--text-main)' }}>
                      {u.name[0]}
                    </div>
                    <div style={S.memberInfo}>
                      <span style={S.memberName}>{u.name}</span>
                      <span style={S.memberRole}>{u.role}</span>
                    </div>
                    {isSelected && (
                      <div style={{ ...S.memberCheck, backgroundColor: form.color }}>✓</div>
                    )}
                  </div>
                );
              })}
              {users.length === 0 && <div style={{padding:'20px', textAlign:'center', color:'var(--text-muted)'}}>No members found</div>}
            </div>
          </div>

          <div style={S.footer}>
            <button type="button" style={S.cancelBtn} onClick={onClose}>Cancel</button>
            <button type="submit" style={{ ...S.submitBtn, backgroundColor: form.color }}>
              Create Project
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const S = {
  overlay:{ position:'fixed', inset:0, backgroundColor:'rgba(0,0,0,0.45)', display:'flex', alignItems:'center', justifyContent:'center', zIndex:2000, backdropFilter:'blur(4px)' },
  modal:{ backgroundColor:'white', borderRadius:'var(--radius-lg)', width:'600px', maxHeight:'90vh', overflowY:'auto', boxShadow:'0 30px 60px rgba(0,0,0,0.2)' },
  hdr:{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'24px 24px 0' },
  title:{ fontSize:'20px', fontWeight:'700' },
  cls:{ background:'none', border:'none', cursor:'pointer', color:'var(--text-muted)', padding:'4px' },
  form:{ padding:'24px', display:'flex', flexDirection:'column', gap:'20px' },
  row:{ display:'flex', gap:'16px' },
  grp:{ display:'flex', flexDirection:'column', gap:'8px', flex:1 },
  lbl:{ fontSize:'13px', fontWeight:'600', color:'var(--text-muted)' },
  inp:{ padding:'10px 14px', border:'1px solid var(--border)', borderRadius:'var(--radius-md)', fontSize:'14px', outline:'none', backgroundColor:'var(--bg-main)', width:'100%' },
  memberGrid:{ display:'flex', flexDirection:'column', gap:'8px', maxHeight:'200px', overflowY:'auto' },
  memberChip:{ display:'flex', alignItems:'center', gap:'10px', padding:'10px 12px', border:'1px solid', borderRadius:'var(--radius-md)', cursor:'pointer', transition:'all 0.15s ease', position:'relative' },
  memberInitial:{ width:'32px', height:'32px', borderRadius:'50%', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'14px', fontWeight:'700', flexShrink:0 },
  memberInfo:{ display:'flex', flexDirection:'column', flex:1 },
  memberName:{ fontSize:'13px', fontWeight:'600' },
  memberRole:{ fontSize:'11px', color:'var(--text-muted)' },
  memberCheck:{ width:'18px', height:'18px', borderRadius:'50%', display:'flex', alignItems:'center', justifyContent:'center', color:'white', fontSize:'10px', fontWeight:'700', flexShrink:0 },
  footer:{ display:'flex', justifyContent:'flex-end', gap:'12px', borderTop:'1px solid var(--border-light)', paddingTop:'20px' },
  cancelBtn:{ padding:'10px 20px', border:'1px solid var(--border)', borderRadius:'var(--radius-md)', background:'white', fontSize:'14px', fontWeight:'600', cursor:'pointer' },
  submitBtn:{ padding:'10px 24px', border:'none', borderRadius:'var(--radius-md)', color:'white', fontSize:'14px', fontWeight:'600', cursor:'pointer' },
};

export default CreateProjectModal;
