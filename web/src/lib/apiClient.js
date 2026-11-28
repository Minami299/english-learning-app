import axios from 'axios';

const SESSION_STORAGE_KEY = 'hopthe_auth_session';
const API_BASE_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

export function getStoredSession() {
  try {
    const raw = window.localStorage.getItem(SESSION_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveStoredSession(session) {
  try {
    if (!session) {
      window.localStorage.removeItem(SESSION_STORAGE_KEY);
      return;
    }
    window.localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
  } catch {
    // Ignore storage quota errors
  }
}

export function clearStoredSession() {
  try {
    window.localStorage.removeItem(SESSION_STORAGE_KEY);
  } catch {
    // Ignore
  }
}

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use((config) => {
  const session = getStoredSession();
  if (session?.access_token && !config.headers.Authorization) {
    config.headers.Authorization = `Bearer ${session.access_token}`;
  }
  return config;
});

let refreshPromise = null;

apiClient.interceptors.response.use(
  (response) => response.data,
  async (error) => {
    const originalRequest = error.config;
    const status = error.response?.status;

    // Attempt silent refresh once on 401 for non-auth-refresh requests
    if (
      status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !originalRequest.url?.includes('/auth/login') &&
      !originalRequest.url?.includes('/auth/register') &&
      !originalRequest.url?.includes('/auth/refresh')
    ) {
      const currentSession = getStoredSession();
      if (currentSession?.refresh_token) {
        originalRequest._retry = true;
        try {
          if (!refreshPromise) {
            refreshPromise = axios
              .post(`${API_BASE_URL}/auth/refresh`, {
                refreshToken: currentSession.refresh_token,
              })
              .then((res) => res.data?.data?.session)
              .finally(() => {
                refreshPromise = null;
              });
          }
          const nextSession = await refreshPromise;
          if (nextSession?.access_token) {
            saveStoredSession(nextSession);
            originalRequest.headers.Authorization = `Bearer ${nextSession.access_token}`;
            return apiClient(originalRequest);
          }
        } catch {
          clearStoredSession();
        }
      }
    }

    if (!error.response) {
      return Promise.reject(
        new Error(
          `Không kết nối được máy chủ Backend (${API_BASE_URL}). Hãy kiểm tra Backend Node.js đã bật chưa.`
        )
      );
    }

    const message =
      error.response?.data?.message || error.message || 'Yêu cầu thất bại';
    return Promise.reject(new Error(message));
  }
);

export default apiClient;
