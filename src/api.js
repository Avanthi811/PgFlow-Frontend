const getApiBase = () => {
  if (typeof window !== 'undefined') {
    const hostname = window.location.hostname;
    if (hostname === 'localhost' || hostname === '127.0.0.1' || hostname.startsWith('192.168.') || hostname.startsWith('10.') || hostname.startsWith('172.')) {
      return `http://${hostname}:5000/api`;
    }
  }
  return import.meta.env.VITE_API_URL ? `${import.meta.env.VITE_API_URL}/api` : '/api';
};

const API_BASE = getApiBase();

const handleResponse = async (response) => {
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
  }
  return response.json();
};

const customFetch = (url, options = {}) => {
  const token = localStorage.getItem('pgflow_token');
  const authHeader = token ? { 'Authorization': `Bearer ${token}` } : {};
  return fetch(url, {
    credentials: 'include',
    ...options,
    headers: {
      ...authHeader,
      ...options.headers
    }
  });
};

export const api = {
  // PGs
  getPGs: async () => {
    const response = await customFetch(`${API_BASE}/pgs`);
    return handleResponse(response);
  },
  addPG: async (pg) => {
    const response = await customFetch(`${API_BASE}/pgs`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(pg)
    });
    return handleResponse(response);
  },
  updatePG: async (id, pgData) => {
    const response = await customFetch(`${API_BASE}/pgs/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(pgData)
    });
    return handleResponse(response);
  },
  deletePG: async (id) => {
    const response = await customFetch(`${API_BASE}/pgs/${id}`, {
      method: 'DELETE'
    });
    return handleResponse(response);
  },

  // Rooms
  getRooms: async () => {
    const response = await customFetch(`${API_BASE}/rooms`);
    return handleResponse(response);
  },
  addRoom: async (room) => {
    const response = await customFetch(`${API_BASE}/rooms`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(room)
    });
    return handleResponse(response);
  },
  updateRoom: async (roomId, roomData) => {
    const response = await customFetch(`${API_BASE}/rooms/${roomId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(roomData)
    });
    return handleResponse(response);
  },

  // Tenants
  getTenants: async () => {
    const response = await customFetch(`${API_BASE}/tenants`);
    return handleResponse(response);
  },
  addTenant: async (tenant) => {
    const response = await customFetch(`${API_BASE}/tenants`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(tenant)
    });
    return handleResponse(response);
  },
  deleteTenant: async (id) => {
    const response = await customFetch(`${API_BASE}/tenants/${id}`, {
      method: 'DELETE'
    });
    return handleResponse(response);
  },

  // Payments
  getPayments: async () => {
    const response = await customFetch(`${API_BASE}/payments`);
    return handleResponse(response);
  },
  updatePaymentStatus: async (id, status, paymentDate = null, screenshotUrl = null) => {
    const response = await customFetch(`${API_BASE}/payments/${id}/status`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status, paymentDate, screenshotUrl })
    });
    return handleResponse(response);
  },
  uploadScreenshot: async (id, screenshot) => {
    const response = await customFetch(`${API_BASE}/payments/${id}/upload-screenshot`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ screenshot })
    });
    return handleResponse(response);
  },
  remindPayment: async (id, reminderTimestamp) => {
    const response = await customFetch(`${API_BASE}/payments/${id}/remind`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reminderTimestamp })
    });
    return handleResponse(response);
  },

  // Complaints
  getComplaints: async () => {
    const response = await customFetch(`${API_BASE}/complaints`);
    return handleResponse(response);
  },
  addComplaint: async (complaint) => {
    const response = await customFetch(`${API_BASE}/complaints`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(complaint)
    });
    return handleResponse(response);
  },
  updateComplaintStatus: async (id, status) => {
    const response = await customFetch(`${API_BASE}/complaints/${id}/status`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status })
    });
    return handleResponse(response);
  },

  // AI Assistant
  askAI: async (message, tenantId = null) => {
    const response = await customFetch(`${API_BASE}/ai/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message, tenantId })
    });
    return handleResponse(response);
  },

  // Reset database to default seed data
  resetDatabase: async () => {
    const response = await customFetch(`${API_BASE}/db/reset`, {
      method: 'POST'
    });
    return handleResponse(response);
  }
};
