import API from './api';

export const authService = {
  clearStoredAuth: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },

  login: async (email, password) => {
    console.log('[API] POST /auth/login', { email });

    if (!email || !password) {
      throw new Error('Email and password are required');
    }

    const response = await API.post('/auth/login', { email, password });

    if (response.data.success && response.data.user) {
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.user));
    }

    return response;
  },

  signup: async (name, email, password) => {
    console.log('[API] POST /auth/signup', { name, email });

    if (!name || !email || !password) {
      throw new Error('All fields are required');
    }

    const response = await API.post('/auth/signup', { name, email, password });

    if (response.data.success && response.data.user) {
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.user));
    }

    return response;
  },

  logout: async () => {
    console.log('[API] POST /auth/logout');
    authService.clearStoredAuth();
    return { data: { success: true } };
  },

  getCurrentUser: () => {
    const user = localStorage.getItem('user');
    if (!user) {
      return null;
    }

    try {
      return JSON.parse(user);
    } catch (error) {
      authService.clearStoredAuth();
      return null;
    }
  },

  isAuthenticated: () => {
    return !!localStorage.getItem('token');
  }
};

export default authService;
