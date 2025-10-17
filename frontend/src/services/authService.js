import axios from 'axios'

// Configure axios defaults
axios.defaults.baseURL = import.meta.env.VITE_API_URL || 'http://localhost:5002'

// Add request interceptor to include JWT token
axios.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Add response interceptor to handle token expiration
axios.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

class AuthService {
  // Login user
  async login(credentials) {
    try {
      const response = await axios.post('/api/auth/login', credentials)
      
      if (response.data.success) {
        const { accessToken, user } = response.data.data
        localStorage.setItem('token', accessToken)
        localStorage.setItem('user', JSON.stringify(user))
        return { success: true, user, token: accessToken }
      }
      
      return { success: false, message: response.data.message }
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Login failed',
        errors: error.response?.data?.errors
      }
    }
  }

  // Register user
  async register(userData) {
    try {
      const response = await axios.post('/api/auth/register', userData)
      
      if (response.data.success) {
        return { success: true, message: response.data.message }
      }
      
      return { success: false, message: response.data.message }
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Registration failed',
        errors: error.response?.data?.errors
      }
    }
  }

  // Forgot password
  async forgotPassword(email) {
    try {
      const response = await axios.post('/api/auth/forgot-password', { email })
      
      if (response.data.success) {
        return { success: true, message: response.data.message }
      }
      
      return { success: false, message: response.data.message }
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to send reset email',
        errors: error.response?.data?.errors
      }
    }
  }

  // Reset password
  async resetPassword(token, password) {
    try {
      const response = await axios.post(`/api/auth/reset-password/${token}`, { password })
      
      if (response.data.success) {
        return { success: true, message: response.data.message }
      }
      
      return { success: false, message: response.data.message }
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to reset password',
        errors: error.response?.data?.errors
      }
    }
  }

  // Validate reset token
  async validateResetToken(token) {
    try {
      const response = await axios.post('/api/auth/validate-reset-token', { token })
      return { success: response.data.success }
    } catch (error) {
      return { success: false }
    }
  }

  // Verify email
  async verifyEmail(token) {
    try {
      const response = await axios.get(`/api/auth/verify-email/${token}`)
      
      if (response.data.success) {
        return { success: true, message: response.data.message }
      }
      
      return { success: false, message: response.data.message }
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Email verification failed'
      }
    }
  }

  // Logout user
  logout() {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    window.location.href = '/login'
  }

  // Get current user
  getCurrentUser() {
    try {
      const user = localStorage.getItem('user')
      return user ? JSON.parse(user) : null
    } catch (error) {
      return null
    }
  }

  // Check if user is authenticated
  isAuthenticated() {
    const token = localStorage.getItem('token')
    const user = this.getCurrentUser()
    return !!(token && user)
  }

  // Get JWT token
  getToken() {
    return localStorage.getItem('token')
  }

  // Check if user has specific role
  hasRole(role) {
    const user = this.getCurrentUser()
    return user?.role === role
  }

  // Check if user is admin or manager
  isAdmin() {
    const user = this.getCurrentUser()
    return user?.role === 'admin' || user?.role === 'manager'
  }

  // Check if user is manager
  isManager() {
    const user = this.getCurrentUser()
    return user?.role === 'manager'
  }

  // Refresh user data
  async refreshUser() {
    try {
      const response = await axios.get('/api/auth/profile')
      
      if (response.data.success) {
        const user = response.data.data.user
        localStorage.setItem('user', JSON.stringify(user))
        return { success: true, user }
      }
      
      return { success: false }
    } catch (error) {
      return { success: false }
    }
  }
}

export default new AuthService()