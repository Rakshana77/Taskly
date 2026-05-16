import React, { useState } from 'react';
import { Plus, Users, Calendar, TrendingUp, Clock, MoreHorizontal, ChevronRight, Layers, List, BarChart2, Search, Flag, ArrowRight } from 'lucide-react';
import { useApp } from '../context/AppContext';
import TimeLogModal from '../components/TimeLogModal';
import TaskModal from '../components/TaskModal';
import CreateProjectModal from '../components/CreateProjectModal';
import toast from 'react-hot-toast';

const TYPE_COLORS = { epic:'#8B5CF6', story:'#2563EB', task:'#10B981', bug:'#EF4444', subtask:'#F59E0B' };
const STATUS_META = {
  backlog:    { label:'Backlog',     bg:'#F1F5F9', color:'#64748B' },
  todo:       { label:'To Do',       bg:'#DBEAFE', color:'#1D4ED8' },
  inprogress: { label:'In Progress', bg:'#FEF3C7', color:'#B45309' },
  testing:    { label:'Testing',     bg:'#EDE9FE', color:'#6D28D9' },
  done:       { label:'Done',        bg:'#D1FAE5', color:'#065F46' },
};

// ── Small reusable: task row ─────────────────────────────────────────────────
const TaskRow = ({ task, users, onLogTime }) => {
  const sm = STATUS_META[task.status] || STATUS_META.backlog;
  const pct = task.estimatedHours > 0 ? Math.min(100, Math.round((task.loggedHours / task.estimatedHours) * 100)) : 0;
  const assignees = users.filter(u => task.userIds.includes(u.id));

  return (
    <div style={R.row}>
      <div style={R.typeChip}>
        <span style={{...R.typeDot, backgroundColor: TYPE_COLORS[task.type] || '#64748B'}}/>
        <span style={R.typeLabel}>{task.type}</span>
      </div>
      <span style={R.key}>{task.key}</span>
      <span style={R.title}>{task.title}</span>
      <div style={{...R.status, backgroundColor: sm.bg, color: sm.color}}>{sm.label}</div>
      <div style={R.priority}>
        <Flag size={12} color={task.color}/> {task.priority}
      </div>
      <div style={R.timeCell}>
        <div style={R.miniBar}><div style={{...R.miniFill, width:`${pct}%`}}/></div>
        <span style={R.timeText}>{task.loggedHours}h / {task.estimatedHours}h</span>
      </div>
      <div style={R.assignees}>
        {assignees.slice(0,3).map(u => (
          <div key={u.id} style={{ ...R.miniAva, backgroundColor: 'var(--bg-main)', color: 'var(--text-main)', border: '1px solid var(--border)' }} title={u.name}>
            {u.name[0]}
          </div>
        ))}
      </div>
      <button style={R.logBtn} onClick={() => onLogTime(task)}>
        <Clock size={13}/> Log
      </button>
    </div>
  );
};

