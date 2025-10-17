import { useState, useCallback } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { sanitizeInput } from '../utils/validationSchemas';

/**
 * Custom hook for form validation with security enhancements
 * @param {Object} schema - Yup validation schema
 * @param {Object} options - Additional options for useForm
 * @returns {Object} Enhanced form methods with security features
 */
export const useValidation = (schema, options = {}) => {
  const form = useForm({
    resolver: yupResolver(schema),
    mode: 'onChange', // Validate on change for better UX
    reValidateMode: 'onChange',
    ...options
  });

  // Enhanced setValue that sanitizes input
  const setValueSafe = (name, value, options) => {
    const sanitizedValue = typeof value === 'string' ? sanitizeInput(value) : value;
    return form.setValue(name, sanitizedValue, options);
  };

  // Enhanced watch that sanitizes output
  const watchSafe = (name, defaultValue) => {
    const value = form.watch(name, defaultValue);
    return typeof value === 'string' ? sanitizeInput(value) : value;
  };

  // Enhanced getValues that sanitizes output
  const getValuesSafe = (fieldNames) => {
    const values = form.getValues(fieldNames);
    
    if (typeof values === 'object' && values !== null) {
      const sanitized = {};
      Object.keys(values).forEach(key => {
        sanitized[key] = typeof values[key] === 'string' 
          ? sanitizeInput(values[key]) 
          : values[key];
      });
      return sanitized;
    }
    
    return typeof values === 'string' ? sanitizeInput(values) : values;
  };

  // Enhanced handleSubmit with additional security checks
  const handleSubmitSafe = (onValid, onInvalid) => {
    return form.handleSubmit(
      (data) => {
        // Sanitize all string values before submission
        const sanitizedData = {};
        Object.keys(data).forEach(key => {
          if (typeof data[key] === 'string') {
            sanitizedData[key] = sanitizeInput(data[key]);
          } else if (typeof data[key] === 'object' && data[key] !== null) {
            sanitizedData[key] = sanitizeObject(data[key]);
          } else {
            sanitizedData[key] = data[key];
          }
        });
        
        onValid(sanitizedData);
      },
      onInvalid
    );
  };

  // Helper function to sanitize nested objects
  const sanitizeObject = (obj) => {
    if (Array.isArray(obj)) {
      return obj.map(item => 
        typeof item === 'string' ? sanitizeInput(item) : 
        typeof item === 'object' ? sanitizeObject(item) : item
      );
    }
    
    if (typeof obj === 'object' && obj !== null) {
      const sanitized = {};
      Object.keys(obj).forEach(key => {
        if (typeof obj[key] === 'string') {
          sanitized[key] = sanitizeInput(obj[key]);
        } else if (typeof obj[key] === 'object') {
          sanitized[key] = sanitizeObject(obj[key]);
        } else {
          sanitized[key] = obj[key];
        }
      });
      return sanitized;
    }
    
    return obj;
  };

  // Security validation for file uploads
  const validateFiles = (files, maxSize = 10 * 1024 * 1024, allowedTypes = ['image/jpeg', 'image/jpg', 'image/png']) => {
    const errors = [];
    
    if (!files || files.length === 0) {
      return { isValid: false, errors: ['No files selected'] };
    }
    
    Array.from(files).forEach((file, index) => {
      // Check file size
      if (file.size > maxSize) {
        errors.push(`File ${index + 1}: Size exceeds ${maxSize / (1024 * 1024)}MB limit`);
      }
      
      // Check file type
      if (!allowedTypes.includes(file.type)) {
        errors.push(`File ${index + 1}: File type not allowed`);
      }
      
      // Check filename for suspicious patterns
      const suspiciousPatterns = [
        /\.php$/i, /\.exe$/i, /\.bat$/i, /\.cmd$/i, /\.scr$/i,
        /\.js$/i, /\.html$/i, /\.htm$/i, /\.asp$/i, /\.jsp$/i
      ];
      
      if (suspiciousPatterns.some(pattern => pattern.test(file.name))) {
        errors.push(`File ${index + 1}: Suspicious file extension detected`);
      }
      
      // Check for null bytes in filename
      if (file.name.includes('\0')) {
        errors.push(`File ${index + 1}: Invalid filename`);
      }
    });
    
    return {
      isValid: errors.length === 0,
      errors
    };
  };

  // Rate limiting helper for form submissions
  const createSubmissionLimiter = (maxAttempts = 5, windowMs = 15 * 60 * 1000) => {
    const attempts = JSON.parse(localStorage.getItem('formAttempts') || '{}');
    const now = Date.now();
    
    return {
      canSubmit: () => {
        const windowStart = now - windowMs;
        const recentAttempts = Object.values(attempts).filter(
          timestamp => timestamp > windowStart
        ).length;
        
        return recentAttempts < maxAttempts;
      },
      recordAttempt: () => {
        attempts[now] = now;
        // Clean old attempts
        Object.keys(attempts).forEach(key => {
          if (attempts[key] < now - windowMs) {
            delete attempts[key];
          }
        });
        localStorage.setItem('formAttempts', JSON.stringify(attempts));
      },
      getRemainingTime: () => {
        const windowStart = now - windowMs;
        const recentAttempts = Object.values(attempts).filter(
          timestamp => timestamp > windowStart
        );
        
        if (recentAttempts.length >= maxAttempts) {
          const oldestAttempt = Math.min(...recentAttempts);
          return Math.ceil((oldestAttempt + windowMs - now) / 1000);
        }
        
        return 0;
      }
    };
  };

  return {
    ...form,
    setValue: setValueSafe,
    watch: watchSafe,
    getValues: getValuesSafe,
    handleSubmit: handleSubmitSafe,
    validateFiles,
    createSubmissionLimiter,
    // Utility functions
    sanitizeInput,
    sanitizeObject
  };
};

