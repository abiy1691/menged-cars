import { body, param, query, validationResult } from 'express-validator';

// Validation result handler middleware
export const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array().map(error => ({
        field: error.path,
        message: error.msg,
        value: error.value
      }))
    });
  }
  next();
};

// User registration validation
export const validateRegistration = [
  body('firstName')
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('First name must be between 2 and 50 characters')
    .matches(/^[a-zA-Z\s]+$/)
    .withMessage('First name can only contain letters and spaces'),
    
  body('lastName')
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('Last name must be between 2 and 50 characters')
    .matches(/^[a-zA-Z\s]+$/)
    .withMessage('Last name can only contain letters and spaces'),
    
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email address'),
    
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage('Password must contain at least one lowercase letter, one uppercase letter, and one number'),
    
  body('phone')
    .matches(/^(\+251|0)[79]\d{8}$/)
    .withMessage('Please provide a valid Ethiopian phone number'),
    
  body('gender')
    .optional()
    .isIn(['male', 'female'])
    .withMessage('Gender must be either male or female'),
    
  body('address.region')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Region cannot exceed 100 characters'),
    
  body('address.street')
    .optional()
    .trim()
    .isLength({ max: 200 })
    .withMessage('Street address cannot exceed 200 characters')
];

// User login validation
export const validateLogin = [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email address'),
    
  body('password')
    .notEmpty()
    .withMessage('Password is required')
];

// Forgot password validation
export const validateForgotPassword = [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email address')
];

// Reset password validation
export const validateResetPassword = [
  param('token')
    .isLength({ min: 1 })
    .withMessage('Reset token is required'),
    
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage('Password must contain at least one lowercase letter, one uppercase letter, and one number')
];

// Email verification validation
export const validateEmailVerification = [
  param('token')
    .isLength({ min: 1 })
    .withMessage('Verification token is required')
];

// Resend verification validation
export const validateResendVerification = [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email address')
];

// Profile update validation
export const validateProfileUpdate = [
  body('firstName')
    .optional()
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('First name must be between 2 and 50 characters')
    .matches(/^[a-zA-Z\s]+$/)
    .withMessage('First name can only contain letters and spaces'),
    
  body('lastName')
    .optional()
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('Last name must be between 2 and 50 characters')
    .matches(/^[a-zA-Z\s]+$/)
    .withMessage('Last name can only contain letters and spaces'),
    
  body('phone')
    .optional()
    .matches(/^(\+251|0)[79]\d{8}$/)
    .withMessage('Please provide a valid Ethiopian phone number'),
    
  body('gender')
    .optional()
    .isIn(['male', 'female'])
    .withMessage('Gender must be either male or female'),
    
  body('address.region')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Region cannot exceed 100 characters'),
    
  body('address.street')
    .optional()
    .trim()
    .isLength({ max: 200 })
    .withMessage('Street address cannot exceed 200 characters')
];

// Password change validation
export const validatePasswordChange = [
  body('currentPassword')
    .notEmpty()
    .withMessage('Current password is required'),
    
  body('newPassword')
    .isLength({ min: 6 })
    .withMessage('New password must be at least 6 characters long')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage('New password must contain at least one lowercase letter, one uppercase letter, and one number'),
    
  body('confirmPassword')
    .custom((value, { req }) => {
      if (value !== req.body.newPassword) {
        throw new Error('Password confirmation does not match new password');
      }
      return true;
    })
];

// Refresh token validation
export const validateRefreshToken = [
  body('refreshToken')
    .notEmpty()
    .withMessage('Refresh token is required')
];

