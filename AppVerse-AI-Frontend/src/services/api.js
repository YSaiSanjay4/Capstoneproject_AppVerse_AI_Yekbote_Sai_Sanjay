import axios from 'axios';

// Create a centralized Axios instance
const api = axios.create({
  // This should match your Spring Boot server port
  baseURL: 'http://localhost:8080/api', 
  headers: {
    'Content-Type': 'application/json',
  },
});

// Optional: Add an interceptor to automatically attach the JWT token to every request later
api.interceptors.request.use((config) => {
  const user = JSON.parse(localStorage.getItem('appverse_user'));
  if (user && user.token) {
    config.headers.Authorization = `Bearer ${user.token}`;
  }
  return config;
});

export default api;