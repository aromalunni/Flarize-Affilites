// API Client for Flarize Backend
// Handles all HTTP requests to FastAPI backend

import axios from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

// Create axios instance with defaults
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to requests
api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

// Handle auth errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && typeof window !== 'undefined') {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/';
    }
    return Promise.reject(error);
  }
);

// Auth APIs
export const authAPI = {
  register: (data: any) => api.post('/api/auth/register', data),
  login: (data: any) => api.post('/api/auth/login', data),
};

// Affiliate APIs
export const affiliateAPI = {
  getProfile: () => api.get('/api/affiliates/profile'),
  updateProfile: (data: any) => api.put('/api/affiliates/profile', data),
  updateBankDetails: (data: any) => api.put('/api/affiliates/bank-details', data),
  getStats: () => api.get('/api/affiliates/stats'),
  getReferrals: () => api.get('/api/affiliates/referrals'),
};

// Leads APIs
export const leadsAPI = {
  submit: (data: any) => api.post('/api/leads/submit', data),
  getMyLeads: (params?: any) => api.get('/api/leads/my-leads', { params }),
  getLeadDetail: (leadId: string) => api.get(`/api/leads/my-leads/${leadId}`),
  getStats: () => api.get('/api/leads/stats'),
};

// Wallet APIs (uses affiliates/profile for balance)
export const walletAPI = {
  getBalance: () => api.get('/api/affiliates/profile'),
  getTransactions: () => api.get('/api/withdrawals/'),
};

// Withdrawals APIs
export const withdrawalsAPI = {
  request: (amount: number) => api.post(`/api/withdrawals/request?amount=${amount}`),
  getMyRequests: () => api.get('/api/withdrawals/'),
  getBalance: () => api.get('/api/withdrawals/balance'),
};

// KYC APIs
export const kycAPI = {
  uploadDocument: (formData: FormData) => api.post('/api/kyc/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  getStatus: () => api.get('/api/kyc/status'),
};

// Notifications APIs
export const notificationsAPI = {
  getAll: (params?: any) => api.get('/api/notifications/', { params }),
  markAsRead: (id: number) => api.patch(`/api/notifications/${id}/read`),
  markAllAsRead: () => api.patch('/api/notifications/read-all'),
  getUnreadCount: () => api.get('/api/notifications/unread-count'),
};

// Reports APIs (for leaderboard etc)
export const reportsAPI = {
  getTopAffiliates: (limit?: number) => api.get('/api/reports/top-affiliates', { params: { limit } }),
};

// Incentives APIs
export const incentivesAPI = {
  getAll: () => api.get('/api/incentives/'),
  getStats: () => api.get('/api/incentives/stats'),
};

export default api;