// Car creation validation
export const validateCarCreation = [
  body('make')
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('Car make must be between 2 and 50 characters'),
    
  body('model')
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('Car model must be between 2 and 50 characters'),
    
  body('year')
    .isInt({ min: 1990, max: new Date().getFullYear() + 1 })
    .withMessage(`Year must be between 1990 and ${new Date().getFullYear() + 1}`),
    
  body('color')
    .trim()
    .isLength({ min: 2, max: 30 })
    .withMessage('Color must be between 2 and 30 characters'),
    
  body('mileage')
    .isInt({ min: 0 })
    .withMessage('Mileage must be a non-negative number'),
    
  body('fuelType')
    .isIn(['gasoline', 'diesel', 'hybrid', 'electric'])
    .withMessage('Fuel type must be gasoline, diesel, hybrid, or electric'),
    
  body('transmission')
    .isIn(['manual', 'automatic'])
    .withMessage('Transmission must be manual or automatic'),
    
  body('condition')
    .isIn(['excellent', 'good', 'fair', 'poor'])
    .withMessage('Condition must be excellent, good, fair, or poor'),
    
  body('type')
    .isIn(['brand new', 'used'])
    .withMessage('Car type must be brand new or used'),
    
  body('price')
    .isFloat({ min: 1 })
    .withMessage('Price must be at least 1 ETB'),
    
  body('negotiable')
    .optional()
    .isIn(['yes', 'no'])
    .withMessage('Negotiable must be yes or no'),
    
  body('description')
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Description cannot exceed 1000 characters'),
    
  body('location.subCity')
    .isIn([
      'Addis Ketema', 'Akaky Kaliti', 'Arada', 'Bole', 'Gullele',
      'Kirkos', 'Kolfe Keranio', 'Lideta', 'Nifas Silk-Lafto', 'Yeka'
    ])
    .withMessage('Sub-city must be a valid Addis Ababa sub-city'),
    
  body('location.specificLocation')
    .optional()
    .trim()
    .isLength({ max: 200 })
    .withMessage('Specific location cannot exceed 200 characters')
];

// Car update validation (similar to creation but all fields optional)
export const validateCarUpdate = [
  body('make')
    .optional()
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('Car make must be between 2 and 50 characters'),
    
  body('model')
    .optional()
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('Car model must be between 2 and 50 characters'),
    
  body('year')
    .optional()
    .isInt({ min: 1990, max: new Date().getFullYear() + 1 })
    .withMessage(`Year must be between 1990 and ${new Date().getFullYear() + 1}`),
    
  body('color')
    .optional()
    .trim()
    .isLength({ min: 2, max: 30 })
    .withMessage('Color must be between 2 and 30 characters'),
    
  body('mileage')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Mileage must be a non-negative number'),
    
  body('fuelType')
    .optional()
    .isIn(['gasoline', 'diesel', 'hybrid', 'electric'])
    .withMessage('Fuel type must be gasoline, diesel, hybrid, or electric'),
    
  body('transmission')
    .optional()
    .isIn(['manual', 'automatic'])
    .withMessage('Transmission must be manual or automatic'),
    
  body('condition')
    .optional()
    .isIn(['excellent', 'good', 'fair', 'poor'])
    .withMessage('Condition must be excellent, good, fair, or poor'),
    
  body('pricePerDay')
    .optional()
    .isFloat({ min: 1 })
    .withMessage('Price per day must be at least 1 ETB'),
    
  body('description')
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Description cannot exceed 1000 characters'),
    
  body('location.subCity')
    .optional()
    .isIn([
      'Addis Ketema', 'Akaky Kaliti', 'Arada', 'Bole', 'Gullele',
      'Kirkos', 'Kolfe Keranio', 'Lideta', 'Nifas Silk-Lafto', 'Yeka'
    ])
    .withMessage('Sub-city must be a valid Addis Ababa sub-city'),
    
  body('location.specificLocation')
    .optional()
    .trim()
    .isLength({ max: 200 })
    .withMessage('Specific location cannot exceed 200 characters')
];

// Car ID parameter validation
export const validateCarId = [
  param('id')
    .isMongoId()
    .withMessage('Invalid car ID format')
];

// Car approval validation
export const validateCarApproval = [
  body('comments')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Comments cannot exceed 500 characters')
];

// Car rejection validation
export const validateCarRejection = [
  body('reason')
    .trim()
    .isLength({ min: 10, max: 500 })
    .withMessage('Rejection reason must be between 10 and 500 characters'),
    
  body('comments')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Comments cannot exceed 500 characters')
];

