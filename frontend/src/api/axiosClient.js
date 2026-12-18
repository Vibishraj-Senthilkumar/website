import axios from 'axios';

const PRODUCTION_API_BASE_URL =
  'https://student-mangament-system-backend.onrender.com/api';

function resolveApiBaseUrl(rawUrl) {
  const trimmed = (rawUrl || '').trim().replace(/\/+$/, '');
  if (!trimmed) {
    return import.meta.env.PROD ? PRODUCTION_API_BASE_URL : '/api';
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.pathname === '' || parsed.pathname === '/') {
      return `${trimmed}/api`;
    }
  } catch {
    // Relative base URL such as '/api'
  }

  return trimmed;
}

const axiosClient = axios.create({
  baseURL: resolveApiBaseUrl(import.meta.env.VITE_API_BASE_URL),
  headers: {
    'Content-Type': 'application/json',
  },
  // Allow enough time for Render free-tier and Neon cold starts on the first request.
  timeout: 45000,
});

axiosClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status || 0;
    const data = error.response?.data || {};
    const normalized = new Error(
      data.message || error.message || 'An unexpected network error occurred'
    );
    normalized.status = status;
    normalized.errors = data.errors || null;
    return Promise.reject(normalized);
  }
);

export default axiosClient;
