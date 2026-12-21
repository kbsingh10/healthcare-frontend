// All data comes from the backend API. Nginx proxies /api/ to 127.0.0.1:3000.
const BASE = '/api';

export class ApiError extends Error {
  constructor(message, status, details) {
    super(message);
    this.status = status;
    this.details = details || {};
  }
}

async function request(path, options = {}) {
  let res;
  try {
    res = await fetch(BASE + path, {
      headers: { 'Content-Type': 'application/json' },
      ...options,
    });
  } catch {
    throw new ApiError('Cannot reach the server. Please try again shortly.', 0);
  }
  let data = null;
  try {
    data = await res.json();
  } catch {
    /* non-JSON response */
  }
  if (!res.ok) {
    throw new ApiError((data && data.error) || `Request failed (${res.status})`, res.status, data && data.details);
  }
  return data;
}

const qs = params => {
  const s = new URLSearchParams(Object.entries(params).filter(([, v]) => v !== '' && v != null)).toString();
  return s ? `?${s}` : '';
};

export const api = {
  health: () => request('/health'),
  doctors: (params = {}) => request(`/doctors${qs(params)}`),
  doctor: (id, date) => request(`/doctors/${id}${qs({ date })}`),
  departments: () => request('/departments'),
  appointments: (params = {}) => request(`/appointments${qs(params)}`),
  book: body => request('/appointments', { method: 'POST', body: JSON.stringify(body) }),
  setStatus: (id, status) =>
    request(`/appointments/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),
  stats: () => request('/stats'),
};

export const STATUSES = ['Pending', 'Confirmed', 'Cancelled', 'Completed'];

export function todayISO() {
  const d = new Date();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${m}-${day}`;
}