// Sub-city parameter validation
export const validateSubCity = [
  param('subCity')
    .isIn([
      'Addis Ketema', 'Akaky Kaliti', 'Arada', 'Bole', 'Gullele',
      'Kirkos', 'Kolfe Keranio', 'Lideta', 'Nifas Silk-Lafto', 'Yeka'
    ])
    .withMessage('Sub-city must be a valid Addis Ababa sub-city')
];

// Booking validation
export const validateBookingCreation = [
  body('carId')
    .isMongoId()
    .withMessage('Valid car ID is required'),
    
  body('notes')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Notes cannot exceed 500 characters')
];

export const validateBookingCancellation = [
  param('bookingId')
    .isMongoId()
    .withMessage('Valid booking ID is required'),
    
  body('reason')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Cancellation reason cannot exceed 500 characters')
];

export const validateMeetingSchedule = [
  param('bookingId')
    .isMongoId()
    .withMessage('Valid booking ID is required'),
    
  body('date')
    .isISO8601()
    .withMessage('Valid date is required (ISO 8601 format)')
    .custom((value) => {
      const date = new Date(value);
      const now = new Date();
      if (date <= now) {
        throw new Error('Meeting date must be in the future');
      }
      return true;
    }),
    
  body('time')
    .matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/)
    .withMessage('Valid time is required (HH:MM format)'),
    
  body('place')
    .trim()
    .isLength({ min: 5, max: 200 })
    .withMessage('Meeting place must be between 5 and 200 characters'),
    
  body('notes')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Notes cannot exceed 500 characters')
];

export const validateBookingCompletion = [
  param('bookingId')
    .isMongoId()
    .withMessage('Valid booking ID is required'),
    
  body('finalPrice')
    .optional()
    .isFloat({ min: 1 })
    .withMessage('Final price must be a positive number')
];

// Feedback validation
export const validateFeedbackSubmission = [
  body('subject')
    .trim()
    .isLength({ min: 5, max: 200 })
    .withMessage('Subject must be between 5 and 200 characters'),
    
  body('message')
    .trim()
    .isLength({ min: 10, max: 2000 })
    .withMessage('Message must be between 10 and 2000 characters'),
    
  body('category')
    .optional()
    .isIn(['general', 'technical', 'billing', 'complaint', 'suggestion', 'bug_report'])
    .withMessage('Invalid feedback category'),
    
  body('priority')
    .optional()
    .isIn(['low', 'medium', 'high', 'urgent'])
    .withMessage('Invalid priority level'),
    
  body('attachments')
    .optional()
    .isArray()
    .withMessage('Attachments must be an array'),
    
  body('attachments.*')
    .optional()
    .isURL()
    .withMessage('Each attachment must be a valid URL'),
    
  body('tags')
    .optional()
    .isArray()
    .withMessage('Tags must be an array'),
    
  body('tags.*')
    .optional()
    .trim()
    .isLength({ min: 1, max: 50 })
    .withMessage('Each tag must be between 1 and 50 characters')
];

export const validateFeedbackResponse = [
  param('id')
    .isMongoId()
    .withMessage('Valid feedback ID is required'),
    
  body('response')
    .trim()
    .isLength({ min: 10, max: 2000 })
    .withMessage('Response must be between 10 and 2000 characters')
];

export const validateFeedbackStatusUpdate = [
  param('id')
    .isMongoId()
    .withMessage('Valid feedback ID is required'),
    
  body('status')
    .isIn(['open', 'in_progress', 'resolved', 'closed'])
    .withMessage('Status must be one of: open, in_progress, resolved, closed')
];

export const validateFeedbackEscalation = [
  param('id')
    .isMongoId()
    .withMessage('Valid feedback ID is required'),
    
  body('escalationReason')
    .trim()
    .isLength({ min: 10, max: 500 })
    .withMessage('Escalation reason must be between 10 and 500 characters'),
    
  body('escalationNote')
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Escalation note cannot exceed 1000 characters')
];

export const validateFeedbackAssignment = [
  param('id')
    .isMongoId()
    .withMessage('Valid feedback ID is required'),
    
  body('adminId')
    .isMongoId()
    .withMessage('Valid admin ID is required'),
    
  body('assignmentNote')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Assignment note cannot exceed 500 characters')
];

