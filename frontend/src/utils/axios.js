import axios from 'axios';

const axiosInstance = axios.create({
  baseURL: 'http://localhost:5000/api',
  withCredentials: true,
});

axiosInstance.interceptors.request.use((config) => {
  try {
    const userInfo = JSON.parse(localStorage.getItem('userInfo') || 'null');
    if (userInfo?.token) {
      config.headers = {
        ...config.headers,
        Authorization: `Bearer ${userInfo.token}`,
      };
    }
  } catch (error) {
    console.error('Axios auth interceptor error:', error);
  }

  return config;
});

export default axiosInstance;