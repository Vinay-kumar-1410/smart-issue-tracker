import api from './api';

export const adminService = {
  getUsers: async () => (await api.get('/users')).data,
  getDevelopers: async () => (await api.get('/users/developers')).data,
  createUser: async (payload) => (await api.post('/users', payload)).data,
  updateUserRole: async (id, role) => (await api.patch(`/users/${id}/role`, { role })).data,
  toggleUserActive: async (id) => (await api.patch(`/users/${id}/toggle-active`)).data,
  getDepartments: async () => (await api.get('/departments')).data,
  createDepartment: async (payload) => (await api.post('/departments', payload)).data,
  deleteDepartment: async (id) => api.delete(`/departments/${id}`),
  getCategories: async () => (await api.get('/categories')).data,
  createCategory: async (payload) => (await api.post('/categories', payload)).data,
  deleteCategory: async (id) => api.delete(`/categories/${id}`),
  getDashboardAnalytics: async () => (await api.get('/analytics/dashboard')).data,
  getNotifications: async () => (await api.get('/notifications')).data,
  getUnreadCount: async () => (await api.get('/notifications/unread-count')).data,
  markNotificationRead: async (id) => (await api.patch(`/notifications/${id}/read`)).data,
  markAllNotificationsRead: async () => api.patch('/notifications/read-all'),
};