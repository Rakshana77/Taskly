import React, { useState } from 'react';
import { MoreHorizontal, Plus, MessageSquare, Paperclip, Trash2 } from 'lucide-react';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import { useApp } from '../context/AppContext';
import TaskModal from '../components/TaskModal';
import toast from 'react-hot-toast';

const Kanban = () => {
  const { tasks, updateTaskStatus, deleteTask, activeUser, users, activeTimers } = useApp();
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [editTask, setEditTask] = useState(null);
  const [defaultTab, setDefaultTab] = useState('details');
  const isAdmin = activeUser?.role === 'Admin';
  const [filterMyTasks, setFilterMyTasks] = useState(!isAdmin); 

  const columns = {
    backlog:    { id: 'backlog',    title: 'Backlog',      color: '#94A3B8' },
    todo:       { id: 'todo',       title: 'To Do',        color: '#3B82F6' },
    inprogress: { id: 'inprogress', title: 'In Progress',  color: '#F59E0B' },
    testing:    { id: 'testing',    title: 'Testing',      color: '#8B5CF6' },
    done:       { id: 'done',       title: 'Completed',    color: '#10B981' },
  };

  const columnTasks = (colId) => {
    let filtered = tasks.filter(t => t.status === colId);
    if (filterMyTasks && activeUser) {
      filtered = filtered.filter(t => t.userIds.includes(activeUser.id));
    }
    return filtered;
  };

  const onDragEnd = (result) => {
    const { destination, source, draggableId } = result;
    if (!destination) return;
    if (destination.droppableId === source.droppableId && destination.index === source.index) return;
    const colTitle = columns[destination.droppableId]?.title;
    updateTaskStatus(draggableId, destination.droppableId);
    toast.success(`Moved to ${colTitle}`, { duration: 2000 });
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>Project Board</h1>
          <p style={styles.subtitle}>{filterMyTasks ? 'Showing your assigned tasks' : `Showing all ${tasks.length} tasks`}</p>
        </div>
        <div style={styles.headerActions}>
          <button 
            style={{
              ...styles.filterBtn, 
              backgroundColor: filterMyTasks ? 'var(--primary)' : 'white',
              color: filterMyTasks ? 'white' : 'var(--text-main)',
            }} 
            onClick={() => setFilterMyTasks(!filterMyTasks)}
          >
            {filterMyTasks ? 'Show All Tasks' : 'My Tasks Only'}
          </button>
          {isAdmin && (
            <button style={styles.primaryButton} onClick={() => setTaskModalOpen(true)}>
              <Plus size={18} />
              <span>New Task</span>
            </button>
          )}
        </div>
      </div>

      <DragDropContext onDragEnd={onDragEnd}>
        <div style={styles.board}>
          {Object.values(columns).map((column) => {
            const colTasks = columnTasks(column.id);
            return (
              <div key={column.id} style={styles.column}>
                <div style={styles.columnHeader}>
                  <div style={styles.columnTitleRow}>
                    <div style={{ ...styles.columnDot, backgroundColor: column.color }} />
                    <span style={styles.columnTitle}>{column.title}</span>
                    <span style={styles.columnCount}>{colTasks.length}</span>
                  </div>
                  {isAdmin && (
                    <button
                      style={styles.iconBtn}
                      onClick={() => setTaskModalOpen(true)}
                      title="Add task to this column"
                    >
                      <Plus size={16} />
                    </button>
                  )}
                </div>

                <Droppable droppableId={column.id}>
                  {(provided, snapshot) => (
                    <div
                      {...provided.droppableProps}
                      ref={provided.innerRef}
                      style={{
                        ...styles.taskList,
                        backgroundColor: snapshot.isDraggingOver ? 'rgba(37, 99, 235, 0.03)' : 'transparent',
                        borderColor: snapshot.isDraggingOver ? 'rgba(37, 99, 235, 0.2)' : 'transparent',
                      }}
                    >
                      {colTasks.map((task, index) => (
                        <Draggable key={task.id} draggableId={task.id.toString()} index={index}>
                          {(provided, snapshot) => (
                            <div
                              ref={provided.innerRef}
                              {...provided.draggableProps}
                              {...provided.dragHandleProps}
                              className="card"
                              onClick={() => {
                                setEditTask(task);
                                setTaskModalOpen(true);
                              }}
                              style={{
                                ...styles.taskCard,
                                ...provided.draggableStyle,
                                transform: snapshot.isDragging
                                  ? `${provided.draggableStyle?.transform || ''} rotate(1.5deg)`
                                  : provided.draggableStyle?.transform,
                                opacity: snapshot.isDragging ? 0.92 : 1,
                                boxShadow: snapshot.isDragging ? '0 16px 40px rgba(0,0,0,0.15)' : 'var(--shadow-sm)',
                                cursor: 'pointer',
                              }}
                            >
                              <div style={styles.taskHeader}>
                                <div style={{display: 'flex', gap: '8px', alignItems: 'center'}}>
                                  <div style={{ ...styles.priorityTag, color: task.color, backgroundColor: `${task.color}15` }}>
                                    {task.priority}
                                  </div>
                                  {activeTimers[task.id] && (
                                    <div style={{fontSize: '10px', fontWeight: '700', backgroundColor: '#FEF2F2', color: '#EF4444', padding: '2px 6px', borderRadius: '4px', display: 'flex', alignItems: 'center', gap: '4px', border: '1px solid #FCA5A5'}}>
                                      <span style={{width: '6px', height: '6px', backgroundColor: '#EF4444', borderRadius: '50%', animation: 'pulse 1s infinite'}}></span>
                                      LIVE
                                    </div>
                                  )}
                                </div>
                                {isAdmin && (
                                  <button
                                    style={styles.deleteBtn}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      deleteTask(task.id);
                                    }}
                                    title="Delete task"
                                  >
                                    <Trash2 size={13} />
                                  </button>
                                )}
                              </div>

                              <h4 style={styles.taskTitle}>{task.title}</h4>

                              <div style={styles.taskFooter}>
                                <div style={styles.taskStats}>
                                  <div 
                                    style={{...styles.stat, cursor: 'pointer'}} 
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setEditTask(task);
                                      setDefaultTab('comments');
                                      setTaskModalOpen(true);
                                    }}
                                  >
                                    <MessageSquare size={13} />
                                    <span>{task.comments}</span>
                                  </div>
                                  <div style={styles.stat}><Paperclip size={13} /><span>{task.attachments}</span></div>
                                </div>
                              </div>
                            </div>
                          )}
                        </Draggable>
                      ))}
                      {provided.placeholder}

                      {colTasks.length === 0 && !snapshot.isDraggingOver && isAdmin && (
                        <div style={styles.emptyCol} onClick={() => setTaskModalOpen(true)}>
                          <Plus size={16} color="var(--text-muted)" />
                          <span>Add a task</span>
                        </div>
                      )}
                    </div>
                  )}
                </Droppable>
              </div>
            );
          })}
        </div>
      </DragDropContext>

      <TaskModal 
        isOpen={taskModalOpen} 
        onClose={() => {
          setTaskModalOpen(false);
          setEditTask(null);
          setDefaultTab('details');
        }} 
        editTask={editTask}
        defaultTab={defaultTab}
      />
    </div>
  );
};

