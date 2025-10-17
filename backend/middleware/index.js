/**
 * Middleware index file - exports all authentication and authorization middleware
 * This file provides a centralized way to import all middleware functions
 */

// Import middleware functions
import {
    authenticate,
    optionalAuth,
    generateTokens,
    verifyAccessToken,
    verifyRefreshToken,
    refreshAccessToken
} from './auth.js';

import {
    requireRole,
    requireCustomer,
    requireAdmin,
    requireManager,
    requireAdminOrManager,
    requireManagerOnly,
    requireOwnership,
    requireConditionalRole,
    requireCustomPermission,
    logAuthorization
} from './roleCheck.js';

// Re-export authentication middleware
export {
    authenticate,
    optionalAuth,
    generateTokens,
    verifyAccessToken,
    verifyRefreshToken,
    refreshAccessToken
};

// Re-export role-based access control middleware
export {
    requireRole,
    requireCustomer,
    requireAdmin,
    requireManager,
    requireAdminOrManager,
    requireManagerOnly,
    requireOwnership,
    requireConditionalRole,
    requireCustomPermission,
    logAuthorization
};

/**
 * Common middleware combinations for typical use cases
 */

// For customer-only operations (posting cars, booking, feedback)
export const customerOnly = [authenticate, requireCustomer];

// For admin operations (car approval, user management, feedback responses)
export const adminOnly = [authenticate, requireAdmin];

// For manager operations (full access including commissions)
export const managerOnly = [authenticate, requireManager];

// For admin or manager operations (most administrative tasks)
export const adminOrManager = [authenticate, requireAdminOrManager];

// For operations requiring ownership validation
export const withOwnership = (resourceField = 'ownerId') => [
    authenticate,
    requireOwnership(resourceField)
];

// For customer operations with ownership validation
export const customerWithOwnership = (resourceField = 'ownerId') => [
    authenticate,
    requireCustomer,
    requireOwnership(resourceField)
];

/**
 * Usage examples for different route types:
 * 
 * // Customer posting a car
 * router.post('/cars', ...customerOnly, carController.createCar);
 * 
 * // Admin approving a car
 * router.patch('/cars/:id/approve', ...adminOrManager, carController.approveCar);
 * 
 * // Manager viewing commissions
 * router.get('/commissions', ...managerOnly, commissionController.getCommissions);
 * 
 * // Customer editing their own car
 * router.put('/cars/:id', ...customerWithOwnership('ownerId'), carController.updateCar);
 * 
 * // Custom permission example
 * router.delete('/cars/:id', authenticate, requireCustomPermission(async (user, req) => {
 *     const car = await Car.findById(req.params.id);
 *     return car.ownerId.toString() === user._id.toString() || user.role === 'manager';
 * }), carController.deleteCar);
 */