// Car Request validation
export const validateCarRequestCreation = [
  body('make')
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('Car make must be between 2 and 50 characters'),
    
  body('model')
    .optional()
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('Car model must be between 2 and 50 characters'),
    
  body('yearRange.min')
    .optional()
    .isInt({ min: 1990, max: new Date().getFullYear() + 1 })
    .withMessage(`Minimum year must be between 1990 and ${new Date().getFullYear() + 1}`),
    
  body('yearRange.max')
    .optional()
    .isInt({ min: 1990, max: new Date().getFullYear() + 1 })
    .withMessage(`Maximum year must be between 1990 and ${new Date().getFullYear() + 1}`)
    .custom((value, { req }) => {
      if (req.body.yearRange?.min && value < req.body.yearRange.min) {
        throw new Error('Maximum year must be greater than or equal to minimum year');
      }
      return true;
    }),
    
  body('preferredColors')
    .optional()
    .isArray()
    .withMessage('Preferred colors must be an array'),
    
  body('preferredColors.*')
    .optional()
    .trim()
    .isLength({ min: 2, max: 30 })
    .withMessage('Each color must be between 2 and 30 characters'),
    
  body('fuelType')
    .optional()
    .isIn(['gasoline', 'diesel', 'hybrid', 'electric', 'any'])
    .withMessage('Fuel type must be gasoline, diesel, hybrid, electric, or any'),
    
  body('transmission')
    .optional()
    .isIn(['manual', 'automatic', 'any'])
    .withMessage('Transmission must be manual, automatic, or any'),
    
  body('maxBudgetPerDay')
    .isFloat({ min: 1 })
    .withMessage('Maximum budget per day must be at least 1 ETB'),
    
  body('preferredLocation.subCity')
    .optional()
    .isIn([
      'Addis Ketema', 'Akaky Kaliti', 'Arada', 'Bole', 'Gullele',
      'Kirkos', 'Kolfe Keranio', 'Lideta', 'Nifas Silk-Lafto', 'Yeka'
    ])
    .withMessage('Sub-city must be a valid Addis Ababa sub-city'),
    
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
    .isLength({ min: 2, max: 100 })
    .withMessage('Each feature must be between 2 and 100 characters'),
    
  body('rentalPeriod.startDate')
    .optional()
    .isISO8601()
    .withMessage('Start date must be in ISO 8601 format')
    .custom((value) => {
      const date = new Date(value);
      const now = new Date();
      if (date < now) {
        throw new Error('Start date must be in the future');
      }
      return true;
    }),
    
  body('rentalPeriod.endDate')
    .optional()
    .isISO8601()
    .withMessage('End date must be in ISO 8601 format')
    .custom((value, { req }) => {
      if (req.body.rentalPeriod?.startDate) {
        const startDate = new Date(req.body.rentalPeriod.startDate);
        const endDate = new Date(value);
        if (endDate <= startDate) {
          throw new Error('End date must be after start date');
        }
      }
      return true;
    }),
    
  body('rentalPeriod.duration')
    .optional()
    .isInt({ min: 1, max: 365 })
    .withMessage('Rental duration must be between 1 and 365 days'),
    
  body('additionalRequirements')
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Additional requirements cannot exceed 1000 characters'),
    
  body('priority')
    .optional()
    .isIn(['low', 'normal', 'high', 'urgent'])
    .withMessage('Priority must be low, normal, high, or urgent')
];

export const validateCarRequestUpdate = [
  param('id')
    .isMongoId()
    .withMessage('Valid car request ID is required'),
    
  // All fields are optional for updates, but use same validation rules
  body('make')
    .optional()
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('Car make must be between 2 and 50 characters'),
    
  body('model')
    .optional()
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('Car model must be between 2 and 50 characters'),
    
  body('yearRange.min')
    .optional()
    .isInt({ min: 1990, max: new Date().getFullYear() + 1 })
    .withMessage(`Minimum year must be between 1990 and ${new Date().getFullYear() + 1}`),
    
  body('yearRange.max')
    .optional()
    .isInt({ min: 1990, max: new Date().getFullYear() + 1 })
    .withMessage(`Maximum year must be between 1990 and ${new Date().getFullYear() + 1}`)
    .custom((value, { req }) => {
      if (req.body.yearRange?.min && value < req.body.yearRange.min) {
        throw new Error('Maximum year must be greater than or equal to minimum year');
      }
      return true;
    }),
    
  body('maxBudgetPerDay')
    .optional()
    .isFloat({ min: 1 })
    .withMessage('Maximum budget per day must be at least 1 ETB'),
    
  body('priority')
    .optional()
    .isIn(['low', 'normal', 'high', 'urgent'])
    .withMessage('Priority must be low, normal, high, or urgent')
];

