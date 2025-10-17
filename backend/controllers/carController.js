import { validationResult } from 'express-validator';
import Car from '../models/Car.js';
import { uploadImage, uploadVideo, deleteFile } from '../config/cloudinary.js';
import { sendCarApprovalNotification, sendCarRejectionNotification } from '../services/notificationService.js';
import { processCarMatching } from './carRequestController.js';
import { generateVideoThumbnail, validateVideo } from '../utils/videoUtils.js';

// Create a new car listing
export const createCar = async (req, res) => {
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
      year,
      color,
      mileage,
      fuelType,
      transmission,
      condition,
      price,
      negotiable,
      description,
      features,
      location
    } = req.body;

    console.log('Creating car with data:', {
      make, model, year, color, mileage, fuelType, transmission, condition, price
    });
    console.log('User:', req.user);
    console.log('Files:', req.files);

    // For now, create placeholder images and videos to test basic functionality
    // TODO: Implement proper Cloudinary upload later
    const imageUploads = [];
    const videoUploads = [];

    // Handle images if provided
    if (req.files && req.files.images) {
      const images = Array.isArray(req.files.images) ? req.files.images : [req.files.images];
      images.forEach((image, index) => {
        imageUploads.push({
          url: `https://via.placeholder.com/400x300?text=Car+Image+${index + 1}`,
          publicId: `placeholder-image-${Date.now()}-${index}`
        });
      });
    }

    // Handle videos if provided
    if (req.files && req.files.videos) {
      const videos = Array.isArray(req.files.videos) ? req.files.videos : [req.files.videos];
      videos.forEach((video, index) => {
        videoUploads.push({
          url: `https://via.placeholder.com/400x300?text=Car+Video+${index + 1}`,
          publicId: `placeholder-video-${Date.now()}-${index}`,
          thumbnail: `https://via.placeholder.com/400x300?text=Video+Thumbnail+${index + 1}`,
          duration: 60,
          size: video.size
        });
      });
    }

    // Parse features if it's a string
    let parsedFeatures = [];
    if (features) {
      try {
        parsedFeatures = typeof features === 'string' ? JSON.parse(features) : features;
      } catch (parseError) {
        parsedFeatures = Array.isArray(features) ? features : [features];
      }
    }

    // Parse location if it's a string
    let parsedLocation = location;
    if (typeof location === 'string') {
      try {
        parsedLocation = JSON.parse(location);
      } catch (parseError) {
        return res.status(400).json({
          success: false,
          message: 'Invalid location format'
        });
      }
    }

    console.log('Parsed features:', parsedFeatures);
    console.log('Parsed location:', parsedLocation);

    // Create new car
    const car = new Car({
      owner: req.user._id,
      make,
      model,
      year: parseInt(year),
      color,
      mileage: parseInt(mileage),
      fuelType,
      transmission,
      condition,
      type: req.body.type, // Add the type field
      price: parseFloat(price),
      negotiable: negotiable || 'no',
      description,
      features: parsedFeatures,
      images: imageUploads,
      videos: videoUploads,
      location: parsedLocation,
      status: 'pending' // Default status for new cars
    });

    await car.save();

    // Populate owner information for response
    await car.populate('owner', 'firstName lastName phone email');

    res.status(201).json({
      success: true,
      message: 'Car listing created successfully. It will be reviewed by our team.',
      data: {
        car
      }
    });

  } catch (error) {
    console.error('Create car error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create car listing',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Get all cars with filtering and pagination
export const getCars = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 12,
      status,
      make,
      model,
      year,
      minPrice,
      maxPrice,
      fuelType,
      transmission,
      condition,
      subCity,
      sortBy = 'createdAt',
      sortOrder = 'desc',
      search
    } = req.query;

    // Build filter object
    const filter = { isActive: true };

    // Status filter - only show approved cars to regular users
    if (req.user && (req.user.role === 'admin' || req.user.role === 'manager')) {
      // Admins and managers can see all cars
      if (status) {
        filter.status = status;
      }
    } else {
      // Regular users only see approved cars
      filter.status = 'approved';
    }

    // Search filter
    if (search) {
      filter.$or = [
        { make: { $regex: search, $options: 'i' } },
        { model: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    // Other filters
    if (make) filter.make = { $regex: make, $options: 'i' };
    if (model) filter.model = { $regex: model, $options: 'i' };
    if (year) filter.year = parseInt(year);
    if (fuelType) filter.fuelType = fuelType;
    if (transmission) filter.transmission = transmission;
    if (condition) filter.condition = condition;
    if (subCity) filter['location.subCity'] = subCity;

    // Price range filter
    if (minPrice || maxPrice) {
      filter.pricePerDay = {};
      if (minPrice) filter.pricePerDay.$gte = parseFloat(minPrice);
      if (maxPrice) filter.pricePerDay.$lte = parseFloat(maxPrice);
    }

    // Build sort object
    const sort = {};
    sort[sortBy] = sortOrder === 'asc' ? 1 : -1;

    // Calculate pagination
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    // Execute query
    const [cars, totalCount] = await Promise.all([
      Car.find(filter)
        .populate('owner', 'firstName lastName phone')
        .populate('approvedBy', 'firstName lastName')
        .sort(sort)
        .skip(skip)
        .limit(limitNum)
        .lean(),
      Car.countDocuments(filter)
    ]);

    // Calculate pagination info
    const totalPages = Math.ceil(totalCount / limitNum);
    const hasNextPage = pageNum < totalPages;
    const hasPrevPage = pageNum > 1;

    res.json({
      success: true,
      data: {
        cars,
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
    console.error('Get cars error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve cars',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Get a single car by ID
export const getCarById = async (req, res) => {
  try {
    const { id } = req.params;

    const car = await Car.findById(id)
      .populate('owner', 'firstName lastName phone email')
      .populate('approvedBy', 'firstName lastName');

    if (!car) {
      return res.status(404).json({
        success: false,
        message: 'Car not found'
      });
    }

    console.log('Found car:', car._id);
    console.log('Car owner ID:', car.owner._id);
    console.log('Car owner (full):', car.owner);
    console.log('Current user ID:', req.user?._id);
    console.log('Current user (full):', req.user);

    // Get the owner ID - handle both populated and non-populated cases
    const carOwnerId = car.owner._id ? car.owner._id.toString() : car.owner.toString();
    const currentUserId = req.user ? req.user._id.toString() : null;
    
    console.log('Comparing IDs:');
    console.log('Car owner ID (string):', carOwnerId);
    console.log('Current user ID (string):', currentUserId);
    console.log('IDs match:', carOwnerId === currentUserId);

    // Check if user can view this car
    const isOwner = req.user && carOwnerId === currentUserId;
    const isApproved = car.status === 'approved';
    const isAdminOrManager = req.user && (req.user.role === 'admin' || req.user.role === 'manager');
    
    console.log('Permission checks:');
    console.log('Is owner:', isOwner);
    console.log('Is approved:', isApproved);
    console.log('Is admin/manager:', isAdminOrManager);
    
    const canView = isApproved || isOwner || isAdminOrManager;
    
    console.log('Can view:', canView);

    if (!canView) {
      return res.status(403).json({
        success: false,
        message: 'You do not have permission to view this car'
      });
    }

    res.json({
      success: true,
      data: {
        car
      }
    });

  } catch (error) {
    console.error('Get car by ID error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve car',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Update a car listing
export const updateCar = async (req, res) => {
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
    const {
      make,
      model,
      year,
      color,
      mileage,
      fuelType,
      transmission,
      condition,
      pricePerDay,
      description,
      features,
      location,
      removeImages,
      removeVideos
    } = req.body;

    // Find the car
    const car = await Car.findById(id);
    if (!car) {
      return res.status(404).json({
        success: false,
        message: 'Car not found'
      });
    }

    // Check ownership (only owner can update, unless admin/manager)
    const isOwner = car.owner.toString() === req.user._id.toString();
    const isAdminOrManager = req.user.role === 'admin' || req.user.role === 'manager';

    if (!isOwner && !isAdminOrManager) {
      return res.status(403).json({
        success: false,
        message: 'You do not have permission to update this car'
      });
    }

    // Only allow updates to pending cars (unless admin/manager)
    if (car.status !== 'pending' && !isAdminOrManager) {
      return res.status(400).json({
        success: false,
        message: 'Only pending cars can be updated'
      });
    }

    // Handle image removal
    if (removeImages && removeImages.length > 0) {
      const imagesToRemove = Array.isArray(removeImages) ? removeImages : [removeImages];
      for (const publicId of imagesToRemove) {
        try {
          await deleteFile(publicId, 'image');
          car.images = car.images.filter(img => img.publicId !== publicId);
        } catch (deleteError) {
          console.error('Failed to delete image:', deleteError);
        }
      }
    }

    // Handle video removal
    if (removeVideos && removeVideos.length > 0) {
      const videosToRemove = Array.isArray(removeVideos) ? removeVideos : [removeVideos];
      for (const publicId of videosToRemove) {
        try {
          await deleteFile(publicId, 'video');
          car.videos = car.videos.filter(vid => vid.publicId !== publicId);
        } catch (deleteError) {
          console.error('Failed to delete video:', deleteError);
        }
      }
    }

    // Upload new images if provided
    if (req.files && req.files.images && req.files.images.length > 0) {
      for (const image of req.files.images) {
        try {
          const result = await uploadImage(image.buffer, 'menged-cars/cars');
          car.images.push({
            url: result.url,
            publicId: result.public_id
          });
        } catch (uploadError) {
          console.error('Image upload error:', uploadError);
          return res.status(500).json({
            success: false,
            message: 'Failed to upload new images'
          });
        }
      }
    }

    // Upload new videos if provided
    if (req.files && req.files.videos && req.files.videos.length > 0) {
      for (const video of req.files.videos) {
        try {
          const result = await uploadVideo(video.buffer, 'menged-cars/cars/videos');
          car.videos.push({
            url: result.url,
            publicId: result.public_id
          });
        } catch (uploadError) {
          console.error('Video upload error:', uploadError);
          return res.status(500).json({
            success: false,
            message: 'Failed to upload new videos'
          });
        }
      }
    }

    // Update car fields
    if (make) car.make = make;
    if (model) car.model = model;
    if (year) car.year = parseInt(year);
    if (color) car.color = color;
    if (mileage) car.mileage = parseInt(mileage);
    if (fuelType) car.fuelType = fuelType;
    if (transmission) car.transmission = transmission;
    if (condition) car.condition = condition;
    if (pricePerDay) car.pricePerDay = parseFloat(pricePerDay);
    if (description) car.description = description;

    // Handle features
    if (features) {
      try {
        car.features = typeof features === 'string' ? JSON.parse(features) : features;
      } catch (parseError) {
        car.features = Array.isArray(features) ? features : [features];
      }
    }

    // Handle location
    if (location) {
      try {
        car.location = typeof location === 'string' ? JSON.parse(location) : location;
      } catch (parseError) {
        return res.status(400).json({
          success: false,
          message: 'Invalid location format'
        });
      }
    }

    // Reset approval status if owner makes changes (unless admin/manager)
    if (isOwner && !isAdminOrManager && car.status === 'approved') {
      car.status = 'pending';
      car.approvedBy = undefined;
      car.approvedAt = undefined;
    }

    await car.save();

    // Populate for response
    await car.populate('owner', 'firstName lastName phone email');
    await car.populate('approvedBy', 'firstName lastName');

    res.json({
      success: true,
      message: 'Car updated successfully',
      data: {
        car
      }
    });

  } catch (error) {
    console.error('Update car error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update car',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Delete a car listing
export const deleteCar = async (req, res) => {
  try {
    const { id } = req.params;

    // Find the car
    const car = await Car.findById(id);
    if (!car) {
      return res.status(404).json({
        success: false,
        message: 'Car not found'
      });
    }

    // Check ownership (only owner can delete, unless admin/manager)
    const isOwner = car.owner.toString() === req.user._id.toString();
    const isAdminOrManager = req.user.role === 'admin' || req.user.role === 'manager';

    if (!isOwner && !isAdminOrManager) {
      return res.status(403).json({
        success: false,
        message: 'You do not have permission to delete this car'
      });
    }

    // Check if car can be deleted (not booked)
    if (car.status === 'booked') {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete a booked car'
      });
    }

    // Delete images from Cloudinary
    for (const image of car.images) {
      try {
        await deleteFile(image.publicId, 'image');
      } catch (deleteError) {
        console.error('Failed to delete image:', deleteError);
      }
    }

    // Delete videos from Cloudinary
    for (const video of car.videos) {
      try {
        await deleteFile(video.publicId, 'video');
      } catch (deleteError) {
        console.error('Failed to delete video:', deleteError);
      }
    }

    // Delete the car from database
    await Car.findByIdAndDelete(id);

    res.json({
      success: true,
      message: 'Car deleted successfully'
    });

  } catch (error) {
    console.error('Delete car error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete car',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Advanced car search with multiple criteria
export const searchCars = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 12,
      search,
      make,
      model,
      year,
      minYear,
      maxYear,
      minPrice,
      maxPrice,
      fuelType,
      transmission,
      condition,
      color,
      subCity,
      features,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    // Build advanced filter object
    const filter = { 
      status: 'approved',
      isActive: true
    };

    // Text search across multiple fields
    if (search) {
      const searchRegex = new RegExp(search, 'i');
      filter.$or = [
        { make: searchRegex },
        { model: searchRegex },
        { color: searchRegex },
        { description: searchRegex },
        { features: { $in: [searchRegex] } },
        { 'location.subCity': searchRegex },
        { 'location.specificLocation': searchRegex }
      ];
    }

    // Specific field filters
    if (make) filter.make = new RegExp(make, 'i');
    if (model) filter.model = new RegExp(model, 'i');
    if (color) filter.color = new RegExp(color, 'i');
    if (fuelType) filter.fuelType = fuelType;
    if (transmission) filter.transmission = transmission;
    if (condition) filter.condition = condition;
    if (subCity) filter['location.subCity'] = subCity;

    // Year range filter
    if (year) {
      filter.year = parseInt(year);
    } else {
      if (minYear || maxYear) {
        filter.year = {};
        if (minYear) filter.year.$gte = parseInt(minYear);
        if (maxYear) filter.year.$lte = parseInt(maxYear);
      }
    }

    // Price range filter
    if (minPrice || maxPrice) {
      filter.pricePerDay = {};
      if (minPrice) filter.pricePerDay.$gte = parseFloat(minPrice);
      if (maxPrice) filter.pricePerDay.$lte = parseFloat(maxPrice);
    }

    // Features filter
    if (features) {
      const featureArray = Array.isArray(features) ? features : [features];
      filter.features = { $in: featureArray.map(f => new RegExp(f, 'i')) };
    }

    // Build sort object
    const sort = {};
    sort[sortBy] = sortOrder === 'asc' ? 1 : -1;

    // Calculate pagination
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    // Execute query with aggregation for better performance
    const pipeline = [
      { $match: filter },
      {
        $lookup: {
          from: 'users',
          localField: 'owner',
          foreignField: '_id',
          as: 'owner',
          pipeline: [
            { $project: { firstName: 1, lastName: 1, phone: 1 } }
          ]
        }
      },
      { $unwind: '$owner' },
      { $sort: sort },
      {
        $facet: {
          cars: [
            { $skip: skip },
            { $limit: limitNum }
          ],
          totalCount: [
            { $count: 'count' }
          ]
        }
      }
    ];

    const [result] = await Car.aggregate(pipeline);
    const cars = result.cars;
    const totalCount = result.totalCount[0]?.count || 0;

    // Calculate pagination info
    const totalPages = Math.ceil(totalCount / limitNum);
    const hasNextPage = pageNum < totalPages;
    const hasPrevPage = pageNum > 1;

    res.json({
      success: true,
      data: {
        cars,
        pagination: {
          currentPage: pageNum,
          totalPages,
          totalCount,
          hasNextPage,
          hasPrevPage,
          limit: limitNum
        },
        filters: {
          search,
          make,
          model,
          year,
          minYear,
          maxYear,
          minPrice,
          maxPrice,
          fuelType,
          transmission,
          condition,
          color,
          subCity,
          features
        }
      }
    });

  } catch (error) {
    console.error('Search cars error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to search cars',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Get filter options for the frontend
export const getFilterOptions = async (req, res) => {
  try {
    // Get all unique values for filter dropdowns
    const [
      makes,
      fuelTypes,
      transmissions,
      conditions,
      colors,
      subCities,
      yearRange,
      priceRange
    ] = await Promise.all([
      Car.distinct('make', { status: 'approved', isActive: true }),
      Car.distinct('fuelType', { status: 'approved', isActive: true }),
      Car.distinct('transmission', { status: 'approved', isActive: true }),
      Car.distinct('condition', { status: 'approved', isActive: true }),
      Car.distinct('color', { status: 'approved', isActive: true }),
      Car.distinct('location.subCity', { status: 'approved', isActive: true }),
      Car.aggregate([
        { $match: { status: 'approved', isActive: true } },
        {
          $group: {
            _id: null,
            minYear: { $min: '$year' },
            maxYear: { $max: '$year' }
          }
        }
      ]),
      Car.aggregate([
        { $match: { status: 'approved', isActive: true } },
        {
          $group: {
            _id: null,
            minPrice: { $min: '$pricePerDay' },
            maxPrice: { $max: '$pricePerDay' }
          }
        }
      ])
    ]);

    // Get popular features
    const popularFeatures = await Car.aggregate([
      { $match: { status: 'approved', isActive: true } },
      { $unwind: '$features' },
      {
        $group: {
          _id: '$features',
          count: { $sum: 1 }
        }
      },
      { $sort: { count: -1 } },
      { $limit: 20 },
      { $project: { feature: '$_id', count: 1, _id: 0 } }
    ]);

    res.json({
      success: true,
      data: {
        makes: makes.sort(),
        fuelTypes,
        transmissions,
        conditions,
        colors: colors.sort(),
        subCities: subCities.sort(),
        yearRange: yearRange[0] || { minYear: 2000, maxYear: new Date().getFullYear() },
        priceRange: priceRange[0] || { minPrice: 0, maxPrice: 10000 },
        popularFeatures: popularFeatures.map(f => f.feature)
      }
    });

  } catch (error) {
    console.error('Get filter options error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve filter options',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Get cars by location (specific sub-city)
export const getCarsByLocation = async (req, res) => {
  try {
    const { subCity } = req.params;
    const {
      page = 1,
      limit = 12,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    // Validate sub-city
    const validSubCities = [
      'Addis Ketema', 'Akaky Kaliti', 'Arada', 'Bole', 'Gullele',
      'Kirkos', 'Kolfe Keranio', 'Lideta', 'Nifas Silk-Lafto', 'Yeka'
    ];

    if (!validSubCities.includes(subCity)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid sub-city. Must be a valid Addis Ababa sub-city.'
      });
    }

    // Build filter object
    const filter = {
      'location.subCity': subCity,
      status: 'approved',
      isActive: true
    };

    // Build sort object
    const sort = {};
    sort[sortBy] = sortOrder === 'asc' ? 1 : -1;

    // Calculate pagination
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    // Execute query
    const [cars, totalCount] = await Promise.all([
      Car.find(filter)
        .populate('owner', 'firstName lastName phone')
        .sort(sort)
        .skip(skip)
        .limit(limitNum)
        .lean(),
      Car.countDocuments(filter)
    ]);

    // Calculate pagination info
    const totalPages = Math.ceil(totalCount / limitNum);
    const hasNextPage = pageNum < totalPages;
    const hasPrevPage = pageNum > 1;

    res.json({
      success: true,
      data: {
        cars,
        location: subCity,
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
    console.error('Get cars by location error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve cars by location',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Get similar cars (based on make, model, price range)
export const getSimilarCars = async (req, res) => {
  try {
    const { id } = req.params;
    const { limit = 6 } = req.query;

    // Find the reference car
    const referenceCar = await Car.findById(id);
    if (!referenceCar) {
      return res.status(404).json({
        success: false,
        message: 'Reference car not found'
      });
    }

    // Calculate price range (±20%)
    const priceRange = referenceCar.pricePerDay * 0.2;
    const minPrice = referenceCar.pricePerDay - priceRange;
    const maxPrice = referenceCar.pricePerDay + priceRange;

    // Build similarity filter
    const filter = {
      _id: { $ne: referenceCar._id }, // Exclude the reference car
      status: 'approved',
      isActive: true,
      $or: [
        { make: referenceCar.make }, // Same make
        { 
          pricePerDay: { 
            $gte: minPrice, 
            $lte: maxPrice 
          } 
        }, // Similar price range
        { fuelType: referenceCar.fuelType }, // Same fuel type
        { transmission: referenceCar.transmission } // Same transmission
      ]
    };

    // Find similar cars with scoring
    const similarCars = await Car.aggregate([
      { $match: filter },
      {
        $addFields: {
          similarityScore: {
            $add: [
              { $cond: [{ $eq: ['$make', referenceCar.make] }, 3, 0] },
              { $cond: [{ $eq: ['$model', referenceCar.model] }, 2, 0] },
              { $cond: [{ $eq: ['$fuelType', referenceCar.fuelType] }, 1, 0] },
              { $cond: [{ $eq: ['$transmission', referenceCar.transmission] }, 1, 0] },
              {
                $cond: [
                  {
                    $and: [
                      { $gte: ['$pricePerDay', minPrice] },
                      { $lte: ['$pricePerDay', maxPrice] }
                    ]
                  },
                  1,
                  0
                ]
              }
            ]
          }
        }
      },
      { $sort: { similarityScore: -1, createdAt: -1 } },
      { $limit: parseInt(limit) },
      {
        $lookup: {
          from: 'users',
          localField: 'owner',
          foreignField: '_id',
          as: 'owner',
          pipeline: [
            { $project: { firstName: 1, lastName: 1, phone: 1 } }
          ]
        }
      },
      { $unwind: '$owner' }
    ]);

    res.json({
      success: true,
      data: {
        referenceCar: {
          id: referenceCar._id,
          make: referenceCar.make,
          model: referenceCar.model,
          pricePerDay: referenceCar.pricePerDay
        },
        similarCars
      }
    });

  } catch (error) {
    console.error('Get similar cars error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve similar cars',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Get cars by owner (user's own cars)
export const getMyCars = async (req, res) => {
  try {
    console.log('getMyCars called');
    console.log('User from request:', req.user);
    console.log('User ID:', req.user?._id);
    
    if (!req.user || !req.user._id) {
      return res.status(401).json({
        success: false,
        message: 'User not authenticated'
      });
    }
    
    const {
      page = 1,
      limit = 12,
      status,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    // Build filter object - show all cars owned by user
    const filter = { 
      owner: req.user._id
    };

    if (status) {
      filter.status = status;
    }
    
    console.log('Filter being used:', filter);
    console.log('Looking for cars with owner:', req.user._id.toString());

    // Build sort object
    const sort = {};
    sort[sortBy] = sortOrder === 'asc' ? 1 : -1;

    // Calculate pagination
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    // Execute query
    const [cars, totalCount] = await Promise.all([
      Car.find(filter)
        .populate('approvedBy', 'firstName lastName')
        .sort(sort)
        .skip(skip)
        .limit(limitNum)
        .lean(),
      Car.countDocuments(filter)
    ]);
    
    console.log('Found cars:', cars.length);
    console.log('Cars data:', cars.map(car => ({ _id: car._id, make: car.make, model: car.model, owner: car.owner })));

    // Calculate pagination info
    const totalPages = Math.ceil(totalCount / limitNum);
    const hasNextPage = pageNum < totalPages;
    const hasPrevPage = pageNum > 1;

    res.json({
      success: true,
      data: {
        cars,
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
    console.error('Get my cars error:', error);
    console.error('Error stack:', error.stack);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve your cars',
      error: error.message,
      stack: error.stack
    });
  }
};

// Approve a car listing (admin/manager only)
export const approveCar = async (req, res) => {
  try {
    const { id } = req.params;
    const { comments } = req.body;

    // Find the car
    const car = await Car.findById(id).populate('owner', 'firstName lastName email');
    if (!car) {
      return res.status(404).json({
        success: false,
        message: 'Car not found'
      });
    }

    // Check if car is in pending status
    if (car.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: 'Only pending cars can be approved'
      });
    }

    // Update car status
    car.status = 'approved';
    car.approvedBy = req.user._id;
    car.approvedAt = new Date();
    
    if (comments) {
      car.approvalComments = comments;
    }

    await car.save();

    // Send approval notification email to car owner
    await sendCarApprovalNotification(car, req.user);

    // Process car matching for premium requests
    try {
      const matchingResult = await processCarMatching(car);
      console.log(`Car matching processed: ${matchingResult.matchedRequests} requests matched, ${matchingResult.notifications} notifications sent`);
    } catch (matchingError) {
      console.error('Car matching failed:', matchingError);
      // Don't fail the approval process if matching fails
    }

    // Populate for response
    await car.populate('approvedBy', 'firstName lastName');

    res.json({
      success: true,
      message: 'Car approved successfully',
      data: {
        car
      }
    });

  } catch (error) {
    console.error('Approve car error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to approve car',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Reject a car listing (admin/manager only)
export const rejectCar = async (req, res) => {
  try {
    const { id } = req.params;
    const { reason, comments } = req.body;

    if (!reason) {
      return res.status(400).json({
        success: false,
        message: 'Rejection reason is required'
      });
    }

    // Find the car
    const car = await Car.findById(id).populate('owner', 'firstName lastName email');
    if (!car) {
      return res.status(404).json({
        success: false,
        message: 'Car not found'
      });
    }

    // Check if car is in pending status
    if (car.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: 'Only pending cars can be rejected'
      });
    }

    // Update car status
    car.status = 'rejected';
    car.rejectionReason = reason;
    car.approvedBy = req.user._id;
    car.approvedAt = new Date();
    
    if (comments) {
      car.approvalComments = comments;
    }

    await car.save();

    // Send rejection notification email to car owner
    await sendCarRejectionNotification(car, req.user);

    // Populate for response
    await car.populate('approvedBy', 'firstName lastName');

    res.json({
      success: true,
      message: 'Car rejected successfully',
      data: {
        car
      }
    });

  } catch (error) {
    console.error('Reject car error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to reject car',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Get pending cars for approval (admin/manager only)
export const getPendingCars = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 12,
      sortBy = 'createdAt',
      sortOrder = 'asc' // Oldest first for approval queue
    } = req.query;

    // Build filter object for pending cars
    const filter = { 
      status: 'pending',
      isActive: true
    };

    // Build sort object
    const sort = {};
    sort[sortBy] = sortOrder === 'asc' ? 1 : -1;

    // Calculate pagination
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    // Execute query
    const [cars, totalCount] = await Promise.all([
      Car.find(filter)
        .populate('owner', 'firstName lastName phone email')
        .sort(sort)
        .skip(skip)
        .limit(limitNum)
        .lean(),
      Car.countDocuments(filter)
    ]);

    // Calculate pagination info
    const totalPages = Math.ceil(totalCount / limitNum);
    const hasNextPage = pageNum < totalPages;
    const hasPrevPage = pageNum > 1;

    res.json({
      success: true,
      data: {
        cars,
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
    console.error('Get pending cars error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve pending cars',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Get approval statistics (admin/manager only)
export const getApprovalStats = async (req, res) => {
  try {
    const stats = await Car.aggregate([
      {
        $match: { isActive: true }
      },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    // Format stats
    const formattedStats = {
      pending: 0,
      approved: 0,
      rejected: 0,
      total: 0
    };

    stats.forEach(stat => {
      if (formattedStats.hasOwnProperty(stat._id)) {
        formattedStats[stat._id] = stat.count;
        formattedStats.total += stat.count;
      }
    });

    // Get recent activity
    const recentActivity = await Car.find({
      isActive: true,
      $or: [
        { status: 'approved' },
        { status: 'rejected' }
      ],
      approvedAt: { $exists: true }
    })
    .populate('owner', 'firstName lastName')
    .populate('approvedBy', 'firstName lastName')
    .sort({ approvedAt: -1 })
    .limit(10)
    .lean();

    res.json({
      success: true,
      data: {
        stats: formattedStats,
        recentActivity
      }
    });

  } catch (error) {
    console.error('Get approval stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve approval statistics',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};