/**
 * api.js - Central Axios HTTP client and mock/real backend switch.
 * Automatically attaches the Bearer JWT token to outgoing requests, handles 401 expiry,
 * and exports `run(mockFn, realFn)` so every service cleanly switches between mock and live APIs.
 */
import axios from 'axios'; // HTTP client
import { STORAGE_KEYS } from '@/utils/constants'; // Session storage key
import { storage } from '@/utils/helpers'; // Safe localStorage wrapper

// While the backend is not ready every service runs on local mock data.
// Set VITE_USE_MOCK=false in .env to call the real endpoints instead.
export const USE_MOCK = import.meta.env.VITE_USE_MOCK !== 'false';

// Pre-configured Axios instance pointing to VITE_API_URL (or same-origin /api proxy)
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  timeout: 20000, // 20-second request timeout
});

// Request interceptor: inject Authorization Bearer token from stored session if logged in
api.interceptors.request.use((config) => {
  const token = storage.get(STORAGE_KEYS.session)?.token;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Response interceptor: clear session on 401 Unauthorized and normalize error messages
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      storage.remove(STORAGE_KEYS.session);
      if (!location.pathname.startsWith('/login')) location.assign('/login');
    }
    const message = err.response?.data?.message || err.message || 'Network error';
    return Promise.reject(new Error(message));
  }
);

// run(mockFn, realFn): picks the implementation based on USE_MOCK
export const run = (mock, real) => (USE_MOCK ? mock() : real());

export default api;
