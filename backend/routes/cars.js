import express from 'express';
import Car from '../models/Car.js';
import {
  createCar,
  getCars,
  getCarById,
  updateCar,
  deleteCar,
  getMyCars,
  approveCar,
  rejectCar,
  getPendingCars,
  getApprovalStats,
  searchCars,
  getFilterOptions,
  getCarsByLocation,
  getSimilarCars
} from '../controllers/carController.js';
import {
  validateCarCreationSecure,
  validateCarUpdateSecure,
  validateCarId,
  validateCarApproval,
  validateCarRejection,
  validateSubCity,
  validateSearchQuery
} from '../middleware/validation.js';
import { searchRateLimit, uploadRateLimit } from '../middleware/securityValidation.js';
// Bypass cache middleware to avoid errors
const cacheMiddleware = {
  cars: (req, res, next) => next(),
  medium: (req, res, next) => next(),
  long: (req, res, next) => next(),
  short: (req, res, next) => next(),
  carDetails: (req, res, next) => next()
};
import {
  authenticate,
  customerOnly,
  adminOrManager,
  optionalAuth
} from '../middleware/index.js';
import { uploadCarMedia, handleUploadError } from '../middleware/upload.js';

const router = express.Router();

// Public routes (no authentication required)
// Get all approved cars with filtering and pagination (cached)
router.get('/', cacheMiddleware.cars, optionalAuth, getCars);

// Advanced search with multiple criteria (cached)
router.get('/search/advanced', cacheMiddleware.medium, searchRateLimit, validateSearchQuery, optionalAuth, searchCars);

// Get filter options for frontend dropdowns (long cache)
router.get('/search/filters', cacheMiddleware.long, getFilterOptions);

// Get cars by location (sub-city) (cached)
router.get('/location/:subCity', cacheMiddleware.medium, validateSubCity, optionalAuth, getCarsByLocation);

// Get similar cars (cached)
router.get('/:id/similar', cacheMiddleware.medium, validateCarId, optionalAuth, getSimilarCars);

// Get a specific car by ID (cached)
router.get('/:id', cacheMiddleware.carDetails, validateCarId, optionalAuth, getCarById);

// Protected routes (authentication required)
// Create a new car listing (customers only)
router.post(
  '/',
  uploadCarMedia,
  handleUploadError,
  ...customerOnly,
  validateCarCreationSecure,
  createCar
);

// Get user's own cars
router.get('/my/listings', authenticate, getMyCars);

// Temporary test route to check if cars exist (remove this later)
router.get('/test/all-cars', async (req, res) => {
  try {
    const cars = await Car.find({}).limit(10);
    res.json({
      success: true,
      message: `Found ${cars.length} cars in database`,
      data: {
        cars: cars.map(car => ({
          _id: car._id,
          make: car.make,
          model: car.model,
          owner: car.owner,
          status: car.status
        }))
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Update a car listing (owner or admin/manager)
router.put(
  '/:id',
  uploadCarMedia,
  handleUploadError,
  authenticate,
  validateCarId,
  validateCarUpdateSecure,
  updateCar
);

// Delete a car listing (owner or admin/manager)
router.delete(
  '/:id',
  authenticate,
  validateCarId,
  deleteCar
);

// Admin/Manager only routes
// Get pending cars for approval
router.get('/admin/pending', ...adminOrManager, getPendingCars);

// Get approval statistics
router.get('/admin/stats', ...adminOrManager, getApprovalStats);

// Approve a car listing
router.patch(
  '/:id/approve',
  ...adminOrManager,
  validateCarId,
  validateCarApproval,
  approveCar
);

// Reject a car listing
router.patch(
  '/:id/reject',
  ...adminOrManager,
  validateCarId,
  validateCarRejection,
  rejectCar
);

export default router;