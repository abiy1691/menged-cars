import DOMPurify from 'isomorphic-dompurify';
import validator from 'validator';

/**
 * Sanitization middleware for cleaning and securing user input
 */

// HTML sanitization for rich text fields
export const sanitizeHTML = (req, res, next) => {
  const htmlFields = ['message', 'description', 'adminResponse', 'notes', 'content'];
  
  const sanitizeObject = (obj) => {
    if (typeof obj !== 'object' || obj === null) return obj;
    
    for (const key in obj) {
      if (obj.hasOwnProperty(key)) {
        if (typeof obj[key] === 'string' && htmlFields.includes(key)) {
          // Sanitize HTML content while preserving basic formatting
          obj[key] = DOMPurify.sanitize(obj[key], {
            ALLOWED_TAGS: ['p', 'br', 'strong', 'em', 'u', 'ol', 'ul', 'li'],
            ALLOWED_ATTR: []
          });
        } else if (typeof obj[key] === 'object') {
          sanitizeObject(obj[key]);
        }
      }
    }
  };
  
  if (req.body) {
    sanitizeObject(req.body);
  }
  
  next();
};

// XSS protection for all string inputs
export const sanitizeXSS = (req, res, next) => {
  const sanitizeValue = (value) => {
    if (typeof value === 'string') {
      // Remove potential XSS vectors
      return validator.escape(value);
    } else if (Array.isArray(value)) {
      return value.map(sanitizeValue);
    } else if (typeof value === 'object' && value !== null) {
      const sanitized = {};
      for (const key in value) {
        if (value.hasOwnProperty(key)) {
          sanitized[key] = sanitizeValue(value[key]);
        }
      }
      return sanitized;
    }
    return value;
  };
  
  if (req.body) {
    req.body = sanitizeValue(req.body);
  }
  
  if (req.query) {
    req.query = sanitizeValue(req.query);
  }
  
  if (req.params) {
    req.params = sanitizeValue(req.params);
  }
  
  next();
};

// NoSQL injection protection
export const sanitizeNoSQL = (req, res, next) => {
  const sanitizeValue = (value) => {
    if (typeof value === 'string') {
      // Remove MongoDB operators and special characters
      return value.replace(/[${}]/g, '');
    } else if (Array.isArray(value)) {
      return value.map(sanitizeValue);
    } else if (typeof value === 'object' && value !== null) {
      const sanitized = {};
      for (const key in value) {
        if (value.hasOwnProperty(key)) {
          // Remove keys that start with $ (MongoDB operators)
          if (!key.startsWith('$')) {
            sanitized[key] = sanitizeValue(value[key]);
          }
        }
      }
      return sanitized;
    }
    return value;
  };
  
  if (req.body) {
    req.body = sanitizeValue(req.body);
  }
  
  if (req.query) {
    req.query = sanitizeValue(req.query);
  }
  
  next();
};

// Trim whitespace from string inputs
export const trimWhitespace = (req, res, next) => {
  const trimValue = (value) => {
    if (typeof value === 'string') {
      return value.trim();
    } else if (Array.isArray(value)) {
      return value.map(trimValue);
    } else if (typeof value === 'object' && value !== null) {
      const trimmed = {};
      for (const key in value) {
        if (value.hasOwnProperty(key)) {
          trimmed[key] = trimValue(value[key]);
        }
      }
      return trimmed;
    }
    return value;
  };
  
  if (req.body) {
    req.body = trimValue(req.body);
  }
  
  if (req.query) {
    req.query = trimValue(req.query);
  }
  
  next();
};

// File upload sanitization
export const sanitizeFileUploads = (req, res, next) => {
  if (req.files) {
    const allowedMimeTypes = [
      'image/jpeg',
      'image/jpg', 
      'image/png',
      'image/gif',
      'image/webp',
      'video/mp4',
      'video/avi',
      'video/mov',
      'video/wmv',
      'application/pdf',
      'text/plain'
    ];
    
    const maxFileSize = 10 * 1024 * 1024; // 10MB
    
    for (const fieldName in req.files) {
      const files = Array.isArray(req.files[fieldName]) 
        ? req.files[fieldName] 
        : [req.files[fieldName]];
      
      for (const file of files) {
        // Check file type
        if (!allowedMimeTypes.includes(file.mimetype)) {
          return res.status(400).json({
            success: false,
            message: `File type ${file.mimetype} is not allowed`,
            allowedTypes: allowedMimeTypes
          });
        }
        
        // Check file size
        if (file.size > maxFileSize) {
          return res.status(400).json({
            success: false,
            message: `File size exceeds maximum limit of ${maxFileSize / (1024 * 1024)}MB`
          });
        }
        
        // Sanitize filename
        file.originalname = validator.escape(file.originalname);
        file.originalname = file.originalname.replace(/[^a-zA-Z0-9.-]/g, '_');
      }
    }
  }
  
  next();
};

