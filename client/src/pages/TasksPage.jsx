import React, { useEffect, useState } from 'react';
import { Plus, Filter, Search, CheckSquare, LayoutGrid, ListFilter, User, Clock, AlertTriangle } from 'lucide-react';
import { api } from '../api/api';
import { useAuth } from '../context/AuthContext';
import { TaskCard } from '../components/TaskCard';
import { TaskModal } from '../components/TaskModal';

export function TasksPage({ searchQuery = '' }) {
  const { user, isAdmin } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [selectedProject, setSelectedProject] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');
  const [selectedPriority, setSelectedPriority] = useState('');
  const [selectedAssignee, setSelectedAssignee] = useState('');
  const [myTasksOnly, setMyTasksOnly] = useState(false);
  const [viewMode, setViewMode] = useState('kanban'); // 'kanban' or 'list'

  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [taskToEdit, setTaskToEdit] = useState(null);

  const loadData = async () => {
    try {
      setLoading(true);
      const params = {};
      if (selectedProject) params.projectId = selectedProject;
      if (selectedStatus) params.status = selectedStatus;
      if (selectedPriority) params.priority = selectedPriority;
      if (selectedAssignee) params.assigneeId = selectedAssignee;
      if (myTasksOnly) params.myTasksOnly = 'true';
      if (searchQuery) params.search = searchQuery;

      const [tasksRes, projectsRes, usersRes] = await Promise.all([
        api.getTasks(params),
        api.getProjects(),
        api.getUsers()
      ]);

      setTasks(tasksRes);
      setProjects(projectsRes);
      setUsers(usersRes);
    } catch (err) {
      console.error('Error fetching tasks', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [selectedProject, selectedStatus, selectedPriority, selectedAssignee, myTasksOnly, searchQuery]);

  const handleStatusChange = async (taskId, newStatus) => {
    try {
      await api.updateTaskStatus(taskId, newStatus);
      loadData();
    } catch (err) {
      console.error('Failed to change status', err);
    }
  };

  const handleDeleteTask = async (taskId) => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      try {
        await api.deleteTask(taskId);
        loadData();
      } catch (err) {
        alert(err.message || 'Failed to delete task');
      }
    }
  };

  const statusColumns = [
    { key: 'TODO', label: 'TODO', badge: 'badge-todo', border: '#64748b' },
    { key: 'IN_PROGRESS', label: 'IN PROGRESS', badge: 'badge-in_progress', border: '#3b82f6' },
    { key: 'IN_REVIEW', label: 'IN REVIEW', badge: 'badge-in_review', border: '#8b5cf6' },
    { key: 'DONE', label: 'DONE', badge: 'badge-done', border: '#10b981' }
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {/* Header */}
      <div className="page-header">
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 800 }}>Tasks & Backlog</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
            Filter, organize, and assign work items across workspace projects.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
          {/* Kanban / List Toggle */}
          <div style={{ display: 'flex', background: 'var(--bg-card)', padding: '2px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)' }}>
            <button
              onClick={() => setViewMode('kanban')}
              className="btn btn-sm"
              style={{
                background: viewMode === 'kanban' ? 'var(--primary)' : 'transparent',
                color: viewMode === 'kanban' ? '#fff' : 'var(--text-muted)',
                padding: '4px 10px'
              }}
            >
              <LayoutGrid size={14} /> Kanban
            </button>
            <button
              onClick={() => setViewMode('list')}
              className="btn btn-sm"
              style={{
                background: viewMode === 'list' ? 'var(--primary)' : 'transparent',
                color: viewMode === 'list' ? '#fff' : 'var(--text-muted)',
                padding: '4px 10px'
              }}
            >
              <ListFilter size={14} /> List
            </button>
          </div>

          <button onClick={() => { setTaskToEdit(null); setIsTaskModalOpen(true); }} className="btn btn-primary">
            <Plus size={16} /> Create Task
          </button>
        </div>
      </div>

      {/* Filter Control Toolbar */}
      <div className="glass-card" style={{ padding: '1rem', display: 'flex', gap: '0.75rem', flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-muted)', marginRight: '0.5rem' }}>
          <Filter size={16} /> Filters:
        </div>

        {/* Project Filter */}
        <select className="select" style={{ width: '180px', height: '36px', fontSize: '0.85rem' }} value={selectedProject} onChange={e => setSelectedProject(e.target.value)}>
          <option value="">All Projects</option>
          {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
        </select>

        {/* Status Filter */}
        <select className="select" style={{ width: '150px', height: '36px', fontSize: '0.85rem' }} value={selectedStatus} onChange={e => setSelectedStatus(e.target.value)}>
          <option value="">All Statuses</option>
          <option value="TODO">TODO</option>
          <option value="IN_PROGRESS">IN PROGRESS</option>
          <option value="IN_REVIEW">IN REVIEW</option>
          <option value="DONE">DONE</option>
        </select>

        {/* Priority Filter */}
        <select className="select" style={{ width: '150px', height: '36px', fontSize: '0.85rem' }} value={selectedPriority} onChange={e => setSelectedPriority(e.target.value)}>
          <option value="">All Priorities</option>
          <option value="LOW">LOW</option>
          <option value="MEDIUM">MEDIUM</option>
          <option value="HIGH">HIGH</option>
          <option value="URGENT">URGENT</option>
        </select>

        {/* Assignee Filter */}
        <select className="select" style={{ width: '160px', height: '36px', fontSize: '0.85rem' }} value={selectedAssignee} onChange={e => setSelectedAssignee(e.target.value)}>
          <option value="">All Assignees</option>
          {users.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
        </select>

        {/* My Tasks Toggle */}
        <button
          onClick={() => setMyTasksOnly(!myTasksOnly)}
          className={`btn btn-sm ${myTasksOnly ? 'btn-primary' : 'btn-secondary'}`}
          style={{ marginLeft: 'auto', height: '36px' }}
        >
          <User size={14} /> My Tasks Only
        </button>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-muted)' }}>Loading tasks...</div>
      ) : viewMode === 'kanban' ? (
        /* KANBAN BOARD VIEW */
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.25rem', alignItems: 'flex-start' }}>
          {statusColumns.map(col => {
            const colTasks = tasks.filter(t => t.status === col.key);
            return (
              <div key={col.key} className="glass-card" style={{ padding: '1rem', minHeight: '500px', display: 'flex', flexDirection: 'column', gap: '1rem', background: 'rgba(15, 23, 42, 0.4)' }}>
                {/* Column Header */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingBottom: '0.75rem', borderBottom: `2px solid ${col.border}` }}>
                  <span className={`badge ${col.badge}`}>{col.label}</span>
                  <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)' }}>{colTasks.length}</span>
                </div>

                {/* Column Tasks */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', flex: 1 }}>
                  {colTasks.length === 0 ? (
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-subtle)', textAlign: 'center', padding: '2rem 0', border: '1px dashed var(--border-color)', borderRadius: 'var(--radius-sm)' }}>
                      No tasks in {col.label.toLowerCase()}
                    </div>
                  ) : (
                    colTasks.map(task => (
                      <TaskCard
                        key={task.id}
                        task={task}
                        onStatusChange={handleStatusChange}
                        onEdit={(t) => { setTaskToEdit(t); setIsTaskModalOpen(true); }}
                        onDelete={handleDeleteTask}
                      />
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* LIST VIEW */
        <div className="glass-card" style={{ padding: '1rem' }}>
          {tasks.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '3rem 0', color: 'var(--text-muted)' }}>No tasks match your filter criteria.</div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {tasks.map(task => (
                <div key={task.id} style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '0.85rem 1.25rem',
                  background: 'var(--bg-input)',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--border-color)',
                  gap: '1rem',
                  flexWrap: 'wrap'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flex: 1, minWidth: '240px' }}>
                    <select
                      value={task.status}
                      onChange={(e) => handleStatusChange(task.id, e.target.value)}
                      className={`badge badge-${task.status.toLowerCase()}`}
                      style={{ cursor: 'pointer', outline: 'none' }}
                    >
                      <option value="TODO">TODO</option>
                      <option value="IN_PROGRESS">IN PROGRESS</option>
                      <option value="IN_REVIEW">IN REVIEW</option>
                      <option value="DONE">DONE</option>
                    </select>

                    <div>
                      <div style={{ fontWeight: 600, fontSize: '0.9rem', color: task.status === 'DONE' ? 'var(--text-muted)' : 'var(--text-main)', textDecoration: task.status === 'DONE' ? 'line-through' : 'none' }}>
                        {task.title}
                      </div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-subtle)' }}>
                        {task.project?.name}
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <span className={`badge priority-${task.priority.toLowerCase()}`}>
                      {task.priority}
                    </span>

                    {task.assignee ? (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                        <img src={task.assignee.avatarUrl} alt={task.assignee.name} className="avatar avatar-sm" />
                        <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{task.assignee.name}</span>
                      </div>
                    ) : (
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-subtle)' }}>Unassigned</span>
                    )}

                    <div style={{ display: 'flex', gap: '0.35rem' }}>
                      <button onClick={() => { setTaskToEdit(task); setIsTaskModalOpen(true); }} className="btn-icon" style={{ width: '28px', height: '28px', padding: 0 }}>
                        <Search size={13} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Task Modal */}
      <TaskModal
        isOpen={isTaskModalOpen}
        onClose={() => setIsTaskModalOpen(false)}
        onTaskSaved={loadData}
        taskToEdit={taskToEdit}
      />
    </div>
  );
}
