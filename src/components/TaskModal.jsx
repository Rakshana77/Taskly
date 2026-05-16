import React, { useState, useEffect } from 'react';
import { X, Flag, Clock, MessageSquare, List } from 'lucide-react';
import { useApp } from '../context/AppContext';
import toast from 'react-hot-toast';

const PRIORITIES = [
  { label: 'High', color: '#EF4444' },
  { label: 'Medium', color: '#F59E0B' },
  { label: 'Low', color: '#10B981' },
];

const STATUSES = ['backlog', 'todo', 'inprogress', 'testing', 'done'];

const TaskModal = ({ isOpen, onClose, editTask = null, initialProjectId = null, defaultTab = 'details' }) => {
  const { addTask, updateTask, addTaskComment, taskComments, logTime, timeLogs, activeTimers, users, projects, activeUser } = useApp();
  const [activeTab, setActiveTab] = useState(defaultTab);
  const [commentText, setCommentText] = useState('');
  const [elapsedTime, setElapsedTime] = useState('00:00:00');

  const activeTimer = activeTimers[editTask?.id];

  useEffect(() => {
    let interval;
    if (activeTimer) {
      interval = setInterval(() => {
        const ms = Date.now() - activeTimer.startTime;
        const totalSecs = Math.floor(ms / 1000);
        const h = Math.floor(totalSecs / 3600);
        const m = Math.floor((totalSecs % 3600) / 60);
        const s = totalSecs % 60;
        setElapsedTime(`${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [activeTimer]);

  const currentComments = (taskComments || []).filter(c => c.taskId === editTask?.id);
  const currentLogs = (timeLogs || []).filter(l => l.taskId === editTask?.id);

  // Group logs by user for summary
  const userTimeSummary = currentLogs.reduce((acc, log) => {
    acc[log.userId] = (acc[log.userId] || 0) + log.hours;
    return acc;
  }, {});

  const [form, setForm] = useState({
    title: '',
    priority: 'Medium',
    color: '#F59E0B',
    status: 'todo',
    userIds: [],
    projectId: '',
  });

  useEffect(() => {
    if (isOpen) {
      setActiveTab(defaultTab);
      if (editTask) {
        setForm(editTask);
      } else {
        setForm({
          title: '',
          priority: 'Medium',
          color: '#F59E0B',
          status: 'todo',
          userIds: [],
          projectId: initialProjectId || (projects?.length > 0 ? projects[0].id : ''),
        });
      }
    }
  }, [isOpen, editTask, initialProjectId, projects, defaultTab]);

  if (!isOpen) return null;

  const handleChange = (key, value) => setForm(prev => ({ ...prev, [key]: value }));

  const handlePriority = (p) => {
    setForm(prev => ({ ...prev, priority: p.label, color: p.color }));
  };

  const toggleUser = (uid) => {
    setForm(prev => ({
      ...prev,
      userIds: prev.userIds.includes(uid)
        ? prev.userIds.filter(id => id !== uid)
        : [...prev.userIds, uid],
    }));
  };

  const handleSendComment = () => {
    if (!commentText.trim() || !editTask) return;
    addTaskComment(editTask.id, commentText);
    setCommentText('');
    toast.success('Comment added');
  };

  const handleLogTime = (e) => {
    e.preventDefault();
    if (!timeHours || isNaN(timeHours) || !editTask) return;
    logTime(editTask.id, parseFloat(timeHours), timeNote);
    setTimeHours('');
    setTimeNote('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.title.trim()) return;

    if (editTask) {
      updateTask(editTask.id, form);
    } else {
      addTask(form);
    }
    
    onClose();
  };

  return (
    <div style={styles.overlay} onClick={onClose}>
      <div style={styles.modal} onClick={e => e.stopPropagation()}>
        <div style={styles.header}>
          <div style={styles.titleGroup}>
            <h2 style={styles.title}>{editTask ? 'Edit Task' : 'Create New Task'}</h2>
            {editTask && <span style={styles.taskKey}>{editTask.key}</span>}
          </div>
          <button style={styles.closeBtn} onClick={onClose}><X size={20} /></button>
        </div>

        {editTask && (
          <div style={styles.tabs}>
            <button 
              style={{...styles.tab, borderBottomColor: activeTab === 'details' ? 'var(--primary)' : 'transparent', color: activeTab === 'details' ? 'var(--primary)' : 'var(--text-muted)'}}
              onClick={() => setActiveTab('details')}
            >
              <List size={14} style={{marginRight: '6px'}} />
              Details
            </button>
            <button 
              style={{...styles.tab, borderBottomColor: activeTab === 'comments' ? 'var(--primary)' : 'transparent', color: activeTab === 'comments' ? 'var(--primary)' : 'var(--text-muted)'}}
              onClick={() => setActiveTab('comments')}
            >
              <MessageSquare size={14} style={{marginRight: '6px'}} />
              Comments ({currentComments.length})
            </button>
            <button 
              style={{...styles.tab, borderBottomColor: activeTab === 'time' ? 'var(--primary)' : 'transparent', color: activeTab === 'time' ? 'var(--primary)' : 'var(--text-muted)'}}
              onClick={() => setActiveTab('time')}
            >
              <Clock size={14} style={{marginRight: '6px'}} />
              Time Logs
            </button>
          </div>
        )}

        <form onSubmit={handleSubmit} style={styles.form}>
          {activeTab === 'details' && (
            <>
              <div style={styles.group}>
                <label style={styles.label}>Project</label>
                <select
                  value={form.projectId}
                  onChange={e => handleChange('projectId', e.target.value)}
                  style={styles.input}
                  disabled={!!editTask}
                >
                  {projects.map(p => (
                    <option key={p.id} value={p.id}>{p.name} ({p.key})</option>
                  ))}
                </select>
              </div>

              <div style={styles.group}>
                <label style={styles.label}>Task Title *</label>
                <input
                  type="text"
                  placeholder="e.g. Implement login page"
                  value={form.title}
                  onChange={e => handleChange('title', e.target.value)}
                  style={styles.input}
                  autoFocus
                />
              </div>

              <div style={styles.row}>
                <div style={styles.group}>
                  <label style={styles.label}>Priority</label>
                  <div style={styles.priorityRow}>
                    {PRIORITIES.map(p => (
                      <button
                        key={p.label}
                        type="button"
                        onClick={() => handlePriority(p)}
                        style={{
                          ...styles.priorityBtn,
                          backgroundColor: form.priority === p.label ? `${p.color}20` : 'transparent',
                          color: p.color,
                          border: `1px solid ${form.priority === p.label ? p.color : '#E2E8F0'}`,
                        }}
                      >
                        <Flag size={13} />
                        {p.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div style={styles.group}>
                  <label style={styles.label}>Status</label>
                  <select
                    value={form.status}
                    onChange={e => handleChange('status', e.target.value)}
                    style={styles.input}
                  >
                    {STATUSES.map(s => (
                      <option key={s} value={s}>{s.replace(/^\w/, c => c.toUpperCase())}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div style={styles.group}>
                <label style={styles.label}>Assign To (Multi-user Support)</label>
                <div style={styles.assignRow}>
                  {users.map(user => {
                    const isAssigned = form.userIds.includes(user.id);
                    return (
                      <div 
                        key={user.id} 
                        style={{
                          ...styles.userBadge,
                          backgroundColor: isAssigned ? 'var(--primary)' : 'var(--bg-main)',
                          color: isAssigned ? 'white' : 'var(--text-main)',
                          border: isAssigned ? 'none' : '1px solid var(--border-light)'
                        }}
                        onClick={() => toggleUser(user.id)}
                      >
                        <span style={{fontSize: '12px', fontWeight: '600'}}>{user.name}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </>
          )}

          {activeTab === 'comments' && (
            <div style={styles.commentsList}>
              <div style={styles.commentsScroll}>
                {currentComments.length > 0 ? (
                  currentComments.map(comment => {
                    const user = users.find(u => u.id === comment.userId);
                    return (
                      <div key={comment.id} style={styles.commentItem}>
                        <div style={styles.commentAvatarWrap}>
                          <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.avatar}`} style={styles.avatarImg} />
                        </div>
                        <div style={styles.commentContent}>
                          <div style={styles.commentHeader}>
                            <span style={styles.commentAuthor}>{user?.name}</span>
                            <span style={styles.commentTime}>{comment.time}</span>
                          </div>
                          <p style={styles.commentText}>{comment.text}</p>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <p style={{textAlign: 'center', color: 'var(--text-muted)', fontSize: '14px', margin: '40px 0'}}>
                    No comments yet. Start the conversation!
                  </p>
                )}
              </div>
              <div style={styles.commentInputRow}>
                <input 
                  style={styles.input} 
                  placeholder="Write a comment..." 
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleSendComment())}
                />
                <button 
                  type="button" 
                  style={styles.submitBtn}
                  onClick={handleSendComment}
                >
                  Send
                </button>
              </div>
            </div>
          )}

          {activeTab === 'time' && (
            <div style={styles.timeSection}>
              {activeTimer ? (
                <div style={styles.liveTimerCard}>
                  <div style={{display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px'}}>
                    <div style={styles.pulseDot}></div>
                    <span style={{fontSize: '13px', fontWeight: '700', color: '#EF4444'}}>AUTOMATIC TRACKING ACTIVE</span>
                  </div>
                  <div style={styles.timerDisplay}>{elapsedTime}</div>
                  <p style={{fontSize: '12px', color: 'var(--text-muted)', textAlign: 'center'}}>Monitoring time in: <b>{activeTimer.status}</b></p>
                </div>
              ) : (
                <div style={styles.timeSummary}>
                  <p style={{fontSize: '13px', textAlign: 'center', color: 'var(--text-muted)'}}>Move task to <b>In Progress</b> to start automatic monitoring.</p>
                </div>
              )}

              <div style={styles.timeSummary} style={{marginTop: '16px'}}>
                <h3 style={{fontSize: '14px', fontWeight: '700', marginBottom: '12px'}}>Total Work by User</h3>
                <div style={{display: 'flex', flexWrap: 'wrap', gap: '12px'}}>
                  {Object.entries(userTimeSummary).map(([uid, hours]) => {
                    const user = users.find(u => u.id === uid);
                    return (
                      <div key={uid} style={styles.userTimeCard}>
                        <span style={{fontSize: '12px', fontWeight: '600'}}>{user?.name}: {hours}h</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div style={styles.logList}>
                <h3 style={{fontSize: '14px', fontWeight: '700', margin: '20px 0 12px'}}>Automatic Work History</h3>
                <div style={styles.logsScroll}>
                  {currentLogs.map(log => {
                    const user = users.find(u => u.id === log.userId);
                    return (
                      <div key={log.id} style={styles.logItem}>
                        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
                          <span style={{fontSize: '12px', fontWeight: '700'}}>{user?.name} worked {log.hours}h</span>
                          <span style={{fontSize: '11px', color: 'var(--text-muted)'}}>{log.date}</span>
                        </div>
                        <p style={{fontSize: '12px', color: 'var(--primary)', marginTop: '4px', fontWeight: '500'}}>{log.note}</p>
                      </div>
                    );
                  })}
                  {currentLogs.length === 0 && <p style={{textAlign: 'center', color: 'var(--text-muted)', fontSize: '13px', margin: '20px 0'}}>Waiting for first status change to log time...</p>}
                </div>
              </div>
            </div>
          )}

          <div style={styles.footer}>
            <button type="button" style={styles.cancelBtn} onClick={onClose}>Cancel</button>
            <button type="submit" style={styles.submitBtn}>
              {editTask ? 'Save Changes' : 'Create Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const styles = {
  overlay: { position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 2000, backdropFilter: 'blur(4px)', padding: 'var(--space-md)' },
  modal: { backgroundColor: 'white', borderRadius: 'var(--radius-lg)', width: '100%', maxWidth: '540px', boxShadow: '0 25px 50px rgba(0,0,0,0.2)', overflow: 'hidden' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '24px 24px 16px' },
  titleGroup: { display: 'flex', alignItems: 'center', gap: '12px' },
  title: { fontSize: '20px', fontWeight: '700' },
  taskKey: { fontSize: '12px', fontWeight: '700', color: 'var(--text-muted)', backgroundColor: 'var(--bg-main)', padding: '2px 8px', borderRadius: '4px' },
  closeBtn: { background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', padding: '4px' },
  tabs: { display: 'flex', borderBottom: '1px solid var(--border-light)', padding: '0 24px' },
  tab: { display: 'flex', alignItems: 'center', padding: '12px 16px', border: 'none', borderBottom: '2px solid transparent', background: 'none', fontSize: '14px', fontWeight: '600', cursor: 'pointer', transition: 'all 0.2s ease' },
  form: { padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' },
  commentsList: { display: 'flex', flexDirection: 'column', gap: '16px', minHeight: '300px' },
  commentsScroll: { display: 'flex', flexDirection: 'column', gap: '16px', maxHeight: '350px', overflowY: 'auto', paddingRight: '4px' },
  commentItem: { display: 'flex', gap: '12px' },
  commentAvatarWrap: { width: '32px', height: '32px', borderRadius: '50%', overflow: 'hidden', flexShrink: 0 },
  avatarImg: { width: '100%', height: '100%', objectFit: 'cover' },
  commentContent: { flex: 1 },
  commentHeader: { display: 'flex', gap: '8px', alignItems: 'center', marginBottom: '2px' },
  commentAuthor: { fontSize: '13px', fontWeight: '700' },
  commentTime: { fontSize: '11px', color: 'var(--text-muted)' },
  commentText: { fontSize: '14px', color: 'var(--text-main)', lineHeight: '1.4' },
  commentInputRow: { display: 'flex', gap: '10px', marginTop: 'auto', paddingTop: '16px', borderTop: '1px solid var(--border-light)' },
  timeSection: { display: 'flex', flexDirection: 'column', minHeight: '300px' },
  liveTimerCard: { backgroundColor: '#F8FAFC', padding: '24px', borderRadius: 'var(--radius-md)', border: '1px solid #E2E8F0', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.05)' },
  timerDisplay: { fontSize: '48px', fontWeight: '800', fontFamily: 'monospace', color: 'var(--text-main)', letterSpacing: '2px', margin: '8px 0' },
  pulseDot: { width: '8px', height: '8px', backgroundColor: '#EF4444', borderRadius: '50%', animation: 'pulse 1s infinite' },
  timeSummary: { backgroundColor: 'var(--bg-main)', padding: '16px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-light)' },
  userTimeCard: { display: 'flex', alignItems: 'center', gap: '8px', backgroundColor: 'white', padding: '6px 12px', borderRadius: '20px', border: '1px solid var(--border-light)', boxShadow: '0 2px 4px rgba(0,0,0,0.02)' },
  logList: { flex: 1 },
  logsScroll: { maxHeight: '180px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '8px' },
  logItem: { padding: '10px', backgroundColor: 'var(--bg-main)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-light)' },
  group: { display: 'flex', flexDirection: 'column', gap: '8px', flex: 1 },
  row: { display: 'flex', gap: '16px' },
  label: { fontSize: '13px', fontWeight: '600', color: 'var(--text-muted)' },
  input: { padding: '10px 14px', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', fontSize: '14px', outline: 'none', backgroundColor: 'var(--bg-main)', width: '100%' },
  priorityRow: { display: 'flex', gap: '8px' },
  priorityBtn: { display: 'flex', alignItems: 'center', gap: '5px', padding: '6px 12px', borderRadius: 'var(--radius-md)', fontSize: '12px', fontWeight: '600', cursor: 'pointer', transition: 'all 0.15s ease' },
  assignRow: { display: 'flex', gap: '8px', flexWrap: 'wrap' },
  userBadge: { padding: '6px 12px', borderRadius: 'var(--radius-md)', cursor: 'pointer', transition: 'all 0.15s ease', display: 'flex', alignItems: 'center' },
  footer: { display: 'flex', justifyContent: 'flex-end', gap: '12px', borderTop: '1px solid var(--border-light)', paddingTop: '20px' },
  cancelBtn: { padding: '10px 20px', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', background: 'white', fontSize: '14px', fontWeight: '600', cursor: 'pointer' },
  submitBtn: { padding: '10px 24px', border: 'none', borderRadius: 'var(--radius-md)', backgroundColor: 'var(--primary)', color: 'white', fontSize: '14px', fontWeight: '600', cursor: 'pointer' },
};

export default TaskModal;
