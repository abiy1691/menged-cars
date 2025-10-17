/**
 * Usage Examples for Role-Based Access Control Middleware
 * This file demonstrates how to use the middleware in actual route definitions
 */

import express from 'express';
import {
    authenticate,
    requireCustomer,
    requireAdmin,
    requireManager,
    requireAdminOrManager,
    requireOwnership,
    requireCustomPermission,
    customerOnly,
    adminOnly,
    managerOnly,
    adminOrManager,
    customerWithOwnership
} from './index.js';

const router = express.Router();

// ============================================================================
// AUTHENTICATION EXAMPLES
// ============================================================================

// Public route (no authentication required)
router.get('/cars/public', (req, res) => {
    res.json({ message: 'Public car listings' });
});

// Protected route (authentication required)
router.get('/profile', authenticate, (req, res) => {
    res.json({ user: req.user });
});

// ============================================================================
// ROLE-BASED ACCESS EXAMPLES
// ============================================================================

// Customer-only operations
router.post('/cars', ...customerOnly, (req, res) => {
    res.json({ message: 'Car posted successfully' });
});

router.post('/bookings', ...customerOnly, (req, res) => {
    res.json({ message: 'Car booked successfully' });
});

router.post('/car-requests', ...customerOnly, (req, res) => {
    res.json({ message: 'Car request submitted' });
});

router.post('/feedback', ...customerOnly, (req, res) => {
    res.json({ message: 'Feedback submitted' });
});

// Admin-only operations
router.patch('/cars/:id/approve', ...adminOnly, (req, res) => {
    res.json({ message: 'Car approved successfully' });
});

router.get('/users', ...adminOnly, (req, res) => {
    res.json({ message: 'User list retrieved' });
});

router.patch('/feedback/:id/respond', ...adminOnly, (req, res) => {
    res.json({ message: 'Feedback response sent' });
});

// Manager-only operations (sensitive operations)
router.get('/commissions', ...managerOnly, (req, res) => {
    res.json({ message: 'Commission reports retrieved' });
});

router.post('/users/admin', ...managerOnly, (req, res) => {
    res.json({ message: 'Admin user created' });
});

router.patch('/commissions/:id/process', ...managerOnly, (req, res) => {
    res.json({ message: 'Commission processed' });
});

// Admin or Manager operations
router.get('/bookings', ...adminOrManager, (req, res) => {
    res.json({ message: 'All bookings retrieved' });
});

router.patch('/bookings/:id/status', ...adminOrManager, (req, res) => {
    res.json({ message: 'Booking status updated' });
});

// ============================================================================
// OWNERSHIP VALIDATION EXAMPLES
// ============================================================================

// Customer can only edit their own cars
router.put('/cars/:id', ...customerWithOwnership('ownerId'), async (req, res) => {
    // The middleware ensures req.user owns the car or is admin/manager
    res.json({ message: 'Car updated successfully' });
});

// Customer can only cancel their own bookings
router.delete('/bookings/:id', ...customerWithOwnership('customerId'), (req, res) => {
    res.json({ message: 'Booking cancelled successfully' });
});

// Customer can only view their own car requests
router.get('/car-requests/my', authenticate, requireCustomer, requireOwnership('customerId'), (req, res) => {
    res.json({ message: 'Your car requests retrieved' });
});

// ============================================================================
// CUSTOM PERMISSION EXAMPLES
// ============================================================================

// Complex permission: Car owner or manager can delete cars
router.delete('/cars/:id', authenticate, requireCustomPermission(async (user, req) => {
    // This would typically fetch the car from database
    // For demo purposes, we'll simulate it
    const carOwnerId = req.params.ownerId; // This would come from database
    return carOwnerId === user._id.toString() || user.role === 'manager';
}), (req, res) => {
    res.json({ message: 'Car deleted successfully' });
});

// Booking coordination: Customer who booked or manager can update meeting details
router.patch('/bookings/:id/meeting', authenticate, requireCustomPermission(async (user, req) => {
    // This would fetch booking from database
    const booking = { customerId: req.params.customerId }; // Simulated
    return booking.customerId === user._id.toString() || ['admin', 'manager'].includes(user.role);
}), (req, res) => {
    res.json({ message: 'Meeting details updated' });
});

// ============================================================================
// CONDITIONAL ROLE EXAMPLES
// ============================================================================

// Different permissions based on HTTP method
import { requireConditionalRole } from './roleCheck.js';

