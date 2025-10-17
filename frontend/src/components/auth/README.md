# Authentication Components

This directory contains all authentication-related components for the Menged Cars marketplace application.

## Components Overview

### Core Authentication Components

#### 1. LoginForm
- **Purpose**: User login with JWT integration
- **Features**:
  - Email/password validation
  - JWT token storage
  - Loading states and error handling
  - "Remember me" functionality
  - Links to register and forgot password

#### 2. RegisterForm
- **Purpose**: User registration with email verification
- **Features**:
  - Multi-step form (personal info → contact details)
  - Comprehensive validation
  - Ethiopian phone number validation
  - Progress indicator
  - Email verification flow

#### 3. ForgotPassword
- **Purpose**: Password reset request
- **Features**:
  - Email validation
  - Reset link sending
  - Resend functionality
  - Success confirmation

#### 4. ResetPassword
- **Purpose**: Password reset with token validation
- **Features**:
  - Token validation
  - Password confirmation
  - Loading states
  - Automatic redirect to login

#### 5. EmailVerification
- **Purpose**: Email verification after registration
- **Features**:
  - Token-based verification
  - Success/error states
  - Automatic redirect

### Supporting Components

#### AuthDemo
- **Purpose**: Demonstration of all auth components
- **Features**: Navigation between different auth states

## Services

### AuthService
Centralized authentication service that handles:
- JWT token management
- API calls to backend
- Local storage management
- Role-based access control
- Automatic token refresh

## Context

### AuthContext
React context for global authentication state management:
- User state management
- Authentication status
- Role-based helpers
- Authentication actions

## Usage Examples

### Basic Setup

```jsx
// App.jsx
import { AuthProvider } from './contexts/AuthContext'
import { BrowserRouter } from 'react-router-dom'

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        {/* Your app components */}
      </AuthProvider>
    </BrowserRouter>
  )
}
```

### Using Authentication Components

```jsx
// Login Page
import { LoginForm } from './components/auth'
import { useAuth } from './contexts/AuthContext'
import { useNavigate } from 'react-router-dom'

const LoginPage = () => {
  const { login } = useAuth()
  const navigate = useNavigate()

  const handleLoginSuccess = (user) => {
    // Redirect based on user role
    if (user.role === 'admin' || user.role === 'manager') {
      navigate('/admin/dashboard')
    } else {
      navigate('/')
    }
  }

  return (
    <LoginForm
      onSuccess={handleLoginSuccess}
      onSwitchToRegister={() => navigate('/register')}
      onSwitchToForgotPassword={() => navigate('/forgot-password')}
    />
  )
}
```

### Protected Routes

```jsx
import { ProtectedRoute } from './components/common'

// Protect admin routes
<ProtectedRoute requiredRole="admin">
  <AdminDashboard />
</ProtectedRoute>

// Protect authenticated routes
<ProtectedRoute requireAuth={true}>
  <UserProfile />
</ProtectedRoute>

// Public routes (redirect if authenticated)
<ProtectedRoute requireAuth={false}>
  <LoginForm />
</ProtectedRoute>
```

### Using Auth Hook

```jsx
import { useAuth } from './contexts/AuthContext'

const UserProfile = () => {
  const { user, logout, isAdmin, isManager } = useAuth()

  return (
    <div>
      <h1>Welcome, {user.firstName}!</h1>
      <p>Role: {user.role}</p>
      
      {isAdmin() && (
        <button>Admin Panel</button>
      )}
      
      {isManager() && (
        <button>Manager Dashboard</button>
      )}
      
      <button onClick={logout}>Logout</button>
    </div>
  )
}
```

## API Integration

The components expect the following backend endpoints:

- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration
- `POST /api/auth/forgot-password` - Request password reset
- `POST /api/auth/reset-password` - Reset password with token
- `POST /api/auth/validate-reset-token` - Validate reset token
- `POST /api/auth/verify-email` - Verify email with token
- `GET /api/auth/me` - Get current user info

## Styling

Components use Tailwind CSS with custom color scheme:
- Primary colors: Ethiopian flag inspired (green, yellow, red)
- Animations: Framer Motion for smooth transitions
- Responsive design: Mobile-first approach

## Requirements Fulfilled

This implementation satisfies the following requirements:

### Requirement 1.1: User Registration
- ✅ Customer account creation with seller/buyer capabilities
- ✅ Multi-step registration form
- ✅ Email verification flow

### Requirement 1.2: User Authentication
- ✅ JWT token authentication
- ✅ Secure session management
- ✅ Automatic token refresh

### Requirement 1.4: Password Reset
- ✅ Secure reset link via email
- ✅ Token-based password reset

### Requirement 1.5: Password Reset Completion
- ✅ New password creation
- ✅ Token validation

## Security Features

- Input validation and sanitization
- JWT token management
- Secure password handling
- CSRF protection ready
- Role-based access control
- Automatic logout on token expiration

## Testing

To test the authentication components:

1. Use the `AuthDemo` component for visual testing
2. Mock the `authService` for unit testing
3. Test with different user roles
4. Verify error handling scenarios

## Dependencies

- React 18+
- React Router DOM
- Framer Motion
- React Hot Toast
- Axios
- Tailwind CSS