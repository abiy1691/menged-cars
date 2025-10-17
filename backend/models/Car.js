import mongoose from 'mongoose';

// Addis Ababa sub-cities for location validation
const addisAbabaSubCities = [
    'Addis Ketema', 'Akaky Kaliti', 'Arada', 'Bole', 'Gullele',
    'Kirkos', 'Kolfe Keranio', 'Lideta', 'Nifas Silk-Lafto', 'Yeka'
];

const locationSchema = new mongoose.Schema({
    city: {
        type: String,
        default: 'Addis Ababa',
        trim: true
    },
    subCity: {
        type: String,
        required: [true, 'Sub-city is required'],
        enum: {
            values: addisAbabaSubCities,
            message: 'Sub-city must be one of the valid Addis Ababa sub-cities'
        }
    },
    specificLocation: {
        type: String,
        trim: true,
        maxlength: [200, 'Specific location cannot exceed 200 characters']
    }
}, { _id: false });

const carSchema = new mongoose.Schema({
    owner: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: [true, 'Car owner is required']
    },
    make: {
        type: String,
        required: [true, 'Car make is required'],
        trim: true,
        maxlength: [50, 'Make cannot exceed 50 characters']
    },
    model: {
        type: String,
        required: [true, 'Car model is required'],
        trim: true,
        maxlength: [50, 'Model cannot exceed 50 characters']
    },
    year: {
        type: Number,
        required: [true, 'Manufacturing year is required'],
        min: [1990, 'Year must be 1990 or later'],
        max: [new Date().getFullYear() + 1, 'Year cannot be in the future']
    },
    color: {
        type: String,
        required: [true, 'Car color is required'],
        trim: true,
        maxlength: [30, 'Color cannot exceed 30 characters']
    },
    mileage: {
        type: Number,
        required: [true, 'Mileage is required'],
        min: [0, 'Mileage cannot be negative']
    },
    fuelType: {
        type: String,
        required: [true, 'Fuel type is required'],
        enum: {
            values: ['gasoline', 'diesel', 'hybrid', 'electric'],
            message: 'Fuel type must be gasoline, diesel, hybrid, or electric'
        }
    },
    transmission: {
        type: String,
        required: [true, 'Transmission type is required'],
        enum: {
            values: ['manual', 'automatic'],
            message: 'Transmission must be manual or automatic'
        }
    },
    condition: {
        type: String,
        required: [true, 'Car condition is required'],
        enum: {
            values: ['excellent', 'good', 'fair', 'poor'],
            message: 'Condition must be excellent, good, fair, or poor'
        }
    },
    type: {
        type: String,
        required: [true, 'Car type is required'],
        enum: {
            values: ['brand new', 'used'],
            message: 'Car type must be brand new or used'
        }
    },
    price: {
        type: Number,
        required: [true, 'Car price is required'],
        min: [1, 'Price must be at least 1 ETB']
    },
    negotiable: {
        type: String,
        enum: {
            values: ['yes', 'no'],
            message: 'Negotiable must be yes or no'
        },
        default: 'no'
    },
    finalPrice: {
        type: Number,
        min: [1, 'Final price must be at least 1 ETB']
    },
    description: {
        type: String,
        trim: true,
        maxlength: [1000, 'Description cannot exceed 1000 characters']
    },
    features: [{
        type: String,
        trim: true,
        maxlength: [100, 'Feature cannot exceed 100 characters']
    }],
    images: [{
        url: {
            type: String,
            required: true
        },
        publicId: {
            type: String,
            required: true
        }
    }],
    videos: [{
        url: {
            type: String,
            required: true
        },
        publicId: {
            type: String,
            required: true
        },
        thumbnail: {
            type: String // URL to video thumbnail
        },
        duration: {
            type: Number // Video duration in seconds
        },
        size: {
            type: Number // File size in bytes
        }
    }],
    location: {
        type: locationSchema,
        required: [true, 'Location is required']
    },
    status: {
        type: String,
        enum: {
            values: ['pending', 'approved', 'rejected', 'available', 'booked', 'completed'],
            message: 'Status must be pending, approved, rejected, available, booked, or completed'
        },
        default: 'pending'
    },
    isActive: {
        type: Boolean,
        default: true
    },
    approvedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    approvedAt: {
        type: Date
    },
    rejectionReason: {
        type: String,
        trim: true,
        maxlength: [500, 'Rejection reason cannot exceed 500 characters']
    },
    approvalComments: {
        type: String,
        trim: true,
        maxlength: [500, 'Approval comments cannot exceed 500 characters']
    }
}, {
    timestamps: true
});

// Indexes for better query performance
carSchema.index({ owner: 1 });
carSchema.index({ status: 1 });
carSchema.index({ make: 1, model: 1 });
carSchema.index({ 'location.subCity': 1 });
carSchema.index({ price: 1 });
carSchema.index({ createdAt: -1 });

// Virtual for full car name
carSchema.virtual('fullName').get(function () {
    return `${this.year} ${this.make} ${this.model}`;
});

// Instance method to check if car is available for booking
carSchema.methods.isAvailableForBooking = function () {
    return this.status === 'available' && this.isActive;
};

// Static method to find available cars
carSchema.statics.findAvailable = function () {
    return this.find({
        status: 'available',
        isActive: true
    }).populate('owner', 'firstName lastName phone');
};

// Static method to find cars by location
carSchema.statics.findByLocation = function (subCity) {
    return this.find({
        'location.subCity': subCity,
        status: 'available',
        isActive: true
    });
};

const Car = mongoose.model('Car', carSchema);

export default Car;