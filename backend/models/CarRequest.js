import mongoose from 'mongoose';

const carRequestSchema = new mongoose.Schema({
  customer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Customer reference is required']
  },
  make: {
    type: String,
    required: [true, 'Car make is required'],
    trim: true,
    maxlength: [50, 'Make cannot exceed 50 characters']
  },
  model: {
    type: String,
    trim: true,
    maxlength: [50, 'Model cannot exceed 50 characters']
  },
  yearRange: {
    min: {
      type: Number,
      min: [1990, 'Minimum year must be 1990 or later']
    },
    max: {
      type: Number,
      max: [new Date().getFullYear() + 1, 'Maximum year cannot be in the future']
    }
  },
  preferredColors: [{
    type: String,
    trim: true,
    maxlength: [30, 'Color cannot exceed 30 characters']
  }],
  fuelType: {
    type: String,
    enum: {
      values: ['gasoline', 'diesel', 'hybrid', 'electric', 'any'],
      message: 'Fuel type must be gasoline, diesel, hybrid, electric, or any'
    },
    default: 'any'
  },
  transmission: {
    type: String,
    enum: {
      values: ['manual', 'automatic', 'any'],
      message: 'Transmission must be manual, automatic, or any'
    },
    default: 'any'
  },
  maxBudgetPerDay: {
    type: Number,
    required: [true, 'Maximum budget per day is required'],
    min: [1, 'Budget must be at least 1 ETB']
  },
  preferredLocation: {
    subCity: {
      type: String,
      enum: {
        values: [
          'Addis Ketema', 'Akaky Kaliti', 'Arada', 'Bole', 'Gullele',
          'Kirkos', 'Kolfe Keranio', 'Lideta', 'Nifas Silk-Lafto', 'Yeka'
        ],
        message: 'Sub-city must be one of the valid Addis Ababa sub-cities'
      }
    },
    specificLocation: {
      type: String,
      trim: true,
      maxlength: [200, 'Specific location cannot exceed 200 characters']
    }
  },
  requiredFeatures: [{
    type: String,
    trim: true,
    maxlength: [100, 'Feature cannot exceed 100 characters']
  }],
  rentalPeriod: {
    startDate: {
      type: Date,
      required: [true, 'Start date is required']
    },
    endDate: {
      type: Date,
      required: [true, 'End date is required'],
      validate: {
        validator: function (value) {
          return value > this.rentalPeriod.startDate;
        },
        message: 'End date must be after start date'
      }
    }
  },
  additionalRequirements: {
    type: String,
    trim: true,
    maxlength: [1000, 'Additional requirements cannot exceed 1000 characters']
  },
  status: {
    type: String,
    enum: {
      values: ['active', 'matched', 'expired', 'cancelled'],
      message: 'Status must be active, matched, expired, or cancelled'
    },
    default: 'active'
  },
  priority: {
    type: String,
    enum: {
      values: ['normal', 'high', 'urgent'],
      message: 'Priority must be normal, high, or urgent'
    },
    default: 'normal'
  },
  matchedCars: [{
    car: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Car'
    },
    matchScore: {
      type: Number,
      min: [0, 'Match score cannot be negative'],
      max: [100, 'Match score cannot exceed 100']
    },
    notifiedAt: {
      type: Date,
      default: Date.now
    }
  }],
  expiresAt: {
    type: Date,
    required: [true, 'Expiry date is required']
  },
  cancelledReason: {
    type: String,
    trim: true,
    maxlength: [500, 'Cancellation reason cannot exceed 500 characters']
  },
  cancelledAt: {
    type: Date
  }
}, {
  timestamps: true
});

// Indexes for better query performance
carRequestSchema.index({ customer: 1 });
carRequestSchema.index({ status: 1 });
carRequestSchema.index({ make: 1 });
carRequestSchema.index({ 'preferredLocation.subCity': 1 });
carRequestSchema.index({ expiresAt: 1 });
carRequestSchema.index({ createdAt: -1 });

// Pre-save middleware to set expiry date (30 days from creation)
carRequestSchema.pre('save', function (next) {
  if (this.isNew && !this.expiresAt) {
    this.expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000); // 30 days
  }
  next();
});

// Instance method to check if request is still active
carRequestSchema.methods.isActive = function () {
  return this.status === 'active' && this.expiresAt > new Date();
};

// Instance method to add matched car
carRequestSchema.methods.addMatchedCar = function (carId, matchScore) {
  const existingMatch = this.matchedCars.find(match =>
    match.car.toString() === carId.toString()
  );

  if (!existingMatch) {
    this.matchedCars.push({
      car: carId,
      matchScore,
      notifiedAt: new Date()
    });
    return this.save();
  }

  return Promise.resolve(this);
};

// Instance method to cancel request
carRequestSchema.methods.cancel = function (reason) {
  this.status = 'cancelled';
  this.cancelledReason = reason;
  this.cancelledAt = new Date();
  return this.save();
};

// Static method to find active requests
carRequestSchema.statics.findActive = function () {
  return this.find({
    status: 'active',
    expiresAt: { $gt: new Date() }
  })
    .populate('customer', 'firstName lastName phone')
    .sort({ priority: -1, createdAt: -1 });
};

// Static method to find expired requests
carRequestSchema.statics.findExpired = function () {
  return this.find({
    status: 'active',
    expiresAt: { $lte: new Date() }
  });
};

// Static method to match cars with requests
carRequestSchema.statics.findMatchingRequests = function (car) {
  const query = {
    status: 'active',
    expiresAt: { $gt: new Date() },
    make: { $regex: new RegExp(car.make, 'i') },
    maxBudgetPerDay: { $gte: car.pricePerDay }
  };

  // Add optional filters
  if (car.model) {
    query.$or = [
      { model: { $exists: false } },
      { model: { $regex: new RegExp(car.model, 'i') } }
    ];
  }

  return this.find(query)
    .populate('customer', 'firstName lastName phone');
};

const CarRequest = mongoose.model('CarRequest', carRequestSchema);

export default CarRequest;