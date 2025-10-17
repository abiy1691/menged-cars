import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { LoginForm, RegisterForm, ForgotPassword, ResetPassword } from './index'

const AuthDemo = () => {
  const [currentView, setCurrentView] = useState('login') // 'login', 'register', 'forgot', 'reset'

  const handleLoginSuccess = (user) => {
    console.log('Login successful:', user)
    // Handle successful login (e.g., redirect to dashboard)
  }

  const handleRegisterSuccess = () => {
    console.log('Registration successful')
    // Handle successful registration (e.g., show success message)
    setCurrentView('login')
  }

  const handleForgotPasswordSuccess = () => {
    console.log('Password reset email sent')
    // Handle successful password reset request
  }

  const handleResetPasswordSuccess = () => {
    console.log('Password reset successful')
    // Handle successful password reset
    setCurrentView('login')
  }

  const renderCurrentView = () => {
    switch (currentView) {
      case 'login':
        return (
          <LoginForm
            onSuccess={handleLoginSuccess}
            onSwitchToRegister={() => setCurrentView('register')}
            onSwitchToForgotPassword={() => setCurrentView('forgot')}
          />
        )
      case 'register':
        return (
          <RegisterForm
            onSuccess={handleRegisterSuccess}
            onSwitchToLogin={() => setCurrentView('login')}
          />
        )
      case 'forgot':
        return (
          <ForgotPassword
            onBackToLogin={() => setCurrentView('login')}
          />
        )
      case 'reset':
        return (
          <ResetPassword
            onSuccess={handleResetPasswordSuccess}
          />
        )
      default:
        return null
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-green/10 via-primary-yellow/5 to-primary-red/10 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentView}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
          >
            {renderCurrentView()}
          </motion.div>
        </AnimatePresence>
        
        {/* Demo Navigation */}
        <div className="mt-8 p-4 bg-white/50 rounded-lg backdrop-blur-sm">
          <p className="text-sm text-gray-600 mb-2">Demo Navigation:</p>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setCurrentView('login')}
              className={`px-3 py-1 text-xs rounded ${
                currentView === 'login' 
                  ? 'bg-primary-green text-white' 
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              Login
            </button>
            <button
              onClick={() => setCurrentView('register')}
              className={`px-3 py-1 text-xs rounded ${
                currentView === 'register' 
                  ? 'bg-primary-green text-white' 
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              Register
            </button>
            <button
              onClick={() => setCurrentView('forgot')}
              className={`px-3 py-1 text-xs rounded ${
                currentView === 'forgot' 
                  ? 'bg-primary-green text-white' 
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              Forgot Password
            </button>
            <button
              onClick={() => setCurrentView('reset')}
              className={`px-3 py-1 text-xs rounded ${
                currentView === 'reset' 
                  ? 'bg-primary-green text-white' 
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              Reset Password
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default AuthDemo