import crypto from 'crypto';
import jwt from 'jsonwebtoken';

// Generate email verification token
export const generateEmailVerificationToken = (userId) => {
  return jwt.sign(
    { userId, type: 'email_verification' },
    process.env.JWT_ACCESS_SECRET,
    { expiresIn: '24h' }
  );
};

// Generate password reset token
export const generatePasswordResetToken = (userId) => {
  return jwt.sign(
    { userId, type: 'password_reset' },
    process.env.JWT_ACCESS_SECRET,
    { expiresIn: '1h' }
  );
};

// Verify token and extract payload
export const verifyToken = (token) => {
  try {
    return jwt.verify(token, process.env.JWT_ACCESS_SECRET);
  } catch (error) {
    throw new Error('Invalid or expired token');
  }
};

// Generate secure random token (alternative approach)
export const generateSecureToken = () => {
  return crypto.randomBytes(32).toString('hex');
};

// Hash token for database storage
export const hashToken = (token) => {
  return crypto.createHash('sha256').update(token).digest('hex');
};