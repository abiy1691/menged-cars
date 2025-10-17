import fs from 'fs';
import path from 'path';

/**
 * Comprehensive security monitoring and alerting system
 */

class SecurityMonitor {
  constructor() {
    this.events = [];
    this.alerts = [];
    this.thresholds = {
      suspiciousRequests: 10,
      failedLogins: 5,
      rateLimitViolations: 3,
      largeRequests: 5,
      timeWindow: 15 * 60 * 1000 // 15 minutes
    };
    
    this.startMonitoring();
  }

  logEvent(type, data) {
    const event = {
      id: Date.now() + Math.random(),
      type,
      timestamp: new Date().toISOString(),
      data,
      severity: this.getSeverity(type)
    };

    this.events.push(event);
    this.checkThresholds();
    
    // Keep only recent events (last 24 hours)
    const oneDayAgo = Date.now() - (24 * 60 * 60 * 1000);
    this.events = this.events.filter(e => new Date(e.timestamp).getTime() > oneDayAgo);

    // Log to file in production
    if (process.env.NODE_ENV === 'production') {
      this.logToFile(event);
    }

    return event;
  }

  getSeverity(type) {
    const severityMap = {
      'suspicious_request': 'medium',
      'failed_login': 'medium',
      'rate_limit_violation': 'low',
      'large_request': 'low',
      'blocked_ip': 'high',
      'xss_attempt': 'high',
      'sql_injection_attempt': 'high',
      'file_upload_violation': 'medium',
      'authentication_bypass_attempt': 'critical',
      'privilege_escalation_attempt': 'critical'
    };

    return severityMap[type] || 'low';
  }

  checkThresholds() {
    const now = Date.now();
    const windowStart = now - this.thresholds.timeWindow;
    const recentEvents = this.events.filter(e => 
      new Date(e.timestamp).getTime() > windowStart
    );

    // Check for suspicious request patterns
    const suspiciousRequests = recentEvents.filter(e => 
      e.type === 'suspicious_request'
    );
    
    if (suspiciousRequests.length >= this.thresholds.suspiciousRequests) {
      this.createAlert('high_suspicious_activity', {
        count: suspiciousRequests.length,
        timeWindow: this.thresholds.timeWindow / 60000,
        events: suspiciousRequests.slice(-5) // Last 5 events
      });
    }

    // Check for failed login attempts
    const failedLogins = recentEvents.filter(e => 
      e.type === 'failed_login'
    );
    
    if (failedLogins.length >= this.thresholds.failedLogins) {
      this.createAlert('brute_force_attempt', {
        count: failedLogins.length,
        timeWindow: this.thresholds.timeWindow / 60000,
        ips: [...new Set(failedLogins.map(e => e.data.ip))]
      });
    }

    // Check for rate limit violations
    const rateLimitViolations = recentEvents.filter(e => 
      e.type === 'rate_limit_violation'
    );
    
    if (rateLimitViolations.length >= this.thresholds.rateLimitViolations) {
      this.createAlert('excessive_rate_limiting', {
        count: rateLimitViolations.length,
        timeWindow: this.thresholds.timeWindow / 60000
      });
    }

    // Check for critical events
    const criticalEvents = recentEvents.filter(e => 
      e.severity === 'critical'
    );
    
    if (criticalEvents.length > 0) {
      this.createAlert('critical_security_event', {
        events: criticalEvents
      });
    }
  }

  createAlert(type, data) {
    const alert = {
      id: Date.now() + Math.random(),
      type,
      timestamp: new Date().toISOString(),
      data,
      acknowledged: false
    };

    this.alerts.push(alert);
    
    // Send immediate notification for critical alerts
    if (type === 'critical_security_event' || type === 'brute_force_attempt') {
      this.sendImmediateNotification(alert);
    }

    console.error('🚨 SECURITY ALERT:', alert);
    
    return alert;
  }

  sendImmediateNotification(alert) {
    // In production, integrate with email/SMS/Slack notifications
    console.error('🚨 IMMEDIATE ATTENTION REQUIRED:', {
      type: alert.type,
      timestamp: alert.timestamp,
      data: alert.data
    });

    // Log to separate critical alerts file
    if (process.env.NODE_ENV === 'production') {
      this.logCriticalAlert(alert);
    }
  }

