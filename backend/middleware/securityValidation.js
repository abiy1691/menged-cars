import rateLimit from 'express-rate-limit';
import { body, query, param } from 'express-validator';
import { sanitizeAll } from './sanitization.js';
import { handleValidationErrors } from './validation.js';

// Enhanced rate limiting for different endpoint types
export const createRateLimit = (windowMs = 15 * 60 * 1000, max = 100, message = 'Too many requests') => {
  return rateLimit({
    windowMs,
    max,
    message: {
      success: false,
      message,
      retryAfter: Math.ceil(windowMs / 1000)
    },
    standardHeaders: true,
    legacyHeaders: false,
    // Skip successful requests in count
    skipSuccessfulRequests: false,
    // Skip failed requests in count
    skipFailedRequests: false,
    // Custom key generator for more granular control
    keyGenerator: (req) => {
      return req.ip + (req.user ? `:${req.user.id}` : '');
    }
  });
};

// Specific rate limits for different operations
export const authRateLimit = createRateLimit(
  15 * 60 * 1000, // 15 minutes
  5, // 5 attempts
  'Too many authentication attempts, please try again later'
);

export const apiRateLimit = createRateLimit(
  15 * 60 * 1000, // 15 minutes
  100, // 100 requests
  'Too many API requests, please try again later'
);

export const uploadRateLimit = createRateLimit(
  60 * 60 * 1000, // 1 hour
  10, // 10 uploads
  'Too many file uploads, please try again later'
);

export const searchRateLimit = createRateLimit(
  1 * 60 * 1000, // 1 minute
  30, // 30 searches
  'Too many search requests, please slow down'
);

export const sensitiveRateLimit = createRateLimit(
  60 * 60 * 1000, // 1 hour
  3, // 3 attempts
  'Too many sensitive operations, please try again later'
);

