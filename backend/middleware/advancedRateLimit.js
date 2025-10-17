import rateLimit from 'express-rate-limit';

/**
 * Advanced rate limiting with multiple tiers and adaptive limits
 */

// In-memory store for rate limiting (in production, use Redis)
class AdvancedRateLimitStore {
  constructor() {
    this.hits = new Map();
    this.resetTime = new Map();
    this.cleanup();
  }

  incr(key, cb) {
    const now = Date.now();
    const resetTime = this.resetTime.get(key) || now;
    
    if (now > resetTime) {
      this.hits.set(key, 1);
      this.resetTime.set(key, now + (15 * 60 * 1000)); // 15 minutes
      return cb(null, 1, now + (15 * 60 * 1000));
    }
    
    const current = this.hits.get(key) || 0;
    const newCount = current + 1;
    this.hits.set(key, newCount);
    
    cb(null, newCount, resetTime);
  }

  decrement(key) {
    const current = this.hits.get(key) || 0;
    if (current > 0) {
      this.hits.set(key, current - 1);
    }
  }

  resetKey(key) {
    this.hits.delete(key);
    this.resetTime.delete(key);
  }

  cleanup() {
    // Clean up expired entries every 5 minutes
    setInterval(() => {
      const now = Date.now();
      for (const [key, resetTime] of this.resetTime.entries()) {
        if (now > resetTime) {
          this.hits.delete(key);
          this.resetTime.delete(key);
        }
      }
    }, 5 * 60 * 1000);
  }
}

const store = new AdvancedRateLimitStore();

// Adaptive rate limiting based on user behavior
export const createAdaptiveRateLimit = (baseConfig) => {
  return rateLimit({
    store,
    ...baseConfig,
    keyGenerator: (req) => {
      const baseKey = req.ip + (req.user ? `:${req.user.id}` : '');
      
      // Different limits for different user types
      if (req.user) {
        switch (req.user.role) {
          case 'manager':
            return `manager:${baseKey}`;
          case 'admin':
            return `admin:${baseKey}`;
          default:
            return `customer:${baseKey}`;
        }
      }
      
      return `anonymous:${baseKey}`;
    },
    max: (req) => {
      // Adaptive limits based on user role and behavior
      if (req.user) {
        switch (req.user.role) {
          case 'manager':
            return baseConfig.max * 3; // Managers get 3x limit
          case 'admin':
            return baseConfig.max * 2; // Admins get 2x limit
          default:
            return baseConfig.max; // Regular customers
        }
      }
      
      // Anonymous users get reduced limits
      return Math.floor(baseConfig.max * 0.5);
    },
    message: (req) => ({
      success: false,
      message: 'Rate limit exceeded. Please try again later.',
      retryAfter: Math.ceil(baseConfig.windowMs / 1000),
      userRole: req.user?.role || 'anonymous'
    }),
    onLimitReached: (req, res, options) => {
      console.warn('🚨 Rate limit exceeded:', {
        ip: req.ip,
        userId: req.user?.id,
        userRole: req.user?.role,
        path: req.path,
        method: req.method,
        timestamp: new Date().toISOString()
      });
    }
  });
};

// Tiered rate limiting system
export const tierBasedRateLimit = {
  // Tier 1: Authentication endpoints (strictest)
  authentication: createAdaptiveRateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 5, // 5 attempts per window
    standardHeaders: true,
    legacyHeaders: false
  }),

  // Tier 2: Sensitive operations
  sensitive: createAdaptiveRateLimit({
    windowMs: 60 * 60 * 1000, // 1 hour
    max: 10, // 10 attempts per hour
    standardHeaders: true,
    legacyHeaders: false
  }),

  // Tier 3: File uploads
  upload: createAdaptiveRateLimit({
    windowMs: 60 * 60 * 1000, // 1 hour
    max: 20, // 20 uploads per hour
    standardHeaders: true,
    legacyHeaders: false
  }),

  // Tier 4: Search and browsing
  search: createAdaptiveRateLimit({
    windowMs: 1 * 60 * 1000, // 1 minute
    max: 30, // 30 searches per minute
    standardHeaders: true,
    legacyHeaders: false
  }),

  // Tier 5: General API access
  general: createAdaptiveRateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // 100 requests per 15 minutes
    standardHeaders: true,
    legacyHeaders: false
  }),

  // Tier 6: Public endpoints (most lenient)
  public: createAdaptiveRateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 200, // 200 requests per 15 minutes
    standardHeaders: true,
    legacyHeaders: false
  })
};

// Progressive rate limiting (increases restrictions on repeated violations)
class ProgressiveRateLimit {
  constructor() {
    this.violations = new Map();
    this.cleanup();
  }

  getViolationCount(key) {
    return this.violations.get(key) || 0;
  }

  recordViolation(key) {
    const current = this.violations.get(key) || 0;
    this.violations.set(key, current + 1);
  }

  getMultiplier(key) {
    const violations = this.getViolationCount(key);
    
    if (violations >= 10) return 0.1; // Severe restriction
    if (violations >= 5) return 0.25; // Heavy restriction
    if (violations >= 3) return 0.5;  // Moderate restriction
    if (violations >= 1) return 0.75; // Light restriction
    
    return 1; // No restriction
  }

