import express from 'express';
import { body } from 'express-validator';
import {
  getAllCommissions,
  getCommissionStats,
  markCommissionCollected,
  getCommissionById,
  getPendingCommissions,
  markCommissionFailed
} from '../controllers/commissionController.js';
import { authenticate } from '../middleware/auth.js';
import { requireRole } from '../middleware/roleCheck.js';

const router = express.Router();

// Validation middleware
const markCollectedValidation = [
  body('paymentMethod')
    .notEmpty()
    .withMessage('Payment method is required')
    .isIn(['cash', 'bank_transfer', 'mobile_money'])
    .withMessage('Payment method must be cash, bank_transfer, or mobile_money'),
  body('notes')
    .optional()
    .isLength({ max: 500 })
    .withMessage('Notes cannot exceed 500 characters')
];

const markFailedValidation = [
  body('notes')
    .optional()
    .isLength({ max: 500 })
    .withMessage('Notes cannot exceed 500 characters')
];

// All routes require authentication and manager role
router.use(authenticate);
router.use(requireRole(['manager'])); // Only managers can access commission data

// Commission management routes
router.get('/', getAllCommissions);
router.get('/stats', getCommissionStats);
router.get('/pending', getPendingCommissions);
router.get('/:commissionId', getCommissionById);
router.patch('/:commissionId/collect', markCollectedValidation, markCommissionCollected);
router.patch('/:commissionId/fail', markFailedValidation, markCommissionFailed);

export default router;