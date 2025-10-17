import mongoose from 'mongoose';

const meetingScheduleSchema = new mongoose.Schema({
  date: {
    type: Date,
    required: [true, 'Meeting date is required']
  },
  time: {
    type: String,
    required: [true, 'Meeting time is required'],
    match: [/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Time must be in HH:MM format']
  },
  place: {
    type: String,
    required: [true, 'Meeting place is required'],
    trim: true,
    maxlength: [200, 'Meeting place cannot exceed 200 characters']
  },
  notes: {
    type: String,
    trim: true,
    maxlength: [500, 'Meeting notes cannot exceed 500 characters']
  }
}, { _id: false });

const bookingSchema = new mongoose.Schema({
  car: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Car',
    required: [true, 'Car reference is required']
  },
  customer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Customer reference is required']
  },
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Car owner reference is required']
  },
  bookingDate: {
    type: Date,
    required: [true, 'Booking date is required'],
    default: Date.now
  },
  meetingSchedule: {
    type: meetingScheduleSchema,
    required: false // Will be set by manager later
  },
  status: {
    type: String,
    enum: {
      values: ['booked', 'cancelled', 'completed'],
      message: 'Status must be booked, cancelled, or completed'
    },
    default: 'booked'
  },
  notes: {
    type: String,
    trim: true,
    maxlength: [1000, 'Notes cannot exceed 1000 characters']
  },
  cancellationReason: {
    type: String,
    trim: true,
    maxlength: [500, 'Cancellation reason cannot exceed 500 characters']
  },
  cancelledBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  cancelledAt: {
    type: Date
  },
  completedAt: {
    type: Date
  },
  approvedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User' // Manager who approved/coordinated the booking
  }
}, {
  timestamps: true
});

// Indexes for better query performance
bookingSchema.index({ car: 1 });
bookingSchema.index({ customer: 1 });
bookingSchema.index({ owner: 1 });
bookingSchema.index({ status: 1 });
bookingSchema.index({ bookingDate: -1 });
bookingSchema.index({ createdAt: -1 });

// Instance method to check if booking can be cancelled
bookingSchema.methods.canBeCancelled = function() {
  return this.status === 'booked';
};

// Instance method to cancel booking
bookingSchema.methods.cancel = function(cancelledBy, reason) {
  this.status = 'cancelled';
  this.cancelledBy = cancelledBy;
  this.cancelledAt = new Date();
  this.cancellationReason = reason;
  return this.save();
};

// Instance method to complete booking
bookingSchema.methods.complete = function(approvedBy) {
  this.status = 'completed';
  this.completedAt = new Date();
  this.approvedBy = approvedBy;
  return this.save();
};

// Static method to find active bookings for a car
bookingSchema.statics.findActiveBookingForCar = function(carId) {
  return this.findOne({ 
    car: carId, 
    status: 'booked' 
  });
};

// Static method to find bookings by customer
bookingSchema.statics.findByCustomer = function(customerId) {
  return this.find({ customer: customerId })
    .populate('car', 'make model year images pricePerDay')
    .populate('owner', 'firstName lastName phone')
    .sort({ createdAt: -1 });
};

// Static method to find bookings by owner
bookingSchema.statics.findByOwner = function(ownerId) {
  return this.find({ owner: ownerId })
    .populate('car', 'make model year images pricePerDay')
    .populate('customer', 'firstName lastName phone')
    .sort({ createdAt: -1 });
};

// Static method to find all bookings for manager dashboard
bookingSchema.statics.findAllForManager = function() {
  return this.find({})
    .populate('car', 'make model year images pricePerDay')
    .populate('customer', 'firstName lastName phone email')
    .populate('owner', 'firstName lastName phone email')
    .populate('approvedBy', 'firstName lastName')
    .sort({ createdAt: -1 });
};

const Booking = mongoose.model('Booking', bookingSchema);

export default Booking;