  logToFile(event) {
    try {
      const logDir = path.join(process.cwd(), 'logs');
      if (!fs.existsSync(logDir)) {
        fs.mkdirSync(logDir, { recursive: true });
      }

      const logFile = path.join(logDir, `security-${new Date().toISOString().split('T')[0]}.log`);
      const logEntry = JSON.stringify(event) + '\n';
      
      fs.appendFileSync(logFile, logEntry);
    } catch (error) {
      console.error('Failed to write security log:', error);
    }
  }

  logCriticalAlert(alert) {
    try {
      const logDir = path.join(process.cwd(), 'logs');
      if (!fs.existsSync(logDir)) {
        fs.mkdirSync(logDir, { recursive: true });
      }

      const alertFile = path.join(logDir, 'critical-alerts.log');
      const alertEntry = JSON.stringify(alert) + '\n';
      
      fs.appendFileSync(alertFile, alertEntry);
    } catch (error) {
      console.error('Failed to write critical alert log:', error);
    }
  }

  getRecentEvents(hours = 1) {
    const cutoff = Date.now() - (hours * 60 * 60 * 1000);
    return this.events.filter(e => 
      new Date(e.timestamp).getTime() > cutoff
    );
  }

  getActiveAlerts() {
    return this.alerts.filter(a => !a.acknowledged);
  }

  acknowledgeAlert(alertId) {
    const alert = this.alerts.find(a => a.id === alertId);
    if (alert) {
      alert.acknowledged = true;
      alert.acknowledgedAt = new Date().toISOString();
    }
  }

  getSecurityMetrics() {
    const now = Date.now();
    const oneHour = 60 * 60 * 1000;
    const oneDayAgo = now - (24 * oneHour);
    const oneHourAgo = now - oneHour;

    const last24Hours = this.events.filter(e => 
      new Date(e.timestamp).getTime() > oneDayAgo
    );
    
    const lastHour = this.events.filter(e => 
      new Date(e.timestamp).getTime() > oneHourAgo
    );

    return {
      totalEvents24h: last24Hours.length,
      totalEventsLastHour: lastHour.length,
      eventsByType24h: this.groupByType(last24Hours),
      eventsByTypeLastHour: this.groupByType(lastHour),
      eventsBySeverity24h: this.groupBySeverity(last24Hours),
      activeAlerts: this.getActiveAlerts().length,
      topIPs: this.getTopIPs(last24Hours),
      topPaths: this.getTopPaths(last24Hours)
    };
  }

  groupByType(events) {
    return events.reduce((acc, event) => {
      acc[event.type] = (acc[event.type] || 0) + 1;
      return acc;
    }, {});
  }

  groupBySeverity(events) {
    return events.reduce((acc, event) => {
      acc[event.severity] = (acc[event.severity] || 0) + 1;
      return acc;
    }, {});
  }

  getTopIPs(events) {
    const ipCounts = events.reduce((acc, event) => {
      const ip = event.data?.ip;
      if (ip) {
        acc[ip] = (acc[ip] || 0) + 1;
      }
      return acc;
    }, {});

    return Object.entries(ipCounts)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 10)
      .map(([ip, count]) => ({ ip, count }));
  }

  getTopPaths(events) {
    const pathCounts = events.reduce((acc, event) => {
      const path = event.data?.path;
      if (path) {
        acc[path] = (acc[path] || 0) + 1;
      }
      return acc;
    }, {});

    return Object.entries(pathCounts)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 10)
      .map(([path, count]) => ({ path, count }));
  }

  startMonitoring() {
    // Generate security report every hour
    setInterval(() => {
      const metrics = this.getSecurityMetrics();
      console.log('📊 Security Metrics:', metrics);
      
      // In production, send to monitoring service
      if (process.env.NODE_ENV === 'production') {
        this.sendMetricsToMonitoringService(metrics);
      }
    }, 60 * 60 * 1000); // Every hour

    // Clean up old alerts every 24 hours
    setInterval(() => {
      const oneDayAgo = Date.now() - (24 * 60 * 60 * 1000);
      this.alerts = this.alerts.filter(a => 
        new Date(a.timestamp).getTime() > oneDayAgo || !a.acknowledged
      );
    }, 24 * 60 * 60 * 1000);
  }

  sendMetricsToMonitoringService(metrics) {
    // Placeholder for integration with monitoring services like DataDog, New Relic, etc.
    console.log('📈 Sending metrics to monitoring service:', metrics);
  }
}

