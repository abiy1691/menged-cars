import mongoose from 'mongoose';

const feedbackSchema = new mongoose.Schema({
  customer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Customer reference is required']
  },
  admin: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  subject: {
    type: String,
    required: [true, 'Subject is required'],
    trim: true,
    maxlength: [200, 'Subject cannot exceed 200 characters']
  },
  message: {
    type: String,
    required: [true, 'Message is required'],
    trim: true,
    maxlength: [2000, 'Message cannot exceed 2000 characters']
  },
  category: {
    type: String,
    enum: {
      values: ['general', 'complaint', 'suggestion', 'technical', 'billing'],
      message: 'Category must be general, complaint, suggestion, technical, or billing'
    },
    default: 'general'
  },
  priority: {
    type: String,
    enum: {
      values: ['low', 'medium', 'high', 'urgent'],
      message: 'Priority must be low, medium, high, or urgent'
    },
    default: 'medium'
  },
  status: {
    type: String,
    enum: {
      values: ['open', 'in_progress', 'resolved', 'closed'],
      message: 'Status must be open, in_progress, resolved, or closed'
    },
    default: 'open'
  },
  adminResponse: {
    type: String,
    trim: true,
    maxlength: [2000, 'Admin response cannot exceed 2000 characters']
  },
  respondedAt: {
    type: Date
  },
  resolvedAt: {
    type: Date
  },
  closedAt: {
    type: Date
  },
  // Escalation fields
  escalatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  escalatedAt: {
    type: Date
  },
  escalationReason: {
    type: String,
    trim: true,
    maxlength: [500, 'Escalation reason cannot exceed 500 characters']
  },
  escalationNote: {
    type: String,
    trim: true,
    maxlength: [1000, 'Escalation note cannot exceed 1000 characters']
  },
  // Assignment fields
  assignedTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  assignedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  assignedAt: {
    type: Date
  },
  assignmentNote: {
    type: String,
    trim: true,
    maxlength: [500, 'Assignment note cannot exceed 500 characters']
  },
  attachments: [{
    url: {
      type: String,
      required: true
    },
    publicId: {
      type: String,
      required: true
    },
    filename: {
      type: String,
      required: true
    }
  }],
  tags: [{
    type: String,
    trim: true,
    maxlength: [50, 'Tag cannot exceed 50 characters']
  }]
}, {
  timestamps: true
});

// Indexes for better query performance
feedbackSchema.index({ customer: 1 });
feedbackSchema.index({ admin: 1 });
feedbackSchema.index({ status: 1 });
feedbackSchema.index({ priority: 1 });
feedbackSchema.index({ category: 1 });
feedbackSchema.index({ createdAt: -1 });

// Instance method to respond to feedback
feedbackSchema.methods.respond = function(adminId, response) {
  this.admin = adminId;
  this.adminResponse = response;
  this.respondedAt = new Date();
  this.status = 'in_progress';
  return this.save();
};

// Instance method to resolve feedback
feedbackSchema.methods.resolve = function() {
  this.status = 'resolved';
  this.resolvedAt = new Date();
  return this.save();
};

// Instance method to close feedback
feedbackSchema.methods.close = function() {
  this.status = 'closed';
  this.closedAt = new Date();
  return this.save();
};

// Static method to get feedback by status
feedbackSchema.statics.getByStatus = function(status) {
  return this.find({ status })
    .populate('customer', 'firstName lastName email phone')
    .populate('admin', 'firstName lastName')
    .sort({ createdAt: -1 });
};

// Static method to get feedback statistics
feedbackSchema.statics.getStatistics = function() {
  return this.aggregate([
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 }
      }
    }
  ]);
};

const Feedback = mongoose.model('Feedback', feedbackSchema);

export default Feedback;