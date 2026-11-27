import api from './axios';

export const authApi = {
  register: (payload) => api.post('/auth/register', payload).then((res) => res.data),
  login: (payload) => api.post('/auth/login', payload).then((res) => res.data),
  logout: () => api.post('/auth/logout').then((res) => res.data),
  getMe: () => api.get('/auth/me').then((res) => res.data),
  updateProfile: (payload) => api.patch('/auth/profile', payload).then((res) => res.data),
  changePassword: (payload) => api.patch('/auth/password', payload).then((res) => res.data),
};
