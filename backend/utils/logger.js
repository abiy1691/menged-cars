import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

/**
 * Production-ready logging utility
 */

// Create logs directory if it doesn't exist
const logsDir = path.join(__dirname, '../logs')
if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir, { recursive: true })
}

// Log levels
const LOG_LEVELS = {
  ERROR: 0,
  WARN: 1,
  INFO: 2,
  DEBUG: 3
}

const LOG_LEVEL_NAMES = ['ERROR', 'WARN', 'INFO', 'DEBUG']

class Logger {
  constructor() {
    this.logLevel = process.env.LOG_LEVEL || 'info'
    this.enableFileLogging = process.env.NODE_ENV === 'production'
    this.logRotationSize = 10 * 1024 * 1024 // 10MB
    this.maxLogFiles = 5
  }

  /**
   * Get current log level number
   */
  getCurrentLogLevel() {
    return LOG_LEVELS[this.logLevel.toUpperCase()] || LOG_LEVELS.INFO
  }

  /**
   * Check if message should be logged based on level
   */
  shouldLog(level) {
    return LOG_LEVELS[level] <= this.getCurrentLogLevel()
  }

  /**
   * Format log message
   */
  formatMessage(level, message, meta = {}) {
    const timestamp = new Date().toISOString()
    const logEntry = {
      timestamp,
      level,
      message,
      ...meta
    }

    // Console format
    const consoleMessage = `[${timestamp}] ${level}: ${message}`
    
    // File format (JSON)
    const fileMessage = JSON.stringify(logEntry)

    return { consoleMessage, fileMessage, logEntry }
  }

  /**
   * Write log to file
   */
  async writeToFile(level, message) {
    if (!this.enableFileLogging) return

    const logFile = path.join(logsDir, `${level.toLowerCase()}.log`)
    
    try {
      // Check file size and rotate if necessary
      await this.rotateLogIfNeeded(logFile)
      
      // Append to log file
      fs.appendFileSync(logFile, message + '\n')
    } catch (error) {
      console.error('Failed to write to log file:', error)
    }
  }

  /**
   * Rotate log file if it exceeds size limit
   */
  async rotateLogIfNeeded(logFile) {
    try {
      const stats = fs.statSync(logFile)
      
      if (stats.size > this.logRotationSize) {
        // Rotate existing files
        for (let i = this.maxLogFiles - 1; i > 0; i--) {
          const oldFile = `${logFile}.${i}`
          const newFile = `${logFile}.${i + 1}`
          
          if (fs.existsSync(oldFile)) {
            if (i === this.maxLogFiles - 1) {
              fs.unlinkSync(oldFile) // Delete oldest file
            } else {
              fs.renameSync(oldFile, newFile)
            }
          }
        }
        
        // Move current file to .1
        fs.renameSync(logFile, `${logFile}.1`)
      }
    } catch (error) {
      // File doesn't exist or other error, continue
    }
  }

  /**
   * Log error message
   */
  error(message, meta = {}) {
    if (!this.shouldLog('ERROR')) return

    const { consoleMessage, fileMessage } = this.formatMessage('ERROR', message, meta)
    
    console.error(consoleMessage)
    this.writeToFile('error', fileMessage)

    // Send to external error tracking service in production
    if (process.env.NODE_ENV === 'production') {
      this.sendToErrorTracking('error', message, meta)
    }
  }

  /**
   * Log warning message
   */
  warn(message, meta = {}) {
    if (!this.shouldLog('WARN')) return

    const { consoleMessage, fileMessage } = this.formatMessage('WARN', message, meta)
    
    console.warn(consoleMessage)
    this.writeToFile('warn', fileMessage)
  }

  /**
   * Log info message
   */
  info(message, meta = {}) {
    if (!this.shouldLog('INFO')) return

    const { consoleMessage, fileMessage } = this.formatMessage('INFO', message, meta)
    
    console.log(consoleMessage)
    this.writeToFile('info', fileMessage)
  }

