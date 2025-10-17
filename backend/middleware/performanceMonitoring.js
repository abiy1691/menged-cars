const os = require('os')
const process = require('process')

/**
 * Performance monitoring middleware for tracking API performance
 */

// Store performance metrics
const performanceMetrics = {
  requests: {
    total: 0,
    successful: 0,
    failed: 0,
    averageResponseTime: 0,
    slowQueries: []
  },
  system: {
    cpuUsage: 0,
    memoryUsage: 0,
    uptime: 0
  },
  endpoints: new Map()
}

/**
 * Request performance tracking middleware
 */
const trackRequestPerformance = (req, res, next) => {
  const startTime = Date.now()
  const startCpuUsage = process.cpuUsage()
  const startMemory = process.memoryUsage()

  // Track request start
  performanceMetrics.requests.total++

  // Override res.end to capture response metrics
  const originalEnd = res.end
  res.end = function(...args) {
    const endTime = Date.now()
    const responseTime = endTime - startTime
    const endCpuUsage = process.cpuUsage(startCpuUsage)
    const endMemory = process.memoryUsage()

    // Update global metrics
    updateGlobalMetrics(responseTime, res.statusCode)

    // Update endpoint-specific metrics
    updateEndpointMetrics(req, responseTime, res.statusCode)

    // Log slow requests
    if (responseTime > 1000) { // Requests slower than 1 second
      logSlowRequest(req, responseTime, endCpuUsage, endMemory, startMemory)
    }

    // Log performance info
    console.log(`${req.method} ${req.originalUrl} - ${res.statusCode} - ${responseTime}ms`)

    // Call original end method
    originalEnd.apply(this, args)
  }

  next()
}

/**
 * Update global performance metrics
 */
const updateGlobalMetrics = (responseTime, statusCode) => {
  const metrics = performanceMetrics.requests

  // Update success/failure counts
  if (statusCode >= 200 && statusCode < 400) {
    metrics.successful++
  } else {
    metrics.failed++
  }

  // Update average response time
  const totalRequests = metrics.successful + metrics.failed
  metrics.averageResponseTime = (
    (metrics.averageResponseTime * (totalRequests - 1) + responseTime) / totalRequests
  )
}

/**
 * Update endpoint-specific metrics
 */
const updateEndpointMetrics = (req, responseTime, statusCode) => {
  const endpoint = `${req.method} ${req.route?.path || req.originalUrl}`
  
  if (!performanceMetrics.endpoints.has(endpoint)) {
    performanceMetrics.endpoints.set(endpoint, {
      requests: 0,
      totalTime: 0,
      averageTime: 0,
      minTime: Infinity,
      maxTime: 0,
      errors: 0
    })
  }

  const endpointMetrics = performanceMetrics.endpoints.get(endpoint)
  endpointMetrics.requests++
  endpointMetrics.totalTime += responseTime
  endpointMetrics.averageTime = endpointMetrics.totalTime / endpointMetrics.requests
  endpointMetrics.minTime = Math.min(endpointMetrics.minTime, responseTime)
  endpointMetrics.maxTime = Math.max(endpointMetrics.maxTime, responseTime)

  if (statusCode >= 400) {
    endpointMetrics.errors++
  }
}

/**
 * Log slow requests for analysis
 */
const logSlowRequest = (req, responseTime, cpuUsage, endMemory, startMemory) => {
  const slowQuery = {
    timestamp: new Date().toISOString(),
    method: req.method,
    url: req.originalUrl,
    responseTime,
    cpuUsage: {
      user: cpuUsage.user / 1000, // Convert to milliseconds
      system: cpuUsage.system / 1000
    },
    memoryDelta: {
      rss: endMemory.rss - startMemory.rss,
      heapUsed: endMemory.heapUsed - startMemory.heapUsed,
      heapTotal: endMemory.heapTotal - startMemory.heapTotal
    },
    userAgent: req.get('User-Agent'),
    ip: req.ip
  }

  performanceMetrics.requests.slowQueries.push(slowQuery)

  // Keep only last 100 slow queries
  if (performanceMetrics.requests.slowQueries.length > 100) {
    performanceMetrics.requests.slowQueries.shift()
  }

  console.warn(`SLOW REQUEST: ${req.method} ${req.originalUrl} took ${responseTime}ms`)
}

/**
 * System performance monitoring
 */
