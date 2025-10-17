import { validationResult } from 'express-validator';
import Notification from '../models/Notification.js';
import User from '../models/User.js';

// Get user's notifications
export const getMyNotifications = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 20,
      status,
      type,
      priority,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    // Build filter object
    const filter = { 
      recipient: req.user._id,
      $or: [
        { expiresAt: { $exists: false } },
        { expiresAt: { $gt: new Date() } }
      ]
    };

    if (status) filter.status = status;
    if (type) filter.type = type;
    if (priority) filter.priority = priority;

    // Build sort object
    const sort = {};
    sort[sortBy] = sortOrder === 'asc' ? 1 : -1;

    // Calculate pagination
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    // Execute query
    const [notifications, totalCount, unreadCount] = await Promise.all([
      Notification.find(filter)
        .populate('data.carId', 'make model year images pricePerDay status')
        .populate('data.carRequestId', 'make model maxBudgetPerDay status')
        .sort(sort)
        .skip(skip)
        .limit(limitNum)
        .lean(),
      Notification.countDocuments(filter),
      Notification.getUnreadCountForUser(req.user._id)
    ]);

    // Calculate pagination info
    const totalPages = Math.ceil(totalCount / limitNum);
    const hasNextPage = pageNum < totalPages;
    const hasPrevPage = pageNum > 1;

    res.json({
      success: true,
      data: {
        notifications,
        unreadCount,
        pagination: {
          currentPage: pageNum,
          totalPages,
          totalCount,
          hasNextPage,
          hasPrevPage,
          limit: limitNum
        }
      }
    });

  } catch (error) {
    console.error('Get my notifications error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve notifications',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Get unread notifications count
export const getUnreadCount = async (req, res) => {
  try {
    const unreadCount = await Notification.getUnreadCountForUser(req.user._id);

    res.json({
      success: true,
      data: {
        unreadCount
      }
    });

  } catch (error) {
    console.error('Get unread count error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve unread count',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Mark notification as read
export const markAsRead = async (req, res) => {
  try {
    const { id } = req.params;

    const notification = await Notification.findById(id);
    if (!notification) {
      return res.status(404).json({
        success: false,
        message: 'Notification not found'
      });
    }

    // Check ownership
    if (notification.recipient.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You can only mark your own notifications as read'
      });
    }

    await notification.markAsRead();

    res.json({
      success: true,
      message: 'Notification marked as read',
      data: {
        notification
      }
    });

  } catch (error) {
    console.error('Mark as read error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to mark notification as read',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Mark all notifications as read
export const markAllAsRead = async (req, res) => {
  try {
    const result = await Notification.updateMany(
      { 
        recipient: req.user._id, 
        status: 'unread',
        $or: [
          { expiresAt: { $exists: false } },
          { expiresAt: { $gt: new Date() } }
        ]
      },
      { 
        status: 'read', 
        readAt: new Date() 
      }
    );

    res.json({
      success: true,
      message: `${result.modifiedCount} notifications marked as read`,
      data: {
        modifiedCount: result.modifiedCount
      }
    });

  } catch (error) {
    console.error('Mark all as read error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to mark all notifications as read',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Archive notification
export const archiveNotification = async (req, res) => {
  try {
    const { id } = req.params;

    const notification = await Notification.findById(id);
    if (!notification) {
      return res.status(404).json({
        success: false,
        message: 'Notification not found'
      });
    }

    // Check ownership
    if (notification.recipient.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You can only archive your own notifications'
      });
    }

    await notification.archive();

    res.json({
      success: true,
      message: 'Notification archived',
      data: {
        notification
      }
    });

  } catch (error) {
    console.error('Archive notification error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to archive notification',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Delete notification (archive it)
export const deleteNotification = async (req, res) => {
  try {
    const { id } = req.params;

    const notification = await Notification.findById(id);
    if (!notification) {
      return res.status(404).json({
        success: false,
        message: 'Notification not found'
      });
    }

    // Check ownership
    if (notification.recipient.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You can only delete your own notifications'
      });
    }

    await notification.archive();

    res.json({
      success: true,
      message: 'Notification deleted'
    });

  } catch (error) {
    console.error('Delete notification error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete notification',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Get notification by ID
export const getNotificationById = async (req, res) => {
  try {
    const { id } = req.params;

    const notification = await Notification.findById(id)
      .populate('data.carId', 'make model year images pricePerDay status location owner')
      .populate('data.carRequestId', 'make model maxBudgetPerDay status')
      .populate('data.carId.owner', 'firstName lastName phone');

    if (!notification) {
      return res.status(404).json({
        success: false,
        message: 'Notification not found'
      });
    }

    // Check ownership
    if (notification.recipient.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You can only view your own notifications'
      });
    }

    // Mark as read if it's unread
    if (notification.status === 'unread') {
      await notification.markAsRead();
    }

    res.json({
      success: true,
      data: {
        notification
      }
    });

  } catch (error) {
    console.error('Get notification by ID error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve notification',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Get notification statistics (admin/manager only)
export const getNotificationStats = async (req, res) => {
  try {
    const stats = await Notification.aggregate([
      {
        $group: {
          _id: '$type',
          count: { $sum: 1 },
          unreadCount: {
            $sum: { $cond: [{ $eq: ['$status', 'unread'] }, 1, 0] }
          }
        }
      }
    ]);

    const statusStats = await Notification.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    const priorityStats = await Notification.aggregate([
      {
        $group: {
          _id: '$priority',
          count: { $sum: 1 }
        }
      }
    ]);

    const totalNotifications = await Notification.countDocuments();
    const totalUnread = await Notification.countDocuments({ status: 'unread' });
    const expiredCount = await Notification.countDocuments({ 
      expiresAt: { $lte: new Date() }
    });

    res.json({
      success: true,
      data: {
        totalNotifications,
        totalUnread,
        expiredCount,
        typeBreakdown: stats,
        statusBreakdown: statusStats,
        priorityBreakdown: priorityStats
      }
    });

  } catch (error) {
    console.error('Get notification stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve notification statistics',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Cleanup expired notifications (admin/manager only)
export const cleanupExpiredNotifications = async (req, res) => {
  try {
    const result = await Notification.cleanupExpired();

    res.json({
      success: true,
      message: `${result.deletedCount} expired notifications have been cleaned up`,
      data: {
        deletedCount: result.deletedCount
      }
    });

  } catch (error) {
    console.error('Cleanup expired notifications error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to cleanup expired notifications',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Create notification (admin/manager only - for system announcements)
export const createNotification = async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const {
      recipients,
      type,
      title,
      message,
      priority,
      expiresAt,
      actionUrl
    } = req.body;

    // Create notifications for all recipients
    const notifications = [];
    const recipientIds = Array.isArray(recipients) ? recipients : [recipients];

    for (const recipientId of recipientIds) {
      const notification = new Notification({
        recipient: recipientId,
        type: type || 'system_announcement',
        title,
        message,
        priority: priority || 'normal',
        expiresAt: expiresAt ? new Date(expiresAt) : undefined,
        data: {
          actionUrl,
          metadata: {
            createdBy: req.user._id,
            createdByName: `${req.user.firstName} ${req.user.lastName}`
          }
        }
      });

      await notification.save();
      notifications.push(notification);
    }

    res.status(201).json({
      success: true,
      message: `${notifications.length} notifications created successfully`,
      data: {
        notifications,
        count: notifications.length
      }
    });

  } catch (error) {
    console.error('Create notification error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create notification',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Get user notification preferences
export const getNotificationPreferences = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('notificationPreferences');
    
    const preferences = user?.notificationPreferences || {
      email: true,
      push: true,
      carMatches: true,
      bookingUpdates: true,
      systemAnnouncements: true
    };

    res.json({
      success: true,
      data: {
        preferences
      }
    });

  } catch (error) {
    console.error('Get notification preferences error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve notification preferences',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Update user notification preferences
export const updateNotificationPreferences = async (req, res) => {
  try {
    const { preferences } = req.body;

    if (!preferences || typeof preferences !== 'object') {
      return res.status(400).json({
        success: false,
        message: 'Valid preferences object is required'
      });
    }

    // Validate preference keys
    const validKeys = ['email', 'push', 'carMatches', 'bookingUpdates', 'systemAnnouncements'];
    const invalidKeys = Object.keys(preferences).filter(key => !validKeys.includes(key));
    
    if (invalidKeys.length > 0) {
      return res.status(400).json({
        success: false,
        message: `Invalid preference keys: ${invalidKeys.join(', ')}`
      });
    }

    // Update user preferences
    await User.findByIdAndUpdate(req.user._id, {
      notificationPreferences: {
        ...req.user.notificationPreferences,
        ...preferences
      }
    });

    res.json({
      success: true,
      message: 'Notification preferences updated successfully',
      data: {
        preferences: {
          ...req.user.notificationPreferences,
          ...preferences
        }
      }
    });

  } catch (error) {
    console.error('Update notification preferences error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update notification preferences',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};