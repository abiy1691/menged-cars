/**
 * Role-based access control middleware for the car marketplace
 * Provides authorization validation for sensitive operations
 */

/**
 * Generic role checking middleware factory
 * @param {string|string[]} allowedRoles - Single role or array of roles allowed to access the route
 * @param {object} options - Additional options for role checking
 * @returns {Function} Express middleware function
 */
export const requireRole = (allowedRoles, options = {}) => {
    // Normalize allowedRoles to array
    const roles = Array.isArray(allowedRoles) ? allowedRoles : [allowedRoles];
    
    return (req, res, next) => {
        try {
            // Check if user is authenticated (should be set by authenticate middleware)
            if (!req.user) {
                return res.status(401).json({
                    success: false,
                    message: 'Authentication required',
                    code: 'AUTH_REQUIRED'
                });
            }

            // Check if user has required role
            if (!roles.includes(req.user.role)) {
                return res.status(403).json({
                    success: false,
                    message: 'Insufficient permissions to access this resource',
                    code: 'INSUFFICIENT_PERMISSIONS',
                    required: roles,
                    current: req.user.role
                });
            }

            // Additional validation for sensitive operations
            if (options.requireVerified && !req.user.isVerified) {
                return res.status(403).json({
                    success: false,
                    message: 'Email verification required for this operation',
                    code: 'VERIFICATION_REQUIRED'
                });
            }

            next();
        } catch (error) {
            return res.status(500).json({
                success: false,
                message: 'Authorization error',
                error: process.env.NODE_ENV === 'development' ? error.message : undefined
            });
        }
    };
};

/**
 * Middleware to require customer role
 * Customers can buy, sell, request cars, and send feedback
 */
export const requireCustomer = requireRole('customer', { requireVerified: true });

/**
 * Middleware to require admin role
 * Admins can manage cars, bookings, and feedback but cannot view commissions or create other admins
 */
export const requireAdmin = requireRole('admin', { requireVerified: true });

/**
 * Middleware to require manager role
 * Managers have full access including commission viewing and admin management
 */
export const requireManager = requireRole('manager', { requireVerified: true });

/**
 * Middleware to require admin or manager role
 * For operations that both admins and managers can perform
 */
export const requireAdminOrManager = requireRole(['admin', 'manager'], { requireVerified: true });

/**
 * Middleware to require manager role for sensitive operations
 * Used for commission-related operations and admin management
 */
export const requireManagerOnly = requireRole('manager', { requireVerified: true });

/**
 * Resource ownership validation middleware
 * Ensures users can only access/modify their own resources
 * @param {string} resourceField - Field name in the resource that contains the owner ID
 * @param {string} userField - Field name in req.user that contains the user ID (default: '_id')
 * @returns {Function} Express middleware function
 */
export const requireOwnership = (resourceField = 'ownerId', userField = '_id') => {
    return (req, res, next) => {
        try {
            if (!req.user) {
                return res.status(401).json({
                    success: false,
                    message: 'Authentication required',
                    code: 'AUTH_REQUIRED'
                });
            }

            // Get resource from request (could be in body, params, or attached by previous middleware)
            const resource = req.resource || req.body || req.params;
            
            if (!resource) {
                return res.status(400).json({
                    success: false,
                    message: 'Resource not found for ownership validation',
                    code: 'RESOURCE_NOT_FOUND'
                });
            }

            const resourceOwnerId = resource[resourceField];
            const userId = req.user[userField];

            // Allow managers and admins to bypass ownership checks for administrative purposes
            if (req.user.role === 'manager' || req.user.role === 'admin') {
                return next();
            }

            // Check ownership
            if (!resourceOwnerId || resourceOwnerId.toString() !== userId.toString()) {
                return res.status(403).json({
                    success: false,
                    message: 'You can only access your own resources',
                    code: 'OWNERSHIP_REQUIRED'
                });
            }

            next();
        } catch (error) {
            return res.status(500).json({
                success: false,
                message: 'Ownership validation error',
                error: process.env.NODE_ENV === 'development' ? error.message : undefined
            });
        }
    };
};

