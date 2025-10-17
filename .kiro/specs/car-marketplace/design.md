# Design Document - Menged Cars Marketplace

## Overview

Menged Cars is a modern, professional car marketplace platform for Addis Ababa, Ethiopia. The platform features a sophisticated broker-mediated transaction system where managers coordinate all buyer-seller interactions, ensuring privacy and security. The design emphasizes a premium user experience with modern animations, consistent branding, and intuitive navigation.

## Architecture

### System Architecture
```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   React Client  │────│  Express API    │────│  MongoDB Atlas  │
│   (Frontend)    │    │   (Backend)     │    │   (Database)    │
└─────────────────┘    └─────────────────┘    └─────────────────┘
         │                       │                       │
         │              ┌─────────────────┐              │
         └──────────────│  Cloudinary     │──────────────┘
                        │  (Image/Video)  │
                        └─────────────────┘
```

### Technology Stack
- **Frontend**: React 18 + Vite + Tailwind CSS
- **Backend**: Node.js + Express.js
- **Database**: MongoDB Atlas
- **Authentication**: JWT tokens
- **File Storage**: Cloudinary
- **Email**: Nodemailer

## Components and Interfaces

### Frontend Component Architecture

#### Core Layout Components
```
Layout/
├── Header.jsx - Navigation, user menu, search
├── Footer.jsx - Company info, links, contact
├── Navbar.jsx - Main navigation with role-based menus
└── ProtectedRoute.jsx - Route guards for authenticated users
```

#### Feature Components
```
Cars/
├── CarCard.jsx - Individual car display with animations
├── CarList.jsx - Grid/list view with filtering
├── CarDetails.jsx - Full car information modal
├── CarForm.jsx - Add/edit car form with validation
├── CarFilters.jsx - Advanced filtering sidebar
└── BookingForm.jsx - Car booking interface

Auth/
├── LoginForm.jsx - JWT authentication
├── RegisterForm.jsx - User registration
├── ForgotPassword.jsx - Password reset request
└── ResetPassword.jsx - New password creation

Admin/
├── AdminDashboard.jsx - Role-based dashboard
├── CarApproval.jsx - Car listing approval interface
├── BookingManagement.jsx - Booking coordination
├── UserManagement.jsx - User role management
├── FeedbackManagement.jsx - Customer support
└── CommissionReport.jsx - Financial reporting (manager only)
```

### Backend API Architecture

#### Controllers Structure
```
Controllers/
├── authController.js - Authentication & authorization
├── carController.js - Car CRUD operations
├── bookingController.js - Booking management
├── userController.js - User profile management
├── adminController.js - Administrative functions
└── feedbackController.js - Communication system
```

#### Middleware Stack
```
Middleware/
├── auth.js - JWT token validation
├── roleCheck.js - Role-based access control
├── validation.js - Request data validation
├── upload.js - File upload handling
└── errorHandler.js - Global error management
```

## Data Models

### User Model (users collection)
```javascript
{
  _id: ObjectId,
  firstName: String (required),
  lastName: String (required),
  email: String (required, unique),
  passwordHash: String (required),
  role: String (enum: ["customer", "admin", "manager"]),
  phone: String (required),
  gender: String (enum: ["male", "female"]),
  isVerified: Boolean (default: false),
  address: {
    city: String (default: "Addis Ababa"),
    region: String,
    street: String
  },
  createdAt: Date,
  updatedAt: Date
}
```

### Car Model (cars collection)
```javascript
{
  _id: ObjectId,
  ownerId: ObjectId (ref: User),
  brand: String (required),
  model: String (required),
  year: Number (required),
  type: String (enum: ["brand new", "used"]),
  mileage: Number (required),
  price: Number (required),
  negotiable: String (enum: ["yes", "no"]),
  finalPrice: Number,
  condition: String (required),
  color: String (required),
  transmission: String (enum: ["manual", "automatic"]),
  fuelType: String (required),
  engine: String (required),
  description: String (required),
  images: [String] (required),
  videos: [String],
  status: String (enum: ["pending", "approved", "rejected", "booked", "completed"]),
  approvedBy: ObjectId (ref: User),
  bookedBy: ObjectId (ref: User),
  bookingId: ObjectId (ref: Booking),
  location: {
    city: String (default: "Addis Ababa"),
    subCity: String (enum: Addis Ababa sub-cities),
    woreda: String,
    specialPlace: String
  },
  createdAt: Date,
  updatedAt: Date
}
```

### Booking Model (bookings collection)
```javascript
{
  _id: ObjectId,
  carId: ObjectId (ref: Car),
  customerId: ObjectId (ref: User),
  ownerId: ObjectId (ref: User),
  bookingDate: Date (required),
  meetingSchedule: {
    date: Date,
    time: String,
    place: String
  },
  status: String (enum: ["booked", "cancelled", "completed"]),
  approvedBy: ObjectId (ref: User),
  notes: String,
  createdAt: Date,
  updatedAt: Date
}
```

### Additional Models
- **Commission**: Tracks 2% commission on completed sales
- **Feedback**: Customer-admin communication system
- **Rules**: Platform rules and regulations
- **CarRequest**: Premium car request feature

## UI/UX Design System

### Color Palette
```css
/* Primary Colors - Ethiopian Flag Inspired */
--primary-green: #228B22;      /* Forest Green */
--primary-yellow: #FFD700;     /* Gold */
--primary-red: #DC143C;        /* Crimson */

/* Modern Accent Colors */
--accent-blue: #2563EB;        /* Blue 600 */
--accent-indigo: #4F46E5;      /* Indigo 600 */

/* Neutral Colors */
--gray-50: #F9FAFB;
--gray-100: #F3F4F6;
--gray-200: #E5E7EB;
--gray-300: #D1D5DB;
--gray-400: #9CA3AF;
--gray-500: #6B7280;
--gray-600: #4B5563;
--gray-700: #374151;
--gray-800: #1F2937;
--gray-900: #111827;

/* Status Colors */
--success: #10B981;
--warning: #F59E0B;
--error: #EF4444;
--info: #3B82F6;
```

