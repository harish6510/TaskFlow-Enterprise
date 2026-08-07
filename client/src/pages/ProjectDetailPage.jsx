import React, { useEffect, useState } from 'react';
import { ArrowLeft, Calendar, Plus, UserPlus, Trash2, CheckCircle2, User, Shield } from 'lucide-react';
import { api } from '../api/api';
import { useAuth } from '../context/AuthContext';
import { TaskCard } from '../components/TaskCard';
import { TaskModal } from '../components/TaskModal';

export function ProjectDetailPage({ projectId, onBack }) {
  const { user, isAdmin } = useAuth();
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [allUsers, setAllUsers] = useState([]);
  
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [taskToEdit, setTaskToEdit] = useState(null);
  const [selectedUserToAdd, setSelectedUserToAdd] = useState('');
  const [addingMember, setAddingMember] = useState(false);

  const fetchProjectDetails = async () => {
    try {
      setLoading(true);
      const data = await api.getProject(projectId);
      setProject(data);
      const usersData = await api.getUsers();
      setAllUsers(usersData);
    } catch (err) {
      console.error('Error fetching project detail', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (projectId) {
      fetchProjectDetails();
    }
  }, [projectId]);

  const handleTaskStatusChange = async (taskId, newStatus) => {
    try {
      await api.updateTaskStatus(taskId, newStatus);
      fetchProjectDetails();
    } catch (err) {
      console.error('Failed task status update', err);
    }
  };

  const handleAddMember = async () => {
    if (!selectedUserToAdd) return;
    setAddingMember(true);
    try {
      await api.addProjectMember(projectId, selectedUserToAdd);
      setSelectedUserToAdd('');
      fetchProjectDetails();
    } catch (err) {
      alert(err.message || 'Failed to add project member');
    } finally {
      setAddingMember(false);
    }
  };

  const handleRemoveMember = async (userId) => {
    if (window.confirm('Remove this member from the project?')) {
      try {
        await api.removeProjectMember(projectId, userId);
        fetchProjectDetails();
      } catch (err) {
        alert(err.message || 'Failed to remove member');
      }
    }
  };

  const handleDeleteTask = async (taskId) => {
    if (window.confirm('Delete this task?')) {
      try {
        await api.deleteTask(taskId);
        fetchProjectDetails();
      } catch (err) {
        alert(err.message || 'Failed to delete task');
      }
    }
  };

  if (loading) {
    return <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-muted)' }}>Loading project detail...</div>;
  }

  if (!project) {
    return (
      <div className="glass-card" style={{ padding: '3rem', textAlign: 'center' }}>
        <h3>Project not found</h3>
        <button onClick={onBack} className="btn btn-secondary" style={{ marginTop: '1rem' }}>
          <ArrowLeft size={16} /> Back to Projects
        </button>
      </div>
    );
  }

  const isOwnerOrAdmin = isAdmin || project.ownerId === user?.id;

  // Filter users not already in project members
  const availableUsersToInvite = allUsers.filter(u =>
    u.id !== project.ownerId && !project.members?.some(m => m.userId === u.id)
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
      {/* Back Link */}
      <div>
        <button onClick={onBack} className="btn btn-secondary btn-sm">
          <ArrowLeft size={16} /> Back to Projects
        </button>
      </div>

      {/* Main Project Header Banner */}
      <div className="glass-card" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
              <h1 style={{ fontSize: '1.75rem', fontWeight: 800 }}>{project.name}</h1>
              <span className={`badge badge-${project.status.toLowerCase()}`}>
                {project.status.replace('_', ' ')}
              </span>
            </div>
            <p style={{ color: 'var(--text-muted)', maxWdith: '700px', fontSize: '0.95rem' }}>
              {project.description || 'No description provided.'}
            </p>
          </div>

          <button onClick={() => { setTaskToEdit(null); setIsTaskModalOpen(true); }} className="btn btn-primary">
            <Plus size={16} /> Add Task to Project
          </button>
        </div>

        {/* Progress & Meta Info */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.25rem', paddingTop: '1rem', borderTop: '1px solid var(--border-color)' }}>
          <div>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-subtle)', fontWeight: 600 }}>PROJECT OWNER</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.25rem' }}>
              <img src={project.owner?.avatarUrl} alt={project.owner?.name} className="avatar avatar-sm" />
              <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>{project.owner?.name}</span>
            </div>
          </div>

          <div>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-subtle)', fontWeight: 600 }}>DUE DATE</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.25rem', fontSize: '0.9rem', color: 'var(--text-main)', fontWeight: 600 }}>
              <Calendar size={16} />
              <span>{project.dueDate ? new Date(project.dueDate).toLocaleDateString() : 'No Deadline'}</span>
            </div>
          </div>

          <div>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-subtle)', fontWeight: 600 }}>PROGRESS</span>
            <div style={{ fontSize: '0.9rem', fontWeight: 700, color: '#34d399', marginTop: '0.25rem' }}>
              {project.completedTasks} / {project.totalTasks} Tasks ({project.progressPercent}%)
            </div>
            <div className="progress-bar-bg" style={{ marginTop: '0.25rem' }}>
              <div className="progress-bar-fill" style={{ width: `${project.progressPercent}%` }} />
            </div>
          </div>
        </div>
      </div>

      {/* Project Team Members Bar */}
      <div className="glass-card" style={{ padding: '1.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem', flexWrap: 'wrap', gap: '1rem' }}>
          <h3 style={{ fontSize: '1.05rem', fontWeight: 700 }}>Project Team ({project.members?.length + 1} Members)</h3>

          {/* Add member select dropdown for Admin/Owner */}
          {isOwnerOrAdmin && availableUsersToInvite.length > 0 && (
            <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
              <select
                className="select"
                style={{ width: '220px', height: '36px', fontSize: '0.85rem' }}
                value={selectedUserToAdd}
                onChange={(e) => setSelectedUserToAdd(e.target.value)}
              >
                <option value="">+ Add Team Member...</option>
                {availableUsersToInvite.map(u => (
                  <option key={u.id} value={u.id}>{u.name} ({u.role})</option>
                ))}
              </select>
              <button onClick={handleAddMember} disabled={!selectedUserToAdd || addingMember} className="btn btn-secondary btn-sm">
                <UserPlus size={14} /> Add
              </button>
            </div>
          )}
        </div>

        {/* Member Pills Grid */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
          {/* Owner Pill */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            padding: '0.5rem 0.85rem',
            background: 'var(--bg-input)',
            border: '1px solid #6366f1',
            borderRadius: 'var(--radius-full)'
          }}>
            <img src={project.owner?.avatarUrl} alt={project.owner?.name} className="avatar avatar-sm" />
            <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>{project.owner?.name}</span>
            <span className="badge role-badge-admin" style={{ fontSize: '0.6rem' }}>OWNER</span>
          </div>

          {/* Assigned Members */}
          {project.members?.map(m => (
            <div key={m.id} style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              padding: '0.4rem 0.85rem',
              background: 'var(--bg-input)',
              border: '1px solid var(--border-color)',
              borderRadius: 'var(--radius-full)'
            }}>
              <img src={m.user?.avatarUrl} alt={m.user?.name} className="avatar avatar-sm" />
              <span style={{ fontSize: '0.85rem' }}>{m.user?.name}</span>
              {isOwnerOrAdmin && (
                <button
                  onClick={() => handleRemoveMember(m.userId)}
                  style={{ background: 'none', border: 'none', color: '#f87171', cursor: 'pointer', marginLeft: '4px', display: 'flex' }}
                  title="Remove Member"
                >
                  <Trash2 size={12} />
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Project Tasks Header & Grid */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <h3 style={{ fontSize: '1.25rem', fontWeight: 700 }}>Project Tasks ({project.tasks?.length})</h3>

        {project.tasks?.length === 0 ? (
          <div className="glass-card" style={{ padding: '3rem', textAlign: 'center' }}>
            <p style={{ color: 'var(--text-muted)', marginBottom: '1rem' }}>No tasks created for this project yet.</p>
            <button onClick={() => { setTaskToEdit(null); setIsTaskModalOpen(true); }} className="btn btn-primary">
              <Plus size={16} /> Create First Task
            </button>
          </div>
        ) : (
          <div className="grid-3">
            {project.tasks?.map(task => (
              <TaskCard
                key={task.id}
                task={{ ...task, project: { name: project.name } }}
                onStatusChange={handleTaskStatusChange}
                onEdit={(t) => { setTaskToEdit(t); setIsTaskModalOpen(true); }}
                onDelete={handleDeleteTask}
              />
            ))}
          </div>
        )}
      </div>

      {/* Task Modal */}
      <TaskModal
        isOpen={isTaskModalOpen}
        onClose={() => setIsTaskModalOpen(false)}
        onTaskSaved={fetchProjectDetails}
        taskToEdit={taskToEdit}
        defaultProjectId={projectId}
      />
    </div>
  );
}
