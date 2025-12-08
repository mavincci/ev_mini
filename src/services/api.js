// src/services/api.js
import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_BASE_API_URL || 'https://cdsmcdytyvcxxhiekjet.supabase.co/functions/v1',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor - adds token if available
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor - handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('API Error:', error.response?.data || error.message);
    if (error.response?.status === 401) {
      // Handle token expiration
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Authentication
export const miniappSignUp = (data) => api.post('/miniapp-sign-up', data);
export const miniappSignIn = (data) => api.post('/miniapp-sign-in', data);

// User Profile
export const miniappGetProfile = () => api.get('/miniapp-get-profile');
export const miniappUpdateDriverProfile = (data) => api.post('/miniapp-update-driver-profile', data);

// Wallet
export const miniappGetWalletBalance = () => api.get('/miniapp-get-wallet-balance');
export const processTopup = (data) => api.post('/process-topup', data);

// Vehicle Management
export const miniappGetVehicles = () => api.get('/miniapp-vehicle-profile');
export const miniappAddVehicle = (data) => api.post('/miniapp-vehicle-profile', data);
export const miniappUpdateVehicle = (data) => api.put('/miniapp-vehicle-profile', data);
export const miniappDeleteVehicle = (params) => api.delete('/miniapp-vehicle-profile', { params });

// Notifications
export const miniappGetNotificationPreferences = () => api.get('/miniapp-get-notification-preferences');
export const miniappUpdateNotificationPreferences = (data) => api.post('/miniapp-update-notification-preferences', data);
export const miniappGetMessages = (params) => api.get('/miniapp-get-messages', { params });
export const miniappMarkMessageRead = (data) => api.post('/miniapp-mark-message-read', data);

// Charging Stations
export const miniappGetStations = (params) => api.get('/miniapp-get-stations', { params });
export const miniappGetStationDetails = (params) => api.get('/miniapp-get-station-details', { params });
export const miniappGetConnectors = (params) => api.get('/miniapp-get-connectors', { params });

// Charging Sessions
export const miniappStartCharging = (data) => api.post('/miniapp-start-charging', data);
export const miniappStartConnectorCharging = (data) => api.post('/miniapp-start-connector-charging', data);
export const miniappStopCharging = (data) => api.post('/miniapp-stop-charging', data);
export const miniappGetSessionStatus = (params) => api.get('/miniapp-get-session-status', { params });
export const miniappGetChargingHistory = (params) => api.get('/miniapp-get-charging-history', { params });

// Support & Feedback
export const miniappCreateSupportTicket = (data) => api.post('/miniapp-create-support-ticket', data);
export const miniappGetSupportTickets = (params) => api.get('/miniapp-get-support-tickets', { params });
export const miniappSubmitFeedback = (data) => api.post('/miniapp-submit-feedback', data);
export const miniappGetFeedback = () => api.get('/miniapp-get-feedback');

// Utility function to set token after login
export const setAuthToken = (token) => {
  if (token) {
    localStorage.setItem('token', token);
    api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  } else {
    localStorage.removeItem('token');
    delete api.defaults.headers.common['Authorization'];
  }
};

// Utility function to get user data from localStorage
export const getCurrentUser = () => {
  const userStr = localStorage.getItem('user');
  return userStr ? JSON.parse(userStr) : null;
};

// Utility function to set user data
export const setCurrentUser = (user) => {
  if (user) {
    localStorage.setItem('user', JSON.stringify(user));
  } else {
    localStorage.removeItem('user');
  }
};

// Utility function to logout
export const logout = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  delete api.defaults.headers.common['Authorization'];
  window.location.href = '/login';
};

export default api;