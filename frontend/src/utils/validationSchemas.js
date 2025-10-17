import * as yup from 'yup';

// Common validation patterns
const phoneRegex = /^(\+251|0)[79]\d{8}$/;
const strongPasswordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/;
const nameRegex = /^[a-zA-Z\s]+$/;
const alphanumericRegex = /^[a-zA-Z0-9\s\-_.]+$/;

// Addis Ababa sub-cities
const addisAbabaSubCities = [
  'Addis Ketema', 'Akaky Kaliti', 'Arada', 'Bole', 'Gullele',
  'Kirkos', 'Kolfe Keranio', 'Lideta', 'Nifas Silk-Lafto', 'Yeka'
];

// Custom validation methods
yup.addMethod(yup.string, 'noXSS', function(message = 'Invalid characters detected') {
  return this.test('no-xss', message, function(value) {
    if (!value) return true;
    
    const xssPatterns = [
      /<script/i,
      /javascript:/i,
      /on\w+\s*=/i,
      /<iframe/i,
      /<object/i,
      /<embed/i
    ];
    
    return !xssPatterns.some(pattern => pattern.test(value));
  });
});

yup.addMethod(yup.string, 'noSQLInjection', function(message = 'Invalid input detected') {
  return this.test('no-sql-injection', message, function(value) {
    if (!value) return true;
    
    const sqlPatterns = [
      /\$where/i,
      /\$ne/i,
      /\$gt/i,
      /\$lt/i,
      /union.*select/i,
      /insert.*into/i,
      /delete.*from/i,
      /drop.*table/i
    ];
    
    return !sqlPatterns.some(pattern => pattern.test(value));
  });
});

yup.addMethod(yup.string, 'sanitized', function(message = 'Invalid input') {
  return this.noXSS().noSQLInjection().trim();
});

// Authentication Schemas
export const loginSchema = yup.object({
  email: yup
    .string()
    .required('Email is required')
    .email('Please enter a valid email address')
    .max(255, 'Email is too long')
    .sanitized(),
  password: yup
    .string()
    .required('Password is required')
    .min(6, 'Password must be at least 6 characters')
    .max(128, 'Password is too long')
});

export const registerSchema = yup.object({
  firstName: yup
    .string()
    .required('First name is required')
    .min(2, 'First name must be at least 2 characters')
    .max(50, 'First name cannot exceed 50 characters')
    .matches(nameRegex, 'First name can only contain letters and spaces')
    .sanitized(),
  lastName: yup
    .string()
    .required('Last name is required')
    .min(2, 'Last name must be at least 2 characters')
    .max(50, 'Last name cannot exceed 50 characters')
    .matches(nameRegex, 'Last name can only contain letters and spaces')
    .sanitized(),
  email: yup
    .string()
    .required('Email is required')
    .email('Please enter a valid email address')
    .max(255, 'Email is too long')
    .sanitized(),
  password: yup
    .string()
    .required('Password is required')
    .min(8, 'Password must be at least 8 characters')
    .max(128, 'Password is too long')
    .matches(
      strongPasswordRegex,
      'Password must contain at least one lowercase letter, one uppercase letter, one number, and one special character'
    ),
  confirmPassword: yup
    .string()
    .required('Please confirm your password')
    .oneOf([yup.ref('password')], 'Passwords must match'),
  phone: yup
    .string()
    .required('Phone number is required')
    .matches(phoneRegex, 'Please enter a valid Ethiopian phone number (+251XXXXXXXXX or 09XXXXXXXX)')
    .sanitized(),
  gender: yup
    .string()
    .oneOf(['male', 'female'], 'Please select a valid gender'),
  address: yup.object({
    region: yup
      .string()
      .max(100, 'Region cannot exceed 100 characters')
      .sanitized(),
    street: yup
      .string()
      .max(200, 'Street address cannot exceed 200 characters')
      .sanitized()
  })
});

