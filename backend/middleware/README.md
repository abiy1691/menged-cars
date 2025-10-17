# Role-Based Access Control Middleware

This directory contains comprehensive authentication and authorization middleware for the Car Marketplace platform.

## Overview

The middleware system provides:
- JWT-based authentication
- Role-based access control (RBAC)
- Resource ownership validation
- Custom permission checking
- Security logging and monitoring

## User Roles

### Customer (Default Role)
- Can post cars for sale
- Can book available cars
- Can submit car requests
- Can send feedback
- Can only access their own resources

### Admin
- Can approve/reject car listings
- Can manage user accounts (except creating other admins)
- Can view and respond to feedback
- Can manage bookings
- **Cannot** view commission data
- **Cannot** create other admin accounts

### Manager (Highest Privilege)
- Has all admin permissions
- Can view commission reports
- Can create admin accounts
- Can access all system functions
- Can bypass ownership restrictions

## Middleware Functions

### Authentication Middleware

```javascript
import { authenticate, optionalAuth } from './middleware/auth.js';

// Require authentication
app.get('/protected', authenticate, handler);

// Optional authentication (user may or may not be logged in)
app.get('/public', optionalAuth, handler);
```

### Role-Based Access Control

```javascript
import {
    requireCustomer,
    requireAdmin,
    requireManager,
    requireAdminOrManager
} from './middleware/roleCheck.js';

// Customer-only routes
app.post('/cars', authenticate, requireCustomer, carController.create);

// Admin-only routes
app.patch('/cars/:id/approve', authenticate, requireAdmin, carController.approve);

// Manager-only routes (sensitive operations)
app.get('/commissions', authenticate, requireManager, commissionController.getAll);

// Admin or Manager routes
app.get('/users', authenticate, requireAdminOrManager, userController.getAll);
```

### Ownership Validation

```javascript
import { requireOwnership } from './middleware/roleCheck.js';

// Users can only edit their own cars
app.put('/cars/:id', authenticate, requireCustomer, requireOwnership('ownerId'), carController.update);

// Custom ownership field
app.put('/bookings/:id', authenticate, requireOwnership('customerId'), bookingController.update);
```

### Custom Permissions

```javascript
import { requireCustomPermission } from './middleware/roleCheck.js';

// Complex permission logic
app.delete('/cars/:id', authenticate, requireCustomPermission(async (user, req) => {
    const car = await Car.findById(req.params.id);
    
    // Allow if user owns the car OR is a manager
    return car.ownerId.toString() === user._id.toString() || user.role === 'manager';
}), carController.delete);
```

### Conditional Role Checking

```javascript
import { requireConditionalRole } from './middleware/roleCheck.js';

// Different roles for different HTTP methods
app.use('/api/cars', authenticate, requireConditionalRole({
    'POST': 'customer',           // Only customers can create
    'GET': ['customer', 'admin'], // Customers and admins can read
    'PUT': 'customer',            // Only customers can update
    'DELETE': 'admin'             // Only admins can delete
}));
```

## Common Usage Patterns

### 1. Customer Operations
```javascript
import { customerOnly } from './middleware/index.js';

// Post a car for sale
app.post('/cars', ...customerOnly, carController.create);

// Book a car
app.post('/bookings', ...customerOnly, bookingController.create);
```

### 2. Administrative Operations
```javascript
import { adminOrManager } from './middleware/index.js';

// Approve car listings
app.patch('/cars/:id/approve', ...adminOrManager, carController.approve);

// Manage user accounts
app.get('/users', ...adminOrManager, userController.getAll);
```

### 3. Manager-Only Operations
```javascript
import { managerOnly } from './middleware/index.js';

// View commission reports
app.get('/commissions', ...managerOnly, commissionController.getReports);

// Create admin accounts
app.post('/users/admin', ...managerOnly, userController.createAdmin);
```

### 4. Resource Ownership
```javascript
import { customerWithOwnership } from './middleware/index.js';

// Edit own car listing
app.put('/cars/:id', ...customerWithOwnership('ownerId'), carController.update);

// Cancel own booking
app.delete('/bookings/:id', ...customerWithOwnership('customerId'), bookingController.cancel);
```

## Error Responses

The middleware returns standardized error responses:

### Authentication Required (401)
```json
{
    "success": false,
    "message": "Authentication required",
    "code": "AUTH_REQUIRED"
}
```

### Insufficient Permissions (403)
```json
{
    "success": false,
    "message": "Insufficient permissions to access this resource",
    "code": "INSUFFICIENT_PERMISSIONS",
    "required": ["admin"],
    "current": "customer"
}
```

### Verification Required (403)
```json
{
    "success": false,
    "message": "Email verification required for this operation",
    "code": "VERIFICATION_REQUIRED"
}
```

### Ownership Required (403)
```json
{
    "success": false,
    "message": "You can only access your own resources",
    "code": "OWNERSHIP_REQUIRED"
}
```

## Security Features

### 1. Email Verification
All role-based middleware automatically checks if the user's email is verified before granting access to sensitive operations.

### 2. Token Validation
JWT tokens are validated for:
- Signature integrity
- Expiration time
- User existence
- User verification status

### 3. Authorization Logging
```javascript
import { logAuthorization } from './middleware/roleCheck.js';

// Log all authorization attempts
app.use('/api', logAuthorization(), routeHandler);
```

### 4. Rate Limiting Integration
The middleware is designed to work with rate limiting:

```javascript
import rateLimit from 'express-rate-limit';

const authLimit = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 5, // 5 attempts per window
    message: 'Too many authentication attempts'
});

app.post('/auth/login', authLimit, authController.login);
```

## Best Practices

### 1. Layer Security
Always use authentication before authorization:
```javascript
// ✅ Correct
app.get('/admin', authenticate, requireAdmin, handler);

// ❌ Wrong
app.get('/admin', requireAdmin, handler);
```

### 2. Principle of Least Privilege
Grant the minimum permissions necessary:
```javascript
// ✅ Specific role for specific operation
app.post('/cars', authenticate, requireCustomer, handler);

// ❌ Too permissive
app.post('/cars', authenticate, handler);
```

### 3. Validate Ownership
For user-specific resources, always validate ownership:
```javascript
// ✅ Ownership validation
app.put('/cars/:id', authenticate, requireCustomer, requireOwnership('ownerId'), handler);

// ❌ Missing ownership check
app.put('/cars/:id', authenticate, requireCustomer, handler);
```

### 4. Handle Errors Gracefully
Always provide meaningful error messages without exposing sensitive information:
```javascript
// ✅ User-friendly error
return res.status(403).json({
    success: false,
    message: 'You can only edit your own listings'
});

// ❌ Too much information
return res.status(403).json({
    success: false,
    message: 'User ID 123 tried to access resource owned by user ID 456'
});
```

## Testing

Run the test suite to validate middleware functionality:
```bash
npm test middleware/roleCheck.test.js
```

The test file includes comprehensive examples of:
- Role validation
- Ownership checking
- Custom permissions
- Error handling
- Edge cases

## Integration Examples

See the `middleware/index.js` file for pre-configured middleware combinations and usage examples for common scenarios in the car marketplace application.