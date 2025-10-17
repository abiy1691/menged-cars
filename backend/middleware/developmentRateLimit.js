// Development-friendly rate limiting (more lenient for testing)

// Simple rate limiting for development
const createDevelopmentRateLimit = (options = {}) => {
  const {
    windowMs = 15 * 60 * 1000, // 15 minutes
    max = 50, // Much higher limit for development
    message = 'Too many requests, please try again later.'
  } = options

  // In development, we'll use a simple in-memory store
  const requests = new Map()

  return (req, res, next) => {
    const key = req.ip || 'unknown'
    const now = Date.now()
    
    // Clean old entries
    for (const [ip, data] of requests.entries()) {
      if (now - data.resetTime > windowMs) {
        requests.delete(ip)
      }
    }

    // Get or create request data for this IP
    let requestData = requests.get(key)
    if (!requestData || now - requestData.resetTime > windowMs) {
      requestData = {
        count: 0,
        resetTime: now
      }
      requests.set(key, requestData)
    }

    // Increment request count
    requestData.count++

    // Check if limit exceeded
    if (requestData.count > max) {
      return res.status(429).json({
        success: false,
        message: `${message} (${requestData.count}/${max} attempts)`,
        retryAfter: Math.ceil((windowMs - (now - requestData.resetTime)) / 1000)
      })
    }

    // Add headers
    res.set({
      'X-RateLimit-Limit': max,
      'X-RateLimit-Remaining': Math.max(0, max - requestData.count),
      'X-RateLimit-Reset': new Date(requestData.resetTime + windowMs).toISOString()
    })

    next()
  }
}

// Development rate limits (much more lenient)
export const developmentRateLimits = {
  // Authentication - 50 attempts per 15 minutes (vs 5 in production)
  authentication: createDevelopmentRateLimit({
    windowMs: 15 * 60 * 1000,
    max: 50,
    message: 'Too many login attempts. Please try again later.'
  }),

  // General API - 500 requests per 15 minutes
  general: createDevelopmentRateLimit({
    windowMs: 15 * 60 * 1000,
    max: 500,
    message: 'Too many API requests. Please try again later.'
  }),

  // Upload - 100 uploads per hour
  upload: createDevelopmentRateLimit({
    windowMs: 60 * 60 * 1000,
    max: 100,
    message: 'Too many upload attempts. Please try again later.'
  }),

  // Search - 200 searches per minute
  search: createDevelopmentRateLimit({
    windowMs: 1 * 60 * 1000,
    max: 200,
    message: 'Too many search requests. Please try again later.'
  }),

  // No rate limiting (for testing)
  none: (req, res, next) => next()
}

export default developmentRateLimits