// Global security monitor instance
export const securityMonitor = new SecurityMonitor();

// Middleware to log security events
export const securityEventLogger = (req, res, next) => {
  const originalSend = res.send;
  
  res.send = function(data) {
    // Log failed authentication attempts
    if (res.statusCode === 401 && req.path.includes('/auth/')) {
      securityMonitor.logEvent('failed_login', {
        ip: req.ip,
        path: req.path,
        userAgent: req.get('User-Agent'),
        timestamp: new Date().toISOString()
      });
    }

    // Log suspicious 4xx responses
    if (res.statusCode >= 400 && res.statusCode < 500) {
      const suspiciousPaths = ['/admin', '/wp-admin', '/.env', '/config'];
      if (suspiciousPaths.some(path => req.path.includes(path))) {
        securityMonitor.logEvent('suspicious_request', {
          ip: req.ip,
          path: req.path,
          statusCode: res.statusCode,
          userAgent: req.get('User-Agent'),
          timestamp: new Date().toISOString()
        });
      }
    }

    // Log rate limit violations
    if (res.statusCode === 429) {
      securityMonitor.logEvent('rate_limit_violation', {
        ip: req.ip,
        path: req.path,
        userAgent: req.get('User-Agent'),
        timestamp: new Date().toISOString()
      });
    }

    originalSend.call(this, data);
  };

  next();
};

// Middleware to detect attack patterns
export const attackPatternDetector = (req, res, next) => {
  const requestData = JSON.stringify({
    body: req.body,
    query: req.query,
    params: req.params,
    headers: req.headers
  });

  // XSS detection
  const xssPatterns = [
    /<script[^>]*>.*?<\/script>/gi,
    /javascript:/gi,
    /on\w+\s*=/gi,
    /<iframe[^>]*>.*?<\/iframe>/gi
  ];

  if (xssPatterns.some(pattern => pattern.test(requestData))) {
    securityMonitor.logEvent('xss_attempt', {
      ip: req.ip,
      path: req.path,
      userAgent: req.get('User-Agent'),
      payload: requestData.substring(0, 500), // Truncate for logging
      timestamp: new Date().toISOString()
    });
  }

  // SQL injection detection
  const sqlPatterns = [
    /(\b(SELECT|INSERT|UPDATE|DELETE|DROP|CREATE|ALTER|EXEC|UNION)\b)/gi,
    /(\b(OR|AND)\s+\d+\s*=\s*\d+)/gi,
    /('|(\\')|(;)|(--)|(\s)|(\/\*)|(\*\/))/gi
  ];

  if (sqlPatterns.some(pattern => pattern.test(requestData))) {
    securityMonitor.logEvent('sql_injection_attempt', {
      ip: req.ip,
      path: req.path,
      userAgent: req.get('User-Agent'),
      payload: requestData.substring(0, 500),
      timestamp: new Date().toISOString()
    });
  }

  // Path traversal detection
  const pathTraversalPatterns = [
    /\.\.\//g,
    /\.\.\\/g,
    /%2e%2e%2f/gi,
    /%2e%2e%5c/gi
  ];

  if (pathTraversalPatterns.some(pattern => pattern.test(requestData))) {
    securityMonitor.logEvent('path_traversal_attempt', {
      ip: req.ip,
      path: req.path,
      userAgent: req.get('User-Agent'),
      payload: requestData.substring(0, 500),
      timestamp: new Date().toISOString()
    });
  }

  next();
};

// Security dashboard endpoint
export const getSecurityDashboard = (req, res) => {
  try {
    const metrics = securityMonitor.getSecurityMetrics();
    const recentEvents = securityMonitor.getRecentEvents(24);
    const activeAlerts = securityMonitor.getActiveAlerts();

    res.json({
      success: true,
      data: {
        metrics,
        recentEvents: recentEvents.slice(-50), // Last 50 events
        activeAlerts,
        systemStatus: {
          uptime: process.uptime(),
          memory: process.memoryUsage(),
          cpu: process.cpuUsage()
        }
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve security dashboard',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

export default {
  securityMonitor,
  securityEventLogger,
  attackPatternDetector,
  getSecurityDashboard
};