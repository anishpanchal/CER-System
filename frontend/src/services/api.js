// API helper service for College Event Portal

function getCookie(name) {
  let cookieValue = null;
  if (document.cookie && document.cookie !== '') {
    const cookies = document.cookie.split(';');
    for (let i = 0; i < cookies.length; i++) {
      const cookie = cookies[i].trim();
      if (cookie.substring(0, name.length + 1) === (name + '=')) {
        cookieValue = decodeURIComponent(cookie.substring(name.length + 1));
        break;
      }
    }
  }
  return cookieValue;
}

export async function apiRequest(endpoint, method = 'GET', data = null) {
  const headers = {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  };

  const csrfToken = getCookie('csrftoken');
  if (csrfToken && method !== 'GET' && method !== 'HEAD') {
    headers['X-CSRFToken'] = csrfToken;
  }

  const options = {
    method,
    headers,
    credentials: 'include', // essential for session cookies
  };

  if (data && (method === 'POST' || method === 'PUT' || method === 'PATCH')) {
    options.body = JSON.stringify(data);
  }

  const response = await fetch(endpoint, options);
  const json = await response.json().catch(() => ({}));

  if (!response.ok) {
    const errorMsg = json.error || json.detail || json.message || 'An error occurred';
    const error = new Error(errorMsg);
    error.status = response.status;
    error.data = json;
    throw error;
  }

  return json;
}

export const api = {
  // Auth
  getCsrf: () => apiRequest('/api/csrf/'),
  getMe: () => apiRequest('/api/auth/me/'),
  login: (credentials) => apiRequest('/api/auth/login/', 'POST', credentials),
  signup: (userData) => apiRequest('/api/auth/signup/', 'POST', userData),
  logout: () => apiRequest('/api/auth/logout/', 'POST'),

  // Events
  getEvents: () => apiRequest('/api/events/'),
  getEventDetail: (id) => apiRequest(`/api/events/${id}/`),
  registerEvent: (id, formData) => apiRequest(`/api/events/${id}/register/`, 'POST', formData),

  // Student Dashboard
  getDashboard: () => apiRequest('/api/dashboard/'),

  // Missing Events
  getMissingEvents: () => apiRequest('/api/missing-events/'),
  submitMissingEvent: (data) => apiRequest('/api/missing-events/', 'POST', data),

  // Metadata
  getFormMetadata: () => apiRequest('/api/form-metadata/'),
};
