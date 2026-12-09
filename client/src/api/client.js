import axios from 'axios';

const api = axios.create({ baseURL: '/api' });

// Attach the saved JWT to every request.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Turn any API error into one readable message.
export function errorMessage(err) {
  const data = err?.response?.data;
  if (data?.details?.length) return data.details.map((d) => d.message).join(' · ');
  if (data?.message) return data.message;
  if (err?.request && !err?.response) return 'Cannot reach the server. Is the API running?';
  return 'Something went wrong';
}

export const authApi = {
  register: (body) => api.post('/auth/register', body).then((r) => r.data),
  login: (body) => api.post('/auth/login', body).then((r) => r.data),
  me: () => api.get('/auth/me').then((r) => r.data),
};

export const applicationsApi = {
  list: (params) => api.get('/applications', { params }).then((r) => r.data),
  stats: () => api.get('/applications/stats').then((r) => r.data),
  create: (body) => api.post('/applications', body).then((r) => r.data),
  update: (id, body) => api.patch(`/applications/${id}`, body).then((r) => r.data),
  remove: (id) => api.delete(`/applications/${id}`),
};

export const STATUSES = ['Wishlist', 'Applied', 'OA', 'Interview', 'Offer', 'Rejected'];
