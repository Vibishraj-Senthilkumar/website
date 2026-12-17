import axios from 'axios';

const axiosClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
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