const styles = {
  container: { display: 'flex', flexDirection: 'column', gap: 'var(--space-lg)', height: 'calc(100vh - 120px)' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  headerActions: { display: 'flex', gap: '12px', alignItems: 'center' },
  filterBtn: { padding: '8px 16px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)', fontSize: '13px', fontWeight: '600', cursor: 'pointer', transition: 'all 0.2s ease' },
  title: { fontSize: '24px', fontWeight: '700' },
  subtitle: { fontSize: '13px', color: 'var(--text-muted)', marginTop: '2px' },
  primaryButton: { backgroundColor: 'var(--primary)', color: 'white', padding: '8px 16px', borderRadius: 'var(--radius-md)', border: 'none', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: '600', fontSize: '14px', cursor: 'pointer' },
  board: { display: 'flex', gap: 'var(--space-lg)', overflowX: 'auto', paddingBottom: 'var(--space-md)', flex: 1 },
  column: { minWidth: '290px', maxWidth: '290px', display: 'flex', flexDirection: 'column', gap: '12px' },
  columnHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0 4px' },
  columnTitleRow: { display: 'flex', alignItems: 'center', gap: '8px' },
  columnDot: { width: '10px', height: '10px', borderRadius: '50%' },
  columnTitle: { fontSize: '14px', fontWeight: '700', color: 'var(--text-main)' },
  columnCount: { fontSize: '12px', fontWeight: '600', color: 'var(--text-muted)', backgroundColor: 'var(--border-light)', padding: '1px 8px', borderRadius: 'var(--radius-full)' },
  iconBtn: { background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', padding: '4px', borderRadius: '4px', display: 'flex', alignItems: 'center' },
  taskList: { display: 'flex', flexDirection: 'column', gap: '10px', overflowY: 'auto', padding: '4px', borderRadius: 'var(--radius-md)', transition: 'background 0.2s ease', minHeight: '200px', border: '1px dashed transparent' },
  taskCard: { padding: '14px', display: 'flex', flexDirection: 'column', gap: '10px' },
  taskHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  priorityTag: { fontSize: '10px', fontWeight: '700', textTransform: 'uppercase', padding: '2px 8px', borderRadius: '4px', letterSpacing: '0.5px' },
  deleteBtn: { background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', padding: '2px', borderRadius: '4px', display: 'flex', alignItems: 'center', opacity: 0.6, transition: 'opacity 0.15s ease' },
  taskTitle: { fontSize: '14px', fontWeight: '500', lineHeight: '1.45', color: 'var(--text-main)' },
  taskFooter: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  taskStats: { display: 'flex', gap: '10px', color: 'var(--text-muted)' },
  stat: { display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px' },
  taskUsers: { display: 'flex' },
  avatarTiny: { width: '22px', height: '22px', borderRadius: '50%', backgroundColor: 'var(--bg-sidebar)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '10px', fontWeight: '700', border: '2px solid white', position: 'relative' },
  emptyCol: { display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', padding: '20px', border: '1px dashed var(--border)', borderRadius: 'var(--radius-md)', color: 'var(--text-muted)', fontSize: '13px', cursor: 'pointer', transition: 'all 0.2s ease' },
};

export default Kanban;
