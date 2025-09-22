import { handleUnauthorizedResponse } from 'app/apiHelper';
import axios from 'axios';
// import { getAccessToken } from './authService';
 
const AxiosInstance = axios.create({
  // baseURL: 'https://your-api-base-url.com/api', // <-- replace with your base URL
  baseURL: `${window.runtimeConfig.REACT_APP_BASEURL_ACCESS_CONTROL1}`, // <-- replace with your base URL
});
 
// Request Interceptor to add token
AxiosInstance.interceptors.request.use(
  (config) => {
    // const token = getAccessToken();
    const token = sessionStorage.getItem("access_token");

    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor to handle 401 globally
AxiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      handleUnauthorizedResponse(error.response);
    }
    return Promise.reject(error);
  }
);

export default AxiosInstance;