// Email sanitization
export const sanitizeEmail = (req, res, next) => {
  const emailFields = ['email', 'customerEmail', 'ownerEmail'];
  
  const sanitizeObject = (obj) => {
    if (typeof obj !== 'object' || obj === null) return obj;
    
    for (const key in obj) {
      if (obj.hasOwnProperty(key)) {
        if (typeof obj[key] === 'string' && emailFields.includes(key)) {
          // Normalize and validate email
          obj[key] = validator.normalizeEmail(obj[key]) || obj[key];
        } else if (typeof obj[key] === 'object') {
          sanitizeObject(obj[key]);
        }
      }
    }
  };
  
  if (req.body) {
    sanitizeObject(req.body);
  }
  
  next();
};

// Phone number sanitization
export const sanitizePhone = (req, res, next) => {
  const phoneFields = ['phone', 'phoneNumber', 'contactNumber'];
  
  const sanitizeObject = (obj) => {
    if (typeof obj !== 'object' || obj === null) return obj;
    
    for (const key in obj) {
      if (obj.hasOwnProperty(key)) {
        if (typeof obj[key] === 'string' && phoneFields.includes(key)) {
          // Remove non-numeric characters except + and spaces
          obj[key] = obj[key].replace(/[^\d+\s-]/g, '');
        } else if (typeof obj[key] === 'object') {
          sanitizeObject(obj[key]);
        }
      }
    }
  };
  
  if (req.body) {
    sanitizeObject(req.body);
  }
  
  next();
};

// URL sanitization
export const sanitizeURLs = (req, res, next) => {
  const urlFields = ['website', 'url', 'link', 'image', 'video', 'attachment'];
  
  const sanitizeObject = (obj) => {
    if (typeof obj !== 'object' || obj === null) return obj;
    
    for (const key in obj) {
      if (obj.hasOwnProperty(key)) {
        if (typeof obj[key] === 'string' && urlFields.some(field => key.includes(field))) {
          // Validate and sanitize URL
          if (validator.isURL(obj[key], { protocols: ['http', 'https'] })) {
            obj[key] = validator.escape(obj[key]);
          } else {
            obj[key] = '';
          }
        } else if (Array.isArray(obj[key])) {
          obj[key] = obj[key].map(item => {
            if (typeof item === 'string' && urlFields.some(field => key.includes(field))) {
              return validator.isURL(item, { protocols: ['http', 'https'] }) 
                ? validator.escape(item) 
                : '';
            }
            return item;
          }).filter(item => item !== '');
        } else if (typeof obj[key] === 'object') {
          sanitizeObject(obj[key]);
        }
      }
    }
  };
  
  if (req.body) {
    sanitizeObject(req.body);
  }
  
  next();
};

// Advanced sanitization functions
export const sanitizeAdvanced = (req, res, next) => {
  const sanitizeValue = (value, depth = 0) => {
    // Prevent deep nesting attacks
    if (depth > 10) {
      return null;
    }
    
    if (typeof value === 'string') {
      // Remove null bytes
      value = value.replace(/\0/g, '');
      
      // Remove control characters except newlines and tabs
      value = value.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '');
      
      // Normalize unicode
      value = value.normalize('NFC');
      
      // Limit string length
      if (value.length > 10000) {
        value = value.substring(0, 10000);
      }
      
      return value;
    } else if (Array.isArray(value)) {
      // Limit array size
      if (value.length > 100) {
        value = value.slice(0, 100);
      }
      return value.map(item => sanitizeValue(item, depth + 1));
    } else if (typeof value === 'object' && value !== null) {
      // Limit object properties
      const keys = Object.keys(value);
      if (keys.length > 50) {
        const limitedObj = {};
        keys.slice(0, 50).forEach(key => {
          limitedObj[key] = value[key];
        });
        value = limitedObj;
      }
      
      const sanitized = {};
      for (const key in value) {
        if (value.hasOwnProperty(key)) {
          // Sanitize key names
          const sanitizedKey = key.replace(/[^\w.-]/g, '').substring(0, 100);
          if (sanitizedKey && !sanitizedKey.startsWith('$') && !sanitizedKey.startsWith('__')) {
            sanitized[sanitizedKey] = sanitizeValue(value[key], depth + 1);
          }
        }
      }
      return sanitized;
    }
    return value;
  };
  
  if (req.body) {
    req.body = sanitizeValue(req.body);
  }
  
  if (req.query) {
    req.query = sanitizeValue(req.query);
  }
  
  if (req.params) {
    req.params = sanitizeValue(req.params);
  }
  
  next();
};

