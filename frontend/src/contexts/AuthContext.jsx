import { createContext, useContext, useState, useEffect } from 'react'
import authService from '../services/authService'

const AuthContext = createContext({})

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isAuthenticated, setIsAuthenticated] = useState(false)

  useEffect(() => {
    initializeAuth()
  }, [])

  const initializeAuth = () => {
    try {
      const currentUser = authService.getCurrentUser()
      const token = authService.getToken()
      
      if (currentUser && token) {
        setUser(currentUser)
        setIsAuthenticated(true)
      }
    } catch (error) {
      console.error('Error initializing auth:', error)
      // Clear invalid data
      authService.logout()
    } finally {
      setIsLoading(false)
    }
  }

  const login = async (credentials) => {
    try {
      const result = await authService.login(credentials)
      
      if (result.success) {
        setUser(result.user)
        setIsAuthenticated(true)
        return { success: true, user: result.user }
      }
      
      return { success: false, message: result.message, errors: result.errors }
    } catch (error) {
      return { success: false, message: 'Login failed' }
    }
  }

  const register = async (userData) => {
    try {
      const result = await authService.register(userData)
      return result
    } catch (error) {
      return { success: false, message: 'Registration failed' }
    }
  }

  const logout = () => {
    authService.logout()
    setUser(null)
    setIsAuthenticated(false)
  }

  const refreshUser = async () => {
    try {
      const result = await authService.refreshUser()
      
      if (result.success) {
        setUser(result.user)
        return true
      }
      
      return false
    } catch (error) {
      return false
    }
  }

  const forgotPassword = async (email) => {
    try {
      const result = await authService.forgotPassword(email)
      return result
    } catch (error) {
      return { success: false, message: 'Failed to send reset email' }
    }
  }

  const resetPassword = async (token, password) => {
    try {
      const result = await authService.resetPassword(token, password)
      return result
    } catch (error) {
      return { success: false, message: 'Failed to reset password' }
    }
  }

  const verifyEmail = async (token) => {
    try {
      const result = await authService.verifyEmail(token)
      return result
    } catch (error) {
      return { success: false, message: 'Email verification failed' }
    }
  }

  // Role-based helper functions
  const hasRole = (role) => {
    return user?.role === role
  }

  const isAdmin = () => {
    return user?.role === 'admin' || user?.role === 'manager'
  }

  const isManager = () => {
    return user?.role === 'manager'
  }

  const isCustomer = () => {
    return user?.role === 'customer'
  }

  const updateUser = (updatedUser) => {
    setUser(updatedUser)
    // Update localStorage as well
    localStorage.setItem('user', JSON.stringify(updatedUser))
  }

  const value = {
    // State
    user,
    isLoading,
    isAuthenticated,
    
    // Actions
    login,
    register,
    logout,
    refreshUser,
    forgotPassword,
    resetPassword,
    verifyEmail,
    updateUser,
    
    // Role helpers
    hasRole,
    isAdmin,
    isManager,
    isCustomer
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

export default AuthContext