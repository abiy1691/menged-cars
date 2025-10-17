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
      localStorage.removeUser('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const feedbackService = {
  // Submit feedback
  submitFeedback: async (feedbackData) => {
    try {
      const response = await api.post('/feedback', feedbackData);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to submit feedback' };
    }
  },

  // Get user's feedback
  getMyFeedback: async (params = {}) => {
    try {
      const response = await api.get('/feedback/my-feedback', { params });
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to get feedback' };
    }
  },

  // Admin/Manager: Get all feedback
  getAllFeedback: async (params = {}) => {
    try {
      const response = await api.get('/feedback', { params });
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to get all feedback' };
    }
  },

  // Admin/Manager: Respond to feedback
  respondToFeedback: async (feedbackId, response) => {
    try {
      const result = await api.patch(`/feedback/${feedbackId}/respond`, { response });
      return result.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to respond to feedback' };
    }
  },

  // Admin/Manager: Update feedback status
  updateFeedbackStatus: async (feedbackId, status) => {
    try {
      const response = await api.patch(`/feedback/${feedbackId}/status`, { status });
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to update feedback status' };
    }
  },

  // Admin/Manager: Escalate feedback
  escalateFeedback: async (feedbackId, escalationData) => {
    try {
      const response = await api.patch(`/feedback/${feedbackId}/escalate`, escalationData);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to escalate feedback' };
    }
  },

  // Admin/Manager: Assign feedback
  assignFeedback: async (feedbackId, assignmentData) => {
    try {
      const response = await api.patch(`/feedback/${feedbackId}/assign`, assignmentData);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to assign feedback' };
    }
  },

  // Get feedback statistics
  getFeedbackStats: async () => {
    try {
      const response = await api.get('/feedback/stats');
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to get feedback statistics' };
    }
  }
};

export default feedbackService;