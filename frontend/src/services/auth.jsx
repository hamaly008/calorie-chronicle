import api from './api';

export const authService = {
  // Login user
  login: (email, password) => {
    return api.post('/auth/login', { email, password });
  },

  // Register user
  register: (name, email, password) => {
    return api.post('/auth/register', { name, email, password });
  },

  // Get current user
  getCurrentUser: () => {
    return api.get('/auth/me');
  },

  // Logout user
  logout: () => {
    return api.post('/auth/logout');
  }
};