export const validateCarRequestCancellation = [
  param('id')
    .isMongoId()
    .withMessage('Valid car request ID is required'),
    
  body('reason')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Cancellation reason cannot exceed 500 characters')
];

// General ID parameter validation
export const validateMongoId = [
  param('id')
    .isMongoId()
    .withMessage('Invalid ID format')
];

export const validateBookingId = [
  param('bookingId')
    .isMongoId()
    .withMessage('Invalid booking ID format')
];

// Query parameter validation
export const validatePagination = [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),
    
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100'),
    
  query('sortBy')
    .optional()
    .isAlpha()
    .withMessage('Sort field must contain only letters'),
    
  query('sortOrder')
    .optional()
    .isIn(['asc', 'desc'])
    .withMessage('Sort order must be asc or desc')
];

export const validateStatusQuery = [
  query('status')
    .optional()
    .isAlpha()
    .withMessage('Status must contain only letters')
];

// Enhanced security validation rules
export const validateSecureInput = [
  // Prevent common injection patterns
  body('*')
    .custom((value) => {
      if (typeof value === 'string') {
        // Check for SQL injection patterns
        const sqlPatterns = /(\b(SELECT|INSERT|UPDATE|DELETE|DROP|CREATE|ALTER|EXEC|UNION|SCRIPT)\b)/i;
        if (sqlPatterns.test(value)) {
          throw new Error('Invalid input detected');
        }
        
        // Check for XSS patterns
        const xssPatterns = /<script|javascript:|on\w+\s*=/i;
        if (xssPatterns.test(value)) {
          throw new Error('Invalid input detected');
        }
        
        // Check for NoSQL injection patterns
        const nosqlPatterns = /\$where|\$ne|\$gt|\$lt|\$gte|\$lte|\$in|\$nin|\$regex/i;
        if (nosqlPatterns.test(value)) {
          throw new Error('Invalid input detected');
        }
      }
      return true;
    })
];

// File upload validation
export const validateFileUpload = [
  body('files')
    .optional()
    .custom((value, { req }) => {
      if (req.files) {
        const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp', 'video/mp4', 'video/avi', 'video/mov'];
        const maxSize = 10 * 1024 * 1024; // 10MB
        
        for (const fieldName in req.files) {
          const files = Array.isArray(req.files[fieldName]) ? req.files[fieldName] : [req.files[fieldName]];
          
          for (const file of files) {
            if (!allowedTypes.includes(file.mimetype)) {
              throw new Error(`File type ${file.mimetype} is not allowed`);
            }
            
            if (file.size > maxSize) {
              throw new Error(`File size exceeds maximum limit of 10MB`);
            }
          }
        }
      }
      return true;
    })
];

// Enhanced password validation
export const validateStrongPassword = [
  body('password')
    .isLength({ min: 8, max: 128 })
    .withMessage('Password must be between 8 and 128 characters')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/)
    .withMessage('Password must contain at least one lowercase letter, one uppercase letter, one number, and one special character')
    .custom((value) => {
      // Check for common weak passwords
      const commonPasswords = ['password', '123456', 'qwerty', 'admin', 'letmein'];
      if (commonPasswords.includes(value.toLowerCase())) {
        throw new Error('Password is too common');
      }
      return true;
    })
];

// Rate limiting validation for sensitive operations
export const validateSensitiveOperation = [
  body('*')
    .custom((value, { req }) => {
      // Add timestamp to track sensitive operations
      req.sensitiveOperation = true;
      req.operationTimestamp = Date.now();
      return true;
    })
];