/**
 * Conditional role checking middleware
 * Applies different role requirements based on the operation being performed
 * @param {object} conditions - Object mapping conditions to required roles
 * @returns {Function} Express middleware function
 */
export const requireConditionalRole = (conditions) => {
    return (req, res, next) => {
        try {
            if (!req.user) {
                return res.status(401).json({
                    success: false,
                    message: 'Authentication required',
                    code: 'AUTH_REQUIRED'
                });
            }

            // Determine which condition applies
            let requiredRoles = null;
            
            for (const [condition, roles] of Object.entries(conditions)) {
                if (evaluateCondition(condition, req)) {
                    requiredRoles = Array.isArray(roles) ? roles : [roles];
                    break;
                }
            }

            // If no condition matches, use default if provided
            if (!requiredRoles && conditions.default) {
                requiredRoles = Array.isArray(conditions.default) ? conditions.default : [conditions.default];
            }

            if (!requiredRoles) {
                return res.status(403).json({
                    success: false,
                    message: 'No valid role condition found',
                    code: 'INVALID_CONDITION'
                });
            }

            // Check if user has required role
            if (!requiredRoles.includes(req.user.role)) {
                return res.status(403).json({
                    success: false,
                    message: 'Insufficient permissions for this operation',
                    code: 'INSUFFICIENT_PERMISSIONS',
                    required: requiredRoles,
                    current: req.user.role
                });
            }

            next();
        } catch (error) {
            return res.status(500).json({
                success: false,
                message: 'Conditional role validation error',
                error: process.env.NODE_ENV === 'development' ? error.message : undefined
            });
        }
    };
};

/**
 * Helper function to evaluate conditions for conditional role checking
 * @param {string} condition - Condition string to evaluate
 * @param {object} req - Express request object
 * @returns {boolean} Whether the condition is met
 */
function evaluateCondition(condition, req) {
    switch (condition) {
        case 'POST':
            return req.method === 'POST';
        case 'PUT':
        case 'PATCH':
            return req.method === 'PUT' || req.method === 'PATCH';
        case 'DELETE':
            return req.method === 'DELETE';
        case 'GET':
            return req.method === 'GET';
        case 'isOwner':
            // This would need additional logic based on the specific resource
            return false;
        default:
            return false;
    }
}

/**
 * Middleware to log authorization attempts for security monitoring
 * @param {object} options - Logging options
 * @returns {Function} Express middleware function
 */
export const logAuthorization = (options = {}) => {
    return (req, res, next) => {
        const logData = {
            timestamp: new Date().toISOString(),
            userId: req.user?._id,
            userRole: req.user?.role,
            method: req.method,
            path: req.path,
            ip: req.ip,
            userAgent: req.get('User-Agent')
        };

        // Log successful authorization
        const originalNext = next;
        next = (...args) => {
            if (args.length === 0) {
                // Success case
                if (options.logSuccess !== false) {
                    console.log('Authorization Success:', logData);
                }
            }
            originalNext(...args);
        };

        // Log failed authorization
        const originalJson = res.json;
        res.json = function(data) {
            if (data && !data.success && (data.code === 'INSUFFICIENT_PERMISSIONS' || data.code === 'AUTH_REQUIRED')) {
                console.warn('Authorization Failed:', { ...logData, error: data.message });
            }
            return originalJson.call(this, data);
        };

        next();
    };
};

/**
 * Middleware to validate specific permissions for complex operations
 * @param {Function} permissionCheck - Custom function to check permissions
 * @returns {Function} Express middleware function
 */
export const requireCustomPermission = (permissionCheck) => {
    return async (req, res, next) => {
        try {
            if (!req.user) {
                return res.status(401).json({
                    success: false,
                    message: 'Authentication required',
                    code: 'AUTH_REQUIRED'
                });
            }

            const hasPermission = await permissionCheck(req.user, req);
            
            if (!hasPermission) {
                return res.status(403).json({
                    success: false,
                    message: 'Custom permission check failed',
                    code: 'CUSTOM_PERMISSION_DENIED'
                });
            }

            next();
        } catch (error) {
            return res.status(500).json({
                success: false,
                message: 'Permission validation error',
                error: process.env.NODE_ENV === 'development' ? error.message : undefined
            });
        }
    };
};