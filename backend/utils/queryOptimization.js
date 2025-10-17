const mongoose = require('mongoose')

/**
 * Query optimization utilities for better database performance
 */

/**
 * Pagination helper with optimized queries
 * @param {Object} model - Mongoose model
 * @param {Object} filter - Query filter
 * @param {Object} options - Pagination options
 * @returns {Object} Paginated results
 */
const paginateQuery = async (model, filter = {}, options = {}) => {
  const {
    page = 1,
    limit = 10,
    sort = { createdAt: -1 },
    populate = null,
    select = null,
    lean = true
  } = options

  const skip = (page - 1) * limit

  // Build query
  let query = model.find(filter)

  // Apply select fields to reduce data transfer
  if (select) {
    query = query.select(select)
  }

  // Apply population if needed
  if (populate) {
    if (Array.isArray(populate)) {
      populate.forEach(pop => {
        query = query.populate(pop)
      })
    } else {
      query = query.populate(populate)
    }
  }

  // Apply lean for better performance (returns plain objects)
  if (lean) {
    query = query.lean()
  }

  // Apply sorting, pagination
  query = query.sort(sort).skip(skip).limit(parseInt(limit))

  // Execute query and count in parallel
  const [results, totalCount] = await Promise.all([
    query.exec(),
    model.countDocuments(filter)
  ])

  const totalPages = Math.ceil(totalCount / limit)
  const hasNextPage = page < totalPages
  const hasPrevPage = page > 1

  return {
    data: results,
    pagination: {
      currentPage: parseInt(page),
      totalPages,
      totalCount,
      limit: parseInt(limit),
      hasNextPage,
      hasPrevPage,
      nextPage: hasNextPage ? page + 1 : null,
      prevPage: hasPrevPage ? page - 1 : null
    }
  }
}

/**
 * Optimized car search with filters
 * @param {Object} filters - Search filters
 * @param {Object} options - Query options
 * @returns {Object} Search results
 */
const optimizedCarSearch = async (filters = {}, options = {}) => {
  const Car = mongoose.model('Car')
  
  // Build optimized filter query
  const query = buildCarFilterQuery(filters)
  
  // Optimized select fields for car listings
  const selectFields = options.detailed ? null : 
    'brand model year price type mileage transmission fuelType color images location status createdAt'

  const searchOptions = {
    ...options,
    select: selectFields,
    lean: true,
    populate: options.includeOwner ? {
      path: 'ownerId',
      select: 'firstName lastName phone'
    } : null
  }

  return await paginateQuery(Car, query, searchOptions)
}

/**
 * Build optimized filter query for cars
 * @param {Object} filters - Filter parameters
 * @returns {Object} MongoDB query object
 */
const buildCarFilterQuery = (filters) => {
  const query = { status: 'approved' } // Always filter approved cars

  // Text search
  if (filters.search) {
    query.$text = { $search: filters.search }
  }

  // Brand filter
  if (filters.brand) {
    query.brand = new RegExp(filters.brand, 'i')
  }

  // Model filter
  if (filters.model) {
    query.model = new RegExp(filters.model, 'i')
  }

  // Year range
  if (filters.minYear || filters.maxYear) {
    query.year = {}
    if (filters.minYear) query.year.$gte = parseInt(filters.minYear)
    if (filters.maxYear) query.year.$lte = parseInt(filters.maxYear)
  }

  // Price range
  if (filters.minPrice || filters.maxPrice) {
    query.price = {}
    if (filters.minPrice) query.price.$gte = parseFloat(filters.minPrice)
    if (filters.maxPrice) query.price.$lte = parseFloat(filters.maxPrice)
  }

  // Mileage range
  if (filters.minMileage || filters.maxMileage) {
    query.mileage = {}
    if (filters.minMileage) query.mileage.$gte = parseInt(filters.minMileage)
    if (filters.maxMileage) query.mileage.$lte = parseInt(filters.maxMileage)
  }

  // Categorical filters
  if (filters.type) query.type = filters.type
  if (filters.transmission) query.transmission = filters.transmission
  if (filters.fuelType) query.fuelType = filters.fuelType
  if (filters.color) query.color = new RegExp(filters.color, 'i')

  // Location filter
  if (filters.subCity) {
    query['location.subCity'] = filters.subCity
  }

  return query
}

/**
 * Optimized user bookings query
 * @param {string} userId - User ID
 * @param {Object} options - Query options
 * @returns {Object} User bookings
 */
const getUserBookings = async (userId, options = {}) => {
  const Booking = mongoose.model('Booking')
  
  const filter = { customerId: userId }
  if (options.status) {
    filter.status = options.status
  }

  const queryOptions = {
    ...options,
    populate: [
      {
        path: 'carId',
        select: 'brand model year price images location status'
      },
      {
        path: 'ownerId',
        select: 'firstName lastName phone'
      }
    ],
    sort: { createdAt: -1 }
  }

  return await paginateQuery(Booking, filter, queryOptions)
}

