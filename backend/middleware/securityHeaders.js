/**
 * Enhanced security headers middleware
 * Implements comprehensive security headers for protection against various attacks
 */

export const securityHeaders = (req, res, next) => {
  // Content Security Policy
  res.setHeader('Content-Security-Policy', [
    "default-src 'self'",
    "script-src 'self' 'unsafe-inline'",
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' https://fonts.gstatic.com",
    "img-src 'self' data: https://res.cloudinary.com",
    "connect-src 'self'",
    "frame-src 'none'",
    "object-src 'none'",
    "media-src 'self' https://res.cloudinary.com",
    "base-uri 'self'",
    "form-action 'self'"
  ].join('; '));

  // Prevent MIME type sniffing
  res.setHeader('X-Content-Type-Options', 'nosniff');

  // Prevent clickjacking
  res.setHeader('X-Frame-Options', 'DENY');

  // XSS Protection
  res.setHeader('X-XSS-Protection', '1; mode=block');

  // Referrer Policy
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');

  // Permissions Policy (formerly Feature Policy)
  res.setHeader('Permissions-Policy', [
    'camera=()',
    'microphone=()',
    'geolocation=(self)',
    'payment=()',
    'usb=()',
    'magnetometer=()',
    'accelerometer=()',
    'gyroscope=()'
  ].join(', '));

  // Strict Transport Security (HTTPS only)
  if (req.secure || req.headers['x-forwarded-proto'] === 'https') {
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains; preload');
  }

  // Prevent DNS prefetching
  res.setHeader('X-DNS-Prefetch-Control', 'off');

  // Disable powered by header
  res.removeHeader('X-Powered-By');

  // Cache control for sensitive endpoints
  if (req.path.includes('/api/auth') || req.path.includes('/api/admin')) {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Expires', '0');
    res.setHeader('Surrogate-Control', 'no-store');
  }

  next();
};

// CORS security enhancement
export const corsSecurityCheck = (req, res, next) => {
  const origin = req.get('Origin');
  const allowedOrigins = [
    process.env.FRONTEND_URL,
    'http://localhost:3000',
    'http://localhost:5173',
    'http://127.0.0.1:5173'
  ].filter(Boolean);

  // Check for suspicious origins
  if (origin) {
    const suspiciousPatterns = [
      /localhost:\d{5,}/, // High port numbers
      /127\.0\.0\.1:\d{5,}/,
      /\.ngrok\.io$/,
      /\.herokuapp\.com$/,
      /\.repl\.co$/
    ];

    const isSuspicious = suspiciousPatterns.some(pattern => pattern.test(origin));
    
    if (isSuspicious && process.env.NODE_ENV === 'production') {
      console.warn('🚨 Suspicious origin detected:', {
        origin,
        ip: req.ip,
        userAgent: req.get('User-Agent'),
        timestamp: new Date().toISOString()
      });
      
      return res.status(403).json({
        success: false,
        message: 'Origin not allowed'
      });
    }
  }

  next();
};

// Request size and complexity monitoring
export const requestMonitoring = (req, res, next) => {
  const startTime = Date.now();
  const originalSend = res.send;

  // Monitor request size
  const contentLength = parseInt(req.get('Content-Length') || '0');
  if (contentLength > 50 * 1024 * 1024) { // 50MB
    console.warn('🚨 Large request detected:', {
      size: `${contentLength / (1024 * 1024)}MB`,
      path: req.path,
      ip: req.ip,
      timestamp: new Date().toISOString()
    });
  }

  // Monitor response
  res.send = function(data) {
    const duration = Date.now() - startTime;
    const responseSize = Buffer.byteLength(data || '', 'utf8');

    // Log slow requests
    if (duration > 5000) {
      console.warn('🐌 Slow request detected:', {
        path: req.path,
        method: req.method,
        duration: `${duration}ms`,
        responseSize: `${responseSize} bytes`,
        ip: req.ip,
        timestamp: new Date().toISOString()
      });
    }

    // Log large responses
    if (responseSize > 10 * 1024 * 1024) { // 10MB
      console.warn('📦 Large response detected:', {
        path: req.path,
        size: `${responseSize / (1024 * 1024)}MB`,
        ip: req.ip,
        timestamp: new Date().toISOString()
      });
    }

    originalSend.call(this, data);
  };

  next();
};