router.use('/api/cars/:id/status', authenticate, requireConditionalRole({
    'GET': ['customer', 'admin', 'manager'],    // Anyone can view status
    'PATCH': ['admin', 'manager'],              // Only admins/managers can update
    'default': 'admin'                          // Default to admin for other methods
}));

// ============================================================================
// MIDDLEWARE CHAINING EXAMPLES
// ============================================================================

// Multiple middleware in sequence
router.post('/cars/:id/report', 
    authenticate,                    // Must be logged in
    requireCustomer,                // Must be a customer
    requireOwnership('reporterId'), // Must own the report (if updating existing)
    (req, res) => {
        res.json({ message: 'Car reported successfully' });
    }
);

// Conditional middleware based on request data
router.patch('/users/:id', authenticate, (req, res, next) => {
    // If user is updating their own profile, allow customer role
    if (req.params.id === req.user._id.toString()) {
        return next();
    }
    // Otherwise, require admin role
    requireAdmin(req, res, next);
}, (req, res) => {
    res.json({ message: 'User updated successfully' });
});

// ============================================================================
// ERROR HANDLING EXAMPLES
// ============================================================================

// Global error handler for authorization errors
router.use((err, req, res, next) => {
    if (err.code === 'INSUFFICIENT_PERMISSIONS') {
        return res.status(403).json({
            success: false,
            message: 'You do not have permission to perform this action',
            requiredRole: err.required,
            currentRole: err.current
        });
    }
    
    if (err.code === 'AUTH_REQUIRED') {
        return res.status(401).json({
            success: false,
            message: 'Please log in to access this resource'
        });
    }
    
    next(err);
});

// ============================================================================
// LOGGING AND MONITORING EXAMPLES
// ============================================================================

import { logAuthorization } from './roleCheck.js';

// Log all authorization attempts for security monitoring
router.use('/api/admin', logAuthorization({ logSuccess: true }));

// ============================================================================
// REAL-WORLD ROUTE EXAMPLES
// ============================================================================

// Car Management Routes
router.get('/cars', (req, res) => {
    // Public route - anyone can view cars
    res.json({ message: 'Public car listings' });
});

router.post('/cars', ...customerOnly, (req, res) => {
    // Only verified customers can post cars
    res.json({ message: 'Car posted for approval' });
});

router.put('/cars/:id', ...customerWithOwnership('ownerId'), (req, res) => {
    // Only car owner (or admin/manager) can edit
    res.json({ message: 'Car updated successfully' });
});

router.patch('/cars/:id/approve', ...adminOrManager, (req, res) => {
    // Only admins or managers can approve cars
    res.json({ message: 'Car approved' });
});

// Booking Management Routes
router.post('/bookings', ...customerOnly, (req, res) => {
    // Only customers can book cars
    res.json({ message: 'Car booked successfully' });
});

router.get('/bookings/my', authenticate, requireCustomer, (req, res) => {
    // Customers can view their own bookings
    res.json({ message: 'Your bookings retrieved' });
});

router.patch('/bookings/:id/coordinate', ...adminOrManager, (req, res) => {
    // Admins/managers coordinate meetings
    res.json({ message: 'Meeting coordinated' });
});

// Commission Management Routes (Manager Only)
router.get('/commissions/reports', ...managerOnly, (req, res) => {
    res.json({ message: 'Commission reports (manager only)' });
});

router.patch('/commissions/:id/process', ...managerOnly, (req, res) => {
    res.json({ message: 'Commission processed (manager only)' });
});

// User Management Routes
router.get('/users', ...adminOrManager, (req, res) => {
    res.json({ message: 'User list (admin/manager only)' });
});

router.post('/users/admin', ...managerOnly, (req, res) => {
    res.json({ message: 'Admin created (manager only)' });
});

router.patch('/users/:id/role', ...managerOnly, (req, res) => {
    res.json({ message: 'User role updated (manager only)' });
});

export default router;

/**
 * Summary of Role Permissions:
 * 
 * CUSTOMER:
 * - Post cars for sale
 * - Book available cars
 * - Submit car requests
 * - Send feedback
 * - Edit own resources only
 * 
 * ADMIN:
 * - All customer permissions
 * - Approve/reject car listings
 * - Manage user accounts (except creating admins)
 * - View and respond to feedback
 * - Coordinate bookings
 * - Cannot view commissions
 * - Cannot create admin accounts
 * 
 * MANAGER:
 * - All admin permissions
 * - View commission reports
 * - Process commissions
 * - Create admin accounts
 * - Full system access
 * - Can bypass ownership restrictions
 */