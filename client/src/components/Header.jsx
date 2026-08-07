import React from 'react';
import { Search, Plus, Bell, Shield, Sun, Moon } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export function Header({
  searchQuery,
  setSearchQuery,
  onNewTaskClick,
  onNewProjectClick,
  theme,
  toggleTheme
}) {
  const { user, isAdmin } = useAuth();

  return (
    <header style={{
      height: '70px',
      padding: '0 2rem',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      borderBottom: '1px solid var(--border-color)',
      background: 'var(--bg-card)',
      backdropFilter: 'var(--backdrop-blur)',
      position: 'sticky',
      top: 0,
      zIndex: 100
    }}>
      {/* Search Input */}
      <div style={{ position: 'relative', width: '320px' }}>
        <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-subtle)' }} />
        <input
          type="text"
          placeholder="Search projects, tasks..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="input"
          style={{ paddingLeft: '36px', height: '38px', borderRadius: 'var(--radius-full)', background: 'var(--bg-input)' }}
        />
      </div>

      {/* Right Actions */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
        <button
          onClick={toggleTheme}
          className="btn-icon"
          title="Toggle Theme"
        >
          {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
        </button>

        {onNewProjectClick && (
          <button onClick={onNewProjectClick} className="btn btn-secondary btn-sm">
            <Plus size={16} /> New Project
          </button>
        )}

        {onNewTaskClick && (
          <button onClick={onNewTaskClick} className="btn btn-primary btn-sm">
            <Plus size={16} /> New Task
          </button>
        )}

        <div style={{ width: '1px', height: '24px', background: 'var(--border-color)', margin: '0 0.25rem' }} />

        {/* User Role Indicator Pill */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '4px 10px', background: 'var(--bg-surface)', borderRadius: 'var(--radius-full)', border: '1px solid var(--border-color)' }}>
          <Shield size={14} style={{ color: isAdmin ? '#ef4444' : '#6366f1' }} />
          <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)' }}>
            {isAdmin ? 'Admin Rights' : 'Member Role'}
          </span>
        </div>
      </div>
    </header>
  );
}
