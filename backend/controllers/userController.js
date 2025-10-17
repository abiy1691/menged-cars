import { validationResult } from 'express-validator';
import User from '../models/User.js';
import Car from '../models/Car.js';
import Booking from '../models/Booking.js';
import { uploadImage } from '../config/cloudinary.js';

// Update User Profile
export const updateProfile = async (req, res) => {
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

    const userId = req.user._id;
    const { phone, email } = req.body;

    // Find the user
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Check if email is being changed and if it's already taken
    if (email && email !== user.email) {
      const existingUser = await User.findByEmail(email);
      if (existingUser) {
        return res.status(409).json({
          success: false,
          message: 'Email is already in use by another account'
        });
      }
      
      // If email is changed, mark as unverified
      user.email = email;
      user.isVerified = false;
    }

    // Update phone if provided
    if (phone) {
      user.phone = phone;
    }

    await user.save();

    res.json({
      success: true,
      message: 'Profile updated successfully',
      data: {
        user: {
          id: user._id,
          firstName: user.firstName,
          lastName: user.lastName,
          email: user.email,
          role: user.role,
          phone: user.phone,
          gender: user.gender,
          isVerified: user.isVerified,
          address: user.address,
          createdAt: user.createdAt
        }
      }
    });

  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update profile',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Change Password
export const changePassword = async (req, res) => {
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

    const userId = req.user._id;
    const { currentPassword, newPassword } = req.body;

    // Find the user
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Verify current password
    const isCurrentPasswordValid = await user.comparePassword(currentPassword);
    if (!isCurrentPasswordValid) {
      return res.status(400).json({
        success: false,
        message: 'Current password is incorrect'
      });
    }

    // Update password
    user.passwordHash = newPassword; // Will be hashed by pre-save middleware
    await user.save();

    res.json({
      success: true,
      message: 'Password changed successfully'
    });

  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to change password',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Upload Profile Picture
export const uploadProfilePicture = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No image file provided'
      });
    }

    const userId = req.user._id;

    // Upload to Cloudinary
    const result = await uploadImage(req.file.buffer, 'menged-cars/profile-pictures');

    // Update user profile picture URL
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    user.profilePicture = result.url;
    await user.save();

    res.json({
      success: true,
      message: 'Profile picture uploaded successfully',
      data: {
        profilePicture: result.secure_url
      }
    });

  } catch (error) {
    console.error('Upload profile picture error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to upload profile picture',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Get User's Car Listings
export const getUserCarListings = async (req, res) => {
  try {
    const userId = req.user._id;
    const { page = 1, limit = 10, status } = req.query;

    // Build filter
    const filter = { ownerId: userId };
    if (status) {
      filter.status = status;
    }

    // Get cars with pagination
    const cars = await Car.find(filter)
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .populate('bookedBy', 'firstName lastName email phone')
      .populate('approvedBy', 'firstName lastName');

    // Get total count
    const total = await Car.countDocuments(filter);

    // Calculate analytics
    const analytics = await Car.aggregate([
      { $match: { ownerId: userId } },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    const analyticsMap = analytics.reduce((acc, item) => {
      acc[item._id] = item.count;
      return acc;
    }, {});

    res.json({
      success: true,
      data: {
        cars,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(total / limit),
          totalItems: total,
          itemsPerPage: parseInt(limit)
        },
        analytics: {
          total: total,
          pending: analyticsMap.pending || 0,
          approved: analyticsMap.approved || 0,
          rejected: analyticsMap.rejected || 0,
          booked: analyticsMap.booked || 0,
          completed: analyticsMap.completed || 0
        }
      }
    });

  } catch (error) {
    console.error('Get user car listings error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get car listings',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Get User's Booking History
export const getUserBookingHistory = async (req, res) => {
  try {
    const userId = req.user._id;
    const { page = 1, limit = 10, status, search } = req.query;

    // Build filter
    const filter = { customerId: userId };
    if (status) {
      filter.status = status;
    }

    // Build search filter for car details
    let carFilter = {};
    if (search) {
      carFilter = {
        $or: [
          { brand: { $regex: search, $options: 'i' } },
          { model: { $regex: search, $options: 'i' } },
          { color: { $regex: search, $options: 'i' } }
        ]
      };
    }

    // Get bookings with car details
    let query = Booking.find(filter)
      .populate({
        path: 'carId',
        match: Object.keys(carFilter).length > 0 ? carFilter : {},
        select: 'brand model year color price images status location'
      })
      .populate('ownerId', 'firstName lastName phone email')
      .sort({ createdAt: -1 });

    // Apply pagination
    const bookings = await query
      .limit(limit * 1)
      .skip((page - 1) * limit);

    // Filter out bookings where car doesn't match search criteria
    const filteredBookings = bookings.filter(booking => booking.carId !== null);

    // Get total count (this is approximate when search is used)
    const total = search ? filteredBookings.length : await Booking.countDocuments(filter);

    res.json({
      success: true,
      data: {
        bookings: filteredBookings,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(total / limit),
          totalItems: total,
          itemsPerPage: parseInt(limit)
        }
      }
    });

  } catch (error) {
    console.error('Get user booking history error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get booking history',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Cancel Booking
export const cancelBooking = async (req, res) => {
  try {
    const userId = req.user._id;
    const { bookingId } = req.params;

    // Find the booking
    const booking = await Booking.findById(bookingId).populate('carId');
    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    // Check if user owns this booking
    if (booking.customerId.toString() !== userId.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You can only cancel your own bookings'
      });
    }

    // Check if booking can be cancelled
    if (booking.status === 'cancelled') {
      return res.status(400).json({
        success: false,
        message: 'Booking is already cancelled'
      });
    }

    if (booking.status === 'completed') {
      return res.status(400).json({
        success: false,
        message: 'Cannot cancel a completed booking'
      });
    }

    // Cancel the booking
    booking.status = 'cancelled';
    await booking.save();

    // Update car status back to available if it was booked
    if (booking.carId && booking.carId.status === 'booked') {
      booking.carId.status = 'approved';
      booking.carId.bookedBy = undefined;
      booking.carId.bookingId = undefined;
      await booking.carId.save();
    }

    res.json({
      success: true,
      message: 'Booking cancelled successfully',
      data: { booking }
    });

  } catch (error) {
    console.error('Cancel booking error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to cancel booking',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};