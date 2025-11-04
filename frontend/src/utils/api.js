import axios from 'axios';

// 1. Read the variable from Vite's import.meta.env
// This will be '/api' in development
// and 'https://...' in production
const API_URL = import.meta.env.VITE_API_URL;

// 2. Create the axios instance with this variable
const api = axios.create({
  baseURL: API_URL, 
});

// 3. The interceptor stays exactly the same
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;