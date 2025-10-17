import Booking from '../models/Booking.js';
import Car from '../models/Car.js';
import Commission from '../models/Commission.js';
import { validationResult } from 'express-validator';

// Create a new booking
export const createBooking = async (req, res) => {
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

    const { carId, notes } = req.body;
    const customerId = req.user.id;

    // Check if car exists and is available
    const car = await Car.findById(carId).populate('owner');
    if (!car) {
      return res.status(404).json({
        success: false,
        message: 'Car not found'
      });
    }

    // Check if car is available for booking
    if (car.status !== 'available') {
      return res.status(400).json({
        success: false,
        message: 'Car is not available for booking'
      });
    }

    // Check if customer is not the owner
    if (car.owner._id.toString() === customerId) {
      return res.status(400).json({
        success: false,
        message: 'You cannot book your own car'
      });
    }

    // Check if there's already an active booking for this car
    const existingBooking = await Booking.findActiveBookingForCar(carId);
    if (existingBooking) {
      return res.status(400).json({
        success: false,
        message: 'Car is already booked'
      });
    }

    // Create the booking
    const booking = new Booking({
      car: carId,
      customer: customerId,
      owner: car.owner._id,
      notes: notes || ''
    });

    await booking.save();

    // Update car status to booked
    car.status = 'booked';
    await car.save();

    // Populate booking data for response
    await booking.populate([
      { path: 'car', select: 'make model year price images' },
      { path: 'customer', select: 'firstName lastName phone' },
      { path: 'owner', select: 'firstName lastName phone' }
    ]);

    res.status(201).json({
      success: true,
      message: 'Car booked successfully. A manager will contact you to coordinate the meeting.',
      data: booking
    });

  } catch (error) {
    console.error('Error creating booking:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Cancel a booking
export const cancelBooking = async (req, res) => {
  try {
    const { bookingId } = req.params;
    const { reason } = req.body;
    const userId = req.user.id;

    // Find the booking
    const booking = await Booking.findById(bookingId).populate('car');
    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    // Check if user can cancel this booking (customer or owner)
    if (booking.customer.toString() !== userId && booking.owner.toString() !== userId) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to cancel this booking'
      });
    }

    // Check if booking can be cancelled
    if (!booking.canBeCancelled()) {
      return res.status(400).json({
        success: false,
        message: 'This booking cannot be cancelled'
      });
    }

    // Cancel the booking
    await booking.cancel(userId, reason || 'No reason provided');

    // Update car status back to available
    const car = booking.car;
    car.status = 'available';
    await car.save();

    res.json({
      success: true,
      message: 'Booking cancelled successfully',
      data: booking
    });

  } catch (error) {
    console.error('Error cancelling booking:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Get user's bookings (as customer)
export const getMyBookings = async (req, res) => {
  try {
    const userId = req.user.id;
    const { status } = req.query;

    let query = { customer: userId };
    if (status) {
      query.status = status;
    }

    const bookings = await Booking.find(query)
      .populate('car', 'make model year price images location')
      .populate('owner', 'firstName lastName phone')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      data: bookings
    });

  } catch (error) {
    console.error('Error fetching user bookings:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Get bookings for user's cars (as owner)
export const getBookingsForMyCars = async (req, res) => {
  try {
    const userId = req.user.id;
    const { status } = req.query;

    let query = { owner: userId };
    if (status) {
      query.status = status;
    }

    const bookings = await Booking.find(query)
      .populate('car', 'make model year price images location')
      .populate('customer', 'firstName lastName phone')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      data: bookings
    });

  } catch (error) {
    console.error('Error fetching car bookings:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Get all bookings (manager only)
export const getAllBookings = async (req, res) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;

    let query = {};
    if (status) {
      query.status = status;
    }

    const skip = (page - 1) * limit;

    const bookings = await Booking.find(query)
      .populate('car', 'make model year price images location')
      .populate('customer', 'firstName lastName phone email')
      .populate('owner', 'firstName lastName phone email')
      .populate('approvedBy', 'firstName lastName')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Booking.countDocuments(query);

    res.json({
      success: true,
      data: bookings,
      pagination: {
        current: parseInt(page),
        pages: Math.ceil(total / limit),
        total
      }
    });

  } catch (error) {
    console.error('Error fetching all bookings:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Schedule meeting (manager only)
export const scheduleMeeting = async (req, res) => {
  try {
    const { bookingId } = req.params;
    const { date, time, place, notes } = req.body;
    const managerId = req.user.id;

    // Validate required fields
    if (!date || !time || !place) {
      return res.status(400).json({
        success: false,
        message: 'Date, time, and place are required for meeting scheduling'
      });
    }

    // Find the booking
    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    // Check if booking is in correct status
    if (booking.status !== 'booked') {
      return res.status(400).json({
        success: false,
        message: 'Meeting can only be scheduled for booked cars'
      });
    }

    // Update meeting schedule
    booking.meetingSchedule = {
      date: new Date(date),
      time,
      place,
      notes: notes || ''
    };

    await booking.save();

    // Populate booking data for response
    await booking.populate([
      { path: 'car', select: 'make model year price images' },
      { path: 'customer', select: 'firstName lastName phone email' },
      { path: 'owner', select: 'firstName lastName phone email' }
    ]);

    res.json({
      success: true,
      message: 'Meeting scheduled successfully',
      data: booking
    });

  } catch (error) {
    console.error('Error scheduling meeting:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Complete booking and create commission (manager only)
export const completeBooking = async (req, res) => {
  try {
    const { bookingId } = req.params;
    const { finalPrice } = req.body;
    const managerId = req.user.id;

    // Find the booking
    const booking = await Booking.findById(bookingId).populate('car');
    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    // Check if booking is in correct status
    if (booking.status !== 'booked') {
      return res.status(400).json({
        success: false,
        message: 'Only booked cars can be completed'
      });
    }

    // Complete the booking
    await booking.complete(managerId);

    // Update car status to completed
    const car = booking.car;
    car.status = 'completed';
    if (finalPrice) {
      car.finalPrice = finalPrice;
    }
    await car.save();

    // Create commission record
    const saleAmount = finalPrice || car.price;
    const commission = new Commission({
      booking: booking._id,
      owner: booking.owner,
      customer: booking.customer,
      car: car._id,
      saleAmount,
      commissionRate: 0.02, // 2%
      status: 'pending'
    });

    await commission.save();

    // Populate booking data for response
    await booking.populate([
      { path: 'car', select: 'make model year price finalPrice images' },
      { path: 'customer', select: 'firstName lastName phone' },
      { path: 'owner', select: 'firstName lastName phone' },
      { path: 'approvedBy', select: 'firstName lastName' }
    ]);

    res.json({
      success: true,
      message: 'Booking completed successfully and commission created',
      data: {
        booking,
        commission
      }
    });

  } catch (error) {
    console.error('Error completing booking:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Get booking by ID
export const getBookingById = async (req, res) => {
  try {
    const { bookingId } = req.params;
    const userId = req.user.id;
    const userRole = req.user.role;

    const booking = await Booking.findById(bookingId)
      .populate('car', 'make model year price finalPrice images location')
      .populate('customer', 'firstName lastName phone email')
      .populate('owner', 'firstName lastName phone email')
      .populate('approvedBy', 'firstName lastName');

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    // Check authorization (customer, owner, or manager/admin)
    const isAuthorized = 
      booking.customer._id.toString() === userId ||
      booking.owner._id.toString() === userId ||
      ['manager', 'admin'].includes(userRole);

    if (!isAuthorized) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to view this booking'
      });
    }

    res.json({
      success: true,
      data: booking
    });

  } catch (error) {
    console.error('Error fetching booking:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};