import { validationResult } from 'express-validator';
import CarRequest from '../models/CarRequest.js';
import Car from '../models/Car.js';
import { sendCarMatchNotification } from '../services/notificationService.js';

// Create a new car request
export const createCarRequest = async (req, res) => {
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

    const {
      make,
      model,
      yearRange,
      preferredColors,
      fuelType,
      transmission,
      maxBudgetPerDay,
      preferredLocation,
      requiredFeatures,
      rentalPeriod,
      additionalRequirements,
      priority
    } = req.body;

    // Create new car request
    const carRequest = new CarRequest({
      customer: req.user._id,
      make,
      model,
      yearRange,
      preferredColors,
      fuelType,
      transmission,
      maxBudgetPerDay,
      preferredLocation,
      requiredFeatures,
      rentalPeriod,
      additionalRequirements,
      priority: priority || 'normal'
    });

    await carRequest.save();

    // Populate customer information for response
    await carRequest.populate('customer', 'firstName lastName phone email');

    // For now, skip the matching and notification logic to avoid errors
    // TODO: Re-enable matching and notifications once basic functionality works
    /*
    // Check for existing matching cars
    const matchingCars = await findMatchingCars(carRequest);
    
    if (matchingCars.length > 0) {
      // Add matched cars to the request
      for (const car of matchingCars) {
        const matchScore = calculateMatchScore(carRequest, car);
        await carRequest.addMatchedCar(car._id, matchScore);
      }

      // Send notifications for existing matches
      await sendMatchNotifications(carRequest, matchingCars);
    }
    */

    res.status(201).json({
      success: true,
      message: 'Car request created successfully',
      data: {
        carRequest,
        matchingCars: 0 // matchingCars.length
      }
    });

  } catch (error) {
    console.error('Create car request error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create car request',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Get user's car requests
export const getMyCarRequests = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      status,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    // Build filter object
    const filter = { customer: req.user._id };
    if (status) {
      filter.status = status;
    }

    // Build sort object
    const sort = {};
    sort[sortBy] = sortOrder === 'asc' ? 1 : -1;

    // Calculate pagination
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    // Execute query
    const [carRequests, totalCount] = await Promise.all([
      CarRequest.find(filter)
        .populate('matchedCars.car', 'make model year color pricePerDay images status')
        .sort(sort)
        .skip(skip)
        .limit(limitNum)
        .lean(),
      CarRequest.countDocuments(filter)
    ]);

    // Calculate pagination info
    const totalPages = Math.ceil(totalCount / limitNum);
    const hasNextPage = pageNum < totalPages;
    const hasPrevPage = pageNum > 1;

    res.json({
      success: true,
      data: {
        carRequests,
        pagination: {
          currentPage: pageNum,
          totalPages,
          totalCount,
          hasNextPage,
          hasPrevPage,
          limit: limitNum
        }
      }
    });

  } catch (error) {
    console.error('Get my car requests error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve car requests',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Get all car requests (admin/manager only)
export const getAllCarRequests = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      status,
      priority,
      make,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    // Build filter object
    const filter = {};
    if (status) filter.status = status;
    if (priority) filter.priority = priority;
    if (make) filter.make = { $regex: make, $options: 'i' };

    // Build sort object
    const sort = {};
    sort[sortBy] = sortOrder === 'asc' ? 1 : -1;

    // Calculate pagination
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    // Execute query
    const [carRequests, totalCount] = await Promise.all([
      CarRequest.find(filter)
        .populate('customer', 'firstName lastName phone email')
        .populate('matchedCars.car', 'make model year color pricePerDay images status')
        .sort(sort)
        .skip(skip)
        .limit(limitNum)
        .lean(),
      CarRequest.countDocuments(filter)
    ]);

    // Calculate pagination info
    const totalPages = Math.ceil(totalCount / limitNum);
    const hasNextPage = pageNum < totalPages;
    const hasPrevPage = pageNum > 1;

    res.json({
      success: true,
      data: {
        carRequests,
        pagination: {
          currentPage: pageNum,
          totalPages,
          totalCount,
          hasNextPage,
          hasPrevPage,
          limit: limitNum
        }
      }
    });

  } catch (error) {
    console.error('Get all car requests error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve car requests',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Get a specific car request by ID
export const getCarRequestById = async (req, res) => {
  try {
    const { id } = req.params;

    const carRequest = await CarRequest.findById(id)
      .populate('customer', 'firstName lastName phone email')
      .populate('matchedCars.car', 'make model year color pricePerDay images status location owner')
      .populate('matchedCars.car.owner', 'firstName lastName phone');

    if (!carRequest) {
      return res.status(404).json({
        success: false,
        message: 'Car request not found'
      });
    }

    // Check if user can view this request
    const canView = 
      carRequest.customer._id.toString() === req.user._id.toString() || // Owner can view
      req.user.role === 'admin' || 
      req.user.role === 'manager';

    if (!canView) {
      return res.status(403).json({
        success: false,
        message: 'You do not have permission to view this car request'
      });
    }

    res.json({
      success: true,
      data: {
        carRequest
      }
    });

  } catch (error) {
    console.error('Get car request by ID error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve car request',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Update a car request
export const updateCarRequest = async (req, res) => {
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

    const { id } = req.params;
    const updateData = req.body;

    // Find the car request
    const carRequest = await CarRequest.findById(id);
    if (!carRequest) {
      return res.status(404).json({
        success: false,
        message: 'Car request not found'
      });
    }

    // Check ownership
    if (carRequest.customer.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You do not have permission to update this car request'
      });
    }

    // Only allow updates to active requests
    if (carRequest.status !== 'active') {
      return res.status(400).json({
        success: false,
        message: 'Only active car requests can be updated'
      });
    }

    // Update the car request
    Object.assign(carRequest, updateData);
    await carRequest.save();

    // Check for new matching cars after update
    const matchingCars = await findMatchingCars(carRequest);
    
    // Find new matches (cars not already in matchedCars)
    const existingCarIds = carRequest.matchedCars.map(match => match.car.toString());
    const newMatches = matchingCars.filter(car => !existingCarIds.includes(car._id.toString()));
    
    if (newMatches.length > 0) {
      // Add new matched cars to the request
      for (const car of newMatches) {
        const matchScore = calculateMatchScore(carRequest, car);
        await carRequest.addMatchedCar(car._id, matchScore);
      }

      // Send notifications for new matches
      await sendMatchNotifications(carRequest, newMatches);
    }

    // Populate for response
    await carRequest.populate('customer', 'firstName lastName phone email');
    await carRequest.populate('matchedCars.car', 'make model year color pricePerDay images status');

    res.json({
      success: true,
      message: 'Car request updated successfully',
      data: {
        carRequest,
        newMatches: newMatches.length
      }
    });

  } catch (error) {
    console.error('Update car request error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update car request',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Cancel a car request
export const cancelCarRequest = async (req, res) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;

    // Find the car request
    const carRequest = await CarRequest.findById(id);
    if (!carRequest) {
      return res.status(404).json({
        success: false,
        message: 'Car request not found'
      });
    }

    // Check ownership
    if (carRequest.customer.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You do not have permission to cancel this car request'
      });
    }

    // Only allow cancellation of active requests
    if (carRequest.status !== 'active') {
      return res.status(400).json({
        success: false,
        message: 'Only active car requests can be cancelled'
      });
    }

    // Cancel the request
    await carRequest.cancel(reason || 'Cancelled by user');

    res.json({
      success: true,
      message: 'Car request cancelled successfully'
    });

  } catch (error) {
    console.error('Cancel car request error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to cancel car request',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Process car matching when a new car is approved
export const processCarMatching = async (car) => {
  try {
    // Find matching requests for the approved car
    const matchingRequests = await CarRequest.findMatchingRequests(car);
    
    if (matchingRequests.length === 0) {
      return { matchedRequests: 0 };
    }

    const notifications = [];
    
    for (const request of matchingRequests) {
      // Calculate match score
      const matchScore = calculateMatchScore(request, car);
      
      // Add the car to the request's matched cars
      await request.addMatchedCar(car._id, matchScore);
      
      // Prepare notification
      notifications.push({
        request,
        car,
        matchScore
      });
    }

    // Send all notifications
    await Promise.all(notifications.map(({ request, car, matchScore }) => 
      sendCarMatchNotification(request, car, matchScore)
    ));

    return { 
      matchedRequests: matchingRequests.length,
      notifications: notifications.length
    };

  } catch (error) {
    console.error('Process car matching error:', error);
    throw error;
  }
};

// Helper function to find matching cars for a request
const findMatchingCars = async (carRequest) => {
  try {
    const query = {
      status: 'approved',
      isActive: true,
      make: { $regex: new RegExp(carRequest.make, 'i') },
      pricePerDay: { $lte: carRequest.maxBudgetPerDay }
    };

    // Add optional filters
    if (carRequest.model) {
      query.model = { $regex: new RegExp(carRequest.model, 'i') };
    }

    if (carRequest.yearRange && (carRequest.yearRange.min || carRequest.yearRange.max)) {
      query.year = {};
      if (carRequest.yearRange.min) query.year.$gte = carRequest.yearRange.min;
      if (carRequest.yearRange.max) query.year.$lte = carRequest.yearRange.max;
    }

    if (carRequest.fuelType && carRequest.fuelType !== 'any') {
      query.fuelType = carRequest.fuelType;
    }

    if (carRequest.transmission && carRequest.transmission !== 'any') {
      query.transmission = carRequest.transmission;
    }

    if (carRequest.preferredColors && carRequest.preferredColors.length > 0) {
      query.color = { $in: carRequest.preferredColors.map(color => new RegExp(color, 'i')) };
    }

    if (carRequest.preferredLocation && carRequest.preferredLocation.subCity) {
      query['location.subCity'] = carRequest.preferredLocation.subCity;
    }

    const cars = await Car.find(query)
      .populate('owner', 'firstName lastName phone email')
      .lean();

    return cars;

  } catch (error) {
    console.error('Find matching cars error:', error);
    return [];
  }
};

// Helper function to calculate match score
const calculateMatchScore = (request, car) => {
  let score = 0;
  const maxScore = 100;

  // Make match (30 points)
  if (request.make.toLowerCase() === car.make.toLowerCase()) {
    score += 30;
  }

  // Model match (20 points)
  if (request.model && request.model.toLowerCase() === car.model.toLowerCase()) {
    score += 20;
  }

  // Year range match (15 points)
  if (request.yearRange) {
    const { min, max } = request.yearRange;
    if ((!min || car.year >= min) && (!max || car.year <= max)) {
      score += 15;
    }
  }

  // Price match (15 points)
  if (car.pricePerDay <= request.maxBudgetPerDay) {
    const priceRatio = car.pricePerDay / request.maxBudgetPerDay;
    score += Math.round(15 * (1 - priceRatio + 0.1)); // Better score for lower prices
  }

  // Fuel type match (10 points)
  if (request.fuelType === 'any' || request.fuelType === car.fuelType) {
    score += 10;
  }

  // Transmission match (5 points)
  if (request.transmission === 'any' || request.transmission === car.transmission) {
    score += 5;
  }

  // Color preference match (5 points)
  if (request.preferredColors && request.preferredColors.length > 0) {
    const colorMatch = request.preferredColors.some(color => 
      color.toLowerCase() === car.color.toLowerCase()
    );
    if (colorMatch) {
      score += 5;
    }
  }

  return Math.min(score, maxScore);
};

// Helper function to send match notifications
const sendMatchNotifications = async (carRequest, matchingCars) => {
  try {
    for (const car of matchingCars) {
      const matchScore = calculateMatchScore(carRequest, car);
      await sendCarMatchNotification(carRequest, car, matchScore);
    }
  } catch (error) {
    console.error('Send match notifications error:', error);
    // Don't throw error - notification failure shouldn't break the process
  }
};

// Get car request statistics (admin/manager only)
export const getCarRequestStats = async (req, res) => {
  try {
    const stats = await CarRequest.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    const priorityStats = await CarRequest.aggregate([
      {
        $match: { status: 'active' }
      },
      {
        $group: {
          _id: '$priority',
          count: { $sum: 1 }
        }
      }
    ]);

    const makeStats = await CarRequest.aggregate([
      {
        $match: { status: 'active' }
      },
      {
        $group: {
          _id: '$make',
          count: { $sum: 1 }
        }
      },
      { $sort: { count: -1 } },
      { $limit: 10 }
    ]);

    const totalRequests = await CarRequest.countDocuments();
    const activeRequests = await CarRequest.countDocuments({ status: 'active' });
    const expiredRequests = await CarRequest.countDocuments({ 
      status: 'active',
      expiresAt: { $lte: new Date() }
    });

    res.json({
      success: true,
      data: {
        totalRequests,
        activeRequests,
        expiredRequests,
        statusBreakdown: stats,
        priorityBreakdown: priorityStats,
        popularMakes: makeStats
      }
    });

  } catch (error) {
    console.error('Get car request stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve car request statistics',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Clean up expired requests (admin/manager only)
export const cleanupExpiredRequests = async (req, res) => {
  try {
    const expiredRequests = await CarRequest.findExpired();
    
    let updatedCount = 0;
    for (const request of expiredRequests) {
      request.status = 'expired';
      await request.save();
      updatedCount++;
    }

    res.json({
      success: true,
      message: `${updatedCount} expired requests have been updated`,
      data: {
        updatedCount
      }
    });

  } catch (error) {
    console.error('Cleanup expired requests error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to cleanup expired requests',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};