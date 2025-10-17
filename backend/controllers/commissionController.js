import Commission from '../models/Commission.js';
import { validationResult } from 'express-validator';

// Get all commissions (manager only)
export const getAllCommissions = async (req, res) => {
  try {
    const { status, page = 1, limit = 10, startDate, endDate } = req.query;

    let query = {};
    
    // Filter by status if provided
    if (status) {
      query.status = status;
    }

    // Filter by date range if provided
    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) {
        query.createdAt.$gte = new Date(startDate);
      }
      if (endDate) {
        query.createdAt.$lte = new Date(endDate);
      }
    }

    const skip = (page - 1) * limit;

    const commissions = await Commission.find(query)
      .populate('booking', 'bookingDate status meetingSchedule')
      .populate('owner', 'firstName lastName phone email')
      .populate('customer', 'firstName lastName phone email')
      .populate('car', 'make model year price finalPrice images')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Commission.countDocuments(query);

    res.json({
      success: true,
      data: commissions,
      pagination: {
        current: parseInt(page),
        pages: Math.ceil(total / limit),
        total
      }
    });

  } catch (error) {
    console.error('Error fetching commissions:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Get commission statistics (manager only)
export const getCommissionStats = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    let matchQuery = {};
    if (startDate || endDate) {
      matchQuery.createdAt = {};
      if (startDate) {
        matchQuery.createdAt.$gte = new Date(startDate);
      }
      if (endDate) {
        matchQuery.createdAt.$lte = new Date(endDate);
      }
    }

    const stats = await Commission.aggregate([
      { $match: matchQuery },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
          totalCommission: { $sum: '$commissionAmount' },
          totalSales: { $sum: '$saleAmount' }
        }
      }
    ]);

    // Calculate overall totals
    const overallStats = await Commission.aggregate([
      { $match: matchQuery },
      {
        $group: {
          _id: null,
          totalCommissions: { $sum: '$commissionAmount' },
          totalSales: { $sum: '$saleAmount' },
          totalBookings: { $sum: 1 },
          pendingCommissions: {
            $sum: {
              $cond: [{ $eq: ['$status', 'pending'] }, '$commissionAmount', 0]
            }
          },
          collectedCommissions: {
            $sum: {
              $cond: [{ $eq: ['$status', 'collected'] }, '$commissionAmount', 0]
            }
          }
        }
      }
    ]);

    // Get monthly breakdown for the current year
    const currentYear = new Date().getFullYear();
    const monthlyStats = await Commission.aggregate([
      {
        $match: {
          ...matchQuery,
          createdAt: {
            $gte: new Date(`${currentYear}-01-01`),
            $lte: new Date(`${currentYear}-12-31`)
          }
        }
      },
      {
        $group: {
          _id: { $month: '$createdAt' },
          monthlyCommission: { $sum: '$commissionAmount' },
          monthlySales: { $sum: '$saleAmount' },
          monthlyBookings: { $sum: 1 }
        }
      },
      { $sort: { '_id': 1 } }
    ]);

    res.json({
      success: true,
      data: {
        statusBreakdown: stats,
        overall: overallStats[0] || {
          totalCommissions: 0,
          totalSales: 0,
          totalBookings: 0,
          pendingCommissions: 0,
          collectedCommissions: 0
        },
        monthlyBreakdown: monthlyStats
      }
    });

  } catch (error) {
    console.error('Error fetching commission stats:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Mark commission as collected (manager only)
export const markCommissionCollected = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { commissionId } = req.params;
    const { paymentMethod, notes } = req.body;

    const commission = await Commission.findById(commissionId);
    if (!commission) {
      return res.status(404).json({
        success: false,
        message: 'Commission not found'
      });
    }

    if (commission.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: 'Commission is not in pending status'
      });
    }

    await commission.markAsCollected(paymentMethod, notes);

    // Populate commission data for response
    await commission.populate([
      { path: 'booking', select: 'bookingDate status' },
      { path: 'owner', select: 'firstName lastName phone' },
      { path: 'car', select: 'make model year price finalPrice' }
    ]);

    res.json({
      success: true,
      message: 'Commission marked as collected successfully',
      data: commission
    });

  } catch (error) {
    console.error('Error marking commission as collected:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Get commission by ID (manager only)
export const getCommissionById = async (req, res) => {
  try {
    const { commissionId } = req.params;

    const commission = await Commission.findById(commissionId)
      .populate('booking', 'bookingDate status meetingSchedule notes')
      .populate('owner', 'firstName lastName phone email')
      .populate('customer', 'firstName lastName phone email')
      .populate('car', 'make model year price finalPrice images location');

    if (!commission) {
      return res.status(404).json({
        success: false,
        message: 'Commission not found'
      });
    }

    res.json({
      success: true,
      data: commission
    });

  } catch (error) {
    console.error('Error fetching commission:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Get pending commissions (manager only)
export const getPendingCommissions = async (req, res) => {
  try {
    const commissions = await Commission.getPendingCommissions();

    res.json({
      success: true,
      data: commissions
    });

  } catch (error) {
    console.error('Error fetching pending commissions:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Update commission status to failed (manager only)
export const markCommissionFailed = async (req, res) => {
  try {
    const { commissionId } = req.params;
    const { notes } = req.body;

    const commission = await Commission.findById(commissionId);
    if (!commission) {
      return res.status(404).json({
        success: false,
        message: 'Commission not found'
      });
    }

    if (commission.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: 'Commission is not in pending status'
      });
    }

    commission.status = 'failed';
    if (notes) commission.notes = notes;
    await commission.save();

    res.json({
      success: true,
      message: 'Commission marked as failed',
      data: commission
    });

  } catch (error) {
    console.error('Error marking commission as failed:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};