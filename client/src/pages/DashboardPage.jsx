import React, { useEffect, useState } from 'react';
import { LayoutDashboard, FolderKanban, CheckCircle2, Clock, AlertTriangle, ArrowUpRight, TrendingUp, Plus, Shield } from 'lucide-react';
import { api } from '../api/api';
import { useAuth } from '../context/AuthContext';
import { TaskCard } from '../components/TaskCard';

export function DashboardPage({ onNewTaskClick, onNewProjectClick, onViewProjectDetail }) {
  const { user, isAdmin } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const data = await api.getDashboardStats();
      setStats(data);
    } catch (err) {
      console.error('Failed to load dashboard stats', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  const handleTaskStatusChange = async (taskId, newStatus) => {
    try {
      await api.updateTaskStatus(taskId, newStatus);
      fetchStats();
    } catch (err) {
      console.error('Failed updating task status', err);
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem', color: 'var(--text-muted)' }}>
        Loading dashboard metrics...
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      {/* Welcome Banner */}
      <div className="glass-card" style={{
        padding: '2rem',
        background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.15) 0%, rgba(139, 92, 246, 0.15) 100%)',
        border: '1px solid rgba(99, 102, 241, 0.2)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '1rem'
      }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.4rem' }}>
            <h1 style={{ fontSize: '1.75rem', fontWeight: 800 }}>
              Welcome back, <span className="text-gradient">{user?.name}</span>!
            </h1>
            <span className={`badge ${isAdmin ? 'role-badge-admin' : 'role-badge-member'}`}>
              {user?.role}
            </span>
          </div>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>
            Here is your workspace overview. You have {stats?.overdueTasks || 0} overdue tasks requiring attention.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button onClick={onNewProjectClick} className="btn btn-secondary">
            <Plus size={16} /> New Project
          </button>
          <button onClick={onNewTaskClick} className="btn btn-primary">
            <Plus size={16} /> New Task
          </button>
        </div>
      </div>

      {/* 4 Primary Key Performance Metric Cards */}
      <div className="grid-4">
        {/* Total Projects */}
        <div className="glass-card" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-muted)' }}>Total Projects</span>
            <div style={{ padding: '0.5rem', borderRadius: 'var(--radius-sm)', background: 'rgba(99, 102, 241, 0.15)', color: '#818cf8' }}>
              <FolderKanban size={20} />
            </div>
          </div>
          <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--text-main)' }}>
            {stats?.totalProjects || 0}
          </div>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-subtle)' }}>Active workspace projects</span>
        </div>

        {/* Total Tasks */}
        <div className="glass-card" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-muted)' }}>Total Tasks</span>
            <div style={{ padding: '0.5rem', borderRadius: 'var(--radius-sm)', background: 'rgba(6, 182, 212, 0.15)', color: '#22d3ee' }}>
              <CheckCircle2 size={20} />
            </div>
          </div>
          <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--text-main)' }}>
            {stats?.totalTasks || 0}
          </div>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-subtle)' }}>
            {stats?.myAssignedTasksCount || 0} assigned to you
          </span>
        </div>

        {/* Completion Rate */}
        <div className="glass-card" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-muted)' }}>Completion Rate</span>
            <div style={{ padding: '0.5rem', borderRadius: 'var(--radius-sm)', background: 'rgba(16, 185, 129, 0.15)', color: '#34d399' }}>
              <TrendingUp size={20} />
            </div>
          </div>
          <div style={{ fontSize: '2rem', fontWeight: 800, color: '#34d399' }}>
            {stats?.completionRate || 0}%
          </div>
          <div className="progress-bar-bg" style={{ marginTop: '0.25rem' }}>
            <div className="progress-bar-fill" style={{ width: `${stats?.completionRate || 0}%` }} />
          </div>
        </div>

        {/* Overdue Tasks */}
        <div className="glass-card" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-muted)' }}>Overdue Tasks</span>
            <div style={{ padding: '0.5rem', borderRadius: 'var(--radius-sm)', background: 'rgba(239, 68, 68, 0.15)', color: '#f87171' }}>
              <AlertTriangle size={20} />
            </div>
          </div>
          <div style={{ fontSize: '2rem', fontWeight: 800, color: stats?.overdueTasks > 0 ? '#ef4444' : 'var(--text-main)' }}>
            {stats?.overdueTasks || 0}
          </div>
          <span style={{ fontSize: '0.75rem', color: stats?.overdueTasks > 0 ? '#ef4444' : 'var(--text-subtle)' }}>
            {stats?.overdueTasks > 0 ? 'Requires immediate action' : 'All deadlines on track'}
          </span>
        </div>
      </div>

      {/* Status Breakdown Bar Chart Pill */}
      <div className="glass-card" style={{ padding: '1.5rem' }}>
        <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '1rem' }}>Task Breakdown by Status</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '1rem' }}>
          <div style={{ padding: '1rem', background: 'var(--bg-input)', borderRadius: 'var(--radius-sm)', borderLeft: '4px solid #64748b' }}>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-subtle)', fontWeight: 600 }}>TODO</span>
            <div style={{ fontSize: '1.5rem', fontWeight: 800, marginTop: '0.25rem' }}>{stats?.todoTasks || 0}</div>
          </div>
          <div style={{ padding: '1rem', background: 'var(--bg-input)', borderRadius: 'var(--radius-sm)', borderLeft: '4px solid #3b82f6' }}>
            <span style={{ fontSize: '0.75rem', color: '#60a5fa', fontWeight: 600 }}>IN PROGRESS</span>
            <div style={{ fontSize: '1.5rem', fontWeight: 800, marginTop: '0.25rem' }}>{stats?.inProgressTasks || 0}</div>
          </div>
          <div style={{ padding: '1rem', background: 'var(--bg-input)', borderRadius: 'var(--radius-sm)', borderLeft: '4px solid #8b5cf6' }}>
            <span style={{ fontSize: '0.75rem', color: '#c084fc', fontWeight: 600 }}>IN REVIEW</span>
            <div style={{ fontSize: '1.5rem', fontWeight: 800, marginTop: '0.25rem' }}>{stats?.inReviewTasks || 0}</div>
          </div>
          <div style={{ padding: '1rem', background: 'var(--bg-input)', borderRadius: 'var(--radius-sm)', borderLeft: '4px solid #10b981' }}>
            <span style={{ fontSize: '0.75rem', color: '#34d399', fontWeight: 600 }}>COMPLETED</span>
            <div style={{ fontSize: '1.5rem', fontWeight: 800, marginTop: '0.25rem' }}>{stats?.completedTasks || 0}</div>
          </div>
        </div>
      </div>

      {/* Split Section: Urgent Tasks & Recent Activity */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '1.5rem' }}>
        {/* High / Urgent Priority Tasks Widget */}
        <div className="glass-card" style={{ padding: '1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 700 }}>High Priority & Urgent Tasks</h3>
            <span className="badge priority-urgent">{stats?.urgentTasks?.length || 0} Items</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            {stats?.urgentTasks?.length === 0 ? (
              <div style={{ fontSize: '0.85rem', color: 'var(--text-subtle)', textAlign: 'center', padding: '2rem 0' }}>
                No urgent tasks pending! 🎉
              </div>
            ) : (
              stats?.urgentTasks?.map(task => (
                <TaskCard
                  key={task.id}
                  task={task}
                  onStatusChange={handleTaskStatusChange}
                />
              ))
            )}
          </div>
        </div>

        {/* Recent Workspace Activity */}
        <div className="glass-card" style={{ padding: '1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 700 }}>Recent Tasks</h3>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-subtle)' }}>Latest updates</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {stats?.recentTasks?.length === 0 ? (
              <div style={{ fontSize: '0.85rem', color: 'var(--text-subtle)', textAlign: 'center', padding: '2rem 0' }}>
                No recent activity.
              </div>
            ) : (
              stats?.recentTasks?.map(task => (
                <div key={task.id} style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '0.75rem 1rem',
                  background: 'var(--bg-input)',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--border-color)'
                }}>
                  <div style={{ minWidth: 0, flex: 1, paddingRight: '1rem' }}>
                    <div style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-main)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {task.title}
                    </div>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-subtle)' }}>
                      {task.project?.name}
                    </span>
                  </div>
                  <span className={`badge badge-${task.status.toLowerCase()}`}>
                    {task.status.replace('_', ' ')}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
