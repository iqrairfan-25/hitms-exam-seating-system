const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api';

// Read once per tab, so another tab cannot redirect this tab's writes.
export const activeSession = { id: localStorage.getItem('sessionId') || 'default', label: '' };

export function switchSession(id) {
  localStorage.setItem('sessionId', id);
  window.location.reload();
}

export function getAdminToken() {
  return sessionStorage.getItem('adminToken') || '';
}

export function setAdminToken(token) {
  if (token) sessionStorage.setItem('adminToken', token);
  else sessionStorage.removeItem('adminToken');
}

async function request(path, options = {}) {
  const token = getAdminToken();
  const response = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(activeSession.id !== 'default' && { 'X-Session-Id': activeSession.id }),
      ...(token && { 'X-Admin-Token': token }),
      ...(options.headers || {})
    },
    ...options
  });

  if (response.status === 204) {
    return null;
  }

  const contentType = response.headers.get('content-type') || '';
  const data = contentType.includes('application/json')
    ? await response.text().then((t) => (t ? JSON.parse(t) : null))
    : await response.text();

  if (!response.ok) {
    const message =
      (data && typeof data === 'object' && data.message) ||
      `Request failed with status ${response.status}`;
    const error = new Error(message);
    error.status = response.status;
    throw error;
  }

  return data;
}

export const seatingApi = {
  loginAdmin: (username, password) =>
    request('/auth/login', { method: 'POST', body: JSON.stringify({ username, password }) }),
  heartbeatAdmin: () => request('/auth/heartbeat', { method: 'POST' }),
  logoutAdmin: () => request('/auth/logout', { method: 'POST' }),
  checkAdminStatus: () => request('/auth/status'),
  getSessions: () => request('/sessions'),
  saveSession: (id, payload) =>
    request(id ? `/sessions/${id}` : '/sessions', { method: id ? 'PUT' : 'POST', body: JSON.stringify(payload) }),
  deleteSession: (id) => request(`/sessions/${id}`, { method: 'DELETE' }),
  getGroups: () => request('/groups'),
  saveGroup: (id, group) => request(`/groups/${id}`, { method: 'PUT', body: JSON.stringify(group) }),
  getActivity: () => request('/activity'),
  undo: () => request('/activity/undo', { method: 'POST' }),
  reset: () => request('/activity/reset', { method: 'POST' }),
  getDashboard: () => request('/dashboard'),
  getSeats: () => request('/seats'),
  addHall: (payload) =>
    request('/seats/halls', {
      method: 'POST',
      body: JSON.stringify(payload)
    }),
  updateHall: (hallNumber, payload) =>
    request(`/seats/halls/${hallNumber}`, {
      method: 'PUT',
      body: JSON.stringify(payload)
    }),
  deleteHall: (hallNumber) =>
    request(`/seats/halls/${hallNumber}`, {
      method: 'DELETE'
    }),
  updateSeat: (hallNumber, seatNumber, payload) =>
    request(`/seats/halls/${hallNumber}/seats/${seatNumber}`, {
      method: 'PUT',
      body: JSON.stringify(payload)
    }),
  deleteSeat: (hallNumber, seatNumber) =>
    request(`/seats/halls/${hallNumber}/seats/${seatNumber}`, {
      method: 'DELETE'
    }),
  getAllStudents: () => request('/students'),
  getSortedBySurname: () => request('/students/sorted-by-surname'),
  getWaitingList: (accessible) => request(`/students/waiting?accessible=${accessible}`),
  searchStudent: (id) => request(`/students/${id}`),
  registerStudent: (payload) =>
    request('/students', {
      method: 'POST',
      body: JSON.stringify(payload)
    }),
  cancelStudent: (id) =>
    request(`/students/${id}`, {
      method: 'DELETE'
    }),
  validateSystem: () => request('/system/validate')
};