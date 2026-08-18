import axios from 'axios';

const axiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  withCredentials: true,
});

axiosInstance.interceptors.request.use((config) => {
  try {
    const userInfo = JSON.parse(localStorage.getItem('userInfo') || 'null');
    const token = userInfo?.token || userInfo?.accessToken || userInfo?.data?.token;

    if (token) {
      if (config.headers?.set) {
        config.headers.set('Authorization', `Bearer ${token}`);
      } else if (config.headers) {
        config.headers.Authorization = `Bearer ${token}`;
      } else {
        config.headers = { Authorization: `Bearer ${token}` };
      }
    }
  } catch (error) {
    console.error('Axios auth interceptor error:', error);
  }

  return config;
});

axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      const message = error.response.data?.message || '';
      if (message.includes('token failed') || message.includes('no token provided') || message.includes('User not found')) {
        console.warn('Session expired or invalid token:', message);
      }
    }
    return Promise.reject(error);
  }
);

export default axiosInstance;