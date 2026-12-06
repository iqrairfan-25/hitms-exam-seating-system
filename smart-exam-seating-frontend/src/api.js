const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080').replace(/\/$/, '');

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...options.headers,
    },
    ...options,
  });

  const text = await response.text();
  let data = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = text;
    }
  }

  if (!response.ok) {
    const message =
      (data && typeof data === 'object' && (data.message || data.error || data.detail)) ||
      (typeof data === 'string' && data) ||
      `Request failed (${response.status} ${response.statusText})`;
    throw new Error(message);
  }
  return data;
}

export const api = {
  getDashboard: () => request('/api/dashboard'),
  getStudents: () => request('/api/students'),
  getStudent: (id) => request(`/api/students/${encodeURIComponent(id)}`),
  getSortedStudents: () => request('/api/students/sorted-by-surname'),
  getWaiting: (accessible) => request(`/api/students/waiting?accessible=${accessible}`),
  getSeats: () => request('/api/seats'),
  validateSystem: () => request('/api/system/validate'),
  registerStudent: (student) =>
    request('/api/students', { method: 'POST', body: JSON.stringify(student) }),
  deleteStudent: (id) =>
    request(`/api/students/${encodeURIComponent(id)}`, { method: 'DELETE' }),
};

export function toArray(value) {
  if (Array.isArray(value)) return value;
  if (!value || typeof value !== 'object') return [];
  for (const key of ['students', 'waitingStudents', 'waitingList', 'items', 'content', 'data', 'records']) {
    if (Array.isArray(value[key])) return value[key];
  }
  return [];
}

export function normalizeDashboard(value = {}) {
  const number = (key) => Number(value?.[key] ?? 0) || 0;
  return {
    activeStudents: number('activeStudents'),
    assignedStudents: number('assignedStudents'),
    waitingStudents: number('waitingStudents'),
    withdrawnStudents: number('withdrawnStudents'),
    availableOrdinarySeats: number('availableOrdinarySeats'),
    availableAccessibleSeats: number('availableAccessibleSeats'),
    totalPhysicalSeats: number('totalPhysicalSeats'),
  };
}

export function normalizeSeatGroups(value) {
  if (!value) return [];
  if (Array.isArray(value) && value.every((item) => Array.isArray(item?.seats))) {
    return value.map((hall) => ({
      hallNumber: hall.hallNumber ?? hall.id ?? '?',
      seats: hall.seats,
    }));
  }

  const flatSeats = Array.isArray(value)
    ? value
    : Array.isArray(value.seats)
      ? value.seats
      : [];
  const byHall = new Map();
  flatSeats.forEach((seat) => {
    const hallNumber = seat.hallNumber ?? seat.hall ?? 1;
    if (!byHall.has(hallNumber)) byHall.set(hallNumber, []);
    byHall.get(hallNumber).push(seat);
  });
  return [...byHall.entries()]
    .sort(([a], [b]) => Number(a) - Number(b))
    .map(([hallNumber, seats]) => ({ hallNumber, seats }));
}
