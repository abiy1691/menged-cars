// Simple in-memory cache without external dependencies

// Simple cache storage
const cache = new Map()
const cacheTimestamps = new Map()

/**
 * Simple cache middleware
 * @param {number} duration - Cache duration in seconds
 * @returns {Function} Express middleware
 */
const cacheMiddleware = {
  short: (req, res, next) => {
    // Skip caching for non-GET requests
    if (req.method !== 'GET') {
      return next()
    }

    const key = req.originalUrl
    const now = Date.now()
    const cacheEntry = cache.get(key)
    const timestamp = cacheTimestamps.get(key)

    // Check if cache exists and is still valid (5 minutes)
    if (cacheEntry && timestamp && (now - timestamp) < 300000) {
      console.log(`Cache HIT: ${key}`)
      return res.json(cacheEntry)
    }

    console.log(`Cache MISS: ${key}`)

    // Store original json method
    const originalJson = res.json

    // Override json method to cache response
    res.json = function(data) {
      // Only cache successful responses
      if (res.statusCode >= 200 && res.statusCode < 300) {
        cache.set(key, data)
        cacheTimestamps.set(key, now)
        console.log(`Cached response: ${key}`)
      }
      
      // Call original json method
      return originalJson.call(this, data)
    }

    next()
  },

  medium: (req, res, next) => {
    // Similar to short but with 30 minute cache
    if (req.method !== 'GET') {
      return next()
    }

    const key = req.originalUrl
    const now = Date.now()
    const cacheEntry = cache.get(key)
    const timestamp = cacheTimestamps.get(key)

    // Check if cache exists and is still valid (30 minutes)
    if (cacheEntry && timestamp && (now - timestamp) < 1800000) {
      return res.json(cacheEntry)
    }

    const originalJson = res.json
    res.json = function(data) {
      if (res.statusCode >= 200 && res.statusCode < 300) {
        cache.set(key, data)
        cacheTimestamps.set(key, now)
      }
      return originalJson.call(this, data)
    }

    next()
  },

  long: (req, res, next) => {
    // Similar to short but with 1 hour cache
    if (req.method !== 'GET') {
      return next()
    }

    const key = req.originalUrl
    const now = Date.now()
    const cacheEntry = cache.get(key)
    const timestamp = cacheTimestamps.get(key)

    // Check if cache exists and is still valid (1 hour)
    if (cacheEntry && timestamp && (now - timestamp) < 3600000) {
      return res.json(cacheEntry)
    }

    const originalJson = res.json
    res.json = function(data) {
      if (res.statusCode >= 200 && res.statusCode < 300) {
        cache.set(key, data)
        cacheTimestamps.set(key, now)
      }
      return originalJson.call(this, data)
    }

    next()
  },

  // Aliases for specific use cases
  cars: function(req, res, next) {
    return this.medium(req, res, next)
  },

  carDetails: function(req, res, next) {
    return this.medium(req, res, next)
  },

  userProfile: function(req, res, next) {
    return this.short(req, res, next)
  },

  userBookings: function(req, res, next) {
    return this.short(req, res, next)
  },

  userListings: function(req, res, next) {
    return this.short(req, res, next)
  }
}

// Cache statistics
const getCacheStats = () => {
  return {
    totalKeys: cache.size,
    cacheHits: 0, // Would need to track this
    cacheMisses: 0 // Would need to track this
  }
}

export { cacheMiddleware, getCacheStats }