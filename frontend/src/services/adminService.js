import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5002/api';

// Create axios instance with default config
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle token refresh on 401 responses
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      // Token expired, redirect to login
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const adminService = {
  // Car Management
  getPendingCars: async (params = {}) => {
    try {
      const response = await api.get('/cars/admin/pending', { params });
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to get pending cars' };
    }
  },

  getApprovalStats: async () => {
    try {
      const response = await api.get('/cars/admin/stats');
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to get approval stats' };
    }
  },

  approveCar: async (carId, approvalData = {}) => {
    try {
      const response = await api.patch(`/cars/${carId}/approve`, approvalData);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to approve car' };
    }
  },

  rejectCar: async (carId, rejectionData) => {
    try {
      const response = await api.patch(`/cars/${carId}/reject`, rejectionData);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to reject car' };
    }
  },

  // User Management
  getAllUsers: async (params = {}) => {
    try {
      const response = await api.get('/users', { params });
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to get users' };
    }
  },

  updateUserRole: async (userId, role) => {
    try {
      const response = await api.patch(`/users/${userId}/role`, { role });
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to update user role' };
    }
  },

  createAdmin: async (adminData) => {
    try {
      const response = await api.post('/users/admin', adminData);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to create admin' };
    }
  },

  deleteUser: async (userId) => {
    try {
      const response = await api.delete(`/users/${userId}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to delete user' };
    }
  },

  // Dashboard Stats
  getDashboardStats: async () => {
    try {
      const response = await api.get('/admin/dashboard/stats');
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to get dashboard stats' };
    }
  },

  // Commission Management (Manager only)
  getCommissions: async (params = {}) => {
    try {
      const response = await api.get('/commissions', { params });
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to get commissions' };
    }
  },

  getCommissionStats: async (params = {}) => {
    try {
      const response = await api.get('/commissions/stats', { params });
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to get commission stats' };
    }
  },

  markCommissionCollected: async (commissionId, paymentData) => {
    try {
      const response = await api.patch(`/commissions/${commissionId}/collect`, paymentData);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to mark commission as collected' };
    }
  },

  markCommissionFailed: async (commissionId, reason) => {
    try {
      const response = await api.patch(`/commissions/${commissionId}/fail`, { reason });
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to mark commission as failed' };
    }
  }
};

export default adminService;