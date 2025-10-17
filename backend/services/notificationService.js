import Notification from '../models/Notification.js';
import emailService from './emailService.js';
import User from '../models/User.js';

// In-memory store for real-time notifications (in production, use Redis)
const connectedUsers = new Map();

// Store user connection for real-time notifications
export const addUserConnection = (userId, socketId) => {
  connectedUsers.set(userId.toString(), socketId);
};

// Remove user connection
export const removeUserConnection = (userId) => {
  connectedUsers.delete(userId.toString());
};

// Send real-time notification to connected user
export const sendRealTimeNotification = (userId, notification) => {
  const socketId = connectedUsers.get(userId.toString());
  if (socketId && global.io) {
    global.io.to(socketId).emit('notification', notification);
  }
};

// Create and send notification
export const createAndSendNotification = async (notificationData, sendEmail = true) => {
  try {
    // Create in-app notification
    const notification = await Notification.create(notificationData);
    
    // Populate notification for real-time sending
    await notification.populate([
      { path: 'data.carId', select: 'make model year images pricePerDay' },
      { path: 'data.carRequestId', select: 'make model maxBudgetPerDay' }
    ]);

    // Send real-time notification
    sendRealTimeNotification(notification.recipient, notification);

    // Send email notification if enabled
    if (sendEmail) {
      const user = await User.findById(notification.recipient);
      if (user && user.notificationPreferences?.email !== false) {
        await sendEmailNotification(notification, user);
      }
    }

    return notification;
  } catch (error) {
    console.error('Failed to create and send notification:', error);
    throw error;
  }
};

// Send email notification based on type
const sendEmailNotification = async (notification, user) => {
  try {
    switch (notification.type) {
      case 'car_approved':
        const car = await notification.populate('data.carId');
        await emailService.sendCarApprovalNotification(car.data.carId, user, true);
        break;
      case 'car_rejected':
        const rejectedCar = await notification.populate('data.carId');
        await emailService.sendCarApprovalNotification(rejectedCar.data.carId, user, false, notification.data.metadata?.rejectionReason);
        break;
      case 'car_match':
        const matchCar = await notification.populate(['data.carId', 'data.carRequestId']);
        await emailService.sendCarMatchNotification(user, matchCar.data.carId, matchCar.data.carRequestId);
        break;
      case 'booking_confirmed':
        const booking = await notification.populate('data.bookingId');
        const bookingCar = await notification.populate('data.carId');
        await emailService.sendBookingConfirmation(booking.data.bookingId, bookingCar.data.carId, user, null);
        break;
      case 'feedback_response':
        await emailService.sendFeedbackResponse(notification.data.metadata?.feedback, user, notification.data.metadata?.response);
        break;
    }
    
    // Mark email as sent
    await notification.markEmailSent();
  } catch (error) {
    console.error('Failed to send email notification:', error);
  }
};

// Send car approval notification
export const sendCarApprovalNotification = async (car, approver) => {
  try {
    const notificationData = {
      recipient: car.owner,
      type: 'car_approved',
      title: 'Your Car Listing Has Been Approved!',
      message: `Great news! Your ${car.year} ${car.make} ${car.model} listing has been approved and is now visible to potential buyers.`,
      data: {
        carId: car._id,
        actionUrl: `/my-cars`,
        metadata: {
          carMake: car.make,
          carModel: car.model,
          carYear: car.year,
          approver: `${approver.firstName} ${approver.lastName}`
        }
      },
      priority: 'normal'
    };

    await createAndSendNotification(notificationData);
    console.log(`Approval notification sent to user ${car.owner}`);
    
  } catch (error) {
    console.error('Failed to send approval notification:', error);
    // Don't throw error - notification failure shouldn't break the approval process
  }
};

// Send car rejection notification
export const sendCarRejectionNotification = async (car, approver, rejectionReason, comments = '') => {
  try {
    const notificationData = {
      recipient: car.owner,
      type: 'car_rejected',
      title: 'Your Car Listing Needs Attention',
      message: `Your ${car.year} ${car.make} ${car.model} listing needs some adjustments before it can be approved. Please review the feedback and resubmit.`,
      data: {
        carId: car._id,
        actionUrl: `/my-cars`,
        metadata: {
          carMake: car.make,
          carModel: car.model,
          carYear: car.year,
          rejectionReason,
          comments,
          approver: `${approver.firstName} ${approver.lastName}`
        }
      },
      priority: 'normal'
    };

    await createAndSendNotification(notificationData);
    console.log(`Rejection notification sent to user ${car.owner}`);
    
  } catch (error) {
    console.error('Failed to send rejection notification:', error);
    // Don't throw error - notification failure shouldn't break the rejection process
  }
};