// Request logging middleware
export const logSecurityEvents = (req, res, next) => {
  const startTime = Date.now();
  
  // Log suspicious patterns
  const suspiciousPatterns = [
    /\.\.\//g, // Path traversal
    /<script/i, // XSS attempts
    /union.*select/i, // SQL injection
    /\$where/i, // NoSQL injection
    /eval\(/i, // Code injection
    /javascript:/i, // JavaScript protocol
    /data:.*base64/i // Data URLs
  ];
  
  const requestString = JSON.stringify({
    body: req.body,
    query: req.query,
    params: req.params,
    headers: req.headers
  });
  
  const suspiciousActivity = suspiciousPatterns.some(pattern => 
    pattern.test(requestString)
  );
  
  if (suspiciousActivity) {
    console.warn('🚨 Suspicious request detected:', {
      ip: req.ip,
      method: req.method,
      url: req.originalUrl,
      userAgent: req.get('User-Agent'),
      timestamp: new Date().toISOString(),
      body: req.body,
      query: req.query
    });
  }
  
  // Log response time and status
  res.on('finish', () => {
    const duration = Date.now() - startTime;
    
    if (duration > 5000 || res.statusCode >= 400) {
      console.log('📊 Request completed:', {
        method: req.method,
        url: req.originalUrl,
        status: res.statusCode,
        duration: `${duration}ms`,
        ip: req.ip,
        userAgent: req.get('User-Agent')
      });
    }
  });
  
  next();
};

// Input validation for common attack vectors
export const validateSecurityThreats = [
  body('*').custom((value) => {
    if (typeof value === 'string') {
      // Check for common attack patterns
      const attackPatterns = [
        /(\b(eval|exec|system|shell_exec|passthru|file_get_contents|file_put_contents|fopen|fwrite|include|require)\s*\()/i,
        /(javascript:|data:|vbscript:|onload|onerror|onclick)/i,
        /(<script|<iframe|<object|<embed|<form)/i,
        /(union\s+select|insert\s+into|delete\s+from|drop\s+table)/i,
        /(\$ne|\$gt|\$lt|\$gte|\$lte|\$in|\$nin|\$regex|\$where)/i,
        /(\.\.\/|\.\.\\|%2e%2e%2f|%2e%2e\\)/i
      ];
      
      if (attackPatterns.some(pattern => pattern.test(value))) {
        throw new Error('Potentially malicious input detected');
      }
    }
    return true;
  }),
  
  query('*').custom((value) => {
    if (typeof value === 'string') {
      // Validate query parameters
      if (value.length > 1000) {
        throw new Error('Query parameter too long');
      }
      
      // Check for injection attempts in query params
      const queryAttacks = [
        /[<>'"]/g,
        /\$\w+/g,
        /union|select|insert|delete|drop/i
      ];
      
      if (queryAttacks.some(pattern => pattern.test(value))) {
        throw new Error('Invalid query parameter');
      }
    }
    return true;
  }),
  
  param('*').custom((value) => {
    if (typeof value === 'string') {
      // Validate URL parameters
      if (value.length > 100) {
        throw new Error('URL parameter too long');
      }
      
      // Only allow alphanumeric, hyphens, and underscores in most params
      if (!/^[a-zA-Z0-9\-_]+$/.test(value)) {
        throw new Error('Invalid URL parameter format');
      }
    }
    return true;
  })
];

// Content type validation
export const validateContentType = (allowedTypes = ['application/json']) => {
  return (req, res, next) => {
    if (req.method === 'POST' || req.method === 'PUT' || req.method === 'PATCH') {
      const contentType = req.get('Content-Type');
      
      if (!contentType) {
        return res.status(400).json({
          success: false,
          message: 'Content-Type header is required'
        });
      }
      
      const isAllowed = allowedTypes.some(type => 
        contentType.toLowerCase().includes(type.toLowerCase())
      );
      
      if (!isAllowed) {
        return res.status(415).json({
          success: false,
          message: 'Unsupported Media Type',
          allowedTypes
        });
      }
    }
    
    next();
  };
};

// Request size validation
export const validateRequestSize = (maxSize = 10 * 1024 * 1024) => {
  return (req, res, next) => {
    const contentLength = parseInt(req.get('Content-Length') || '0');
    
    if (contentLength > maxSize) {
      return res.status(413).json({
        success: false,
        message: 'Request entity too large',
        maxSize: `${maxSize / (1024 * 1024)}MB`
      });
    }
    
    next();
  };
};

// User agent validation
export const validateUserAgent = (req, res, next) => {
  const userAgent = req.get('User-Agent');
  
  if (!userAgent) {
    return res.status(400).json({
      success: false,
      message: 'User-Agent header is required'
    });
  }
  
  // Block known malicious user agents
  const blockedAgents = [
    /sqlmap/i,
    /nikto/i,
    /nessus/i,
    /burp/i,
    /nmap/i,
    /masscan/i,
    /zap/i
  ];
  
  if (blockedAgents.some(pattern => pattern.test(userAgent))) {
    console.warn('🚨 Blocked malicious user agent:', {
      userAgent,
      ip: req.ip,
      timestamp: new Date().toISOString()
    });
    
    return res.status(403).json({
      success: false,
      message: 'Access denied'
    });
  }
  
  next();
};

// Comprehensive security middleware stack
export const securityMiddleware = [
  logSecurityEvents,
  validateUserAgent,
  validateContentType(['application/json', 'multipart/form-data']),
  validateRequestSize(),
  ...sanitizeAll,
  validateSecurityThreats,
  handleValidationErrors
];

// Export individual components for selective use
export default {
  createRateLimit,
  authRateLimit,
  apiRateLimit,
  uploadRateLimit,
  searchRateLimit,
  sensitiveRateLimit,
  logSecurityEvents,
  validateSecurityThreats,
  validateContentType,
  validateRequestSize,
  validateUserAgent,
  securityMiddleware
};