const monitorSystemPerformance = () => {
  setInterval(() => {
    const memoryUsage = process.memoryUsage()
    const cpuUsage = process.cpuUsage()
    
    performanceMetrics.system = {
      cpuUsage: {
        user: cpuUsage.user / 1000000, // Convert to seconds
        system: cpuUsage.system / 1000000
      },
      memoryUsage: {
        rss: Math.round(memoryUsage.rss / 1024 / 1024), // MB
        heapUsed: Math.round(memoryUsage.heapUsed / 1024 / 1024), // MB
        heapTotal: Math.round(memoryUsage.heapTotal / 1024 / 1024), // MB
        external: Math.round(memoryUsage.external / 1024 / 1024) // MB
      },
      uptime: Math.round(process.uptime()),
      loadAverage: os.loadavg(),
      freeMemory: Math.round(os.freemem() / 1024 / 1024), // MB
      totalMemory: Math.round(os.totalmem() / 1024 / 1024) // MB
    }

    // Log warnings for high resource usage
    const memoryUsagePercent = (memoryUsage.heapUsed / memoryUsage.heapTotal) * 100
    if (memoryUsagePercent > 80) {
      console.warn(`HIGH MEMORY USAGE: ${memoryUsagePercent.toFixed(2)}%`)
    }

    const systemMemoryUsagePercent = ((os.totalmem() - os.freemem()) / os.totalmem()) * 100
    if (systemMemoryUsagePercent > 90) {
      console.warn(`HIGH SYSTEM MEMORY USAGE: ${systemMemoryUsagePercent.toFixed(2)}%`)
    }

  }, 30000) // Monitor every 30 seconds
}

/**
 * Get performance metrics
 */
const getPerformanceMetrics = () => {
  return {
    ...performanceMetrics,
    endpoints: Object.fromEntries(performanceMetrics.endpoints),
    timestamp: new Date().toISOString()
  }
}

/**
 * Get performance summary
 */
const getPerformanceSummary = () => {
  const metrics = performanceMetrics.requests
  const errorRate = metrics.total > 0 ? (metrics.failed / metrics.total) * 100 : 0
  const successRate = metrics.total > 0 ? (metrics.successful / metrics.total) * 100 : 0

  // Get slowest endpoints
  const slowestEndpoints = Array.from(performanceMetrics.endpoints.entries())
    .map(([endpoint, data]) => ({ endpoint, ...data }))
    .sort((a, b) => b.averageTime - a.averageTime)
    .slice(0, 5)

  // Get most requested endpoints
  const mostRequestedEndpoints = Array.from(performanceMetrics.endpoints.entries())
    .map(([endpoint, data]) => ({ endpoint, ...data }))
    .sort((a, b) => b.requests - a.requests)
    .slice(0, 5)

  return {
    overview: {
      totalRequests: metrics.total,
      successfulRequests: metrics.successful,
      failedRequests: metrics.failed,
      successRate: successRate.toFixed(2) + '%',
      errorRate: errorRate.toFixed(2) + '%',
      averageResponseTime: Math.round(metrics.averageResponseTime) + 'ms',
      slowQueriesCount: metrics.slowQueries.length
    },
    system: performanceMetrics.system,
    slowestEndpoints,
    mostRequestedEndpoints,
    recentSlowQueries: metrics.slowQueries.slice(-10)
  }
}

/**
 * Reset performance metrics
 */
const resetPerformanceMetrics = () => {
  performanceMetrics.requests = {
    total: 0,
    successful: 0,
    failed: 0,
    averageResponseTime: 0,
    slowQueries: []
  }
  performanceMetrics.endpoints.clear()
  
  console.log('Performance metrics reset')
}

/**
 * Database query performance tracking
 */
const trackDatabasePerformance = (mongoose) => {
  // Monitor slow database queries
  mongoose.set('debug', (collectionName, method, query, doc, options) => {
    const start = Date.now()
    
    // This is a simplified approach - in production you'd want more sophisticated monitoring
    console.log(`DB Query: ${collectionName}.${method}`, {
      query: JSON.stringify(query),
      options: JSON.stringify(options)
    })
  })
}

/**
 * Health check endpoint data
 */
const getHealthCheck = () => {
  const metrics = getPerformanceSummary()
  const uptime = process.uptime()
  
  return {
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: {
      seconds: Math.round(uptime),
      human: formatUptime(uptime)
    },
    performance: {
      averageResponseTime: metrics.overview.averageResponseTime,
      errorRate: metrics.overview.errorRate,
      totalRequests: metrics.overview.totalRequests
    },
    system: metrics.system,
    version: process.env.npm_package_version || '1.0.0'
  }
}

/**
 * Format uptime in human readable format
 */
const formatUptime = (seconds) => {
  const days = Math.floor(seconds / 86400)
  const hours = Math.floor((seconds % 86400) / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  const secs = Math.floor(seconds % 60)
  
  return `${days}d ${hours}h ${minutes}m ${secs}s`
}

// Start system monitoring
monitorSystemPerformance()

module.exports = {
  trackRequestPerformance,
  monitorSystemPerformance,
  getPerformanceMetrics,
  getPerformanceSummary,
  resetPerformanceMetrics,
  trackDatabasePerformance,
  getHealthCheck
}