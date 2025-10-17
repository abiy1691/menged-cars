import express from 'express';
import { body } from 'express-validator';
import {
    getMyNotifications,
    getUnreadCount,
    markAsRead,
    markAllAsRead,
    archiveNotification,
    deleteNotification,
    getNotificationById,
    getNotificationStats,
    cleanupExpiredNotifications,
    createNotification,
    getNotificationPreferences,
    updateNotificationPreferences
} from '../controllers/notificationController.js';
import { authenticate, requireRole } from '../middleware/auth.js';

const router = express.Router();

// Validation rules for creating notifications (admin/manager only)
const createNotificationValidation = [
    body('recipients')
        .isArray({ min: 1 })
        .withMessage('At least one recipient is required'),

    body('recipients.*')
        .isMongoId()
        .withMessage('Each recipient must be a valid user ID'),

    body('type')
        .optional()
        .isIn([
            'car_match',
            'car_approved',
            'car_rejected',
            'booking_created',
            'booking_confirmed',
            'booking_cancelled',
            'feedback_response',
            'system_announcement'
        ])
        .withMessage('Invalid notification type'),

    body('title')
        .trim()
        .notEmpty()
        .withMessage('Notification title is required')
        .isLength({ max: 200 })
        .withMessage('Title cannot exceed 200 characters'),

    body('message')
        .trim()
        .notEmpty()
        .withMessage('Notification message is required')
        .isLength({ max: 1000 })
        .withMessage('Message cannot exceed 1000 characters'),

    body('priority')
        .optional()
        .isIn(['low', 'normal', 'high', 'urgent'])
        .withMessage('Invalid priority level'),

    body('expiresAt')
        .optional()
        .isISO8601()
        .withMessage('Expiry date must be a valid date')
        .custom((value) => {
            if (new Date(value) <= new Date()) {
                throw new Error('Expiry date must be in the future');
            }
            return true;
        }),

    body('actionUrl')
        .optional()
        .trim()
        .isLength({ max: 500 })
        .withMessage('Action URL cannot exceed 500 characters')
];

// All routes require authentication
router.use(authenticate);

// User notification routes
router.get('/', getMyNotifications);
router.get('/unread-count', getUnreadCount);
router.get('/preferences', getNotificationPreferences);
router.patch('/preferences', updateNotificationPreferences);
router.get('/:id', getNotificationById);
router.patch('/:id/read', markAsRead);
router.patch('/mark-all-read', markAllAsRead);
router.patch('/:id/archive', archiveNotification);
router.delete('/:id', deleteNotification);

// Admin/Manager only routes
router.get('/admin/stats', requireRole(['admin', 'manager']), getNotificationStats);
router.post('/admin/cleanup-expired', requireRole(['admin', 'manager']), cleanupExpiredNotifications);
router.post('/admin/create', requireRole(['admin', 'manager']), createNotificationValidation, createNotification);

export default router;