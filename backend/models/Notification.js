import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema({
  recipient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Recipient is required']
  },
  type: {
    type: String,
    enum: {
      values: [
        'car_match',
        'car_approved',
        'car_rejected',
        'booking_created',
        'booking_confirmed',
        'booking_cancelled',
        'feedback_response',
        'system_announcement'
      ],
      message: 'Invalid notification type'
    },
    required: [true, 'Notification type is required']
  },
  title: {
    type: String,
    required: [true, 'Notification title is required'],
    trim: true,
    maxlength: [200, 'Title cannot exceed 200 characters']
  },
  message: {
    type: String,
    required: [true, 'Notification message is required'],
    trim: true,
    maxlength: [1000, 'Message cannot exceed 1000 characters']
  },
  data: {
    // Additional data specific to notification type
    carId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Car'
    },
    carRequestId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'CarRequest'
    },
    bookingId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Booking'
    },
    matchScore: {
      type: Number,
      min: [0, 'Match score cannot be negative'],
      max: [100, 'Match score cannot exceed 100']
    },
    actionUrl: {
      type: String,
      trim: true,
      maxlength: [500, 'Action URL cannot exceed 500 characters']
    },
    metadata: {
      type: mongoose.Schema.Types.Mixed
    }
  },
  status: {
    type: String,
    enum: {
      values: ['unread', 'read', 'archived'],
      message: 'Status must be unread, read, or archived'
    },
    default: 'unread'
  },
  priority: {
    type: String,
    enum: {
      values: ['low', 'normal', 'high', 'urgent'],
      message: 'Priority must be low, normal, high, or urgent'
    },
    default: 'normal'
  },
  readAt: {
    type: Date
  },
  archivedAt: {
    type: Date
  },
  expiresAt: {
    type: Date
  },
  emailSent: {
    type: Boolean,
    default: false
  },
  emailSentAt: {
    type: Date
  }
}, {
  timestamps: true
});

// Indexes for better query performance
notificationSchema.index({ recipient: 1, status: 1 });
notificationSchema.index({ recipient: 1, createdAt: -1 });
notificationSchema.index({ type: 1 });
notificationSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
notificationSchema.index({ 'data.carId': 1 });
notificationSchema.index({ 'data.carRequestId': 1 });

// Virtual for checking if notification is expired
notificationSchema.virtual('isExpired').get(function() {
  return this.expiresAt && this.expiresAt < new Date();
});

// Instance method to mark as read
notificationSchema.methods.markAsRead = function() {
  if (this.status === 'unread') {
    this.status = 'read';
    this.readAt = new Date();
    return this.save();
  }
  return Promise.resolve(this);
};

// Instance method to archive notification
notificationSchema.methods.archive = function() {
  this.status = 'archived';
  this.archivedAt = new Date();
  return this.save();
};

// Instance method to mark email as sent
notificationSchema.methods.markEmailSent = function() {
  this.emailSent = true;
  this.emailSentAt = new Date();
  return this.save();
};

// Static method to find unread notifications for a user
notificationSchema.statics.findUnreadForUser = function(userId, limit = 20) {
  return this.find({
    recipient: userId,
    status: 'unread',
    $or: [
      { expiresAt: { $exists: false } },
      { expiresAt: { $gt: new Date() } }
    ]
  })
  .populate('data.carId', 'make model year images pricePerDay')
  .populate('data.carRequestId', 'make model maxBudgetPerDay')
  .sort({ priority: -1, createdAt: -1 })
  .limit(limit);
};

// Static method to get notification count for a user
notificationSchema.statics.getUnreadCountForUser = function(userId) {
  return this.countDocuments({
    recipient: userId,
    status: 'unread',
    $or: [
      { expiresAt: { $exists: false } },
      { expiresAt: { $gt: new Date() } }
    ]
  });
};

// Static method to create car match notification
notificationSchema.statics.createCarMatchNotification = function(carRequest, car, matchScore) {
  return this.create({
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
  });
};

// Static method to create car approval notification
notificationSchema.statics.createCarApprovalNotification = function(car) {
  return this.create({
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
        carYear: car.year
      }
    },
    priority: 'normal'
  });
};

// Static method to create car rejection notification
notificationSchema.statics.createCarRejectionNotification = function(car) {
  return this.create({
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
        rejectionReason: car.rejectionReason
      }
    },
    priority: 'normal'
  });
};

// Static method to prevent duplicate notifications
notificationSchema.statics.findDuplicateNotification = function(recipient, type, carId, carRequestId) {
  const query = {
    recipient,
    type,
    status: { $ne: 'archived' }
  };

  if (carId) query['data.carId'] = carId;
  if (carRequestId) query['data.carRequestId'] = carRequestId;

  // For car match notifications, check if created within last hour
  if (type === 'car_match') {
    query.createdAt = { $gte: new Date(Date.now() - 60 * 60 * 1000) };
  }

  return this.findOne(query);
};

// Static method to cleanup expired notifications
notificationSchema.statics.cleanupExpired = function() {
  return this.deleteMany({
    expiresAt: { $lte: new Date() }
  });
};

// Pre-save middleware to set expiry for certain notification types
notificationSchema.pre('save', function(next) {
  if (this.isNew && !this.expiresAt) {
    // Set default expiry based on notification type
    switch (this.type) {
      case 'car_match':
        this.expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days
        break;
      case 'system_announcement':
        this.expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000); // 30 days
        break;
      default:
        // No expiry for other types
        break;
    }
  }
  next();
});

const Notification = mongoose.model('Notification', notificationSchema);

export default Notification;