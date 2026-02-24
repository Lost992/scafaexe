import axios from 'axios'

// When opened from localhost/127.0.0.1 always use HTTP API on port 5000 (avoids SSL error).
const isLocal = typeof window !== 'undefined' && (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')
const API_BASE_URL = isLocal ? 'http://localhost:5000' : (import.meta.env.VITE_API_URL || 'http://localhost:5000')

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Tags API
export const tagsAPI = {
  getAll: () => api.get('/tags'),
  getById: (id) => api.get(`/tags/${id}`),
  create: (data) => api.post('/tags', data),
  update: (id, data) => api.put(`/tags/${id}`, data),
  delete: (id) => api.delete(`/tags/${id}`),
}

// Settings API
export const settingsAPI = {
  get: () => api.get('/settings'),
  save: (data) => api.post('/settings', data),
  test: (data) => api.post('/settings/test', data),
  getDrivers: () => api.get('/settings/drivers'),
}

// Auth API
export const authAPI = {
  login: (data) => api.post('/auth/login', data),
  register: (data) => api.post('/auth/register', data),
  logout: () => api.post('/auth/logout'),
  me: () => api.get('/auth/me'),
}

// Users API
export const usersAPI = {
  getAll: (params) => api.get('/users', { params }),
  getById: (id) => api.get(`/users/${id}`),
  create: (data) => api.post('/users', data),
  update: (id, data) => api.put(`/users/${id}`, data),
  delete: (id) => api.delete(`/users/${id}`),
  bulkDelete: (ids) => api.delete('/users/bulk', { data: { ids } }),
}

// Roles API
export const rolesAPI = {
  getAll: (params) => api.get('/roles', { params }),
  getById: (id) => api.get(`/roles/${id}`),
  create: (data) => api.post('/roles', data),
  update: (id, data) => api.put(`/roles/${id}`, data),
  delete: (id) => api.delete(`/roles/${id}`),
  bulkDelete: (ids) => api.delete('/roles/bulk', { data: { ids } }),
}

// Permissions API
export const permissionsAPI = {
  getAll: () => api.get('/permissions'),
  getByRole: (roleId) => api.get(`/roles/${roleId}/permissions`),
}

// Status API
export const statusAPI = {
  get: () => api.get('/status'),
}

// Network API
export const networkAPI = {
  getAllInterfaces: () => api.get('/network/interfaces'),
  getInterface: (interfaceName) => api.get(`/network/interfaces/${interfaceName}`),
  createInterface: (data) => api.post('/network/interfaces', data),
  updateInterface: (interfaceName, data) => api.put(`/network/interfaces/${interfaceName}`, data),
  deleteInterface: (interfaceName) => api.delete(`/network/interfaces/${interfaceName}`),
  testInterface: (interfaceName, targetHost) => api.post(`/network/interfaces/${interfaceName}/test`, { target_host: targetHost }),
  getStatus: () => api.get('/network/status'),
}

// Add request interceptor to include token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Add response interceptor to handle 401 errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

export default api

