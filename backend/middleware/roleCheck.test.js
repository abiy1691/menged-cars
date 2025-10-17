/**
 * Test file for role-based access control middleware
 * This file demonstrates how the middleware works and validates functionality
 */

import { jest } from '@jest/globals';
import {
    requireRole,
    requireCustomer,
    requireAdmin,
    requireManager,
    requireAdminOrManager,
    requireOwnership,
    requireConditionalRole,
    requireCustomPermission
} from './roleCheck.js';

// Mock request and response objects for testing
const createMockReq = (user = null, method = 'GET', resource = null) => ({
    user,
    method,
    resource,
    body: resource || {},
    params: resource || {},
    path: '/test',
    ip: '127.0.0.1',
    get: (header) => header === 'User-Agent' ? 'test-agent' : null
});

const createMockRes = () => {
    const res = {
        status: jest.fn().mockReturnThis(),
        json: jest.fn().mockReturnThis()
    };
    return res;
};

const createMockNext = () => jest.fn();

// Mock users for testing
const mockCustomer = {
    _id: '507f1f77bcf86cd799439011',
    firstName: 'John',
    lastName: 'Doe',
    email: 'john@example.com',
    role: 'customer',
    isVerified: true
};

const mockAdmin = {
    _id: '507f1f77bcf86cd799439012',
    firstName: 'Jane',
    lastName: 'Admin',
    email: 'admin@example.com',
    role: 'admin',
    isVerified: true
};

const mockManager = {
    _id: '507f1f77bcf86cd799439013',
    firstName: 'Bob',
    lastName: 'Manager',
    email: 'manager@example.com',
    role: 'manager',
    isVerified: true
};

const mockUnverifiedUser = {
    _id: '507f1f77bcf86cd799439014',
    firstName: 'Unverified',
    lastName: 'User',
    email: 'unverified@example.com',
    role: 'customer',
    isVerified: false
};