// Send car match notification
export const sendCarMatchNotification = async (carRequest, car, matchScore) => {
  try {
    // Check for duplicate notifications to prevent spam
    const existingNotification = await Notification.findDuplicateNotification(
      carRequest.customer,
      'car_match',
      car._id,
      carRequest._id
    );

    if (existingNotification) {
      console.log(`Duplicate car match notification prevented for user ${carRequest.customer} and car ${car._id}`);
      return;
    }

    const notificationData = {
      recipient: carRequest.customer,
      type: 'car_match',
      title: `Perfect Car Match Found - ${car.make} ${car.model}`,
      message: `We found a ${car.year} ${car.make} ${car.model} that matches your request with ${matchScore}% compatibility. Price: ${car.pricePerDay} ETB/day`,
      data: {
        carId: car._id,
        carRequestId: carRequest._id,
        matchScore,
        actionUrl: `/cars/${car._id}`,
        metadata: {
          carMake: car.make,
          carModel: car.model,
          carYear: car.year,
          carPrice: car.pricePerDay,
          requestBudget: carRequest.maxBudgetPerDay
        }
      },
      priority: matchScore >= 80 ? 'high' : 'normal',
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 days
    };

    await createAndSendNotification(notificationData);
    console.log(`Car match notification sent to user ${carRequest.customer}`);
    
  } catch (error) {
    console.error('Failed to send car match notification:', error);
    // Don't throw error - notification failure shouldn't break the matching process
  }
};

// Send booking confirmation notification
export const sendBookingConfirmationNotification = async (booking, car, customer) => {
  try {
    const notificationData = {
      recipient: customer._id,
      type: 'booking_confirmed',
      title: 'Booking Confirmed!',
      message: `Your booking for ${car.year} ${car.make} ${car.model} has been confirmed for ${new Date(booking.scheduledDate).toLocaleDateString()}.`,
      data: {
        bookingId: booking._id,
        carId: car._id,
        actionUrl: `/my-bookings`,
        metadata: {
          carMake: car.make,
          carModel: car.model,
          carYear: car.year,
          scheduledDate: booking.scheduledDate,
          scheduledTime: booking.scheduledTime
        }
      },
      priority: 'normal'
    };

    await createAndSendNotification(notificationData);
    console.log(`Booking confirmation notification sent to user ${customer._id}`);
    
  } catch (error) {
    console.error('Failed to send booking confirmation notification:', error);
  }
};

// Send feedback response notification
export const sendFeedbackResponseNotification = async (feedback, user, response) => {
  try {
    const notificationData = {
      recipient: user._id,
      type: 'feedback_response',
      title: 'Response to Your Feedback',
      message: `We've responded to your feedback. Thank you for helping us improve Menged Cars.`,
      data: {
        actionUrl: `/feedback`,
        metadata: {
          feedback: feedback.message,
          response: response,
          feedbackId: feedback._id
        }
      },
      priority: 'normal'
    };

    await createAndSendNotification(notificationData);
    console.log(`Feedback response notification sent to user ${user._id}`);
    
  } catch (error) {
    console.error('Failed to send feedback response notification:', error);
  }
};

// Send system announcement
export const sendSystemAnnouncement = async (title, message, targetUsers = null, priority = 'normal') => {
  try {
    const users = targetUsers || await User.find({ role: { $in: ['customer', 'admin', 'manager'] } });
    
    const notifications = users.map(user => ({
      recipient: user._id,
      type: 'system_announcement',
      title,
      message,
      data: {
        actionUrl: `/announcements`,
        metadata: {
          isSystemWide: !targetUsers
        }
      },
      priority,
      expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) // 30 days
    }));

    // Create notifications in batch
    await Notification.insertMany(notifications);

    // Send real-time notifications to connected users
    notifications.forEach(notification => {
      sendRealTimeNotification(notification.recipient, notification);
    });

    console.log(`System announcement sent to ${notifications.length} users`);
    
  } catch (error) {
    console.error('Failed to send system announcement:', error);
  }
};

// Get user notification preferences
export const getUserNotificationPreferences = async (userId) => {
  try {
    const user = await User.findById(userId).select('notificationPreferences');
    return user?.notificationPreferences || {
      email: true,
      push: true,
      carMatches: true,
      bookingUpdates: true,
      systemAnnouncements: true
    };
  } catch (error) {
    console.error('Failed to get user notification preferences:', error);
    return null;
  }
};

// Update user notification preferences
export const updateUserNotificationPreferences = async (userId, preferences) => {
  try {
    await User.findByIdAndUpdate(userId, {
      notificationPreferences: preferences
    });
    return true;
  } catch (error) {
    console.error('Failed to update user notification preferences:', error);
    return false;
  }
};