/**
 * Optimized user listings query
 * @param {string} userId - User ID
 * @param {Object} options - Query options
 * @returns {Object} User car listings
 */
const getUserListings = async (userId, options = {}) => {
  const Car = mongoose.model('Car')
  
  const filter = { ownerId: userId }
  if (options.status) {
    filter.status = options.status
  }

  const queryOptions = {
    ...options,
    sort: { createdAt: -1 },
    lean: true
  }

  return await paginateQuery(Car, filter, queryOptions)
}

/**
 * Aggregation pipeline for car statistics
 * @returns {Object} Car statistics
 */
const getCarStatistics = async () => {
  const Car = mongoose.model('Car')
  
  const stats = await Car.aggregate([
    {
      $group: {
        _id: null,
        totalCars: { $sum: 1 },
        approvedCars: {
          $sum: { $cond: [{ $eq: ['$status', 'approved'] }, 1, 0] }
        },
        pendingCars: {
          $sum: { $cond: [{ $eq: ['$status', 'pending'] }, 1, 0] }
        },
        bookedCars: {
          $sum: { $cond: [{ $eq: ['$status', 'booked'] }, 1, 0] }
        },
        averagePrice: { $avg: '$price' },
        minPrice: { $min: '$price' },
        maxPrice: { $max: '$price' }
      }
    }
  ])

  return stats[0] || {}
}

/**
 * Aggregation pipeline for popular car brands
 * @param {number} limit - Number of brands to return
 * @returns {Array} Popular brands
 */
const getPopularBrands = async (limit = 10) => {
  const Car = mongoose.model('Car')
  
  return await Car.aggregate([
    { $match: { status: 'approved' } },
    {
      $group: {
        _id: '$brand',
        count: { $sum: 1 },
        averagePrice: { $avg: '$price' }
      }
    },
    { $sort: { count: -1 } },
    { $limit: limit },
    {
      $project: {
        brand: '$_id',
        count: 1,
        averagePrice: { $round: ['$averagePrice', 2] },
        _id: 0
      }
    }
  ])
}

/**
 * Optimized commission reporting query
 * @param {Object} filters - Date and other filters
 * @returns {Object} Commission report data
 */
const getCommissionReport = async (filters = {}) => {
  const Commission = mongoose.model('Commission')
  
  const matchStage = { status: 'processed' }
  
  // Date range filter
  if (filters.startDate || filters.endDate) {
    matchStage.createdAt = {}
    if (filters.startDate) {
      matchStage.createdAt.$gte = new Date(filters.startDate)
    }
    if (filters.endDate) {
      matchStage.createdAt.$lte = new Date(filters.endDate)
    }
  }

  const pipeline = [
    { $match: matchStage },
    {
      $group: {
        _id: null,
        totalCommissions: { $sum: 1 },
        totalAmount: { $sum: '$amount' },
        averageCommission: { $avg: '$amount' },
        minCommission: { $min: '$amount' },
        maxCommission: { $max: '$amount' }
      }
    }
  ]

  const [summary] = await Commission.aggregate(pipeline)
  
  // Get detailed commission data with pagination
  const detailedQuery = {
    ...filters,
    populate: [
      {
        path: 'carId',
        select: 'brand model year finalPrice'
      },
      {
        path: 'sellerId',
        select: 'firstName lastName'
      },
      {
        path: 'buyerId',
        select: 'firstName lastName'
      }
    ],
    sort: { createdAt: -1 }
  }

  const detailedResults = await paginateQuery(Commission, matchStage, detailedQuery)

  return {
    summary: summary || {
      totalCommissions: 0,
      totalAmount: 0,
      averageCommission: 0,
      minCommission: 0,
      maxCommission: 0
    },
    details: detailedResults
  }
}

/**
 * Database performance monitoring
 */
const monitorQueryPerformance = () => {
  // Enable MongoDB profiling for slow queries
  mongoose.connection.db.admin().command({
    profile: 2,
    slowms: 100 // Log queries slower than 100ms
  })

  console.log('Database query profiling enabled (slowms: 100)')
}

/**
 * Explain query execution plan
 * @param {Object} model - Mongoose model
 * @param {Object} query - Query object
 * @returns {Object} Execution plan
 */
const explainQuery = async (model, query) => {
  const explanation = await model.find(query).explain('executionStats')
  
  console.log('Query Execution Plan:')
  console.log('- Execution Time:', explanation.executionStats.executionTimeMillis, 'ms')
  console.log('- Documents Examined:', explanation.executionStats.totalDocsExamined)
  console.log('- Documents Returned:', explanation.executionStats.totalDocsReturned)
  console.log('- Index Used:', explanation.executionStats.executionStages.indexName || 'No index')
  
  return explanation
}

module.exports = {
  paginateQuery,
  optimizedCarSearch,
  buildCarFilterQuery,
  getUserBookings,
  getUserListings,
  getCarStatistics,
  getPopularBrands,
  getCommissionReport,
  monitorQueryPerformance,
  explainQuery
}