/**
 * Hook for real-time input validation and sanitization
 * @param {string} initialValue - Initial input value
 * @param {Function} validator - Validation function
 * @returns {Object} Input state and handlers
 */
export const useSecureInput = (initialValue = '', validator = null) => {
  const [value, setValue] = useState(sanitizeInput(initialValue));
  const [error, setError] = useState('');
  const [isValid, setIsValid] = useState(true);

  const handleChange = useCallback((newValue) => {
    const sanitized = sanitizeInput(newValue);
    setValue(sanitized);
    
    if (validator) {
      try {
        validator(sanitized);
        setError('');
        setIsValid(true);
      } catch (err) {
        setError(err.message);
        setIsValid(false);
      }
    }
  }, [validator]);

  const reset = useCallback(() => {
    setValue(sanitizeInput(initialValue));
    setError('');
    setIsValid(true);
  }, [initialValue]);

  return {
    value,
    error,
    isValid,
    onChange: handleChange,
    reset,
    setValue: (newValue) => setValue(sanitizeInput(newValue))
  };
};

/**
 * Hook for managing form security state
 * @returns {Object} Security state and methods
 */
export const useFormSecurity = () => {
  const [securityLevel, setSecurityLevel] = useState('normal');
  const [suspiciousActivity, setSuspiciousActivity] = useState(false);
  const [blockedInputs, setBlockedInputs] = useState([]);

  const checkSuspiciousActivity = useCallback((input) => {
    const suspiciousPatterns = [
      /<script/i,
      /javascript:/i,
      /\$where/i,
      /union.*select/i,
      /\.\.\//g,
      /eval\(/i
    ];

    const isSuspicious = suspiciousPatterns.some(pattern => 
      pattern.test(input)
    );

    if (isSuspicious) {
      setSuspiciousActivity(true);
      setSecurityLevel('high');
      setBlockedInputs(prev => [...prev, input]);
      
      // Log security event
      console.warn('Suspicious input detected:', input);
      
      return true;
    }

    return false;
  }, []);

  const resetSecurity = useCallback(() => {
    setSuspiciousActivity(false);
    setSecurityLevel('normal');
    setBlockedInputs([]);
  }, []);

  return {
    securityLevel,
    suspiciousActivity,
    blockedInputs,
    checkSuspiciousActivity,
    resetSecurity
  };
};

export default useValidation;