export const forgotPasswordSchema = yup.object({
  email: yup
    .string()
    .required('Email is required')
    .email('Please enter a valid email address')
    .max(255, 'Email is too long')
    .sanitized()
});

export const resetPasswordSchema = yup.object({
  password: yup
    .string()
    .required('Password is required')
    .min(8, 'Password must be at least 8 characters')
    .max(128, 'Password is too long')
    .matches(
      strongPasswordRegex,
      'Password must contain at least one lowercase letter, one uppercase letter, one number, and one special character'
    ),
  confirmPassword: yup
    .string()
    .required('Please confirm your password')
    .oneOf([yup.ref('password')], 'Passwords must match')
});

// Profile Update Schema
export const profileUpdateSchema = yup.object({
  firstName: yup
    .string()
    .min(2, 'First name must be at least 2 characters')
    .max(50, 'First name cannot exceed 50 characters')
    .matches(nameRegex, 'First name can only contain letters and spaces')
    .sanitized(),
  lastName: yup
    .string()
    .min(2, 'Last name must be at least 2 characters')
    .max(50, 'Last name cannot exceed 50 characters')
    .matches(nameRegex, 'Last name can only contain letters and spaces')
    .sanitized(),
  phone: yup
    .string()
    .matches(phoneRegex, 'Please enter a valid Ethiopian phone number')
    .sanitized(),
  gender: yup
    .string()
    .oneOf(['male', 'female'], 'Please select a valid gender'),
  address: yup.object({
    region: yup
      .string()
      .max(100, 'Region cannot exceed 100 characters')
      .sanitized(),
    street: yup
      .string()
      .max(200, 'Street address cannot exceed 200 characters')
      .sanitized()
  })
});

export const passwordChangeSchema = yup.object({
  currentPassword: yup
    .string()
    .required('Current password is required'),
  newPassword: yup
    .string()
    .required('New password is required')
    .min(8, 'Password must be at least 8 characters')
    .max(128, 'Password is too long')
    .matches(
      strongPasswordRegex,
      'Password must contain at least one lowercase letter, one uppercase letter, one number, and one special character'
    )
    .notOneOf([yup.ref('currentPassword')], 'New password must be different from current password'),
  confirmPassword: yup
    .string()
    .required('Please confirm your new password')
    .oneOf([yup.ref('newPassword')], 'Passwords must match')
});

// Car Schemas
export const carSchema = yup.object({
  brand: yup
    .string()
    .required('Car brand is required')
    .min(2, 'Brand must be at least 2 characters')
    .max(50, 'Brand cannot exceed 50 characters')
    .sanitized(),
  model: yup
    .string()
    .required('Car model is required')
    .min(2, 'Model must be at least 2 characters')
    .max(50, 'Model cannot exceed 50 characters')
    .sanitized(),
  year: yup
    .number()
    .required('Year is required')
    .integer('Year must be a whole number')
    .min(1990, 'Year must be 1990 or later')
    .max(new Date().getFullYear() + 1, `Year cannot be later than ${new Date().getFullYear() + 1}`),
  type: yup
    .string()
    .required('Car type is required')
    .oneOf(['brand new', 'used'], 'Please select a valid car type'),
  mileage: yup
    .number()
    .required('Mileage is required')
    .min(0, 'Mileage cannot be negative')
    .max(1000000, 'Mileage seems unrealistic'),
  price: yup
    .number()
    .required('Price is required')
    .min(1, 'Price must be at least 1 ETB')
    .max(10000000, 'Price cannot exceed 10,000,000 ETB'),
  negotiable: yup
    .string()
    .required('Please specify if price is negotiable')
    .oneOf(['yes', 'no'], 'Please select yes or no'),
  condition: yup
    .string()
    .required('Car condition is required')
    .max(500, 'Condition description cannot exceed 500 characters')
    .sanitized(),
  color: yup
    .string()
    .required('Car color is required')
    .min(2, 'Color must be at least 2 characters')
    .max(30, 'Color cannot exceed 30 characters')
    .sanitized(),
  transmission: yup
    .string()
    .required('Transmission type is required')
    .oneOf(['manual', 'automatic'], 'Please select a valid transmission type'),
  fuelType: yup
    .string()
    .required('Fuel type is required')
    .max(50, 'Fuel type cannot exceed 50 characters')
    .sanitized(),
  engine: yup
    .string()
    .required('Engine information is required')
    .max(100, 'Engine information cannot exceed 100 characters')
    .sanitized(),
  description: yup
    .string()
    .required('Description is required')
    .min(10, 'Description must be at least 10 characters')
    .max(2000, 'Description cannot exceed 2000 characters')
    .sanitized(),
  location: yup.object({
    subCity: yup
      .string()
      .required('Sub-city is required')
      .oneOf(addisAbabaSubCities, 'Please select a valid Addis Ababa sub-city'),
    woreda: yup
      .string()
      .max(50, 'Woreda cannot exceed 50 characters')
      .sanitized(),
    specialPlace: yup
      .string()
      .max(200, 'Special place cannot exceed 200 characters')
      .sanitized()
  })
});

