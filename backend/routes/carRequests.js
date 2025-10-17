import express from 'express';
import { body } from 'express-validator';
import {
  createCarRequest,
  getMyCarRequests,
  getAllCarRequests,
  getCarRequestById,
  updateCarRequest,
  cancelCarRequest,
  getCarRequestStats,
  cleanupExpiredRequests
} from '../controllers/carRequestController.js';
import { authenticate } from '../middleware/auth.js';
import { requireRole } from '../middleware/auth.js';

const router = express.Router();

// Validation rules for car request creation
const carRequestValidation = [
  body('make')
    .trim()
    .notEmpty()
    .withMessage('Car make is required')
    .isLength({ max: 50 })
    .withMessage('Make cannot exceed 50 characters'),
  
  body('model')
    .optional()
    .trim()
    .isLength({ max: 50 })
    .withMessage('Model cannot exceed 50 characters'),
  
  body('yearRange.min')
    .optional()
    .isInt({ min: 1990 })
    .withMessage('Minimum year must be 1990 or later'),
  
  body('yearRange.max')
    .optional()
    .isInt({ max: new Date().getFullYear() + 1 })
    .withMessage('Maximum year cannot be in the future'),
  
  body('preferredColors')
    .optional()
    .isArray()
    .withMessage('Preferred colors must be an array'),
  
  body('preferredColors.*')
    .optional()
    .trim()
    .isLength({ max: 30 })
    .withMessage('Color cannot exceed 30 characters'),
  
  body('fuelType')
    .optional()
    .isIn(['gasoline', 'diesel', 'hybrid', 'electric', 'any'])
    .withMessage('Invalid fuel type'),
  
  body('transmission')
    .optional()
    .isIn(['manual', 'automatic', 'any'])
    .withMessage('Invalid transmission type'),
  
  body('maxBudgetPerDay')
    .isFloat({ min: 1 })
    .withMessage('Maximum budget per day must be at least 1 ETB'),
  
  body('preferredLocation.subCity')
    .optional()
    .isIn([
      'Addis Ketema', 'Akaky Kaliti', 'Arada', 'Bole', 'Gullele',
      'Kirkos', 'Kolfe Keranio', 'Lideta', 'Nifas Silk-Lafto', 'Yeka'
    ])
    .withMessage('Invalid sub-city'),
  
  body('preferredLocation.specificLocation')
    .optional()
    .trim()
    .isLength({ max: 200 })
    .withMessage('Specific location cannot exceed 200 characters'),
  
  body('requiredFeatures')
    .optional()
    .isArray()
    .withMessage('Required features must be an array'),
  
  body('requiredFeatures.*')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Feature cannot exceed 100 characters'),
  
  body('rentalPeriod.startDate')
    .isISO8601()
    .withMessage('Start date must be a valid date')
    .custom((value) => {
      if (new Date(value) < new Date()) {
        throw new Error('Start date cannot be in the past');
      }
      return true;
    }),
  
  body('rentalPeriod.endDate')
    .isISO8601()
    .withMessage('End date must be a valid date')
    .custom((value, { req }) => {
      if (new Date(value) <= new Date(req.body.rentalPeriod.startDate)) {
        throw new Error('End date must be after start date');
      }
      return true;
    }),
  
  body('additionalRequirements')
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Additional requirements cannot exceed 1000 characters'),
  
  body('priority')
    .optional()
    .isIn(['normal', 'high', 'urgent'])
    .withMessage('Invalid priority level')
];

// Validation rules for car request update
const carRequestUpdateValidation = [
  body('make')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Car make cannot be empty')
    .isLength({ max: 50 })
    .withMessage('Make cannot exceed 50 characters'),
  
  body('model')
    .optional()
    .trim()
    .isLength({ max: 50 })
    .withMessage('Model cannot exceed 50 characters'),
  
  body('yearRange.min')
    .optional()
    .isInt({ min: 1990 })
    .withMessage('Minimum year must be 1990 or later'),
  
  body('yearRange.max')
    .optional()
    .isInt({ max: new Date().getFullYear() + 1 })
    .withMessage('Maximum year cannot be in the future'),
  
  body('preferredColors')
    .optional()
    .isArray()
    .withMessage('Preferred colors must be an array'),
  
  body('preferredColors.*')
    .optional()
    .trim()
    .isLength({ max: 30 })
    .withMessage('Color cannot exceed 30 characters'),
  
  body('fuelType')
    .optional()
    .isIn(['gasoline', 'diesel', 'hybrid', 'electric', 'any'])
    .withMessage('Invalid fuel type'),
  
  body('transmission')
    .optional()
    .isIn(['manual', 'automatic', 'any'])
    .withMessage('Invalid transmission type'),
  
  body('maxBudgetPerDay')
    .optional()
    .isFloat({ min: 1 })
    .withMessage('Maximum budget per day must be at least 1 ETB'),
  
  body('preferredLocation.subCity')
    .optional()
    .isIn([
      'Addis Ketema', 'Akaky Kaliti', 'Arada', 'Bole', 'Gullele',
      'Kirkos', 'Kolfe Keranio', 'Lideta', 'Nifas Silk-Lafto', 'Yeka'
    ])
    .withMessage('Invalid sub-city'),
  
  body('preferredLocation.specificLocation')
    .optional()
    .trim()
    .isLength({ max: 200 })
    .withMessage('Specific location cannot exceed 200 characters'),
  
  body('requiredFeatures')
    .optional()
    .isArray()
    .withMessage('Required features must be an array'),
  
  body('requiredFeatures.*')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Feature cannot exceed 100 characters'),
  
  body('rentalPeriod.startDate')
    .optional()
    .isISO8601()
    .withMessage('Start date must be a valid date')
    .custom((value) => {
      if (new Date(value) < new Date()) {
        throw new Error('Start date cannot be in the past');
      }
      return true;
    }),
  
  body('rentalPeriod.endDate')
    .optional()
    .isISO8601()
    .withMessage('End date must be a valid date')
    .custom((value, { req }) => {
      if (req.body.rentalPeriod && req.body.rentalPeriod.startDate) {
        if (new Date(value) <= new Date(req.body.rentalPeriod.startDate)) {
          throw new Error('End date must be after start date');
        }
      }
      return true;
    }),
  
  body('additionalRequirements')
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Additional requirements cannot exceed 1000 characters'),
  
  body('priority')
    .optional()
    .isIn(['normal', 'high', 'urgent'])
    .withMessage('Invalid priority level')
];

// Public routes (no authentication required)
// None for car requests - all require authentication

// Protected routes (authentication required)
router.use(authenticate);

// Customer routes
router.post('/', carRequestValidation, createCarRequest);
router.get('/my-requests', getMyCarRequests);
router.get('/:id', getCarRequestById);
router.put('/:id', carRequestUpdateValidation, updateCarRequest);
router.delete('/:id/cancel', 
  body('reason')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Cancellation reason cannot exceed 500 characters'),
  cancelCarRequest
);

// Admin/Manager only routes
router.get('/', requireRole(['admin', 'manager']), getAllCarRequests);
router.get('/admin/stats', requireRole(['admin', 'manager']), getCarRequestStats);
router.post('/admin/cleanup-expired', requireRole(['admin', 'manager']), cleanupExpiredRequests);

export default router;