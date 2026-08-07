import React, { useState, useEffect } from 'react';
import { Modal } from './Modal';
import { api } from '../api/api';

export function ProjectModal({ isOpen, onClose, onProjectSaved, projectToEdit = null }) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [status, setStatus] = useState('IN_PROGRESS');
  const [selectedMembers, setSelectedMembers] = useState([]);
  const [allUsers, setAllUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      // Fetch system users to invite to project
      api.getUsers()
        .then(users => setAllUsers(users))
        .catch(err => console.error('Failed to fetch users', err));

      if (projectToEdit) {
        setName(projectToEdit.name || '');
        setDescription(projectToEdit.description || '');
        setDueDate(projectToEdit.dueDate ? projectToEdit.dueDate.split('T')[0] : '');
        setStatus(projectToEdit.status || 'IN_PROGRESS');
        setSelectedMembers(projectToEdit.members?.map(m => m.userId) || []);
      } else {
        setName('');
        setDescription('');
        setDueDate('');
        setStatus('IN_PROGRESS');
        setSelectedMembers([]);
      }
      setError('');
    }
  }, [isOpen, projectToEdit]);

  const toggleMemberSelection = (userId) => {
    if (selectedMembers.includes(userId)) {
      setSelectedMembers(selectedMembers.filter(id => id !== userId));
    } else {
      setSelectedMembers([...selectedMembers, userId]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Project name is required');
      return;
    }

    setLoading(true);
    setError('');

    try {
      if (projectToEdit) {
        await api.updateProject(projectToEdit.id, {
          name,
          description,
          dueDate,
          status
        });
      } else {
        await api.createProject({
          name,
          description,
          dueDate,
          status,
          memberIds: selectedMembers
        });
      }
      onProjectSaved();
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to save project');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={projectToEdit ? 'Edit Project Details' : 'Create New Project'}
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
          <label className="form-label">Project Name *</label>
          <input
            type="text"
            className="input"
            placeholder="e.g. Cloud Platform Migration"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </div>

        <div className="form-group">
          <label className="form-label">Description</label>
          <textarea
            className="textarea"
            placeholder="Brief overview of project goals, scope, and deliverables..."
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
              <option value="PLANNING">PLANNING</option>
              <option value="IN_PROGRESS">IN_PROGRESS</option>
              <option value="ON_HOLD">ON_HOLD</option>
              <option value="COMPLETED">COMPLETED</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Target Due Date</label>
            <input
              type="date"
              className="input"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
            />
          </div>
        </div>

        {!projectToEdit && (
          <div className="form-group">
            <label className="form-label">Assign Team Members</label>
            <div style={{
              maxHeight: '140px',
              overflowY: 'auto',
              border: '1px solid var(--border-color)',
              borderRadius: 'var(--radius-sm)',
              padding: '0.5rem',
              background: 'var(--bg-input)'
            }}>
              {allUsers.length === 0 ? (
                <div style={{ fontSize: '0.8rem', color: 'var(--text-subtle)', padding: '0.5rem' }}>No other team members found.</div>
              ) : (
                allUsers.map(user => (
                  <label key={user.id} style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.75rem',
                    padding: '0.4rem 0.5rem',
                    borderRadius: '4px',
                    cursor: 'pointer',
                    fontSize: '0.85rem'
                  }}>
                    <input
                      type="checkbox"
                      checked={selectedMembers.includes(user.id)}
                      onChange={() => toggleMemberSelection(user.id)}
                    />
                    <img src={user.avatarUrl} alt={user.name} className="avatar avatar-sm" />
                    <span>{user.name}</span>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-subtle)', marginLeft: 'auto' }}>{user.role}</span>
                  </label>
                ))
              )}
            </div>
          </div>
        )}

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1.5rem' }}>
          <button type="button" onClick={onClose} className="btn btn-secondary">
            Cancel
          </button>
          <button type="submit" disabled={loading} className="btn btn-primary">
            {loading ? 'Saving...' : projectToEdit ? 'Update Project' : 'Create Project'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