// Booking Schema
export const bookingSchema = yup.object({
  notes: yup
    .string()
    .max(500, 'Notes cannot exceed 500 characters')
    .sanitized()
});

export const meetingScheduleSchema = yup.object({
  date: yup
    .date()
    .required('Meeting date is required')
    .min(new Date(), 'Meeting date must be in the future'),
  time: yup
    .string()
    .required('Meeting time is required')
    .matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Please enter a valid time (HH:MM)'),
  place: yup
    .string()
    .required('Meeting place is required')
    .min(5, 'Meeting place must be at least 5 characters')
    .max(200, 'Meeting place cannot exceed 200 characters')
    .sanitized(),
  notes: yup
    .string()
    .max(500, 'Notes cannot exceed 500 characters')
    .sanitized()
});

// Feedback Schema
export const feedbackSchema = yup.object({
  subject: yup
    .string()
    .required('Subject is required')
    .min(5, 'Subject must be at least 5 characters')
    .max(200, 'Subject cannot exceed 200 characters')
    .sanitized(),
  message: yup
    .string()
    .required('Message is required')
    .min(10, 'Message must be at least 10 characters')
    .max(2000, 'Message cannot exceed 2000 characters')
    .sanitized(),
  category: yup
    .string()
    .oneOf(['general', 'technical', 'billing', 'complaint', 'suggestion', 'bug_report'], 'Please select a valid category'),
  priority: yup
    .string()
    .oneOf(['low', 'medium', 'high', 'urgent'], 'Please select a valid priority')
});

export const feedbackResponseSchema = yup.object({
  response: yup
    .string()
    .required('Response is required')
    .min(10, 'Response must be at least 10 characters')
    .max(2000, 'Response cannot exceed 2000 characters')
    .sanitized()
});

// Car Request Schema
export const carRequestSchema = yup.object({
  make: yup
    .string()
    .required('Car make is required')
    .min(2, 'Make must be at least 2 characters')
    .max(50, 'Make cannot exceed 50 characters')
    .sanitized(),
  model: yup
    .string()
    .min(2, 'Model must be at least 2 characters')
    .max(50, 'Model cannot exceed 50 characters')
    .sanitized(),
  yearRange: yup.object({
    min: yup
      .number()
      .integer('Year must be a whole number')
      .min(1990, 'Year must be 1990 or later')
      .max(new Date().getFullYear() + 1, `Year cannot be later than ${new Date().getFullYear() + 1}`),
    max: yup
      .number()
      .integer('Year must be a whole number')
      .min(1990, 'Year must be 1990 or later')
      .max(new Date().getFullYear() + 1, `Year cannot be later than ${new Date().getFullYear() + 1}`)
      .when('min', (min, schema) => {
        return min ? schema.min(min, 'Maximum year must be greater than or equal to minimum year') : schema;
      })
  }),
  maxBudgetPerDay: yup
    .number()
    .required('Maximum budget is required')
    .min(1, 'Budget must be at least 1 ETB')
    .max(100000, 'Budget cannot exceed 100,000 ETB per day'),
  preferredLocation: yup.object({
    subCity: yup
      .string()
      .oneOf([...addisAbabaSubCities, ''], 'Please select a valid Addis Ababa sub-city'),
    specificLocation: yup
      .string()
      .max(200, 'Specific location cannot exceed 200 characters')
      .sanitized()
  }),
  additionalRequirements: yup
    .string()
    .max(1000, 'Additional requirements cannot exceed 1000 characters')
    .sanitized(),
  priority: yup
    .string()
    .oneOf(['low', 'normal', 'high', 'urgent'], 'Please select a valid priority')
});

