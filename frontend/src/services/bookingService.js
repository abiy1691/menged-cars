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

export const bookingService = {
  // Create a new booking
  createBooking: async (bookingData) => {
    try {
      const response = await api.post('/bookings', bookingData);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to create booking' };
    }
  },

  // Get user's bookings (as customer)
  getMyBookings: async (params = {}) => {
    try {
      const response = await api.get('/bookings/my-bookings', { params });
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to get bookings' };
    }
  },

  // Get bookings for user's cars (as owner)
  getBookingsForMyCars: async (params = {}) => {
    try {
      const response = await api.get('/bookings/my-cars-bookings', { params });
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to get car bookings' };
    }
  },

  // Get booking by ID
  getBookingById: async (bookingId) => {
    try {
      const response = await api.get(`/bookings/${bookingId}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to get booking details' };
    }
  },

  // Cancel booking
  cancelBooking: async (bookingId, reason = '') => {
    try {
      const response = await api.patch(`/bookings/${bookingId}/cancel`, { reason });
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to cancel booking' };
    }
  },

  // Admin/Manager: Get all bookings
  getAllBookings: async (params = {}) => {
    try {
      const response = await api.get('/bookings', { params });
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to get all bookings' };
    }
  },

  // Admin/Manager: Schedule meeting
  scheduleMeeting: async (bookingId, meetingData) => {
    try {
      const response = await api.patch(`/bookings/${bookingId}/schedule-meeting`, meetingData);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to schedule meeting' };
    }
  },

  // Admin/Manager: Complete booking
  completeBooking: async (bookingId, completionData = {}) => {
    try {
      const response = await api.patch(`/bookings/${bookingId}/complete`, completionData);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to complete booking' };
    }
  }
};

export default bookingService;