// Input length validation
export const validateInputLength = (maxLength = 1000) => [
  body('*')
    .custom((value) => {
      if (typeof value === 'string' && value.length > maxLength) {
        throw new Error(`Input exceeds maximum length of ${maxLength} characters`);
      }
      return true;
    })
];

// URL validation for external links
export const validateExternalURL = [
  body('url')
    .optional()
    .isURL({ protocols: ['http', 'https'], require_protocol: true })
    .withMessage('Must be a valid HTTP or HTTPS URL')
    .custom((value) => {
      // Block localhost and private IP ranges in production
      if (process.env.NODE_ENV === 'production') {
        const blockedPatterns = [
          /localhost/i,
          /127\.0\.0\.1/,
          /192\.168\./,
          /10\./,
          /172\.(1[6-9]|2[0-9]|3[0-1])\./
        ];
        
        if (blockedPatterns.some(pattern => pattern.test(value))) {
          throw new Error('URL not allowed');
        }
      }
      return true;
    })
];

// Enhanced query parameter validation
export const validateSearchQuery = [
  query('q')
    .optional()
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('Search query must be between 1 and 100 characters')
    .matches(/^[a-zA-Z0-9\s\-_.]+$/)
    .withMessage('Search query contains invalid characters'),
    
  query('category')
    .optional()
    .isAlpha()
    .withMessage('Category must contain only letters'),
    
  query('sort')
    .optional()
    .isIn(['asc', 'desc', 'newest', 'oldest', 'price_low', 'price_high'])
    .withMessage('Invalid sort option'),
    
  query('filter')
    .optional()
    .isJSON()
    .withMessage('Filter must be valid JSON')
    .custom((value) => {
      try {
        const parsed = JSON.parse(value);
        // Validate filter structure
        if (typeof parsed !== 'object' || Array.isArray(parsed)) {
          throw new Error('Filter must be an object');
        }
        return true;
      } catch (error) {
        throw new Error('Invalid filter format');
      }
    })
];

// Content validation for rich text
export const validateRichTextContent = [
  body('content')
    .optional()
    .trim()
    .isLength({ max: 5000 })
    .withMessage('Content cannot exceed 5000 characters')
    .custom((value) => {
      // Check for excessive HTML tags
      const htmlTagCount = (value.match(/<[^>]*>/g) || []).length;
      if (htmlTagCount > 50) {
        throw new Error('Content contains too many HTML tags');
      }
      
      // Check for dangerous HTML elements
      const dangerousTags = /<(script|iframe|object|embed|form|input|button)/i;
      if (dangerousTags.test(value)) {
        throw new Error('Content contains prohibited HTML elements');
      }
      
      return true;
    })
];

// API key validation
export const validateAPIKey = [
  body('apiKey')
    .optional()
    .matches(/^[a-zA-Z0-9]{32,64}$/)
    .withMessage('API key must be 32-64 alphanumeric characters')
];

// Geolocation validation
export const validateGeolocation = [
  body('latitude')
    .optional()
    .isFloat({ min: -90, max: 90 })
    .withMessage('Latitude must be between -90 and 90'),
    
  body('longitude')
    .optional()
    .isFloat({ min: -180, max: 180 })
    .withMessage('Longitude must be between -180 and 180')
];

// Enhanced car validation with security checks
export const validateCarCreationSecure = [
  ...validateCarCreation,
  validateSecureInput,
  validateInputLength(2000),
  handleValidationErrors
];

export const validateCarUpdateSecure = [
  ...validateCarUpdate,
  validateSecureInput,
  validateInputLength(2000),
  handleValidationErrors
];

// Enhanced user validation with security checks
export const validateRegistrationSecure = [
  ...validateRegistration,
  validateStrongPassword,
  validateSecureInput,
  handleValidationErrors
];

export const validateLoginSecure = [
  ...validateLogin,
  validateSecureInput,
  handleValidationErrors
];

// Enhanced feedback validation with security checks
export const validateFeedbackSecure = [
  ...validateFeedbackSubmission,
  validateSecureInput,
  validateRichTextContent,
  handleValidationErrors
];