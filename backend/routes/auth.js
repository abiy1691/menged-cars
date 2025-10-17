import express from 'express';
import {
  register,
  login,
  verifyEmail,
  forgotPassword,
  resetPassword,
  resendVerification,
  getProfile
} from '../controllers/authController.js';
import {
  validateRegistrationSecure,
  validateLoginSecure,
  validateForgotPassword,
  validateResetPassword,
  validateEmailVerification,
  validateResendVerification,
  validateRefreshToken
} from '../middleware/validation.js';
import { authenticate, refreshAccessToken } from '../middleware/auth.js';
import { authRateLimit, sensitiveRateLimit } from '../middleware/securityValidation.js';

const router = express.Router();

// Enhanced rate limiting is imported from securityValidation.js

// Public routes (no authentication required)

// @route   POST /api/auth/register
// @desc    Register a new user
// @access  Public
router.post('/register', authRateLimit, validateRegistrationSecure, register);

// @route   POST /api/auth/login
// @desc    Login user
// @access  Public
router.post('/login', authRateLimit, validateLoginSecure, login);

// @route   GET /api/auth/verify-email/:token
// @desc    Verify user email
// @access  Public
router.get('/verify-email/:token', validateEmailVerification, verifyEmail);

// @route   POST /api/auth/forgot-password
// @desc    Send password reset email
// @access  Public
router.post('/forgot-password', sensitiveRateLimit, validateForgotPassword, forgotPassword);

// @route   POST /api/auth/reset-password/:token
// @desc    Reset password with token
// @access  Public
router.post('/reset-password/:token', sensitiveRateLimit, validateResetPassword, resetPassword);

// @route   POST /api/auth/resend-verification
// @desc    Resend email verification
// @access  Public
router.post('/resend-verification', authRateLimit, validateResendVerification, resendVerification);

// @route   POST /api/auth/refresh-token
// @desc    Refresh access token
// @access  Public
router.post('/refresh-token', authRateLimit, validateRefreshToken, refreshAccessToken);

// Protected routes (authentication required)

// @route   GET /api/auth/profile
// @desc    Get current user profile
// @access  Private
router.get('/profile', authenticate, getProfile);

// @route   POST /api/auth/logout
// @desc    Logout user (client-side token removal)
// @access  Private
router.post('/logout', authenticate, (req, res) => {
  // Since we're using stateless JWT tokens, logout is handled client-side
  // by removing the token from storage. This endpoint is mainly for consistency
  // and could be used for token blacklisting in the future.
  res.json({
    success: true,
    message: 'Logged out successfully'
  });
});

export default router;