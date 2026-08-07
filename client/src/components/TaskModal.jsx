import React, { useState, useEffect } from 'react';
import { Modal } from './Modal';
import { api } from '../api/api';

export function TaskModal({ isOpen, onClose, onTaskSaved, taskToEdit = null, defaultProjectId = null }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [projectId, setProjectId] = useState('');
  const [assigneeId, setAssigneeId] = useState('');
  const [status, setStatus] = useState('TODO');
  const [priority, setPriority] = useState('MEDIUM');
  const [dueDate, setDueDate] = useState('');
  
  const [projects, setProjects] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      // Fetch projects and users for dropdown selects
      Promise.all([api.getProjects(), api.getUsers()])
        .then(([projectsRes, usersRes]) => {
          setProjects(projectsRes);
          setUsers(usersRes);
          
          if (!taskToEdit && defaultProjectId) {
            setProjectId(defaultProjectId);
          } else if (!taskToEdit && projectsRes.length > 0) {
            setProjectId(projectsRes[0].id);
          }
        })
        .catch(err => console.error('Failed loading select options', err));

      if (taskToEdit) {
        setTitle(taskToEdit.title || '');
        setDescription(taskToEdit.description || '');
        setProjectId(taskToEdit.projectId || defaultProjectId || '');
        setAssigneeId(taskToEdit.assigneeId || '');
        setStatus(taskToEdit.status || 'TODO');
        setPriority(taskToEdit.priority || 'MEDIUM');
        setDueDate(taskToEdit.dueDate ? taskToEdit.dueDate.split('T')[0] : '');
      } else {
        setTitle('');
        setDescription('');
        setAssigneeId('');
        setStatus('TODO');
        setPriority('MEDIUM');
        setDueDate('');
      }
      setError('');
    }
  }, [isOpen, taskToEdit, defaultProjectId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || !projectId) {
      setError('Task title and target project are required.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      if (taskToEdit) {
        await api.updateTask(taskToEdit.id, {
          title,
          description,
          status,
          priority,
          assigneeId: assigneeId || null,
          dueDate: dueDate || null
        });
      } else {
        await api.createTask({
          title,
          description,
          projectId,
          assigneeId: assigneeId || null,
          status,
          priority,
          dueDate: dueDate || null
        });
      }
      onTaskSaved();
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to save task');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={taskToEdit ? 'Edit Task' : 'Create New Task'}
    >
      {error && (
        <div style={{
          padding: '0.75rem',
          borderRadius: 'var(--radius-sm)',
          background: 'rgba(239, 68, 68, 0.15)',
          color: '#f87171',
          fontSize: '0.85rem',
          marginBottom: '1rem'
        }}>
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label className="form-label">Task Title *</label>
          <input
            type="text"
            className="input"
            placeholder="e.g. Implement OAuth2 Refresh Token Strategy"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
        </div>

        <div className="form-group">
          <label className="form-label">Project *</label>
          <select
            className="select"
            value={projectId}
            onChange={(e) => setProjectId(e.target.value)}
            disabled={!!taskToEdit}
            required
          >
            <option value="" disabled>Select target project...</option>
            {projects.map(p => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label className="form-label">Description</label>
          <textarea
            className="textarea"
            placeholder="Detailed description, requirements, or steps to reproduce..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          <div className="form-group">
            <label className="form-label">Status</label>
            <select
              className="select"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              <option value="TODO">TODO</option>
              <option value="IN_PROGRESS">IN_PROGRESS</option>
              <option value="IN_REVIEW">IN_REVIEW</option>
              <option value="DONE">DONE</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Priority</label>
            <select
              className="select"
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
            >
              <option value="LOW">LOW</option>
              <option value="MEDIUM">MEDIUM</option>
              <option value="HIGH">HIGH</option>
              <option value="URGENT">URGENT</option>
            </select>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          <div className="form-group">
            <label className="form-label">Assignee</label>
            <select
              className="select"
              value={assigneeId}
              onChange={(e) => setAssigneeId(e.target.value)}
            >
              <option value="">Unassigned</option>
              {users.map(u => (
                <option key={u.id} value={u.id}>{u.name} ({u.role})</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Due Date</label>
            <input
              type="date"
              className="input"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
            />
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1.5rem' }}>
          <button type="button" onClick={onClose} className="btn btn-secondary">
            Cancel
          </button>
          <button type="submit" disabled={loading} className="btn btn-primary">
            {loading ? 'Saving...' : taskToEdit ? 'Update Task' : 'Create Task'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