### Typography Scale
```css
/* Font Family */
font-family: 'Inter', 'Segoe UI', system-ui, sans-serif;

/* Font Sizes */
--text-xs: 0.75rem;     /* 12px */
--text-sm: 0.875rem;    /* 14px */
--text-base: 1rem;      /* 16px */
--text-lg: 1.125rem;    /* 18px */
--text-xl: 1.25rem;     /* 20px */
--text-2xl: 1.5rem;     /* 24px */
--text-3xl: 1.875rem;   /* 30px */
--text-4xl: 2.25rem;    /* 36px */
--text-5xl: 3rem;       /* 48px */
```

### Animation & Transitions
```css
/* Smooth transitions */
transition-all: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
transition-colors: color 0.15s ease-in-out, background-color 0.15s ease-in-out;
transition-transform: transform 0.15s ease-in-out;

/* Hover effects */
hover:scale-105: transform: scale(1.05);
hover:shadow-lg: box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);

/* Loading animations */
animate-pulse: animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
animate-bounce: animation: bounce 1s infinite;
animate-spin: animation: spin 1s linear infinite;
```

## Landing Page Design

### Hero Section
- **Full-screen hero** with high-quality car imagery
- **Animated gradient background** with Ethiopian flag colors
- **Search bar** with location-based filtering
- **Call-to-action buttons** with hover animations
- **Statistics counter** (cars sold, active listings, satisfied customers)

### Car Brand Carousel
- **Horizontal sliding logos** of famous car brands
- **Infinite loop animation** using CSS transforms
- **Hover effects** with brand highlighting
- **Responsive design** for mobile devices

### Featured Cars Section
- **Grid layout** with car cards
- **Image hover effects** with overlay information
- **Price animations** and status badges
- **Quick view modals** with smooth transitions

### Trust Indicators
- **Security badges** and certifications
- **Customer testimonials** with star ratings
- **Process explanation** with animated icons
- **Contact information** with Ethiopian context

## Required Tailwind CSS Packages & Plugins

### Core Packages
```json
{
  "tailwindcss": "^3.4.0",
  "@tailwindcss/forms": "^0.5.7",
  "@tailwindcss/typography": "^0.5.10",
  "@tailwindcss/aspect-ratio": "^0.4.2",
  "@tailwindcss/container-queries": "^0.1.1"
}
```

### Animation & UI Enhancement Packages
```json
{
  "framer-motion": "^10.16.0",
  "react-spring": "^9.7.0",
  "react-intersection-observer": "^9.5.0",
  "react-hot-toast": "^2.4.0",
  "react-loading-skeleton": "^3.3.0",
  "swiper": "^11.0.0",
  "aos": "^2.3.4"
}
```

### Custom Tailwind Configuration
```javascript
// tailwind.config.js
module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          green: '#228B22',
          yellow: '#FFD700',
          red: '#DC143C'
        },
        accent: {
          blue: '#2563EB',
          indigo: '#4F46E5'
        }
      },
      animation: {
        'slide-right': 'slideRight 20s linear infinite',
        'fade-in-up': 'fadeInUp 0.6s ease-out',
        'scale-in': 'scaleIn 0.3s ease-out',
        'bounce-slow': 'bounce 3s infinite'
      },
      keyframes: {
        slideRight: {
          '0%': { transform: 'translateX(-100%)' },
          '100%': { transform: 'translateX(100%)' }
        },
        fadeInUp: {
          '0%': { opacity: '0', transform: 'translateY(30px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' }
        },
        scaleIn: {
          '0%': { opacity: '0', transform: 'scale(0.9)' },
          '100%': { opacity: '1', transform: 'scale(1)' }
        }
      }
    }
  },
  plugins: [
    require('@tailwindcss/forms'),
    require('@tailwindcss/typography'),
    require('@tailwindcss/aspect-ratio'),
    require('@tailwindcss/container-queries')
  ]
}
```

## Error Handling

### Frontend Error Boundaries
- **Global error boundary** for unhandled React errors
- **API error handling** with user-friendly messages
- **Form validation** with real-time feedback
- **Network error recovery** with retry mechanisms

### Backend Error Management
- **Centralized error handler** middleware
- **Validation error responses** with field-specific messages
- **Authentication error handling** with proper HTTP status codes
- **Database error logging** and user notification

## Testing Strategy

### Frontend Testing
- **Component testing** with React Testing Library
- **Integration testing** for user workflows
- **E2E testing** with Cypress for critical paths
- **Visual regression testing** for UI consistency

### Backend Testing
- **Unit testing** for controllers and services
- **Integration testing** for API endpoints
- **Database testing** with test fixtures
- **Authentication testing** for security validation

## Security Considerations

### Authentication & Authorization
- **JWT token management** with refresh tokens
- **Role-based access control** for all endpoints
- **Password hashing** with bcrypt
- **Email verification** for account activation

### Data Protection
- **Input validation** and sanitization
- **SQL injection prevention** with parameterized queries
- **XSS protection** with content security policies
- **Rate limiting** for API endpoints

### File Upload Security
- **File type validation** for images and videos
- **File size limits** to prevent abuse
- **Virus scanning** integration
- **Secure file storage** with Cloudinary

This design provides a comprehensive foundation for building a modern, secure, and user-friendly car marketplace platform that meets all the specified requirements while maintaining professional standards and Ethiopian cultural context.