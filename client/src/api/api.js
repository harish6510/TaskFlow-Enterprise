const API_BASE = '/api';

export async function apiFetch(endpoint, options = {}) {
  const token = localStorage.getItem('taskflow_token');

  const headers = {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
    ...options.headers
  };

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const error = new Error(data.message || 'An error occurred during API request');
    error.status = response.status;
    error.data = data;
    throw error;
  }

  return data;
}

export const api = {
  // Auth
  login: (credentials) => apiFetch('/auth/login', { method: 'POST', body: JSON.stringify(credentials) }),
  register: (userData) => apiFetch('/auth/register', { method: 'POST', body: JSON.stringify(userData) }),
  getMe: () => apiFetch('/auth/me'),

  // Dashboard
  getDashboardStats: () => apiFetch('/dashboard/stats'),

  // Projects
  getProjects: () => apiFetch('/projects'),
  getProject: (id) => apiFetch(`/projects/${id}`),
  createProject: (data) => apiFetch('/projects', { method: 'POST', body: JSON.stringify(data) }),
  updateProject: (id, data) => apiFetch(`/projects/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteProject: (id) => apiFetch(`/projects/${id}`, { method: 'DELETE' }),
  addProjectMember: (projectId, userId) => apiFetch(`/projects/${projectId}/members`, { method: 'POST', body: JSON.stringify({ userId }) }),
  removeProjectMember: (projectId, userId) => apiFetch(`/projects/${projectId}/members/${userId}`, { method: 'DELETE' }),

  // Tasks
  getTasks: (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return apiFetch(`/tasks${queryString ? `?${queryString}` : ''}`);
  },
  getTask: (id) => apiFetch(`/tasks/${id}`),
  createTask: (data) => apiFetch('/tasks', { method: 'POST', body: JSON.stringify(data) }),
  updateTask: (id, data) => apiFetch(`/tasks/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  updateTaskStatus: (id, status) => apiFetch(`/tasks/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),
  deleteTask: (id) => apiFetch(`/tasks/${id}`, { method: 'DELETE' }),

  // Users
  getUsers: () => apiFetch('/users'),
  updateUserRole: (id, role) => apiFetch(`/users/${id}/role`, { method: 'PATCH', body: JSON.stringify({ role }) })
};
