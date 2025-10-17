import express from 'express';
import {
    submitFeedback,
    getAllFeedback,
    getFeedbackById,
    getMyFeedback,
    respondToFeedback,
    updateFeedbackStatus,
    getFeedbackStatistics,
    escalateFeedback,
    assignFeedback,
    getAvailableAdmins
} from '../controllers/feedbackController.js';
import { authenticate } from '../middleware/auth.js';
import { 
    requireCustomer, 
    requireAdminOrManager,
    requireAdmin,
    requireManager
} from '../middleware/roleCheck.js';
import {
    validateFeedbackSecure,
    validateFeedbackResponse,
    validateFeedbackStatusUpdate,
    validateFeedbackEscalation,
    validateFeedbackAssignment,
    validateMongoId
} from '../middleware/validation.js';
import { apiRateLimit } from '../middleware/securityValidation.js';

const router = express.Router();

/**
 * @route   POST /api/feedback
 * @desc    Submit new feedback
 * @access  Private (Customer only)
 */
router.post('/', apiRateLimit, authenticate, requireCustomer, validateFeedbackSecure, submitFeedback);

/**
 * @route   GET /api/feedback/my-feedback
 * @desc    Get customer's own feedback
 * @access  Private (Customer only)
 */
router.get('/my-feedback', authenticate, requireCustomer, getMyFeedback);

/**
 * @route   GET /api/feedback/statistics
 * @desc    Get feedback statistics
 * @access  Private (Admin/Manager only)
 */
router.get('/statistics', authenticate, requireAdminOrManager, getFeedbackStatistics);

/**
 * @route   GET /api/feedback
 * @desc    Get all feedback with filtering and pagination
 * @access  Private (Admin/Manager only)
 */
router.get('/', authenticate, requireAdminOrManager, getAllFeedback);

/**
 * @route   GET /api/feedback/:id
 * @desc    Get feedback by ID
 * @access  Private (Customer who created it or Admin/Manager)
 */
router.get('/:id', authenticate, getFeedbackById);

/**
 * @route   PUT /api/feedback/:id/respond
 * @desc    Respond to feedback
 * @access  Private (Admin/Manager only)
 */
router.put('/:id/respond', authenticate, requireAdminOrManager, respondToFeedback);

/**
 * @route   PUT /api/feedback/:id/status
 * @desc    Update feedback status
 * @access  Private (Admin/Manager only)
 */
router.put('/:id/status', authenticate, requireAdminOrManager, updateFeedbackStatus);

/**
 * @route   PUT /api/feedback/:id/escalate
 * @desc    Escalate feedback to manager
 * @access  Private (Admin only)
 */
router.put('/:id/escalate', authenticate, requireAdmin, escalateFeedback);

/**
 * @route   PUT /api/feedback/:id/assign
 * @desc    Assign feedback to admin
 * @access  Private (Manager only)
 */
router.put('/:id/assign', authenticate, requireManager, assignFeedback);

/**
 * @route   GET /api/feedback/available-admins
 * @desc    Get available admins for assignment
 * @access  Private (Manager only)
 */
router.get('/available-admins', authenticate, requireManager, getAvailableAdmins);

export default router;