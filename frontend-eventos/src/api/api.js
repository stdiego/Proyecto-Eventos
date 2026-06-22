import axios from 'axios';
import { getToken, removeToken } from './auth';

const api = axios.create({
    baseURL: 'https://proyecto-eventos-production-035e.up.railway.app'
 /// baseURL: 'http://localhost:3000',
});

api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (error) => {
    if (error.response?.status === 401) {
      removeToken();
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;
