import React, { useEffect, useState } from 'react';
import { Plus, Calendar, CheckCircle2, User, Trash2, Edit3, ArrowRight, Shield } from 'lucide-react';
import { api } from '../api/api';
import { useAuth } from '../context/AuthContext';
import { ProjectModal } from '../components/ProjectModal';

export function ProjectsPage({ onViewProjectDetail, searchQuery = '' }) {
  const { user, isAdmin } = useAuth();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [projectToEdit, setProjectToEdit] = useState(null);

  const fetchProjects = async () => {
    try {
      setLoading(true);
      const data = await api.getProjects();
      setProjects(data);
    } catch (err) {
      console.error('Failed to load projects', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  const handleEditClick = (project) => {
    setProjectToEdit(project);
    setIsModalOpen(true);
  };

  const handleCreateClick = () => {
    setProjectToEdit(null);
    setIsModalOpen(true);
  };

  const handleDeleteClick = async (projectId) => {
    if (window.confirm('Are you sure you want to delete this project and all its tasks?')) {
      try {
        await api.deleteProject(projectId);
        fetchProjects();
      } catch (err) {
        alert(err.message || 'Failed to delete project');
      }
    }
  };

  const filteredProjects = projects.filter(p => {
    const q = searchQuery.toLowerCase();
    return p.name.toLowerCase().includes(q) || (p.description && p.description.toLowerCase().includes(q));
  });

  const getStatusBadge = (status) => {
    switch (status) {
      case 'COMPLETED': return <span className="badge badge-done">COMPLETED</span>;
      case 'IN_PROGRESS': return <span className="badge badge-in_progress">IN PROGRESS</span>;
      case 'PLANNING': return <span className="badge badge-todo">PLANNING</span>;
      case 'ON_HOLD': return <span className="badge priority-urgent">ON HOLD</span>;
      default: return <span className="badge badge-todo">{status}</span>;
    }
  };

  if (loading) {
    return <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-muted)' }}>Loading projects...</div>;
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {/* Header Bar */}
      <div className="page-header">
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 800 }}>Workspace Projects</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
            Manage client deliverables, team assignments, and tracking timelines.
          </p>
        </div>

        <button onClick={handleCreateClick} className="btn btn-primary">
          <Plus size={16} /> Create Project
        </button>
      </div>

      {/* Projects Grid */}
      {filteredProjects.length === 0 ? (
        <div className="glass-card" style={{ padding: '3rem', textAlign: 'center' }}>
          <p style={{ color: 'var(--text-muted)', marginBottom: '1rem' }}>No projects found matching your criteria.</p>
          <button onClick={handleCreateClick} className="btn btn-secondary">
            <Plus size={16} /> Create New Project
          </button>
        </div>
      ) : (
        <div className="grid-3">
          {filteredProjects.map(project => {
            const canManage = isAdmin || project.ownerId === user?.id;

            return (
              <div key={project.id} className="glass-card card-interactive" style={{
                padding: '1.5rem',
                display: 'flex',
                flexDirection: 'column',
                gap: '1rem',
                cursor: 'pointer'
              }} onClick={() => onViewProjectDetail(project.id)}>
                {/* Header: Name & Status */}
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '0.5rem' }}>
                  <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-main)' }}>
                    {project.name}
                  </h3>
                  {getStatusBadge(project.status)}
                </div>

                {/* Description */}
                {project.description && (
                  <p style={{
                    fontSize: '0.85rem',
                    color: 'var(--text-muted)',
                    display: '-webkit-box',
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden',
                    lineHeight: 1.4
                  }}>
                    {project.description}
                  </p>
                )}

                {/* Progress Bar */}
                <div style={{ marginTop: '0.5rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', fontWeight: 600, marginBottom: '0.35rem' }}>
                    <span style={{ color: 'var(--text-muted)' }}>Progress</span>
                    <span style={{ color: '#34d399' }}>{project.completedTasks} / {project.totalTasks} Tasks ({project.progressPercent}%)</span>
                  </div>
                  <div className="progress-bar-bg">
                    <div className="progress-bar-fill" style={{ width: `${project.progressPercent}%` }} />
                  </div>
                </div>

                {/* Footer Info: Due Date, Team Members & Actions */}
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  paddingTop: '0.85rem',
                  borderTop: '1px solid var(--border-color)',
                  marginTop: 'auto'
                }}>
                  {/* Due Date */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.75rem', color: 'var(--text-subtle)' }}>
                    <Calendar size={14} />
                    <span>{project.dueDate ? new Date(project.dueDate).toLocaleDateString() : 'No Deadline'}</span>
                  </div>

                  {/* Member Avatars */}
                  <div className="avatar-group" onClick={(e) => e.stopPropagation()}>
                    <img
                      src={project.owner?.avatarUrl}
                      alt={project.owner?.name}
                      title={`Owner: ${project.owner?.name}`}
                      className="avatar avatar-sm"
                      style={{ borderColor: '#6366f1' }}
                    />
                    {project.members?.slice(0, 3).map(m => (
                      <img
                        key={m.id}
                        src={m.user?.avatarUrl}
                        alt={m.user?.name}
                        title={m.user?.name}
                        className="avatar avatar-sm"
                      />
                    ))}
                    {project.members?.length > 3 && (
                      <div className="avatar avatar-sm" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-surface)', fontSize: '0.65rem', fontWeight: 700 }}>
                        +{project.members.length - 3}
                      </div>
                    )}
                  </div>

                  {/* Actions */}
                  <div style={{ display: 'flex', gap: '0.35rem' }} onClick={(e) => e.stopPropagation()}>
                    {canManage && (
                      <>
                        <button onClick={() => handleEditClick(project)} className="btn-icon" style={{ width: '28px', height: '28px', padding: 0 }} title="Edit Project">
                          <Edit3 size={13} />
                        </button>
                        <button onClick={() => handleDeleteClick(project.id)} className="btn-icon" style={{ width: '28px', height: '28px', padding: 0, color: '#f87171' }} title="Delete Project">
                          <Trash2 size={13} />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create / Edit Project Modal */}
      <ProjectModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onProjectSaved={fetchProjects}
        projectToEdit={projectToEdit}
      />
    </div>
  );
}
