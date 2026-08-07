import React from 'react';
import { Clock, CheckCircle2, AlertTriangle, Edit3, Trash2, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export function TaskCard({ task, onStatusChange, onEdit, onDelete }) {
  const { user, isAdmin } = useAuth();

  const isOverdue = task.dueDate && task.status !== 'DONE' && new Date(task.dueDate) < new Date();
  const canDelete = isAdmin || task.creatorId === user?.id;

  const formatDate = (dateString) => {
    if (!dateString) return null;
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  const statusOptions = ['TODO', 'IN_PROGRESS', 'IN_REVIEW', 'DONE'];

  return (
    <div className="glass-card card-interactive" style={{
      padding: '1.25rem',
      display: 'flex',
      flexDirection: 'column',
      gap: '0.85rem',
      position: 'relative',
      borderLeft: isOverdue ? '4px solid #ef4444' : task.status === 'DONE' ? '4px solid #10b981' : '1px solid var(--border-color)'
    }}>
      {/* Card Header: Project tag & Priority badge */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem' }}>
        <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-subtle)', background: 'rgba(255, 255, 255, 0.05)', padding: '2px 8px', borderRadius: '4px' }}>
          {task.project?.name || 'Project'}
        </span>
        <span className={`badge priority-${task.priority.toLowerCase()}`}>
          {task.priority}
        </span>
      </div>

      {/* Title */}
      <h4 style={{
        fontSize: '0.95rem',
        fontWeight: 600,
        color: task.status === 'DONE' ? 'var(--text-muted)' : 'var(--text-main)',
        textDecoration: task.status === 'DONE' ? 'line-through' : 'none'
      }}>
        {task.title}
      </h4>

      {/* Description Snippet */}
      {task.description && (
        <p style={{
          fontSize: '0.825rem',
          color: 'var(--text-muted)',
          display: '-webkit-box',
          WebkitLineClamp: 2,
          WebkitBoxOrient: 'vertical',
          overflow: 'hidden',
          lineHeight: 1.4
        }}>
          {task.description}
        </p>
      )}

      {/* Footer Meta Row: Due date, Assignee & Actions */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingTop: '0.5rem',
        borderTop: '1px solid rgba(255, 255, 255, 0.05)',
        marginTop: 'auto'
      }}>
        {/* Due Date Indicator */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.75rem', color: isOverdue ? '#ef4444' : 'var(--text-subtle)' }}>
          {isOverdue ? <AlertTriangle size={14} /> : <Clock size={14} />}
          <span>{formatDate(task.dueDate) || 'No date'}</span>
          {isOverdue && <span style={{ fontWeight: 700, fontSize: '0.7rem' }}>OVERDUE</span>}
        </div>

        {/* Status Dropdown Pill */}
        <select
          value={task.status}
          onChange={(e) => onStatusChange && onStatusChange(task.id, e.target.value)}
          className={`badge badge-${task.status.toLowerCase()}`}
          style={{ cursor: 'pointer', border: 'none', outline: 'none', background: 'transparent' }}
        >
          {statusOptions.map(st => (
            <option key={st} value={st} style={{ background: 'var(--bg-surface)', color: 'var(--text-main)' }}>
              {st.replace('_', ' ')}
            </option>
          ))}
        </select>

        {/* Assignee & Action Buttons */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          {task.assignee ? (
            <img
              src={task.assignee.avatarUrl}
              alt={task.assignee.name}
              title={`Assigned to ${task.assignee.name}`}
              className="avatar avatar-sm"
            />
          ) : (
            <div className="avatar avatar-sm" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(255,255,255,0.05)' }} title="Unassigned">
              <User size={12} style={{ color: 'var(--text-subtle)' }} />
            </div>
          )}

          {onEdit && (
            <button onClick={() => onEdit(task)} className="btn-icon" style={{ width: '26px', height: '26px', padding: 0 }} title="Edit Task">
              <Edit3 size={12} />
            </button>
          )}

          {canDelete && onDelete && (
            <button onClick={() => onDelete(task.id)} className="btn-icon" style={{ width: '26px', height: '26px', padding: 0, color: '#f87171' }} title="Delete Task">
              <Trash2 size={12} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
