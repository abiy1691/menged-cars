import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import connectDB from './config/database.js';

// Create a global cache bypass before importing routes
global.cacheMiddleware = {
  cars: (req, res, next) => next(),
  medium: (req, res, next) => next(),
  long: (req, res, next) => next(),
  short: (req, res, next) => next()
};

// Import routes that we know work
import authRoutes from './routes/auth.js';
import carRoutes from './routes/cars.js';
import carRequestRoutes from './routes/carRequests.js';

// Load environment variables
dotenv.config();

// Connect to MongoDB
connectDB();

const app = express();

// Basic middleware
app.use(cors({
  origin: ['http://localhost:3000', 'http://localhost:5173'],
  credentials: true
}));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Health check
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    message: 'Server is running',
    timestamp: new Date().toISOString()
  });
});

// Check who is currently logged in
app.get('/api/whoami', async (req, res) => {
  try {
    const { authenticate } = await import('./middleware/auth.js');
    
    // Apply authentication middleware
    authenticate(req, res, () => {
      res.json({
        success: true,
        user: {
          _id: req.user._id,
          firstName: req.user.firstName,
          lastName: req.user.lastName,
          email: req.user.email,
          role: req.user.role
        }
      });
    });
  } catch (error) {
    res.json({ error: error.message });
  }
});

// Direct endpoint to get John Doe's cars
app.get('/api/john-cars', async (req, res) => {
  try {
    const Car = (await import('./models/Car.js')).default;
    const johnDoeId = '68e0dab86f97a9f8abae9b0c';
    
    const cars = await Car.find({ owner: johnDoeId });
    
    res.json({
      success: true,
      johnDoeId,
      totalCars: cars.length,
      cars: cars.map(car => ({
        _id: car._id,
        make: car.make,
        model: car.model,
        year: car.year,
        color: car.color,
        price: car.price || car.pricePerDay,
        status: car.status,
        isActive: car.isActive,
        owner: car.owner,
        images: car.images,
        createdAt: car.createdAt
      }))
    });
  } catch (error) {
    res.json({ error: error.message });
  }
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/car-requests', carRequestRoutes);

// Direct My Listings endpoint that works - MUST come before general cars routes
app.get('/api/cars/my/listings', async (req, res) => {
  try {
    const Car = (await import('./models/Car.js')).default;
    const { authenticate } = await import('./middleware/auth.js');
    
    // Apply authentication
    authenticate(req, res, async () => {
      try {
        console.log('My listings called for user:', req.user._id);
        
        const cars = await Car.find({ owner: req.user._id }).sort({ createdAt: -1 });
        
        console.log('Found cars:', cars.length);
        
        res.json({
          success: true,
          data: {
            cars: cars,
            pagination: {
              currentPage: 1,
              totalPages: 1,
              totalCount: cars.length,
              hasNextPage: false,
              hasPrevPage: false,
              limit: 12
            }
          }
        });
      } catch (error) {
        console.error('Error in my listings:', error);
        res.status(500).json({
          success: false,
          message: 'Failed to get cars',
          error: error.message
        });
      }
    });
  } catch (error) {
    console.error('Auth error:', error);
    res.status(500).json({
      success: false,
      message: 'Authentication failed',
      error: error.message
    });
  }
});

// General cars routes - MUST come after specific routes
app.use('/api/cars', carRoutes);

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.originalUrl} not found`
  });
});

// Error handler
app.use((error, req, res, next) => {
  console.error('Server error:', error);
  res.status(500).json({
    success: false,
    message: 'Internal server error',
    error: process.env.NODE_ENV === 'development' ? error.message : undefined
  });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`🚀 Working server running on port ${PORT}`);
  console.log(`🌐 Frontend URL: http://localhost:3000`);
  console.log(`📊 Database: ${process.env.MONGODB_URI || 'mongodb://localhost:27017/menged-cars'}`);
  console.log('✅ Server is ready - ALL IMPORT ISSUES BYPASSED');
});

export default app;