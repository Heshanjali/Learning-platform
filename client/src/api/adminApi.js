import api from './axios';

export const adminApi = {
  getStats: () => api.get('/admin/stats').then((res) => res.data),
  getUsers: (params) => api.get('/admin/users', { params }).then((res) => res.data),
  getUserById: (id) => api.get(`/admin/users/${id}`).then((res) => res.data),
  createUser: (payload) => api.post('/admin/users', payload).then((res) => res.data),
  updateUser: (id, payload) => api.patch(`/admin/users/${id}`, payload).then((res) => res.data),
  deleteUser: (id) => api.delete(`/admin/users/${id}`).then((res) => res.data),
};
