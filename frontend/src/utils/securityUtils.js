/**
 * Frontend security utilities for input validation and sanitization
 */

// XSS prevention utilities
export const sanitizeHTML = (input) => {
  if (typeof input !== 'string') return input;
  
  const div = document.createElement('div');
  div.textContent = input;
  return div.innerHTML;
};

// Remove potentially dangerous characters
export const sanitizeInput = (input) => {
  if (typeof input !== 'string') return input;
  
  return input
    .replace(/[<>'"]/g, '') // Remove HTML/XSS characters
    .replace(/javascript:/gi, '') // Remove javascript: protocol
    .replace(/on\w+\s*=/gi, '') // Remove event handlers
    .replace(/\$\w+/g, '') // Remove potential NoSQL injection
    .trim()
    .substring(0, 10000); // Limit length
};

// Validate file uploads on client side
export const validateFileUpload = (file, options = {}) => {
  const {
    maxSize = 10 * 1024 * 1024, // 10MB default
    allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'],
    maxFiles = 10
  } = options;

  const errors = [];

  // Check file size
  if (file.size > maxSize) {
    errors.push(`File size exceeds ${maxSize / (1024 * 1024)}MB limit`);
  }

  // Check file type
  if (!allowedTypes.includes(file.type)) {
    errors.push(`File type ${file.type} is not allowed`);
  }

  // Check filename for suspicious patterns
  const suspiciousPatterns = [
    /\.php$/i, /\.exe$/i, /\.bat$/i, /\.cmd$/i, /\.scr$/i,
    /\.js$/i, /\.html$/i, /\.htm$/i, /\.asp$/i, /\.jsp$/i
  ];

  if (suspiciousPatterns.some(pattern => pattern.test(file.name))) {
    errors.push('File extension not allowed');
  }

  // Check for null bytes in filename
  if (file.name.includes('\0')) {
    errors.push('Invalid filename');
  }

  // Check filename length
  if (file.name.length > 255) {
    errors.push('Filename too long');
  }

  return {
    isValid: errors.length === 0,
    errors
  };
};

// Rate limiting for client-side requests
class ClientRateLimit {
  constructor() {
    this.requests = new Map();
  }

  canMakeRequest(key, limit = 10, windowMs = 60000) {
    const now = Date.now();
    const windowStart = now - windowMs;
    
    // Get existing requests for this key
    const keyRequests = this.requests.get(key) || [];
    
    // Filter out old requests
    const recentRequests = keyRequests.filter(time => time > windowStart);
    
    // Check if under limit
    if (recentRequests.length >= limit) {
      return {
        allowed: false,
        retryAfter: Math.ceil((recentRequests[0] + windowMs - now) / 1000)
      };
    }

    // Add this request
    recentRequests.push(now);
    this.requests.set(key, recentRequests);

    return { allowed: true };
  }

  reset(key) {
    this.requests.delete(key);
  }
}

export const clientRateLimit = new ClientRateLimit();

// Content Security Policy violation reporting
export const setupCSPReporting = () => {
  document.addEventListener('securitypolicyviolation', (event) => {
    console.warn('CSP Violation:', {
      blockedURI: event.blockedURI,
      violatedDirective: event.violatedDirective,
      originalPolicy: event.originalPolicy,
      documentURI: event.documentURI,
      lineNumber: event.lineNumber,
      columnNumber: event.columnNumber
    });

    // Report to backend in production
    if (process.env.NODE_ENV === 'production') {
      fetch('/api/security/csp-violation', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          blockedURI: event.blockedURI,
          violatedDirective: event.violatedDirective,
          documentURI: event.documentURI,
          timestamp: new Date().toISOString()
        })
      }).catch(console.error);
    }
  });
};

