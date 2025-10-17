// Performance monitoring and optimization utilities

/**
 * Measure and log performance metrics
 */
export class PerformanceMonitor {
  constructor() {
    this.metrics = new Map()
    this.observers = new Map()
    this.init()
  }

  init() {
    // Observe Core Web Vitals
    this.observeLCP()
    this.observeFID()
    this.observeCLS()
    this.observeFCP()
    this.observeTTFB()
  }

  // Largest Contentful Paint
  observeLCP() {
    if ('PerformanceObserver' in window) {
      const observer = new PerformanceObserver((list) => {
        const entries = list.getEntries()
        const lastEntry = entries[entries.length - 1]
        this.metrics.set('LCP', lastEntry.startTime)
        this.logMetric('LCP', lastEntry.startTime)
      })
      
      observer.observe({ entryTypes: ['largest-contentful-paint'] })
      this.observers.set('LCP', observer)
    }
  }

  // First Input Delay
  observeFID() {
    if ('PerformanceObserver' in window) {
      const observer = new PerformanceObserver((list) => {
        const entries = list.getEntries()
        entries.forEach(entry => {
          this.metrics.set('FID', entry.processingStart - entry.startTime)
          this.logMetric('FID', entry.processingStart - entry.startTime)
        })
      })
      
      observer.observe({ entryTypes: ['first-input'] })
      this.observers.set('FID', observer)
    }
  }

  // Cumulative Layout Shift
  observeCLS() {
    if ('PerformanceObserver' in window) {
      let clsValue = 0
      const observer = new PerformanceObserver((list) => {
        const entries = list.getEntries()
        entries.forEach(entry => {
          if (!entry.hadRecentInput) {
            clsValue += entry.value
          }
        })
        this.metrics.set('CLS', clsValue)
        this.logMetric('CLS', clsValue)
      })
      
      observer.observe({ entryTypes: ['layout-shift'] })
      this.observers.set('CLS', observer)
    }
  }

  // First Contentful Paint
  observeFCP() {
    if ('PerformanceObserver' in window) {
      const observer = new PerformanceObserver((list) => {
        const entries = list.getEntries()
        entries.forEach(entry => {
          if (entry.name === 'first-contentful-paint') {
            this.metrics.set('FCP', entry.startTime)
            this.logMetric('FCP', entry.startTime)
          }
        })
      })
      
      observer.observe({ entryTypes: ['paint'] })
      this.observers.set('FCP', observer)
    }
  }

  // Time to First Byte
  observeTTFB() {
    if ('PerformanceObserver' in window) {
      const observer = new PerformanceObserver((list) => {
        const entries = list.getEntries()
        entries.forEach(entry => {
          if (entry.entryType === 'navigation') {
            const ttfb = entry.responseStart - entry.requestStart
            this.metrics.set('TTFB', ttfb)
            this.logMetric('TTFB', ttfb)
          }
        })
      })
      
      observer.observe({ entryTypes: ['navigation'] })
      this.observers.set('TTFB', observer)
    }
  }

  // Log performance metrics
  logMetric(name, value) {
    const thresholds = {
      LCP: { good: 2500, poor: 4000 },
      FID: { good: 100, poor: 300 },
      CLS: { good: 0.1, poor: 0.25 },
      FCP: { good: 1800, poor: 3000 },
      TTFB: { good: 800, poor: 1800 }
    }

    const threshold = thresholds[name]
    let rating = 'good'
    
    if (threshold) {
      if (value > threshold.poor) {
        rating = 'poor'
      } else if (value > threshold.good) {
        rating = 'needs-improvement'
      }
    }

    console.log(`Performance Metric - ${name}: ${value.toFixed(2)}ms (${rating})`)
    
    // Send to analytics in production
    if (process.env.NODE_ENV === 'production') {
      this.sendToAnalytics(name, value, rating)
    }
  }

  // Send metrics to analytics service
  sendToAnalytics(name, value, rating) {
    // Implementation would send to Google Analytics, DataDog, etc.
    if (window.gtag) {
      window.gtag('event', 'web_vitals', {
        event_category: 'Performance',
        event_label: name,
        value: Math.round(value),
        custom_map: { metric_rating: rating }
      })
    }
  }

