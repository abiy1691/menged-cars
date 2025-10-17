import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { Suspense, lazy } from 'react'
import { Header, Footer } from './components/common'
import LoadingSpinner from './components/common/LoadingSpinner'
import ErrorBoundary from './components/common/ErrorBoundary'
import ProtectedRoute from './components/common/ProtectedRoute'

// Lazy load components for code splitting
const LandingPage = lazy(() => import('./components/landing/LandingPage'))
const CarListingPage = lazy(() => import('./components/cars/CarListingPage'))
const LoginPage = lazy(() => import('./pages/LoginPage'))
const RegisterForm = lazy(() => import('./components/auth/RegisterForm'))
const ForgotPassword = lazy(() => import('./components/auth/ForgotPassword'))
const ResetPassword = lazy(() => import('./components/auth/ResetPassword'))
const CarDetails = lazy(() => import('./components/cars/CarDetails'))
const CarEditPage = lazy(() => import('./components/cars/CarEditPage'))
const CarForm = lazy(() => import('./components/cars/CarForm'))
const AdminDashboard = lazy(() => import('./components/admin/AdminDashboard'))
const UserProfile = lazy(() => import('./components/user/UserProfile'))
const MyBookings = lazy(() => import('./components/user/MyBookings'))
const MyListings = lazy(() => import('./components/user/MyListings'))
const CarRequests = lazy(() => import('./components/user/CarRequests'))

const Dashboard = lazy(() => import('./components/dashboard/Dashboard'))

function App() {
  return (
    <ErrorBoundary>
      <Router>
        <div className="min-h-screen bg-gray-50">
          <Header />
          
          <main>
            <Suspense fallback={<LoadingSpinner />}>
              <Routes>
                {/* Public routes - redirect to dashboard if authenticated */}
                <Route 
                  path="/" 
                  element={
                    <ProtectedRoute requireAuth={false}>
                      <LandingPage />
                    </ProtectedRoute>
                  } 
                />
                <Route 
                  path="/login" 
                  element={
                    <ProtectedRoute requireAuth={false}>
                      <LoginPage />
                    </ProtectedRoute>
                  } 
                />
                <Route 
                  path="/register" 
                  element={
                    <ProtectedRoute requireAuth={false}>
                      <RegisterForm />
                    </ProtectedRoute>
                  } 
                />
                <Route 
                  path="/forgot-password" 
                  element={
                    <ProtectedRoute requireAuth={false}>
                      <ForgotPassword />
                    </ProtectedRoute>
                  } 
                />
                <Route 
                  path="/reset-password/:token" 
                  element={
                    <ProtectedRoute requireAuth={false}>
                      <ResetPassword />
                    </ProtectedRoute>
                  } 
                />

                {/* Public routes that don't redirect */}
                <Route path="/cars" element={<CarListingPage />} />
                <Route 
                  path="/cars/:id/edit" 
                  element={
                    <ProtectedRoute>
                      <CarEditPage />
                    </ProtectedRoute>
                  } 
                />
                <Route path="/cars/:id" element={<CarDetails />} />

                {/* Protected routes - require authentication */}
                <Route 
                  path="/dashboard" 
                  element={
                    <ProtectedRoute>
                      <Dashboard />
                    </ProtectedRoute>
                  } 
                />
                <Route 
                  path="/sell" 
                  element={
                    <ProtectedRoute>
                      <CarForm />
                    </ProtectedRoute>
                  } 
                />
                <Route 
                  path="/edit-car/:id" 
                  element={
                    <ProtectedRoute>
                      <CarForm />
                    </ProtectedRoute>
                  } 
                />
                <Route 
                  path="/admin" 
                  element={
                    <ProtectedRoute>
                      <AdminDashboard />
                    </ProtectedRoute>
                  } 
                />
                <Route 
                  path="/profile" 
                  element={
                    <ProtectedRoute>
                      <UserProfile />
                    </ProtectedRoute>
                  } 
                />
                <Route 
                  path="/my-bookings" 
                  element={
                    <ProtectedRoute>
                      <MyBookings />
                    </ProtectedRoute>
                  } 
                />
                <Route 
                  path="/my-listings" 
                  element={
                    <ProtectedRoute>
                      <MyListings />
                    </ProtectedRoute>
                  } 
                />
                <Route 
                  path="/car-requests" 
                  element={
                    <ProtectedRoute>
                      <CarRequests />
                    </ProtectedRoute>
                  } 
                />

              </Routes>
            </Suspense>
          </main>

          <Footer />

          <Toaster 
            position="top-right"
            toastOptions={{
              duration: 4000,
              style: {
                background: '#363636',
                color: '#fff',
              },
            }}
          />
        </div>
      </Router>
    </ErrorBoundary>
  )
}

export default App