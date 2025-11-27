import axios from 'axios';

const API_URL = '/api'; 

const api = axios.create({
  baseURL: API_URL,
});

// Add JWT token to headers if stored
api.interceptors.request.use(config => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export default api;
export const getDepartments = () => api.get('/departments');
export const getDepartment = id => api.get(`/departments/${id}`);
export const createDepartment = data => api.post('/departments', data);
export const updateDepartment = (id, data) => api.put(`/departments/${id}`, data);
export const deleteDepartment = id => api.delete(`/departments/${id}`);