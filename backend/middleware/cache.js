import NodeCache from 'node-cache'

// Create cache instances with different TTL settings
const shortCache = new NodeCache({ stdTTL: 300 }) // 5 minutes
const mediumCache = new NodeCache({ stdTTL: 1800 }) // 30 minutes
const longCache = new NodeCache({ stdTTL: 3600 }) // 1 hour

/**
 * Cache middleware factory
 * @param {number} duration - Cache duration in seconds
 * @param {string} keyGenerator - Function to generate cache key
 * @returns {Function} Express middleware
 */
const cache = (duration = 300, keyGenerator = null) => {
  return (req, res, next) => {
    // Skip caching for non-GET requests
    if (req.method !== 'GET') {
      return next()
    }

    // Generate cache key
    const key = keyGenerator ? keyGenerator(req) : generateCacheKey(req)
    
    // Select appropriate cache based on duration
    let cacheInstance
    if (duration <= 300) {
      cacheInstance = shortCache
    } else if (duration <= 1800) {
      cacheInstance = mediumCache
    } else {
      cacheInstance = longCache
    }

    // Try to get cached response
    const cachedResponse = cacheInstance.get(key)
    
    if (cachedResponse) {
      console.log(`Cache HIT: ${key}`)
      return res.json(cachedResponse)
    }

    console.log(`Cache MISS: ${key}`)

    // Store original json method
    const originalJson = res.json

    // Override json method to cache response
    res.json = function(data) {
      // Only cache successful responses
      if (res.statusCode >= 200 && res.statusCode < 300) {
        cacheInstance.set(key, data, duration)
        console.log(`Cached response: ${key}`)
      }
      
      // Call original json method
      return originalJson.call(this, data)
    }

    next()
  }
}

/**
 * Generate cache key from request
 * @param {Object} req - Express request object
 * @returns {string} Cache key
 */
const generateCacheKey = (req) => {
  const { method, originalUrl, query, user } = req
  const userId = user ? user.id : 'anonymous'
  const queryString = JSON.stringify(query)
  return `${method}:${originalUrl}:${queryString}:${userId}`
}

/**
 * Cache key generators for specific routes
 */
const cacheKeyGenerators = {
  // Cars listing cache key
  carsList: (req) => {
    const { page, limit, brand, model, minPrice, maxPrice, type, transmission, fuelType, subCity, sort } = req.query
    return `cars:list:${page || 1}:${limit || 10}:${brand || ''}:${model || ''}:${minPrice || ''}:${maxPrice || ''}:${type || ''}:${transmission || ''}:${fuelType || ''}:${subCity || ''}:${sort || ''}`
  },

  // Car details cache key
  carDetails: (req) => {
    return `car:${req.params.id}`
  },

  // User profile cache key
  userProfile: (req) => {
    return `user:profile:${req.user.id}`
  },

  // User bookings cache key
  userBookings: (req) => {
    const { page, limit, status } = req.query
    return `user:${req.user.id}:bookings:${page || 1}:${limit || 10}:${status || ''}`
  },

  // User listings cache key
  userListings: (req) => {
    const { page, limit, status } = req.query
    return `user:${req.user.id}:listings:${page || 1}:${limit || 10}:${status || ''}`
  }
}

/**
 * Predefined cache middleware for common use cases
 */
const cacheMiddleware = {
  // Short cache (5 minutes) - for frequently changing data
  short: cache(300),
  
  // Medium cache (30 minutes) - for moderately changing data
  medium: cache(1800),
  
  // Long cache (1 hour) - for rarely changing data
  long: cache(3600),

  // Custom cache durations
  cars: cache(600, cacheKeyGenerators.carsList), // 10 minutes for car listings
  carDetails: cache(1800, cacheKeyGenerators.carDetails), // 30 minutes for car details
  userProfile: cache(300, cacheKeyGenerators.userProfile), // 5 minutes for user profile
  userBookings: cache(300, cacheKeyGenerators.userBookings), // 5 minutes for user bookings
  userListings: cache(300, cacheKeyGenerators.userListings), // 5 minutes for user listings
}

/**
 * Cache invalidation utilities
 */
const cacheInvalidation = {
  // Clear all caches
  clearAll: () => {
    shortCache.flushAll()
    mediumCache.flushAll()
    longCache.flushAll()
    console.log('All caches cleared')
  },

  // Clear cache by pattern
  clearByPattern: (pattern) => {
    const caches = [shortCache, mediumCache, longCache]
    
    caches.forEach(cache => {
      const keys = cache.keys()
      const matchingKeys = keys.filter(key => key.includes(pattern))
      
      matchingKeys.forEach(key => {
        cache.del(key)
      })
    })
    
    console.log(`Cleared cache entries matching pattern: ${pattern}`)
  },

  // Clear user-specific cache
  clearUserCache: (userId) => {
    cacheInvalidation.clearByPattern(`user:${userId}`)
  },

  // Clear car-specific cache
  clearCarCache: (carId) => {
    cacheInvalidation.clearByPattern(`car:${carId}`)
    cacheInvalidation.clearByPattern('cars:list') // Clear listings cache too
  },

  // Clear cars listing cache
  clearCarsListCache: () => {
    cacheInvalidation.clearByPattern('cars:list')
  }
}

/**
 * Cache statistics
 */
const getCacheStats = () => {
  return {
    short: {
      keys: shortCache.keys().length,
      hits: shortCache.getStats().hits,
      misses: shortCache.getStats().misses,
      hitRate: shortCache.getStats().hits / (shortCache.getStats().hits + shortCache.getStats().misses) || 0
    },
    medium: {
      keys: mediumCache.keys().length,
      hits: mediumCache.getStats().hits,
      misses: mediumCache.getStats().misses,
      hitRate: mediumCache.getStats().hits / (mediumCache.getStats().hits + mediumCache.getStats().misses) || 0
    },
    long: {
      keys: longCache.keys().length,
      hits: longCache.getStats().hits,
      misses: longCache.getStats().misses,
      hitRate: longCache.getStats().hits / (longCache.getStats().hits + longCache.getStats().misses) || 0
    }
  }
}

/**
 * Cache warming - preload frequently accessed data
 */
const warmCache = async () => {
  try {
    console.log('Warming up cache...')
    
    // This would typically make requests to frequently accessed endpoints
    // to populate the cache with commonly requested data
    
    // Example: Preload popular car listings
    // const popularCars = await Car.find({ status: 'approved' }).limit(20)
    // popularCars.forEach(car => {
    //   longCache.set(`car:${car._id}`, car, 3600)
    // })
    
    console.log('Cache warmed up successfully')
  } catch (error) {
    console.error('Error warming cache:', error)
  }
}

export {
  cache,
  cacheMiddleware,
  cacheInvalidation,
  getCacheStats,
  warmCache,
  generateCacheKey,
  cacheKeyGenerators
}