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

// Response interceptor - handle 401s (optional: add refresh logic later)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('API Error:', error.response?.data || error.message);
    return Promise.reject(error);
  }
);

// Correct named exports for Mini App
export const miniappSignUp = (data) => api.post('/miniapp-sign-up', data);
export const miniappSignIn = (data) => api.post('/miniapp-sign-in', data);

// Charging History endpoint
export const miniappGetChargingHistory = (params) => api.get('/miniapp-get-charging-history', { params });

// Optional: keep these for future use
// Add these to your existing api.js exports:
export const miniappCreateSupportTicket = (data) => api.post('/miniapp-create-support-ticket', data);
export const miniappGetSupportTickets = (params) => api.get('/miniapp-get-support-tickets', { params });
export const miniappMarkMessageRead = (data) => api.post('/miniapp-mark-message-read', data);
export const miniappGetFeedback = () => api.get('/miniapp-get-feedback');
export const miniappSubmitFeedback = (data) => api.post('/miniapp-submit-feedback', data);
export const miniappUpdateDriverProfile = (data) => api.post('/miniapp-update-driver-profile', data);
export const miniappGetNotificationPreferences = () => api.get('/miniapp-get-notification-preferences');
export const miniappUpdateNotificationPreferences = (data) => api.post('/miniapp-update-notification-preferences', data);
export const miniappGetMessages = (params) => api.get('/miniapp-get-messages', { params });
export const miniappGetProfile = () => api.get('/miniapp-get-profile');
export const miniappGetWalletBalance = () => api.get('/miniapp-get-wallet-balance');
export const miniappGetStations = (params) => api.get('/miniapp-get-stations', { params });
export const miniappStartCharging = (data) => api.post('/miniapp-start-charging', data);
export const miniappStopCharging = (data) => api.post('/miniapp-stop-charging', data);
export const miniappGetSessionStatus = (params) => api.get('/miniapp-get-session-status', { params });


export default api;