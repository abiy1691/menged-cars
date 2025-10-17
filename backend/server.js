import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import compression from 'compression';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';
import connectDB from './config/database.js';
import { errorHandler } from './middleware/errorHandler.js';
import { authenticate } from './middleware/auth.js';
import { requireAdminOrManager } from './middleware/roleCheck.js';
import { startScheduler } from './services/schedulerService.js';
import emailService from './services/emailService.js';
import { apiRateLimit, logSecurityEvents, validateUserAgent } from './middleware/securityValidation.js';
import { sanitizeAll } from './middleware/sanitization.js';
import { 
  securityHeaders, 
  corsSecurityCheck, 
  requestMonitoring, 
  ipSecurityCheck,
  requestFingerprinting,
  honeypotMiddleware,
  securityEventLogger as headerSecurityLogger
} from './middleware/securityHeaders.js';
import { tierBasedRateLimit } from './middleware/advancedRateLimit.js';
import { 
  securityEventLogger, 
  attackPatternDetector,
  getSecurityDashboard 
} from './middleware/securityMonitoring.js';
import { 
  trackRequestPerformance,
  getPerformanceMetrics,
  getPerformanceSummary,
  getHealthCheck,
  trackDatabasePerformance
} from './middleware/performanceMonitoring.js';
import { cacheMiddleware, getCacheStats } from './middleware/cache.js';
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const createIndexes = require('./scripts/createIndexes.js');

// Load environment variables
dotenv.config();

// Connect to MongoDB
connectDB();

const app = express();

// Performance monitoring
app.use(trackRequestPerformance);

// Gzip compression for better performance
app.use(compression({
  filter: (req, res) => {
    if (req.headers['x-no-compression']) {
      return false;
    }
    return compression.filter(req, res);
  },
  level: 6,
  threshold: 1024 // Only compress responses larger than 1KB
}));

// Comprehensive security middleware stack
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
      fontSrc: ["'self'", "https://fonts.gstatic.com"],
      imgSrc: ["'self'", "data:", "https://res.cloudinary.com"],
      scriptSrc: ["'self'"],
      connectSrc: ["'self'"],
      frameSrc: ["'none'"],
      objectSrc: ["'none'"],
      mediaSrc: ["'self'", "https://res.cloudinary.com"]
    }
  },
  crossOriginEmbedderPolicy: false
}));

// Enhanced security headers
app.use(securityHeaders);

app.use(cors({
  origin: function (origin, callback) {
    const allowedOrigins = [
      process.env.FRONTEND_URL || 'http://localhost:3000',
      'http://localhost:5173', // Vite dev server
      'http://127.0.0.1:5173'
    ];
    
    // Allow requests with no origin (mobile apps, etc.)
    if (!origin) return callback(null, true);
    
    if (allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
  exposedHeaders: ['X-Total-Count']
}));

// Additional security checks
app.use(corsSecurityCheck);
app.use(requestMonitoring);
app.use(ipSecurityCheck);
app.use(requestFingerprinting);
app.use(honeypotMiddleware);

// Security event logging and attack detection
app.use(logSecurityEvents);
app.use(securityEventLogger);
app.use(attackPatternDetector);
app.use(validateUserAgent);

// Enhanced rate limiting with tiers
app.use('/api/', tierBasedRateLimit.general);

// Body parsing middleware with security
app.use(express.json({ 
  limit: '10mb',
  verify: (req, res, buf) => {
    // Verify JSON payload integrity
    try {
      JSON.parse(buf);
    } catch (e) {
      res.status(400).json({
        success: false,
        message: 'Invalid JSON payload'
      });
      return;
    }
  }
}));
app.use(express.urlencoded({ 
  extended: true, 
  limit: '10mb',
  parameterLimit: 100 // Limit number of parameters
}));

// Apply sanitization to all routes
app.use(sanitizeAll);

// Logging middleware
app.use(morgan('combined'));

// Health check endpoint with performance metrics
app.get('/api/health', (req, res) => {
  res.status(200).json(getHealthCheck());
});

// Performance metrics endpoint (admin/manager only)
app.get('/api/performance/metrics', authenticate, requireAdminOrManager, (req, res) => {
  res.json(getPerformanceMetrics());
});

// Performance summary endpoint (admin/manager only)
app.get('/api/performance/summary', authenticate, requireAdminOrManager, (req, res) => {
  res.json(getPerformanceSummary());
});

// Cache statistics endpoint (admin/manager only)
app.get('/api/cache/stats', authenticate, requireAdminOrManager, (req, res) => {
  res.json(getCacheStats());
});

// Security dashboard endpoint (admin/manager only)
app.get('/api/security/dashboard', authenticate, requireAdminOrManager, getSecurityDashboard);

// Import routes
import authRoutes from './routes/auth.js';
import carRoutes from './routes/cars.js';
import bookingRoutes from './routes/bookings.js';
import commissionRoutes from './routes/commissions.js';
import carRequestRoutes from './routes/carRequests.js';
import notificationRoutes from './routes/notifications.js';
import feedbackRoutes from './routes/feedback.js';
import userRoutes from './routes/users.js';
import uploadRoutes from './routes/upload.js';

// API Routes
app.get('/api', (req, res) => {
  res.json({
    message: 'Welcome to Menged Cars API',
    version: '1.0.0',
    documentation: '/api/docs'
  });
});

// Authentication routes
app.use('/api/auth', authRoutes);

// User routes
app.use('/api/users', userRoutes);

// Car routes
app.use('/api/cars', carRoutes);

// Booking routes
app.use('/api/bookings', bookingRoutes);

// Commission routes
app.use('/api/commissions', commissionRoutes);

// Car request routes
app.use('/api/car-requests', carRequestRoutes);

// Notification routes
app.use('/api/notifications', notificationRoutes);

// Feedback routes
app.use('/api/feedback', feedbackRoutes);

// Upload routes
app.use('/api/upload', uploadRoutes);

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    status: 'error',
    message: `Route ${req.originalUrl} not found`
  });
});

// Global error handler
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

// Export app for testing
export default app;

app.listen(PORT, async () => {
  console.log(`🚀 Menged Cars API server running on port ${PORT}`);
  console.log(`📱 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`🌐 Frontend URL: ${process.env.FRONTEND_URL || 'http://localhost:3000'}`);
  
  // Verify email service configuration
  await emailService.verifyConnection();
  
  // Create database indexes for optimal performance
  if (process.env.NODE_ENV === 'production') {
    try {
      await createIndexes();
      console.log('✅ Database indexes created successfully');
    } catch (error) {
      console.error('❌ Error creating database indexes:', error.message);
    }
  }
  
  // Enable database performance monitoring
  trackDatabasePerformance(require('mongoose'));
  
  // Start scheduled jobs in production
  if (process.env.NODE_ENV === 'production') {
    startScheduler();
  } else {
    console.log('⏰ Scheduled jobs disabled in development mode');
  }
});