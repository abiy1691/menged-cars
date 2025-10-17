import mongoose from 'mongoose';

const rulesSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Rule title is required'],
    trim: true,
    maxlength: [200, 'Title cannot exceed 200 characters']
  },
  description: {
    type: String,
    required: [true, 'Rule description is required'],
    trim: true,
    maxlength: [2000, 'Description cannot exceed 2000 characters']
  },
  category: {
    type: String,
    required: [true, 'Rule category is required'],
    enum: {
      values: ['general', 'booking', 'payment', 'vehicle', 'conduct', 'safety'],
      message: 'Category must be general, booking, payment, vehicle, conduct, or safety'
    }
  },
  priority: {
    type: String,
    enum: {
      values: ['low', 'medium', 'high', 'critical'],
      message: 'Priority must be low, medium, high, or critical'
    },
    default: 'medium'
  },
  applicableTo: {
    type: String,
    enum: {
      values: ['all', 'customers', 'owners', 'admins'],
      message: 'Applicable to must be all, customers, owners, or admins'
    },
    default: 'all'
  },
  isActive: {
    type: Boolean,
    default: true
  },
  effectiveDate: {
    type: Date,
    default: Date.now
  },
  expiryDate: {
    type: Date
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Created by is required']
  },
  lastModifiedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  version: {
    type: Number,
    default: 1,
    min: [1, 'Version must be at least 1']
  },
  tags: [{
    type: String,
    trim: true,
    maxlength: [50, 'Tag cannot exceed 50 characters']
  }],
  relatedRules: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Rules'
  }]
}, {
  timestamps: true
});

// Indexes for better query performance
rulesSchema.index({ category: 1 });
rulesSchema.index({ applicableTo: 1 });
rulesSchema.index({ isActive: 1 });
rulesSchema.index({ priority: 1 });
rulesSchema.index({ effectiveDate: 1 });
rulesSchema.index({ createdAt: -1 });

// Pre-save middleware to increment version on updates
rulesSchema.pre('save', function(next) {
  if (!this.isNew && this.isModified()) {
    this.version += 1;
  }
  next();
});

// Instance method to check if rule is currently effective
rulesSchema.methods.isEffective = function() {
  const now = new Date();
  return this.isActive && 
         this.effectiveDate <= now && 
         (!this.expiryDate || this.expiryDate >= now);
};

// Instance method to deactivate rule
rulesSchema.methods.deactivate = function(userId) {
  this.isActive = false;
  this.lastModifiedBy = userId;
  return this.save();
};

// Static method to get active rules for a specific user type
rulesSchema.statics.getActiveRulesFor = function(userType) {
  const now = new Date();
  return this.find({
    isActive: true,
    effectiveDate: { $lte: now },
    $or: [
      { expiryDate: { $exists: false } },
      { expiryDate: { $gte: now } }
    ],
    applicableTo: { $in: ['all', userType] }
  }).sort({ priority: -1, createdAt: -1 });
};

// Static method to get rules by category
rulesSchema.statics.getByCategory = function(category) {
  return this.find({ 
    category, 
    isActive: true 
  })
  .populate('createdBy', 'firstName lastName')
  .populate('lastModifiedBy', 'firstName lastName')
  .sort({ priority: -1, createdAt: -1 });
};

const Rules = mongoose.model('Rules', rulesSchema);

export default Rules;