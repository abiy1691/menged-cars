import express from 'express';
import { body } from 'express-validator';
import { authenticate } from '../middleware/auth.js';
import { uploadSingleImage } from '../middleware/upload.js';
import {
  updateProfile,
  changePassword,
  uploadProfilePicture,
  getUserCarListings,
  getUserBookingHistory,
  cancelBooking
} from '../controllers/userController.js';

const router = express.Router();

// Validation middleware
const validateProfileUpdate = [
  body('phone')
    .optional()
    .matches(/^(\+251|0)[79]\d{8}$/)
    .withMessage('Please provide a valid Ethiopian phone number'),
  body('email')
    .optional()
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email address')
];

const validatePasswordChange = [
  body('currentPassword')
    .notEmpty()
    .withMessage('Current password is required'),
  body('newPassword')
    .isLength({ min: 6 })
    .withMessage('New password must be at least 6 characters long')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage('New password must contain at least one uppercase letter, one lowercase letter, and one number')
];

// All routes require authentication
router.use(authenticate);

// @route   PUT /api/users/profile
// @desc    Update user profile (phone, email only)
// @access  Private
router.put('/profile', validateProfileUpdate, updateProfile);

// @route   PUT /api/users/change-password
// @desc    Change user password
// @access  Private
router.put('/change-password', validatePasswordChange, changePassword);

// @route   POST /api/users/profile-picture
// @desc    Upload profile picture
// @access  Private
router.post('/profile-picture', uploadSingleImage, uploadProfilePicture);

// @route   GET /api/users/my-listings
// @desc    Get user's car listings with analytics
// @access  Private
router.get('/my-listings', getUserCarListings);

// @route   GET /api/users/my-bookings
// @desc    Get user's booking history
// @access  Private
router.get('/my-bookings', getUserBookingHistory);

// @route   PUT /api/users/bookings/:bookingId/cancel
// @desc    Cancel a booking
// @access  Private
router.put('/bookings/:bookingId/cancel', cancelBooking);

export default router;