// IP-based security checks
export const ipSecurityCheck = (req, res, next) => {
  const clientIP = req.ip || req.connection.remoteAddress;
  
  // Block known malicious IP ranges (example - you'd want a real threat intelligence feed)
  const blockedRanges = [
    // Add known malicious IP ranges here
    // '192.168.1.100', // Example
  ];

  if (blockedRanges.includes(clientIP)) {
    console.warn('🚨 Blocked IP attempt:', {
      ip: clientIP,
      path: req.path,
      userAgent: req.get('User-Agent'),
      timestamp: new Date().toISOString()
    });

    return res.status(403).json({
      success: false,
      message: 'Access denied'
    });
  }

  // Rate limiting per IP for sensitive operations
  if (req.path.includes('/auth/') || req.path.includes('/admin/')) {
    req.sensitiveEndpoint = true;
  }

  next();
};

// Request fingerprinting for anomaly detection
export const requestFingerprinting = (req, res, next) => {
  const fingerprint = {
    ip: req.ip,
    userAgent: req.get('User-Agent'),
    acceptLanguage: req.get('Accept-Language'),
    acceptEncoding: req.get('Accept-Encoding'),
    path: req.path,
    method: req.method,
    timestamp: Date.now()
  };

  // Store fingerprint for analysis (in production, you'd use Redis or similar)
  req.fingerprint = fingerprint;

  // Simple anomaly detection
  const suspiciousIndicators = [
    !req.get('User-Agent'), // Missing user agent
    req.get('User-Agent')?.length > 1000, // Extremely long user agent
    !req.get('Accept'), // Missing accept header
    req.headers['x-forwarded-for']?.split(',').length > 5 // Too many proxy hops
  ];

  const suspiciousCount = suspiciousIndicators.filter(Boolean).length;
  
  if (suspiciousCount >= 2) {
    console.warn('🤖 Suspicious request pattern:', {
      fingerprint,
      suspiciousCount,
      indicators: suspiciousIndicators
    });
    
    // Add to suspicious requests tracking
    req.suspicious = true;
  }

  next();
};

// Honeypot endpoints for bot detection
export const honeypotMiddleware = (req, res, next) => {
  // Common bot-targeted endpoints
  const honeypotPaths = [
    '/wp-admin',
    '/wp-login.php',
    '/admin.php',
    '/phpmyadmin',
    '/.env',
    '/config.php',
    '/robots.txt'
  ];

  if (honeypotPaths.some(path => req.path.includes(path))) {
    console.warn('🍯 Honeypot triggered:', {
      path: req.path,
      ip: req.ip,
      userAgent: req.get('User-Agent'),
      timestamp: new Date().toISOString()
    });

    // Return fake response to waste bot's time
    return res.status(404).send('Not Found');
  }

  next();
};

// Security event aggregation
class SecurityEventAggregator {
  constructor() {
    this.events = new Map();
    this.cleanup();
  }

  addEvent(type, data) {
    const key = `${type}-${data.ip}`;
    const existing = this.events.get(key) || { count: 0, firstSeen: Date.now(), data };
    
    existing.count++;
    existing.lastSeen = Date.now();
    
    this.events.set(key, existing);

    // Alert on repeated suspicious activity
    if (existing.count >= 5) {
      console.error('🚨 SECURITY ALERT - Repeated suspicious activity:', {
        type,
        count: existing.count,
        duration: existing.lastSeen - existing.firstSeen,
        data: existing.data
      });
    }
  }

  cleanup() {
    // Clean up old events every hour
    setInterval(() => {
      const oneHourAgo = Date.now() - (60 * 60 * 1000);
      
      for (const [key, event] of this.events.entries()) {
        if (event.lastSeen < oneHourAgo) {
          this.events.delete(key);
        }
      }
    }, 60 * 60 * 1000);
  }
}

export const securityAggregator = new SecurityEventAggregator();

// Security event logging middleware
export const securityEventLogger = (req, res, next) => {
  // Log security events
  if (req.suspicious) {
    securityAggregator.addEvent('suspicious_request', {
      ip: req.ip,
      path: req.path,
      userAgent: req.get('User-Agent')
    });
  }

  if (req.sensitiveEndpoint) {
    securityAggregator.addEvent('sensitive_access', {
      ip: req.ip,
      path: req.path,
      userAgent: req.get('User-Agent')
    });
  }

  next();
};

export default {
  securityHeaders,
  corsSecurityCheck,
  requestMonitoring,
  ipSecurityCheck,
  requestFingerprinting,
  honeypotMiddleware,
  securityEventLogger,
  securityAggregator
};