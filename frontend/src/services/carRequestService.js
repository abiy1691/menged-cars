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

export const carRequestService = {
  // Create a new car request
  createCarRequest: async (requestData) => {
    try {
      const response = await api.post('/car-requests', requestData);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to create car request' };
    }
  },

  // Get user's car requests
  getMyCarRequests: async (params = {}) => {
    try {
      const response = await api.get('/car-requests/my-requests', { params });
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to get car requests' };
    }
  },

  // Get car request by ID
  getCarRequestById: async (requestId) => {
    try {
      const response = await api.get(`/car-requests/${requestId}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to get car request details' };
    }
  },

  // Update car request
  updateCarRequest: async (requestId, requestData) => {
    try {
      const response = await api.put(`/car-requests/${requestId}`, requestData);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to update car request' };
    }
  },

  // Cancel car request
  cancelCarRequest: async (requestId, reason = '') => {
    try {
      const response = await api.patch(`/car-requests/${requestId}/cancel`, { reason });
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to cancel car request' };
    }
  },

  // Delete car request
  deleteCarRequest: async (requestId) => {
    try {
      const response = await api.delete(`/car-requests/${requestId}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to delete car request' };
    }
  },

  // Admin/Manager: Get all car requests
  getAllCarRequests: async (params = {}) => {
    try {
      const response = await api.get('/car-requests', { params });
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to get all car requests' };
    }
  },

  // Get matched cars for a request
  getMatchedCars: async (requestId) => {
    try {
      const response = await api.get(`/car-requests/${requestId}/matches`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to get matched cars' };
    }
  }
};

export default carRequestService;