  /**
   * Log debug message
   */
  debug(message, meta = {}) {
    if (!this.shouldLog('DEBUG')) return

    const { consoleMessage, fileMessage } = this.formatMessage('DEBUG', message, meta)
    
    console.debug(consoleMessage)
    this.writeToFile('debug', fileMessage)
  }

  /**
   * Log HTTP request
   */
  logRequest(req, res, responseTime) {
    const logData = {
      method: req.method,
      url: req.originalUrl,
      statusCode: res.statusCode,
      responseTime: `${responseTime}ms`,
      userAgent: req.get('User-Agent'),
      ip: req.ip,
      userId: req.user?.id || 'anonymous'
    }

    if (res.statusCode >= 400) {
      this.error(`HTTP ${res.statusCode} - ${req.method} ${req.originalUrl}`, logData)
    } else {
      this.info(`HTTP ${res.statusCode} - ${req.method} ${req.originalUrl}`, logData)
    }
  }

  /**
   * Log database operations
   */
  logDatabase(operation, collection, query, result, duration) {
    const logData = {
      operation,
      collection,
      query: JSON.stringify(query),
      resultCount: result?.length || (result ? 1 : 0),
      duration: `${duration}ms`
    }

    if (duration > 1000) { // Slow query
      this.warn(`Slow database query: ${operation} on ${collection}`, logData)
    } else {
      this.debug(`Database operation: ${operation} on ${collection}`, logData)
    }
  }

  /**
   * Log security events
   */
  logSecurity(event, details = {}) {
    const logData = {
      securityEvent: event,
      ...details,
      severity: details.severity || 'medium'
    }

    if (details.severity === 'high') {
      this.error(`Security Alert: ${event}`, logData)
    } else {
      this.warn(`Security Event: ${event}`, logData)
    }

    // Send to security monitoring service
    if (process.env.NODE_ENV === 'production') {
      this.sendToSecurityMonitoring(event, logData)
    }
  }

  /**
   * Send error to external tracking service (Sentry, etc.)
   */
  sendToErrorTracking(level, message, meta) {
    // Implementation would integrate with Sentry, Rollbar, etc.
    if (process.env.SENTRY_DSN) {
      // Sentry.captureException(new Error(message), { level, extra: meta })
    }
  }

  /**
   * Send security event to monitoring service
   */
  sendToSecurityMonitoring(event, data) {
    // Implementation would integrate with security monitoring service
    // Could send to SIEM, security dashboard, etc.
  }

  /**
   * Get log statistics
   */
  getLogStats() {
    const stats = {}
    
    LOG_LEVEL_NAMES.forEach(level => {
      const logFile = path.join(logsDir, `${level.toLowerCase()}.log`)
      
      try {
        const fileStats = fs.statSync(logFile)
        stats[level.toLowerCase()] = {
          size: fileStats.size,
          lastModified: fileStats.mtime,
          exists: true
        }
      } catch (error) {
        stats[level.toLowerCase()] = {
          size: 0,
          lastModified: null,
          exists: false
        }
      }
    })

    return stats
  }

  /**
   * Clean old log files
   */
  cleanOldLogs(daysToKeep = 30) {
    const cutoffDate = new Date()
    cutoffDate.setDate(cutoffDate.getDate() - daysToKeep)

    LOG_LEVEL_NAMES.forEach(level => {
      for (let i = 1; i <= this.maxLogFiles; i++) {
        const logFile = path.join(logsDir, `${level.toLowerCase()}.log.${i}`)
        
        try {
          const stats = fs.statSync(logFile)
          
          if (stats.mtime < cutoffDate) {
            fs.unlinkSync(logFile)
            this.info(`Cleaned old log file: ${logFile}`)
          }
        } catch (error) {
          // File doesn't exist, continue
        }
      }
    })
  }
}

// Create singleton logger instance
const logger = new Logger()

// Schedule log cleanup (daily)
if (process.env.NODE_ENV === 'production') {
  setInterval(() => {
    logger.cleanOldLogs(30) // Keep logs for 30 days
  }, 24 * 60 * 60 * 1000) // Run daily
}

export default logger