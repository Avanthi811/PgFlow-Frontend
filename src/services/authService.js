const getApiBase = () => {
  if (typeof window !== 'undefined') {
    const hostname = window.location.hostname;
    if (hostname === 'localhost' || hostname === '127.0.0.1' || hostname.startsWith('192.168.') || hostname.startsWith('10.') || hostname.startsWith('172.')) {
      return `http://${hostname}:5000/api/auth`;
    }
  }
  return import.meta.env.VITE_API_URL ? `${import.meta.env.VITE_API_URL}/api/auth` : '/api/auth';
};

const API_BASE = getApiBase();

const getAuthHeaders = () => {
  const token = localStorage.getItem('pgflow_token');
  return token ? { 'Authorization': `Bearer ${token}` } : {};
};

const handleResponse = async (response) => {
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || `HTTP error! status: ${response.status}`);
  }
  if (data.token) {
    localStorage.setItem('pgflow_token', data.token);
  }
  return data;
};

export const authService = {
  register: async ({ name, email, password, role }) => {
    const response = await fetch(`${API_BASE}/register`, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        ...getAuthHeaders()
      },
      credentials: 'include',
      body: JSON.stringify({ name, email, password, role })
    });
    return handleResponse(response);
  },

  login: async ({ email, password }) => {
    const response = await fetch(`${API_BASE}/login`, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        ...getAuthHeaders()
      },
      credentials: 'include',
      body: JSON.stringify({ email, password })
    });
    return handleResponse(response);
  },

  setPassword: async ({ userId, newPassword }) => {
    const response = await fetch(`${API_BASE}/set-password`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeaders()
      },
      credentials: 'include',
      body: JSON.stringify({ userId, newPassword })
    });
    return handleResponse(response);
  },

  logout: async () => {
    localStorage.removeItem('pgflow_token');
    const response = await fetch(`${API_BASE}/logout`, {
      method: 'POST',
      headers: {
        ...getAuthHeaders()
      },
      credentials: 'include'
    });
    return handleResponse(response);
  },

  getMe: async () => {
    const response = await fetch(`${API_BASE}/me`, {
      method: 'GET',
      headers: {
        ...getAuthHeaders()
      },
      credentials: 'include'
    });
    return handleResponse(response);
  }
};