// Search Schema
export const searchSchema = yup.object({
  query: yup
    .string()
    .max(100, 'Search query cannot exceed 100 characters')
    .matches(alphanumericRegex, 'Search query contains invalid characters')
    .sanitized(),
  make: yup
    .string()
    .max(50, 'Make filter cannot exceed 50 characters')
    .sanitized(),
  model: yup
    .string()
    .max(50, 'Model filter cannot exceed 50 characters')
    .sanitized(),
  yearMin: yup
    .number()
    .integer('Year must be a whole number')
    .min(1990, 'Year must be 1990 or later'),
  yearMax: yup
    .number()
    .integer('Year must be a whole number')
    .max(new Date().getFullYear() + 1, `Year cannot be later than ${new Date().getFullYear() + 1}`),
  priceMin: yup
    .number()
    .min(0, 'Price cannot be negative'),
  priceMax: yup
    .number()
    .min(0, 'Price cannot be negative'),
  location: yup
    .string()
    .oneOf([...addisAbabaSubCities, ''], 'Please select a valid location'),
  transmission: yup
    .string()
    .oneOf(['manual', 'automatic', ''], 'Please select a valid transmission type'),
  fuelType: yup
    .string()
    .max(50, 'Fuel type cannot exceed 50 characters')
    .sanitized()
});

// File upload validation
export const validateFileUpload = (files, maxSize = 10 * 1024 * 1024, allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp']) => {
  const errors = [];
  
  if (!files || files.length === 0) {
    errors.push('At least one file is required');
    return errors;
  }
  
  files.forEach((file, index) => {
    // Check file size
    if (file.size > maxSize) {
      errors.push(`File ${index + 1}: Size exceeds ${maxSize / (1024 * 1024)}MB limit`);
    }
    
    // Check file type
    if (!allowedTypes.includes(file.type)) {
      errors.push(`File ${index + 1}: Type ${file.type} is not allowed`);
    }
    
    // Check filename
    if (file.name.length > 255) {
      errors.push(`File ${index + 1}: Filename is too long`);
    }
    
    // Check for suspicious filenames
    const suspiciousPatterns = [
      /\.php$/i,
      /\.exe$/i,
      /\.bat$/i,
      /\.cmd$/i,
      /\.scr$/i,
      /\.js$/i,
      /\.html$/i,
      /\.htm$/i
    ];
    
    if (suspiciousPatterns.some(pattern => pattern.test(file.name))) {
      errors.push(`File ${index + 1}: Filename contains suspicious extension`);
    }
  });
  
  return errors;
};

// Input sanitization utility
export const sanitizeInput = (input) => {
  if (typeof input !== 'string') return input;
  
  return input
    .trim()
    .replace(/[<>'"]/g, '') // Remove potential XSS characters
    .replace(/\$\w+/g, '') // Remove potential NoSQL injection
    .substring(0, 10000); // Limit length
};

// Export all schemas
export default {
  loginSchema,
  registerSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  profileUpdateSchema,
  passwordChangeSchema,
  carSchema,
  bookingSchema,
  meetingScheduleSchema,
  feedbackSchema,
  feedbackResponseSchema,
  carRequestSchema,
  searchSchema,
  validateFileUpload,
  sanitizeInput
};