// Detect and prevent common client-side attacks
export const securityMonitor = {
  // Track suspicious activity
  suspiciousActivity: [],
  
  // Log suspicious events
  logSuspiciousActivity(type, data) {
    const event = {
      type,
      data,
      timestamp: new Date().toISOString(),
      userAgent: navigator.userAgent,
      url: window.location.href
    };

    this.suspiciousActivity.push(event);
    
    // Keep only recent events
    const oneHourAgo = Date.now() - (60 * 60 * 1000);
    this.suspiciousActivity = this.suspiciousActivity.filter(
      e => new Date(e.timestamp).getTime() > oneHourAgo
    );

    console.warn('Suspicious activity detected:', event);

    // Report to backend if too many suspicious events
    if (this.suspiciousActivity.length >= 5) {
      this.reportSuspiciousActivity();
    }
  },

  // Report suspicious activity to backend
  reportSuspiciousActivity() {
    if (process.env.NODE_ENV === 'production') {
      fetch('/api/security/suspicious-activity', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          events: this.suspiciousActivity,
          timestamp: new Date().toISOString()
        })
      }).catch(console.error);
    }
  },

  // Check for DOM manipulation attempts
  detectDOMManipulation() {
    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        if (mutation.type === 'childList') {
          mutation.addedNodes.forEach((node) => {
            if (node.nodeType === Node.ELEMENT_NODE) {
              // Check for suspicious script tags
              if (node.tagName === 'SCRIPT') {
                this.logSuspiciousActivity('script_injection', {
                  content: node.textContent,
                  src: node.src
                });
              }

              // Check for suspicious iframes
              if (node.tagName === 'IFRAME') {
                this.logSuspiciousActivity('iframe_injection', {
                  src: node.src
                });
              }
            }
          });
        }
      });
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true
    });
  },

  // Monitor for console access (potential XSS)
  detectConsoleAccess() {
    const originalLog = console.log;
    const originalError = console.error;
    const originalWarn = console.warn;

    console.log = (...args) => {
      // Check for suspicious console usage
      const message = args.join(' ');
      if (message.includes('script') || message.includes('eval')) {
        this.logSuspiciousActivity('console_manipulation', { message });
      }
      originalLog.apply(console, args);
    };

    console.error = (...args) => {
      originalError.apply(console, args);
    };

    console.warn = (...args) => {
      originalWarn.apply(console, args);
    };
  }
};

// Form security enhancements
export const secureForm = {
  // Add CSRF-like protection
  addSecurityToken(formData) {
    const token = this.generateSecurityToken();
    formData.securityToken = token;
    sessionStorage.setItem('formSecurityToken', token);
    return formData;
  },

  // Validate security token
  validateSecurityToken(token) {
    const storedToken = sessionStorage.getItem('formSecurityToken');
    return token === storedToken;
  },

  // Generate security token
  generateSecurityToken() {
    return btoa(Date.now() + Math.random().toString(36));
  },

  // Sanitize form data before submission
  sanitizeFormData(data) {
    const sanitized = {};
    
    Object.keys(data).forEach(key => {
      if (typeof data[key] === 'string') {
        sanitized[key] = sanitizeInput(data[key]);
      } else if (typeof data[key] === 'object' && data[key] !== null) {
        sanitized[key] = this.sanitizeFormData(data[key]);
      } else {
        sanitized[key] = data[key];
      }
    });

    return sanitized;
  },

  // Validate form data structure
  validateFormStructure(data, expectedFields) {
    const errors = [];
    
    // Check for unexpected fields
    Object.keys(data).forEach(key => {
      if (!expectedFields.includes(key) && key !== 'securityToken') {
        errors.push(`Unexpected field: ${key}`);
      }
    });

    // Check for missing required fields
    expectedFields.forEach(field => {
      if (!(field in data)) {
        errors.push(`Missing required field: ${field}`);
      }
    });

    return {
      isValid: errors.length === 0,
      errors
    };
  }
};

// Local storage security
export const secureStorage = {
  // Encrypt data before storing (simple obfuscation)
  setItem(key, value) {
    try {
      const encrypted = btoa(JSON.stringify(value));
      localStorage.setItem(key, encrypted);
    } catch (error) {
      console.error('Failed to store data:', error);
    }
  },

  // Decrypt data when retrieving
  getItem(key) {
    try {
      const encrypted = localStorage.getItem(key);
      if (!encrypted) return null;
      
      return JSON.parse(atob(encrypted));
    } catch (error) {
      console.error('Failed to retrieve data:', error);
      return null;
    }
  },

  // Remove item
  removeItem(key) {
    localStorage.removeItem(key);
  },

  // Clear all data
  clear() {
    localStorage.clear();
  }
};

// Initialize security monitoring
export const initializeSecurity = () => {
  // Set up CSP reporting
  setupCSPReporting();
  
  // Start security monitoring
  securityMonitor.detectDOMManipulation();
  securityMonitor.detectConsoleAccess();
  
  // Add security headers to all requests
  const originalFetch = window.fetch;
  window.fetch = function(url, options = {}) {
    options.headers = {
      ...options.headers,
      'X-Requested-With': 'XMLHttpRequest',
      'X-Client-Version': '1.0.0'
    };
    
    return originalFetch(url, options);
  };

  console.log('🔒 Security monitoring initialized');
};

export default {
  sanitizeHTML,
  sanitizeInput,
  validateFileUpload,
  clientRateLimit,
  securityMonitor,
  secureForm,
  secureStorage,
  initializeSecurity
};