describe('Role-based Access Control Middleware', () => {
    describe('requireRole', () => {
        test('should allow access for correct role', () => {
            const middleware = requireRole('customer');
            const req = createMockReq(mockCustomer);
            const res = createMockRes();
            const next = createMockNext();

            middleware(req, res, next);

            expect(next).toHaveBeenCalled();
            expect(res.status).not.toHaveBeenCalled();
        });

        test('should deny access for incorrect role', () => {
            const middleware = requireRole('admin');
            const req = createMockReq(mockCustomer);
            const res = createMockRes();
            const next = createMockNext();

            middleware(req, res, next);

            expect(next).not.toHaveBeenCalled();
            expect(res.status).toHaveBeenCalledWith(403);
            expect(res.json).toHaveBeenCalledWith({
                success: false,
                message: 'Insufficient permissions to access this resource',
                code: 'INSUFFICIENT_PERMISSIONS',
                required: ['admin'],
                current: 'customer'
            });
        });

        test('should deny access for unauthenticated user', () => {
            const middleware = requireRole('customer');
            const req = createMockReq(null);
            const res = createMockRes();
            const next = createMockNext();

            middleware(req, res, next);

            expect(next).not.toHaveBeenCalled();
            expect(res.status).toHaveBeenCalledWith(401);
            expect(res.json).toHaveBeenCalledWith({
                success: false,
                message: 'Authentication required',
                code: 'AUTH_REQUIRED'
            });
        });

        test('should deny access for unverified user when verification required', () => {
            const middleware = requireRole('customer', { requireVerified: true });
            const req = createMockReq(mockUnverifiedUser);
            const res = createMockRes();
            const next = createMockNext();

            middleware(req, res, next);

            expect(next).not.toHaveBeenCalled();
            expect(res.status).toHaveBeenCalledWith(403);
            expect(res.json).toHaveBeenCalledWith({
                success: false,
                message: 'Email verification required for this operation',
                code: 'VERIFICATION_REQUIRED'
            });
        });

        test('should allow access for multiple roles', () => {
            const middleware = requireRole(['admin', 'manager']);
            const req = createMockReq(mockAdmin);
            const res = createMockRes();
            const next = createMockNext();

            middleware(req, res, next);

            expect(next).toHaveBeenCalled();
            expect(res.status).not.toHaveBeenCalled();
        });
    });

    describe('Specific role middleware', () => {
        test('requireCustomer should work correctly', () => {
            const req = createMockReq(mockCustomer);
            const res = createMockRes();
            const next = createMockNext();

            requireCustomer(req, res, next);

            expect(next).toHaveBeenCalled();
        });

        test('requireAdmin should work correctly', () => {
            const req = createMockReq(mockAdmin);
            const res = createMockRes();
            const next = createMockNext();

            requireAdmin(req, res, next);

            expect(next).toHaveBeenCalled();
        });

        test('requireManager should work correctly', () => {
            const req = createMockReq(mockManager);
            const res = createMockRes();
            const next = createMockNext();

            requireManager(req, res, next);

            expect(next).toHaveBeenCalled();
        });

        test('requireAdminOrManager should allow both admin and manager', () => {
            const reqAdmin = createMockReq(mockAdmin);
            const reqManager = createMockReq(mockManager);
            const res = createMockRes();
            const next = createMockNext();

            requireAdminOrManager(reqAdmin, res, next);
            expect(next).toHaveBeenCalled();

            next.mockClear();
            requireAdminOrManager(reqManager, res, next);
            expect(next).toHaveBeenCalled();
        });
    });

    describe('requireOwnership', () => {
        test('should allow access for resource owner', () => {
            const middleware = requireOwnership('ownerId');
            const resource = { ownerId: mockCustomer._id };
            const req = createMockReq(mockCustomer, 'GET', resource);
            const res = createMockRes();
            const next = createMockNext();

            middleware(req, res, next);

            expect(next).toHaveBeenCalled();
        });

        test('should deny access for non-owner', () => {
            const middleware = requireOwnership('ownerId');
            const resource = { ownerId: 'different-user-id' };
            const req = createMockReq(mockCustomer, 'GET', resource);
            const res = createMockRes();
            const next = createMockNext();

            middleware(req, res, next);

            expect(next).not.toHaveBeenCalled();
            expect(res.status).toHaveBeenCalledWith(403);
        });

        test('should allow admin to bypass ownership check', () => {
            const middleware = requireOwnership('ownerId');
            const resource = { ownerId: 'different-user-id' };
            const req = createMockReq(mockAdmin, 'GET', resource);
            const res = createMockRes();
            const next = createMockNext();

            middleware(req, res, next);

            expect(next).toHaveBeenCalled();
        });

        test('should allow manager to bypass ownership check', () => {
            const middleware = requireOwnership('ownerId');
            const resource = { ownerId: 'different-user-id' };
            const req = createMockReq(mockManager, 'GET', resource);
            const res = createMockRes();
            const next = createMockNext();

            middleware(req, res, next);

            expect(next).toHaveBeenCalled();
        });
    });

    describe('requireConditionalRole', () => {
        test('should apply correct role based on HTTP method', () => {
            const conditions = {
                'POST': 'customer',
                'GET': ['customer', 'admin'],
                'DELETE': 'admin'
            };
            const middleware = requireConditionalRole(conditions);

            // Test POST request with customer
            const reqPost = createMockReq(mockCustomer, 'POST');
            const res = createMockRes();
            const next = createMockNext();

            middleware(reqPost, res, next);
            expect(next).toHaveBeenCalled();

            // Test DELETE request with customer (should fail)
            next.mockClear();
            const reqDelete = createMockReq(mockCustomer, 'DELETE');
            middleware(reqDelete, res, next);
            expect(next).not.toHaveBeenCalled();
            expect(res.status).toHaveBeenCalledWith(403);
        });
    });

    describe('requireCustomPermission', () => {
        test('should allow access when custom permission returns true', async () => {
            const permissionCheck = jest.fn().mockResolvedValue(true);
            const middleware = requireCustomPermission(permissionCheck);
            const req = createMockReq(mockCustomer);
            const res = createMockRes();
            const next = createMockNext();

            await middleware(req, res, next);

            expect(permissionCheck).toHaveBeenCalledWith(mockCustomer, req);
            expect(next).toHaveBeenCalled();
        });

        test('should deny access when custom permission returns false', async () => {
            const permissionCheck = jest.fn().mockResolvedValue(false);
            const middleware = requireCustomPermission(permissionCheck);
            const req = createMockReq(mockCustomer);
            const res = createMockRes();
            const next = createMockNext();

            await middleware(req, res, next);

            expect(permissionCheck).toHaveBeenCalledWith(mockCustomer, req);
            expect(next).not.toHaveBeenCalled();
            expect(res.status).toHaveBeenCalledWith(403);
        });
    });
});

// Example usage patterns for documentation
console.log(`
Role-based Access Control Middleware Examples:

1. Basic role checking:
   app.get('/admin', authenticate, requireAdmin, handler);

2. Multiple roles:
   app.get('/manage', authenticate, requireAdminOrManager, handler);

3. Ownership validation:
   app.put('/cars/:id', authenticate, requireOwnership('ownerId'), handler);

4. Combined role and ownership:
   app.delete('/cars/:id', authenticate, requireCustomer, requireOwnership('ownerId'), handler);

5. Custom permission:
   app.patch('/cars/:id', authenticate, requireCustomPermission(async (user, req) => {
     const car = await Car.findById(req.params.id);
     return car.ownerId.toString() === user._id.toString() || user.role === 'manager';
   }), handler);

6. Conditional roles:
   app.use('/api/cars', authenticate, requireConditionalRole({
     'POST': 'customer',
     'GET': ['customer', 'admin', 'manager'],
     'PUT': 'customer',
     'DELETE': ['admin', 'manager']
   }));
`);