import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { DashboardPage } from './pages/DashboardPage';
import { ProjectsPage } from './pages/ProjectsPage';
import { ProjectDetailPage } from './pages/ProjectDetailPage';
import { TasksPage } from './pages/TasksPage';
import { TeamPage } from './pages/TeamPage';
import { ProjectModal } from './components/ProjectModal';
import { TaskModal } from './components/TaskModal';

function MainApp() {
  const { user, loading } = useAuth();
  const [authView, setAuthView] = useState('login'); // 'login' or 'register'
  const [currentView, setCurrentView] = useState('dashboard');
  const [selectedProjectId, setSelectedProjectId] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Theme state
  const [theme, setTheme] = useState(localStorage.getItem('taskflow_theme') || 'dark');

  // Modals state
  const [isProjectModalOpen, setIsProjectModalOpen] = useState(false);
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('taskflow_theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark');
  };

  if (loading) {
    return (
      <div style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'var(--bg-dark)',
        color: 'var(--text-muted)'
      }}>
        Loading TaskFlow Enterprise...
      </div>
    );
  }

  if (!user) {
    return authView === 'login' ? (
      <LoginPage onSwitchToRegister={() => setAuthView('register')} />
    ) : (
      <RegisterPage onSwitchToLogin={() => setAuthView('login')} />
    );
  }

  const handleViewProjectDetail = (id) => {
    setSelectedProjectId(id);
    setCurrentView('project-detail');
  };

  const handleProjectSaved = () => {
    setRefreshTrigger(prev => prev + 1);
  };

  const handleTaskSaved = () => {
    setRefreshTrigger(prev => prev + 1);
  };

  return (
    <div className="app-container">
      {/* Sidebar */}
      <Sidebar
        currentView={currentView}
        setCurrentView={(view) => {
          setCurrentView(view);
          if (view !== 'project-detail') setSelectedProjectId(null);
        }}
      />

      {/* Main Wrapper */}
      <div className="main-wrapper">
        <Header
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          onNewProjectClick={() => setIsProjectModalOpen(true)}
          onNewTaskClick={() => setIsTaskModalOpen(true)}
          theme={theme}
          toggleTheme={toggleTheme}
        />

        <main className="main-content">
          {currentView === 'dashboard' && (
            <DashboardPage
              key={refreshTrigger}
              onNewTaskClick={() => setIsTaskModalOpen(true)}
              onNewProjectClick={() => setIsProjectModalOpen(true)}
              onViewProjectDetail={handleViewProjectDetail}
            />
          )}

          {currentView === 'projects' && (
            <ProjectsPage
              key={refreshTrigger}
              searchQuery={searchQuery}
              onViewProjectDetail={handleViewProjectDetail}
            />
          )}

          {currentView === 'project-detail' && (
            <ProjectDetailPage
              key={`${selectedProjectId}-${refreshTrigger}`}
              projectId={selectedProjectId}
              onBack={() => setCurrentView('projects')}
            />
          )}

          {currentView === 'tasks' && (
            <TasksPage
              key={refreshTrigger}
              searchQuery={searchQuery}
            />
          )}

          {currentView === 'team' && (
            <TeamPage key={refreshTrigger} />
          )}
        </main>
      </div>

      {/* Global Quick Actions Modals */}
      <ProjectModal
        isOpen={isProjectModalOpen}
        onClose={() => setIsProjectModalOpen(false)}
        onProjectSaved={handleProjectSaved}
      />

      <TaskModal
        isOpen={isTaskModalOpen}
        onClose={() => setIsTaskModalOpen(false)}
        onTaskSaved={handleTaskSaved}
      />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <MainApp />
    </AuthProvider>
  );
}
