import axios from 'axios';

const API = axios.create({ baseURL: '/api' });

// ─── Incidents ────────────────────────────────────────────────────────────────
export const createIncident  = (data)       => API.post('/incidents', data);
export const getIncidents    = ()            => API.get('/incidents');
export const getIncident     = (id)          => API.get(`/incidents/${id}`);
export const updateStatus    = (id, status)  => API.patch(`/incidents/update-status/${id}`, { status });
export const deleteIncident  = (id)          => API.delete(`/incidents/${id}`);

// ─── Resources ────────────────────────────────────────────────────────────────
export const getResources    = ()            => API.get('/resources');
export const seedResources   = ()            => API.post('/resources/seed');
export const updateResource  = (id, data)    => API.patch(`/resources/${id}`, data);

// ─── Dispatch ─────────────────────────────────────────────────────────────────
export const dispatchResource = (incidentId, resourceType) =>
  API.post('/dispatch', { incidentId, resourceType });

// ─── Auth ─────────────────────────────────────────────────────────────────────
export const loginUser       = (email, password) => API.post('/auth/login', { email, password });
export const registerUser    = (data)             => API.post('/auth/register', data);
export const getMe           = ()                  => API.get('/auth/me');

export default API;
