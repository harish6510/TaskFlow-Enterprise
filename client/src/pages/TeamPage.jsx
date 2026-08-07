import React, { useEffect, useState } from 'react';
import { Users, ShieldCheck, Shield, UserCheck, ShieldAlert, Award } from 'lucide-react';
import { api } from '../api/api';
import { useAuth } from '../context/AuthContext';

export function TeamPage() {
  const { user: currentUser, isAdmin } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const data = await api.getUsers();
      setUsers(data);
    } catch (err) {
      console.error('Failed fetching users', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleRoleChange = async (userId, newRole) => {
    if (window.confirm(`Are you sure you want to change this user's role to ${newRole}?`)) {
      try {
        await api.updateUserRole(userId, newRole);
        fetchUsers();
      } catch (err) {
        alert(err.message || 'Failed updating role');
      }
    }
  };

  if (loading) {
    return <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-muted)' }}>Loading team members...</div>;
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      {/* Header */}
      <div className="page-header">
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 800 }}>Team & Role-Based Access Control (RBAC)</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
            Manage organization members, assign roles, and inspect permissions matrix.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem 1rem', background: 'var(--bg-card)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)' }}>
          <Shield size={16} style={{ color: isAdmin ? '#ef4444' : '#6366f1' }} />
          <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>
            Your Role: <strong style={{ color: isAdmin ? '#f87171' : '#a5b4fc' }}>{currentUser?.role}</strong>
          </span>
        </div>
      </div>

      {/* Permission Matrix Info Card */}
      <div className="glass-card" style={{ padding: '1.5rem' }}>
        <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <ShieldCheck size={18} style={{ color: '#818cf8' }} /> Permission Matrix (RBAC)
        </h3>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.25rem' }}>
          <div style={{ padding: '1rem', background: 'var(--bg-input)', borderRadius: 'var(--radius-sm)', borderLeft: '4px solid #ef4444' }}>
            <span className="badge role-badge-admin" style={{ marginBottom: '0.5rem' }}>ADMIN ROLE</span>
            <ul style={{ fontSize: '0.825rem', color: 'var(--text-muted)', paddingLeft: '1.25rem', marginTop: '0.5rem', lineHeight: '1.6' }}>
              <li>Full access to all workspace projects and tasks</li>
              <li>Create, edit, and delete any project or task</li>
              <li>Promote or demote user roles (ADMIN / MEMBER)</li>
              <li>Add or remove team members from any project</li>
            </ul>
          </div>

          <div style={{ padding: '1rem', background: 'var(--bg-input)', borderRadius: 'var(--radius-sm)', borderLeft: '4px solid #6366f1' }}>
            <span className="badge role-badge-member" style={{ marginBottom: '0.5rem' }}>MEMBER ROLE</span>
            <ul style={{ fontSize: '0.825rem', color: 'var(--text-muted)', paddingLeft: '1.25rem', marginTop: '0.5rem', lineHeight: '1.6' }}>
              <li>View and participate in assigned projects & public tasks</li>
              <li>Create tasks and update status of assigned tasks</li>
              <li>Cannot delete projects owned by others</li>
              <li>Cannot modify user system roles</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Users Directory Table */}
      <div className="glass-card" style={{ padding: '1.5rem' }}>
        <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1.25rem' }}>
          Organization Members ({users.length})
        </h3>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.875rem' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-subtle)' }}>
                <th style={{ padding: '0.75rem 1rem' }}>User</th>
                <th style={{ padding: '0.75rem 1rem' }}>Email</th>
                <th style={{ padding: '0.75rem 1rem' }}>System Role</th>
                <th style={{ padding: '0.75rem 1rem' }}>Assigned Tasks</th>
                <th style={{ padding: '0.75rem 1rem' }}>Joined</th>
                {isAdmin && <th style={{ padding: '0.75rem 1rem', textAlign: 'right' }}>Admin Actions</th>}
              </tr>
            </thead>
            <tbody>
              {users.map(u => (
                <tr key={u.id} style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.05)' }}>
                  {/* User Profile */}
                  <td style={{ padding: '0.85rem 1rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      <img src={u.avatarUrl} alt={u.name} className="avatar" />
                      <div>
                        <div style={{ fontWeight: 600, color: 'var(--text-main)' }}>{u.name}</div>
                        {u.id === currentUser?.id && (
                          <span style={{ fontSize: '0.7rem', color: '#818cf8', fontWeight: 700 }}>(You)</span>
                        )}
                      </div>
                    </div>
                  </td>

                  {/* Email */}
                  <td style={{ padding: '0.85rem 1rem', color: 'var(--text-muted)' }}>
                    {u.email}
                  </td>

                  {/* Role */}
                  <td style={{ padding: '0.85rem 1rem' }}>
                    <span className={`badge ${u.role === 'ADMIN' ? 'role-badge-admin' : 'role-badge-member'}`}>
                      {u.role}
                    </span>
                  </td>

                  {/* Tasks count */}
                  <td style={{ padding: '0.85rem 1rem', color: 'var(--text-muted)' }}>
                    {u._count?.assignedTasks || 0} Tasks
                  </td>

                  {/* Joined */}
                  <td style={{ padding: '0.85rem 1rem', color: 'var(--text-subtle)', fontSize: '0.8rem' }}>
                    {new Date(u.createdAt).toLocaleDateString()}
                  </td>

                  {/* Admin RBAC Controls */}
                  {isAdmin && (
                    <td style={{ padding: '0.85rem 1rem', textAlign: 'right' }}>
                      {u.id !== currentUser?.id ? (
                        <select
                          value={u.role}
                          onChange={(e) => handleRoleChange(u.id, e.target.value)}
                          className="select"
                          style={{ width: '130px', height: '32px', fontSize: '0.75rem', padding: '2px 8px' }}
                        >
                          <option value="MEMBER">MEMBER</option>
                          <option value="ADMIN">ADMIN</option>
                        </select>
                      ) : (
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-subtle)' }}>Self</span>
                      )}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
