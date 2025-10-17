// Jest setup file for global configurations
import { jest } from '@jest/globals';

// Mock environment variables for testing
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-jwt-secret';
process.env.MONGODB_URI = 'mongodb://localhost:27017/menged-cars-test';

// Global test timeout
jest.setTimeout(10000);