  // Get all collected metrics
  getMetrics() {
    return Object.fromEntries(this.metrics)
  }

  // Disconnect all observers
  disconnect() {
    this.observers.forEach(observer => observer.disconnect())
    this.observers.clear()
  }
}

/**
 * Debounce function for performance optimization
 */
export const debounce = (func, wait, immediate = false) => {
  let timeout
  return function executedFunction(...args) {
    const later = () => {
      timeout = null
      if (!immediate) func(...args)
    }
    const callNow = immediate && !timeout
    clearTimeout(timeout)
    timeout = setTimeout(later, wait)
    if (callNow) func(...args)
  }
}

/**
 * Throttle function for performance optimization
 */
export const throttle = (func, limit) => {
  let inThrottle
  return function(...args) {
    if (!inThrottle) {
      func.apply(this, args)
      inThrottle = true
      setTimeout(() => inThrottle = false, limit)
    }
  }
}

/**
 * Intersection Observer for lazy loading
 */
export const createIntersectionObserver = (callback, options = {}) => {
  const defaultOptions = {
    root: null,
    rootMargin: '50px',
    threshold: 0.1
  }

  return new IntersectionObserver(callback, { ...defaultOptions, ...options })
}

/**
 * Preload critical resources
 */
export const preloadResource = (href, as, type = null) => {
  const link = document.createElement('link')
  link.rel = 'preload'
  link.href = href
  link.as = as
  if (type) link.type = type
  
  document.head.appendChild(link)
  
  return new Promise((resolve, reject) => {
    link.onload = resolve
    link.onerror = reject
  })
}

/**
 * Prefetch resources for next navigation
 */
export const prefetchResource = (href) => {
  const link = document.createElement('link')
  link.rel = 'prefetch'
  link.href = href
  
  document.head.appendChild(link)
}

/**
 * Memory usage monitoring
 */
export const monitorMemoryUsage = () => {
  if ('memory' in performance) {
    const memory = performance.memory
    console.log('Memory Usage:', {
      used: `${(memory.usedJSHeapSize / 1048576).toFixed(2)} MB`,
      total: `${(memory.totalJSHeapSize / 1048576).toFixed(2)} MB`,
      limit: `${(memory.jsHeapSizeLimit / 1048576).toFixed(2)} MB`
    })
    
    // Warn if memory usage is high
    const usagePercentage = (memory.usedJSHeapSize / memory.jsHeapSizeLimit) * 100
    if (usagePercentage > 80) {
      console.warn(`High memory usage detected: ${usagePercentage.toFixed(2)}%`)
    }
    
    return {
      used: memory.usedJSHeapSize,
      total: memory.totalJSHeapSize,
      limit: memory.jsHeapSizeLimit,
      percentage: usagePercentage
    }
  }
  
  return null
}

/**
 * Bundle size analyzer
 */
export const analyzeBundleSize = () => {
  if ('PerformanceObserver' in window) {
    const observer = new PerformanceObserver((list) => {
      const entries = list.getEntries()
      entries.forEach(entry => {
        if (entry.name.includes('.js') || entry.name.includes('.css')) {
          console.log(`Resource: ${entry.name}`)
          console.log(`Size: ${(entry.transferSize / 1024).toFixed(2)} KB`)
          console.log(`Load Time: ${entry.duration.toFixed(2)}ms`)
        }
      })
    })
    
    observer.observe({ entryTypes: ['resource'] })
    
    // Disconnect after 10 seconds
    setTimeout(() => observer.disconnect(), 10000)
  }
}

/**
 * Initialize performance monitoring
 */
export const initPerformanceMonitoring = () => {
  const monitor = new PerformanceMonitor()
  
  // Monitor memory usage every 30 seconds
  setInterval(monitorMemoryUsage, 30000)
  
  // Analyze bundle size on load
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', analyzeBundleSize)
  } else {
    analyzeBundleSize()
  }
  
  return monitor
}

// Auto-initialize in development
if (process.env.NODE_ENV === 'development') {
  window.addEventListener('load', () => {
    window.performanceMonitor = initPerformanceMonitoring()
  })
}