const R = {
  row:{display:'grid',gridTemplateColumns:'110px 80px 1fr 120px 90px 160px 90px 70px',alignItems:'center',gap:'12px',padding:'10px 16px',borderBottom:'1px solid var(--border-light)',transition:'background 0.15s ease'},
  typeChip:{display:'flex',alignItems:'center',gap:'5px'},
  typeDot:{width:'8px',height:'8px',borderRadius:'50%',flexShrink:0},
  typeLabel:{fontSize:'11px',fontWeight:'700',textTransform:'uppercase',color:'var(--text-muted)'},
  key:{fontSize:'12px',fontWeight:'700',color:'var(--primary)',whiteSpace:'nowrap'},
  title:{fontSize:'14px',fontWeight:'500',color:'var(--text-main)',overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'},
  status:{fontSize:'11px',fontWeight:'700',padding:'3px 8px',borderRadius:'4px',width:'fit-content'},
  priority:{display:'flex',alignItems:'center',gap:'4px',fontSize:'12px',color:'var(--text-muted)',fontWeight:'600'},
  timeCell:{display:'flex',flexDirection:'column',gap:'3px'},
  miniBar:{height:'4px',backgroundColor:'#E2E8F0',borderRadius:'2px',overflow:'hidden'},
  miniFill:{height:'100%',backgroundColor:'var(--primary)',borderRadius:'2px'},
  timeText:{fontSize:'11px',color:'var(--text-muted)'},
  assignees:{display:'flex'},
  miniAva:{width:'22px',height:'22px',borderRadius:'50%',border:'1px solid var(--border)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:'10px',fontWeight:'700',backgroundColor:'var(--bg-main)',marginLeft:'-6px'},
  logBtn:{display:'flex',alignItems:'center',gap:'4px',padding:'5px 10px',border:'1px solid var(--border)',borderRadius:'var(--radius-sm)',background:'white',fontSize:'12px',fontWeight:'600',cursor:'pointer',color:'var(--text-muted)'},
};

// ── Main Projects Page ───────────────────────────────────────────────────────
const Projects = () => {
  const { projects, tasks, users, getProjectTimeLogs, updateTask } = useApp();
  const [selectedProject, setSelectedProject] = useState(null);
  const [view, setView] = useState('list'); // 'list' | 'board'
  const [logTask, setLogTask] = useState(null);
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [createProjectOpen, setCreateProjectOpen] = useState(false);
  const [sprintConfirm, setSprintConfirm] = useState(false);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');

  // ── Project List ────────────────────────────────────────────────────────
  if (!selectedProject) {
    return (
      <div style={P.container}>
        <div style={P.header}>
          <div>
            <h1 style={P.title}>Projects</h1>
            <p style={P.sub}>Track progress, time, and sprints across all projects.</p>
          </div>
          <button style={P.primaryBtn} onClick={() => setCreateProjectOpen(true)}>
            <Plus size={18}/> New Project
          </button>
        </div>

        <div style={P.projectGrid}>
          {projects.map(proj => {
            const projTasks = tasks.filter(t => t.projectId === proj.id);
            const done = projTasks.filter(t => t.status === 'done').length;
            const pct = projTasks.length > 0 ? Math.round((done / projTasks.length) * 100) : 0;
            const logs = getProjectTimeLogs(proj.id);
            const totalLogged = logs.reduce((s, l) => s + l.hours, 0);
            const safeMemberIds = proj.memberIds || [];
            const members = users.filter(u => safeMemberIds.includes(u.id));
            const lead = users.find(u => u.id === proj.lead);

            return (
              <div key={proj.id} className="card" style={P.projCard} onClick={() => setSelectedProject(proj)}>
                <div style={P.projCardTop}>
                  <div style={{...P.projIcon, backgroundColor: proj.color}}>{proj.key[0]}</div>
                  <div style={{...P.projStatus, color: proj.status==='Active'?'var(--success)':proj.status==='On Hold'?'var(--warning)':'var(--text-muted)'}}>
                    ● {proj.status}
                  </div>
                </div>
                <h3 style={P.projName}>{proj.name}</h3>
                <p style={P.projKey}>{proj.key} · {projTasks.length} issues</p>
                <p style={P.projDesc}>{proj.description}</p>

                <div style={P.progressSection}>
                  <div style={P.progressRow}>
                    <span style={P.progressLabel}>Progress</span>
                    <span style={P.progressVal}>{done}/{projTasks.length} done · {pct}%</span>
                  </div>
                  <div style={P.bar}><div style={{...P.fill, width:`${pct}%`, backgroundColor: proj.color}}/></div>
                </div>

                <div style={P.projMeta}>
                  <div style={P.metaItem}><Clock size={13}/> {totalLogged}h logged</div>
                  <div style={P.metaItem}><Calendar size={13}/> Due {proj.dueDate}</div>
                </div>

                <div style={P.projFooter}>
                  <div style={P.memberStack}>
                    {members.slice(0,4).map((u,i) => (
                      <div key={u.id} style={{ ...P.memberAva, marginLeft: i>0?'-8px':'0', backgroundColor: 'var(--bg-main)', color: 'var(--text-main)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'10px', fontWeight:'700' }} title={u.name}>
                        {u.name[0]}
                      </div>
                    ))}
                    {members.length > 4 && <div style={P.memberMore}>+{members.length-4}</div>}
                  </div>
                  <div style={P.leadTag}>
                    <div style={{ ...P.leadAva, backgroundColor: 'var(--primary)', color: 'white', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'10px', fontWeight:'700' }}>
                      {lead?.name?.[0]}
                    </div>
                    <span style={P.leadName}>{lead?.name?.split(' ')[0]}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {logTask && <TimeLogModal task={logTask} onClose={() => setLogTask(null)}/>}
        <TaskModal isOpen={taskModalOpen} onClose={() => setTaskModalOpen(false)} initialProjectId={selectedProject?.id}/>
        <CreateProjectModal isOpen={createProjectOpen} onClose={() => setCreateProjectOpen(false)}/>
      </div>
    );
  }

  // ── Project Detail ──────────────────────────────────────────────────────
  const projTasks = tasks
    .filter(t => t.projectId === selectedProject.id)
    .filter(t => search ? t.title.toLowerCase().includes(search.toLowerCase()) || t.key.toLowerCase().includes(search.toLowerCase()) : true)
    .filter(t => filterStatus === 'all' ? true : t.status === filterStatus);

  const logs = getProjectTimeLogs(selectedProject.id);
  const totalLogged = logs.reduce((s, l) => s + l.hours, 0);
  const totalEstimated = projTasks.reduce((s, t) => s + (t.estimatedHours || 0), 0);
  const activeSprint = selectedProject.sprints?.find(s => s.status === 'active');

  const COLS = ['backlog','todo','inprogress','testing','done'];

  return (
    <div style={P.container}>
      {/* Breadcrumb */}
      <div style={P.breadcrumb}>
        <span style={P.breadLink} onClick={() => setSelectedProject(null)}>Projects</span>
        <ChevronRight size={14} color="var(--text-muted)"/>
        <span style={P.breadCurrent}>{selectedProject.name}</span>
      </div>

      {/* Project Header */}
      <div style={P.detailHeader}>
        <div style={P.detailLeft}>
          <div style={{...P.projIcon, backgroundColor: selectedProject.color, width:'48px', height:'48px', fontSize:'20px'}}>
            {selectedProject.key[0]}
          </div>
          <div>
            <h1 style={P.title}>{selectedProject.name}</h1>
            <p style={P.sub}>{selectedProject.key} · {selectedProject.description}</p>
          </div>
        </div>
        <div style={P.detailActions}>
          <button style={P.secBtn} onClick={() => setTaskModalOpen(true)}><Plus size={16}/> Create Issue</button>
        </div>
      </div>

      {/* Sprint Banner */}
      {activeSprint && (
        <div style={P.sprintBanner}>
          <div style={P.sprintLeft}>
            <div style={P.sprintDot}/>
            <span style={P.sprintLabel}>Active Sprint:</span>
            <span style={P.sprintName}>{activeSprint.name}</span>
            <span style={P.sprintDates}>{activeSprint.start} → {activeSprint.end}</span>
          </div>
          <button style={P.completeSprint} onClick={() => setSprintConfirm(true)}>
            Complete Sprint
          </button>
        </div>
      )}

      {/* Stats Row */}
      <div style={P.statsRow}>
        {[
          { label:'Total Issues', value: projTasks.length, icon: Layers, color:'#2563EB' },
          { label:'In Progress',  value: projTasks.filter(t=>t.status==='inprogress').length, icon: TrendingUp, color:'#F59E0B' },
          { label:'Completed',    value: projTasks.filter(t=>t.status==='done').length, icon: BarChart2, color:'#10B981' },
          { label:'Time Logged',  value: `${totalLogged}h`, icon: Clock, color:'#8B5CF6' },
        ].map(s => (
          <div key={s.label} className="card" style={P.statBox}>
            <s.icon size={18} color={s.color}/>
            <div style={P.statVal}>{s.value}</div>
            <div style={P.statLabel}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Toolbar */}
      <div style={P.toolbar}>
        <div style={P.searchBox}>
          <Search size={15} color="var(--text-muted)"/>
          <input placeholder="Search issues…" value={search} onChange={e=>setSearch(e.target.value)} style={P.searchInp}/>
        </div>
        <select value={filterStatus} onChange={e=>setFilterStatus(e.target.value)} style={P.select}>
          <option value="all">All Statuses</option>
          {Object.entries(STATUS_META).map(([k,v]) => <option key={k} value={k}>{v.label}</option>)}
        </select>
        <div style={P.viewToggle}>
          <button style={{...P.viewBtn, ...(view==='list'?P.viewBtnActive:{})}} onClick={()=>setView('list')}><List size={16}/></button>
          <button style={{...P.viewBtn, ...(view==='board'?P.viewBtnActive:{})}} onClick={()=>setView('board')}><Layers size={16}/></button>
        </div>
      </div>

      {/* ── List View ── */}
      {view === 'list' && (
        <div className="card" style={{padding:0,overflow:'hidden'}}>
          <div style={{...R.row, backgroundColor:'var(--bg-main)', fontWeight:'700', fontSize:'12px', color:'var(--text-muted)', textTransform:'uppercase', letterSpacing:'0.3px'}}>
            <span>Type</span><span>Key</span><span>Summary</span><span>Status</span><span>Priority</span><span>Time</span><span>Assignees</span><span></span>
          </div>
          {projTasks.length === 0 && (
            <div style={{padding:'40px',textAlign:'center',color:'var(--text-muted)',fontSize:'14px'}}>No issues found.</div>
          )}
          {projTasks.map(t => (
            <TaskRow key={t.id} task={t} users={users} onLogTime={setLogTask}/>
          ))}
        </div>
      )}

      {/* ── Board View ── */}
      {view === 'board' && (
        <div style={P.board}>
          {COLS.map(col => {
            const colTasks = projTasks.filter(t => t.status === col);
            const sm = STATUS_META[col];
            return (
              <div key={col} style={P.boardCol}>
                <div style={P.boardColHdr}>
                  <div style={{...P.boardColDot, backgroundColor: sm.color}}/>
                  <span style={P.boardColTitle}>{sm.label}</span>
                  <span style={P.boardColCount}>{colTasks.length}</span>
                </div>
                <div style={P.boardColBody}>
                  {colTasks.map(task => {
                    const pct = task.estimatedHours > 0 ? Math.min(100, Math.round((task.loggedHours/task.estimatedHours)*100)) : 0;
                    return (
                      <div key={task.id} className="card" style={P.boardCard}>
                        <div style={P.boardCardTop}>
                          <span style={{...P.boardType, backgroundColor: `${TYPE_COLORS[task.type]}20`, color: TYPE_COLORS[task.type]}}>{task.type}</span>
                          <span style={{...P.boardPriority, color: task.color}}>{task.priority}</span>
                        </div>
                        <p style={P.boardTitle}>{task.title}</p>
                        <span style={P.boardKey}>{task.key}</span>
                        <div style={P.boardTimeRow}>
                          <div style={P.bar}><div style={{...P.fill, width:`${pct}%`}}/></div>
                          <span style={P.boardTimeText}>{task.loggedHours}h/{task.estimatedHours}h</span>
                        </div>
                        <div style={P.boardFooter}>
                          <div style={P.boardAvas}>
                            {users.filter(u=>task.userIds.includes(u.id)).slice(0,3).map((u,i)=>(
                              <div key={u.id} style={{ ...P.boardAva, marginLeft: i>0?'-6px':'0', backgroundColor: 'var(--bg-main)', color: 'var(--text-main)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'10px', fontWeight:'700', border:'1px solid var(--border)' }} title={u.name}>
                                {u.name[0]}
                              </div>
                            ))}
                          </div>
                          <button style={R.logBtn} onClick={()=>setLogTask(task)}><Clock size={12}/> Log</button>
                        </div>
                      </div>
                    );
                  })}
                  {colTasks.length === 0 && (
                    <div style={P.emptyCol}>Drop issues here</div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {logTask && <TimeLogModal task={logTask} onClose={() => setLogTask(null)}/>}
      <TaskModal isOpen={taskModalOpen} onClose={() => setTaskModalOpen(false)} initialProjectId={selectedProject?.id}/>

      {/* Complete Sprint Confirmation */}
      {sprintConfirm && activeSprint && (
        <div style={{position:'fixed',inset:0,backgroundColor:'rgba(0,0,0,0.45)',display:'flex',alignItems:'center',justifyContent:'center',zIndex:2000,backdropFilter:'blur(4px)'}}>
          <div style={{backgroundColor:'white',borderRadius:'var(--radius-lg)',width:'460px',padding:'32px',boxShadow:'0 25px 50px rgba(0,0,0,0.2)'}}>
            <h2 style={{fontSize:'20px',fontWeight:'700',marginBottom:'8px'}}>Complete {activeSprint.name}?</h2>
            <p style={{fontSize:'14px',color:'var(--text-muted)',marginBottom:'24px',lineHeight:'1.6'}}>
              {projTasks.filter(t=>t.status!=='done').length} incomplete issue(s) will remain open.
              All other tasks will be marked as completed.
            </p>
            <div style={{display:'flex',flexDirection:'column',gap:'8px',marginBottom:'24px'}}>
              {['done','inprogress','testing','todo','backlog'].map(s => {
                const count = projTasks.filter(t=>t.status===s).length;
                const sm = STATUS_META[s];
                return (
                  <div key={s} style={{display:'flex',justifyContent:'space-between',padding:'8px 12px',backgroundColor:'var(--bg-main)',borderRadius:'var(--radius-sm)'}}>
                    <span style={{fontSize:'13px',color:'var(--text-muted)'}}>{sm.label}</span>
                    <span style={{fontSize:'13px',fontWeight:'700'}}>{count} issues</span>
                  </div>
                );
              })}
            </div>
            <div style={{display:'flex',justifyContent:'flex-end',gap:'12px'}}>
              <button style={{padding:'10px 20px',border:'1px solid var(--border)',borderRadius:'var(--radius-md)',background:'white',fontWeight:'600',fontSize:'14px',cursor:'pointer'}} onClick={() => setSprintConfirm(false)}>Cancel</button>
              <button style={{padding:'10px 20px',backgroundColor:'var(--primary)',color:'white',border:'none',borderRadius:'var(--radius-md)',fontWeight:'600',fontSize:'14px',cursor:'pointer'}} onClick={() => {
                projTasks.filter(t=>t.status==='inprogress'||t.status==='testing').forEach(t => updateTask(t.id, {status:'done'}));
                setSprintConfirm(false);
                toast.success(`🏁 ${activeSprint.name} completed!`);
              }}>Complete Sprint</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const P = {
  container: { display: 'flex', flexDirection: 'column', gap: 'var(--space-xl)' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-md)' },
  title: { fontSize: '26px', fontWeight: '800', letterSpacing:'-0.02em', color: 'var(--text-main)' },
  sub: { fontSize: '14px', color: 'var(--text-muted)', marginTop: '4px' },
  primaryBtn: { backgroundColor: 'var(--primary)', background: 'var(--primary-gradient)', color: 'white', padding: '10px 20px', borderRadius: 'var(--radius-full)', border: 'none', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: '600', fontSize: '14px', cursor: 'pointer', boxShadow: 'var(--shadow-sm)' },
  secBtn: { backgroundColor: 'white', color: 'var(--text-main)', padding: '10px 20px', borderRadius: 'var(--radius-full)', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: '600', fontSize: '14px' },
  projectGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 'var(--space-lg)' },
  projCard: { display: 'flex', flexDirection: 'column', cursor: 'pointer', gap: '12px' },
  projCardTop: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  projIcon: { width: '40px', height: '40px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: '700', fontSize: '16px', flexShrink: 0 },
  projStatus: { fontSize: '12px', fontWeight: '700' },
  projName: { fontSize: '18px', fontWeight: '700', color: 'var(--text-main)' },
  projKey: { fontSize: '12px', color: 'var(--text-muted)', marginTop: '2px', fontWeight: '600' },
  projDesc: { fontSize: '13px', color: 'var(--text-muted)', lineHeight: '1.5' },
  progressSection: { display: 'flex', flexDirection: 'column', gap: '6px' },
  progressRow: { display: 'flex', justifyContent: 'space-between' },
  progressLabel: { fontSize: '12px', fontWeight: '600', color: 'var(--text-muted)' },
  progressVal: { fontSize: '12px', fontWeight: '700' },
  bar: { height: '6px', backgroundColor: 'var(--border-light)', borderRadius: 'var(--radius-full)', overflow: 'hidden' },
  fill: { height: '100%', backgroundColor: 'var(--primary)', borderRadius: 'var(--radius-full)' },
  
  projMeta: { display: 'flex', gap: '16px', marginTop: '6px' },
  metaItem: { display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', color: 'var(--text-muted)', fontWeight: '500' },
  projFooter: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px dashed var(--border)', paddingTop: '16px', marginTop: '12px' },
  memberStack: { display: 'flex', alignItems: 'center' },
  memberAva: { width: '28px', height: '28px', borderRadius: '50%', border: '2px solid white', objectFit: 'cover' },
  memberMore: { width: '28px', height: '28px', borderRadius: '50%', backgroundColor: 'var(--bg-main)', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '11px', fontWeight: '700', marginLeft: '-8px', border: '2px solid white' },
  leadTag: { display: 'flex', alignItems: 'center', gap: '6px', backgroundColor: 'var(--bg-main)', padding: '4px 8px', borderRadius: 'var(--radius-full)' },
  leadAva: { width: '20px', height: '20px', borderRadius: '50%', objectFit: 'cover' },
  leadName: { fontSize: '12px', fontWeight: '600', color: 'var(--text-main)' },

  // Detail View
  breadcrumb: { display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', fontWeight: '500' },
  breadLink: { color: 'var(--text-muted)', cursor: 'pointer' },
  breadCurrent: { color: 'var(--text-main)', fontWeight: '600' },
  detailHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '-10px' },
  detailLeft: { display: 'flex', gap: '16px', alignItems: 'center' },
  detailActions: { display: 'flex', gap: '12px' },
  sprintBanner: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: 'white', padding: '16px 20px', borderRadius: 'var(--radius-lg)', border: '1px solid var(--primary)', borderLeft: '4px solid var(--primary)', boxShadow: 'var(--shadow-sm)' },
  sprintLeft: { display: 'flex', alignItems: 'center', gap: '12px' },
  sprintDot: { width: '10px', height: '10px', backgroundColor: 'var(--primary)', borderRadius: '50%', boxShadow: '0 0 0 3px var(--success-light)' },
  sprintLabel: { fontSize: '13px', color: 'var(--text-muted)', fontWeight: '600' },
  sprintName: { fontSize: '15px', fontWeight: '700', color: 'var(--text-main)' },
  sprintDates: { fontSize: '13px', color: 'var(--text-muted)', background: 'var(--bg-main)', padding: '2px 8px', borderRadius: 'var(--radius-full)' },
  completeSprint: { backgroundColor: 'var(--bg-main)', color: 'var(--text-main)', border: '1px solid var(--border)', padding: '8px 16px', borderRadius: 'var(--radius-full)', fontSize: '13px', fontWeight: '600' },
  statsRow: { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 'var(--space-lg)' },
  statBox: { display: 'flex', flexDirection: 'column', gap: '4px', padding: 'var(--space-lg)', position: 'relative', overflow: 'hidden' },
  statVal: { fontSize: '28px', fontWeight: '800', color: 'var(--text-main)', marginTop: '8px', letterSpacing:'-0.02em' },
  statLabel: { fontSize: '13px', color: 'var(--text-muted)', fontWeight: '500' },
  toolbar: { display: 'flex', gap: '12px', alignItems: 'center', marginTop: 'var(--space-md)' },
  searchBox: { display: 'flex', alignItems: 'center', gap: '8px', backgroundColor: 'white', padding: '10px 16px', borderRadius: 'var(--radius-full)', border: '1px solid var(--border)', width: '300px' },
  searchInp: { border: 'none', outline: 'none', fontSize: '13px', width: '100%', background:'transparent' },
  select: { padding: '10px 16px', borderRadius: 'var(--radius-full)', border: '1px solid var(--border)', fontSize: '13px', outline: 'none', backgroundColor: 'white', fontWeight: '500' },
  viewToggle: { display: 'flex', backgroundColor: 'white', borderRadius: 'var(--radius-full)', border: '1px solid var(--border)', padding: '4px' },
  viewBtn: { background: 'none', border: 'none', padding: '6px 12px', borderRadius: 'var(--radius-full)', color: 'var(--text-muted)', cursor: 'pointer' },
  viewBtnActive: { backgroundColor: 'var(--primary)', color: 'white' },

  // Board View
  board: { display: 'flex', gap: 'var(--space-md)', overflowX: 'auto', paddingBottom: 'var(--space-md)' },
  boardCol: { minWidth: '260px', display: 'flex', flexDirection: 'column', gap: '8px' },
  boardColHdr: { display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 4px' },
  boardColDot: { width: '10px', height: '10px', borderRadius: '50%' },
  boardColTitle: { fontSize: '13px', fontWeight: '700' },
  boardColCount: { fontSize: '12px', fontWeight: '600', color: 'var(--text-muted)', backgroundColor: 'var(--border-light)', padding: '1px 7px', borderRadius: '999px' },
  boardColBody: { display: 'flex', flexDirection: 'column', gap: '8px', minHeight: '120px' },
  boardCard: { display: 'flex', flexDirection: 'column', gap: '8px', padding: '12px' },
  boardCardTop: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  boardType: { fontSize: '10px', fontWeight: '700', padding: '2px 6px', borderRadius: '3px', textTransform: 'uppercase' },
  boardPriority: { fontSize: '11px', fontWeight: '700' },
  boardTitle: { fontSize: '13px', fontWeight: '600', lineHeight: '1.4' },
  boardKey: { fontSize: '11px', color: 'var(--text-muted)', fontWeight: '700' },
  boardTimeRow: { display: 'flex', flexDirection: 'column', gap: '3px' },
  boardTimeText: { fontSize: '11px', color: 'var(--text-muted)' },
  boardFooter: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  boardAvas: { display: 'flex' },
  boardAva: { width: '20px', height: '20px', borderRadius: '50%', border: '2px solid white', objectFit: 'cover', marginLeft: '-6px' },
  emptyCol: { fontSize: '13px', color: 'var(--text-muted)', textAlign: 'center', padding: '20px 0', border: '1px dashed var(--border)', borderRadius: 'var(--radius-md)' },
};

export default Projects;
