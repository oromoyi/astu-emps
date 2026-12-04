// Centralized API Client for ASTU EPMS
const API = {
  baseUrl: '/api',

  getToken() {
    return localStorage.getItem('astu_epms_token');
  },

  setToken(token) {
    if (token) localStorage.setItem('astu_epms_token', token);
    else localStorage.removeItem('astu_epms_token');
  },

  getCurrentUser() {
    try {
      const u = localStorage.getItem('astu_epms_user');
      return u ? JSON.parse(u) : null;
    } catch (e) {
      return null;
    }
  },

  setCurrentUser(user) {
    if (user) localStorage.setItem('astu_epms_user', JSON.stringify(user));
    else localStorage.removeItem('astu_epms_user');
  },

  async request(endpoint, options = {}) {
    const token = this.getToken();
    const headers = {
      'Content-Type': 'application/json',
      ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
      ...(options.headers || {})
    };

    const config = {
      ...options,
      headers
    };

    try {
      const response = await fetch(`${this.baseUrl}${endpoint}`, config);

      if (response.status === 401) {
        this.setToken(null);
        this.setCurrentUser(null);
        window.location.hash = '#/login';
        throw new Error('Session expired. Please sign in again.');
      }

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Request failed with status ' + response.status);
      }

      return data;
    } catch (err) {
      console.error(`API Error [${endpoint}]:`, err);
      throw err;
    }
  },

  get(endpoint, params = {}) {
    const query = new URLSearchParams(params).toString();
    const url = query ? `${endpoint}?${query}` : endpoint;
    return this.request(url, { method: 'GET' });
  },

  post(endpoint, body = {}) {
    return this.request(endpoint, {
      method: 'POST',
      body: JSON.stringify(body)
    });
  },

  put(endpoint, body = {}) {
    return this.request(endpoint, {
      method: 'PUT',
      body: JSON.stringify(body)
    });
  },

  delete(endpoint) {
    return this.request(endpoint, { method: 'DELETE' });
  }
};

