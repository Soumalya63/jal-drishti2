import axios from 'axios';

const DEFAULT_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8001/api/v1';

export const apiClient = axios.create({
  baseURL: DEFAULT_BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

let activeBaseUrl = DEFAULT_BASE_URL;

export const checkBackendHealth = async (): Promise<boolean> => {
  const candidateUrls = [
    activeBaseUrl,
    'http://127.0.0.1:8001/api/v1',
    'http://127.0.0.1:8000/api/v1',
    'http://localhost:8001/api/v1',
    'http://localhost:8000/api/v1',
  ];

  for (const url of candidateUrls) {
    try {
      const response = await axios.get(`${url}/health`, { timeout: 3000 });
      if (response.status === 200 && response.data?.success === true) {
        apiClient.defaults.baseURL = url;
        activeBaseUrl = url;
        return true;
      }
    } catch {
      continue;
    }
  }

  return false;
};

// Automatic retry interceptor on network failure
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    if (error.code === 'ERR_NETWORK' && !originalRequest._retry) {
      originalRequest._retry = true;
      const isHealthy = await checkBackendHealth();
      if (isHealthy) {
        originalRequest.baseURL = apiClient.defaults.baseURL;
        return apiClient(originalRequest);
      }
    }
    return Promise.reject(error);
  }
);
