const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api';

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {})
    },
    ...options
  });

  if (response.status === 204) {
    return null;
  }

  const contentType = response.headers.get('content-type') || '';
  const data = contentType.includes('application/json')
    ? await response.json()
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