  cleanup() {
    // Reset violation counts every 24 hours
    setInterval(() => {
      this.violations.clear();
    }, 24 * 60 * 60 * 1000);
  }
}

const progressiveLimit = new ProgressiveRateLimit();

export const createProgressiveRateLimit = (baseConfig) => {
  return rateLimit({
    store,
    ...baseConfig,
    max: (req) => {
      const key = req.ip + (req.user ? `:${req.user.id}` : '');
      const multiplier = progressiveLimit.getMultiplier(key);
      return Math.floor(baseConfig.max * multiplier);
    },
    onLimitReached: (req, res, options) => {
      const key = req.ip + (req.user ? `:${req.user.id}` : '');
      progressiveLimit.recordViolation(key);
      
      console.warn('🚨 Progressive rate limit violation:', {
        ip: req.ip,
        userId: req.user?.id,
        violations: progressiveLimit.getViolationCount(key),
        path: req.path,
        timestamp: new Date().toISOString()
      });
    }
  });
};

// Burst protection (allows short bursts but prevents sustained abuse)
export const createBurstProtection = (burstLimit, sustainedLimit, windowMs) => {
  const burstStore = new Map();
  const sustainedStore = new Map();

  return (req, res, next) => {
    const key = req.ip + (req.user ? `:${req.user.id}` : '');
    const now = Date.now();
    
    // Clean old entries
    const windowStart = now - windowMs;
    
    // Check burst limit (last 10 seconds)
    const burstWindow = now - 10000;
    const burstRequests = (burstStore.get(key) || []).filter(time => time > burstWindow);
    
    if (burstRequests.length >= burstLimit) {
      return res.status(429).json({
        success: false,
        message: 'Burst limit exceeded. Please slow down.',
        type: 'burst_limit'
      });
    }
    
    // Check sustained limit (full window)
    const sustainedRequests = (sustainedStore.get(key) || []).filter(time => time > windowStart);
    
    if (sustainedRequests.length >= sustainedLimit) {
      return res.status(429).json({
        success: false,
        message: 'Sustained rate limit exceeded.',
        type: 'sustained_limit',
        retryAfter: Math.ceil(windowMs / 1000)
      });
    }
    
    // Record this request
    burstStore.set(key, [...burstRequests, now]);
    sustainedStore.set(key, [...sustainedRequests, now]);
    
    next();
  };
};

// Geographic rate limiting (different limits for different regions)
export const createGeographicRateLimit = (config) => {
  return rateLimit({
    store,
    windowMs: config.windowMs,
    max: (req) => {
      // In a real implementation, you'd use a GeoIP service
      const country = req.get('CF-IPCountry') || 'unknown';
      
      // Different limits for different countries
      const countryLimits = config.countryLimits || {};
      return countryLimits[country] || config.defaultMax;
    },
    keyGenerator: (req) => {
      const country = req.get('CF-IPCountry') || 'unknown';
      return `${country}:${req.ip}`;
    }
  });
};

// Endpoint-specific rate limiting
export const endpointRateLimits = {
  // Authentication endpoints
  '/api/auth/login': tierBasedRateLimit.authentication,
  '/api/auth/register': tierBasedRateLimit.authentication,
  '/api/auth/forgot-password': tierBasedRateLimit.sensitive,
  '/api/auth/reset-password': tierBasedRateLimit.sensitive,
  
  // File upload endpoints
  '/api/upload': tierBasedRateLimit.upload,
  '/api/cars': (req, res, next) => {
    if (req.method === 'POST') {
      return tierBasedRateLimit.upload(req, res, next);
    }
    return tierBasedRateLimit.general(req, res, next);
  },
  
  // Search endpoints
  '/api/cars/search': tierBasedRateLimit.search,
  '/api/cars/filter': tierBasedRateLimit.search,
  
  // Admin endpoints
  '/api/admin': tierBasedRateLimit.sensitive,
  '/api/feedback': tierBasedRateLimit.general,
  
  // Public endpoints
  '/api/cars/public': tierBasedRateLimit.public,
  '/api/health': tierBasedRateLimit.public
};

// Dynamic rate limiting based on system load
export const createLoadBasedRateLimit = (baseConfig) => {
  return rateLimit({
    store,
    ...baseConfig,
    max: (req) => {
      // In a real implementation, you'd check system metrics
      const cpuUsage = process.cpuUsage();
      const memUsage = process.memoryUsage();
      
      // Reduce limits if system is under stress
      const memoryPressure = memUsage.heapUsed / memUsage.heapTotal;
      
      if (memoryPressure > 0.9) {
        return Math.floor(baseConfig.max * 0.1); // Severe restriction
      } else if (memoryPressure > 0.7) {
        return Math.floor(baseConfig.max * 0.5); // Moderate restriction
      }
      
      return baseConfig.max;
    }
  });
};

export default {
  tierBasedRateLimit,
  createAdaptiveRateLimit,
  createProgressiveRateLimit,
  createBurstProtection,
  createGeographicRateLimit,
  createLoadBasedRateLimit,
  endpointRateLimits
};