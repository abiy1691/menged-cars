import mongoose from 'mongoose';

const commissionSchema = new mongoose.Schema({
  booking: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Booking',
    required: [true, 'Booking reference is required'],
    unique: true
  },
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Car owner reference is required']
  },
  customer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Customer reference is required']
  },
  car: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Car',
    required: [true, 'Car reference is required']
  },
  saleAmount: {
    type: Number,
    required: [true, 'Sale amount is required'],
    min: [1, 'Sale amount must be at least 1 ETB']
  },
  commissionRate: {
    type: Number,
    required: [true, 'Commission rate is required'],
    default: 0.02, // 2%
    min: [0, 'Commission rate cannot be negative'],
    max: [1, 'Commission rate cannot exceed 100%']
  },
  commissionAmount: {
    type: Number,
    required: [true, 'Commission amount is required'],
    min: [0, 'Commission amount cannot be negative']
  },
  ownerEarnings: {
    type: Number,
    required: [true, 'Owner earnings is required'],
    min: [0, 'Owner earnings cannot be negative']
  },
  status: {
    type: String,
    enum: {
      values: ['pending', 'collected', 'failed'],
      message: 'Status must be pending, collected, or failed'
    },
    default: 'pending'
  },
  collectedAt: {
    type: Date
  },
  paymentMethod: {
    type: String,
    enum: {
      values: ['cash', 'bank_transfer', 'mobile_money'],
      message: 'Payment method must be cash, bank_transfer, or mobile_money'
    }
  },
  notes: {
    type: String,
    trim: true,
    maxlength: [500, 'Notes cannot exceed 500 characters']
  }
}, {
  timestamps: true
});

// Indexes for better query performance
commissionSchema.index({ booking: 1 }, { unique: true });
commissionSchema.index({ owner: 1 });
commissionSchema.index({ status: 1 });
commissionSchema.index({ createdAt: -1 });

// Pre-save middleware to calculate commission and owner earnings
commissionSchema.pre('save', function(next) {
  if (this.isModified('saleAmount') || this.isModified('commissionRate')) {
    this.commissionAmount = this.saleAmount * this.commissionRate;
    this.ownerEarnings = this.saleAmount - this.commissionAmount;
  }
  next();
});

// Instance method to mark commission as collected
commissionSchema.methods.markAsCollected = function(paymentMethod, notes = '') {
  this.status = 'collected';
  this.collectedAt = new Date();
  this.paymentMethod = paymentMethod;
  if (notes) this.notes = notes;
  return this.save();
};

// Static method to get total commission for a period
commissionSchema.statics.getTotalCommissionForPeriod = function(startDate, endDate) {
  return this.aggregate([
    {
      $match: {
        status: 'collected',
        collectedAt: {
          $gte: startDate,
          $lte: endDate
        }
      }
    },
    {
      $group: {
        _id: null,
        totalCommission: { $sum: '$commissionAmount' },
        totalBookings: { $sum: 1 }
      }
    }
  ]);
};

// Static method to get pending commissions
commissionSchema.statics.getPendingCommissions = function() {
  return this.find({ status: 'pending' })
    .populate('booking', 'bookingDate status')
    .populate('owner', 'firstName lastName phone')
    .populate('car', 'make model year price')
    .sort({ createdAt: -1 });
};

const Commission = mongoose.model('Commission', commissionSchema);

export default Commission;