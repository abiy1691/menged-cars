import express from 'express';
import { body } from 'express-validator';
import {
  createBooking,
  cancelBooking,
  getMyBookings,
  getBookingsForMyCars,
  getAllBookings,
  scheduleMeeting,
  completeBooking,
  getBookingById
} from '../controllers/bookingController.js';
import { authenticate } from '../middleware/auth.js';
import { requireRole } from '../middleware/roleCheck.js';

const router = express.Router();

// Validation middleware
const createBookingValidation = [
  body('carId')
    .notEmpty()
    .withMessage('Car ID is required')
    .isMongoId()
    .withMessage('Invalid car ID format'),
  body('notes')
    .optional()
    .isLength({ max: 1000 })
    .withMessage('Notes cannot exceed 1000 characters')
];

const cancelBookingValidation = [
  body('reason')
    .optional()
    .isLength({ max: 500 })
    .withMessage('Cancellation reason cannot exceed 500 characters')
];

const scheduleMeetingValidation = [
  body('date')
    .notEmpty()
    .withMessage('Meeting date is required')
    .isISO8601()
    .withMessage('Invalid date format'),
  body('time')
    .notEmpty()
    .withMessage('Meeting time is required')
    .matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/)
    .withMessage('Time must be in HH:MM format'),
  body('place')
    .notEmpty()
    .withMessage('Meeting place is required')
    .isLength({ max: 200 })
    .withMessage('Meeting place cannot exceed 200 characters'),
  body('notes')
    .optional()
    .isLength({ max: 500 })
    .withMessage('Meeting notes cannot exceed 500 characters')
];

const completeBookingValidation = [
  body('finalPrice')
    .optional()
    .isNumeric()
    .withMessage('Final price must be a number')
    .custom((value) => {
      if (value && value < 1) {
        throw new Error('Final price must be at least 1 ETB');
      }
      return true;
    })
];

// Public routes (authenticated users only)
router.use(authenticate);

// Customer routes
router.post('/', createBookingValidation, createBooking);
router.get('/my-bookings', getMyBookings);
router.get('/my-cars-bookings', getBookingsForMyCars);
router.get('/:bookingId', getBookingById);
router.patch('/:bookingId/cancel', cancelBookingValidation, cancelBooking);

// Manager/Admin routes
router.get('/', requireRole(['manager', 'admin']), getAllBookings);
router.patch('/:bookingId/schedule-meeting', 
  requireRole(['manager', 'admin']), 
  scheduleMeetingValidation, 
  scheduleMeeting
);
router.patch('/:bookingId/complete', 
  requireRole(['manager', 'admin']), 
  completeBookingValidation, 
  completeBooking
);

export default router;