// Content Security Policy sanitization
export const sanitizeCSP = (req, res, next) => {
  // Set security headers
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('X-XSS-Protection', '1; mode=block');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  
  // Remove potentially dangerous headers from requests
  delete req.headers['x-forwarded-host'];
  delete req.headers['x-original-url'];
  delete req.headers['x-rewrite-url'];
  
  next();
};

// Request size and complexity validation
export const validateRequestComplexity = (req, res, next) => {
  const calculateComplexity = (obj, depth = 0) => {
    if (depth > 10) return 1000; // Max complexity reached
    
    let complexity = 0;
    
    if (typeof obj === 'string') {
      complexity += obj.length / 100;
    } else if (Array.isArray(obj)) {
      complexity += obj.length;
      obj.forEach(item => {
        complexity += calculateComplexity(item, depth + 1);
      });
    } else if (typeof obj === 'object' && obj !== null) {
      complexity += Object.keys(obj).length;
      Object.values(obj).forEach(value => {
        complexity += calculateComplexity(value, depth + 1);
      });
    }
    
    return complexity;
  };
  
  const bodyComplexity = req.body ? calculateComplexity(req.body) : 0;
  const queryComplexity = req.query ? calculateComplexity(req.query) : 0;
  
  const totalComplexity = bodyComplexity + queryComplexity;
  
  if (totalComplexity > 1000) {
    return res.status(400).json({
      success: false,
      message: 'Request too complex',
      code: 'REQUEST_TOO_COMPLEX'
    });
  }
  
  next();
};

// Combined sanitization middleware with enhanced security
export const sanitizeAll = [
  validateRequestComplexity,
  sanitizeCSP,
  trimWhitespace,
  sanitizeNoSQL,
  sanitizeXSS,
  sanitizeEmail,
  sanitizePhone,
  sanitizeURLs,
  sanitizeHTML,
  sanitizeAdvanced
];

// Request size limiting
export const limitRequestSize = (maxSize = '10mb') => {
  return (req, res, next) => {
    const contentLength = parseInt(req.get('Content-Length'));
    const maxSizeBytes = typeof maxSize === 'string' 
      ? parseInt(maxSize) * 1024 * 1024 
      : maxSize;
    
    if (contentLength > maxSizeBytes) {
      return res.status(413).json({
        success: false,
        message: 'Request entity too large',
        maxSize: maxSize
      });
    }
    
    next();
  };
};

// Rate limiting helper for specific actions
export const createActionLimiter = (windowMs = 15 * 60 * 1000, max = 100) => {
  const attempts = new Map();
  
  return (req, res, next) => {
    const key = req.ip + (req.user ? req.user.id : '');
    const now = Date.now();
    const windowStart = now - windowMs;
    
    // Clean old entries
    for (const [attemptKey, timestamp] of attempts.entries()) {
      if (timestamp < windowStart) {
        attempts.delete(attemptKey);
      }
    }
    
    // Count attempts in current window
    const userAttempts = Array.from(attempts.entries())
      .filter(([attemptKey, timestamp]) => 
        attemptKey.startsWith(key) && timestamp >= windowStart
      ).length;
    
    if (userAttempts >= max) {
      return res.status(429).json({
        success: false,
        message: 'Too many requests, please try again later',
        retryAfter: Math.ceil(windowMs / 1000)
      });
    }
    
    // Record this attempt
    attempts.set(key + now, now);
    
    next();
  };
};

export default {
  sanitizeHTML,
  sanitizeXSS,
  sanitizeNoSQL,
  trimWhitespace,
  sanitizeFileUploads,
  sanitizeEmail,
  sanitizePhone,
  sanitizeURLs,
  sanitizeAll,
  limitRequestSize,
  createActionLimiter
};