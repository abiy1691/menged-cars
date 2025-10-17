const mongoose = require('mongoose')
require('dotenv').config()

// Import models to ensure schemas are registered
require('../models/User')
require('../models/Car')
require('../models/Booking')
require('../models/Commission')
require('../models/Feedback')
require('../models/CarRequest')
require('../models/Notification')

/**
 * Create database indexes for optimal query performance
 */
async function createIndexes() {
  try {
    console.log('Connecting to MongoDB...')
    await mongoose.connect(process.env.MONGODB_URI)
    console.log('Connected to MongoDB')

    const db = mongoose.connection.db

    // User collection indexes
    console.log('Creating User indexes...')
    await db.collection('users').createIndex({ email: 1 }, { unique: true })
    await db.collection('users').createIndex({ role: 1 })
    await db.collection('users').createIndex({ isVerified: 1 })
    await db.collection('users').createIndex({ createdAt: -1 })
    await db.collection('users').createIndex({ phone: 1 })
    
    // Compound index for user queries
    await db.collection('users').createIndex({ role: 1, isVerified: 1 })

    // Car collection indexes
    console.log('Creating Car indexes...')
    await db.collection('cars').createIndex({ status: 1 })
    await db.collection('cars').createIndex({ ownerId: 1 })
    await db.collection('cars').createIndex({ brand: 1 })
    await db.collection('cars').createIndex({ model: 1 })
    await db.collection('cars').createIndex({ year: -1 })
    await db.collection('cars').createIndex({ price: 1 })
    await db.collection('cars').createIndex({ type: 1 })
    await db.collection('cars').createIndex({ transmission: 1 })
    await db.collection('cars').createIndex({ fuelType: 1 })
    await db.collection('cars').createIndex({ 'location.subCity': 1 })
    await db.collection('cars').createIndex({ createdAt: -1 })
    await db.collection('cars').createIndex({ updatedAt: -1 })
    
    // Compound indexes for common car queries
    await db.collection('cars').createIndex({ status: 1, createdAt: -1 })
    await db.collection('cars').createIndex({ status: 1, price: 1 })
    await db.collection('cars').createIndex({ brand: 1, model: 1 })
    await db.collection('cars').createIndex({ type: 1, status: 1 })
    await db.collection('cars').createIndex({ 'location.subCity': 1, status: 1 })
    await db.collection('cars').createIndex({ ownerId: 1, status: 1 })
    
    // Text index for search functionality
    await db.collection('cars').createIndex({
      brand: 'text',
      model: 'text',
      description: 'text',
      color: 'text'
    }, {
      weights: {
        brand: 10,
        model: 8,
        description: 2,
        color: 1
      },
      name: 'car_text_search'
    })

    // Booking collection indexes
    console.log('Creating Booking indexes...')
    await db.collection('bookings').createIndex({ carId: 1 })
    await db.collection('bookings').createIndex({ customerId: 1 })
    await db.collection('bookings').createIndex({ ownerId: 1 })
    await db.collection('bookings').createIndex({ status: 1 })
    await db.collection('bookings').createIndex({ bookingDate: -1 })
    await db.collection('bookings').createIndex({ createdAt: -1 })
    
    // Compound indexes for booking queries
    await db.collection('bookings').createIndex({ customerId: 1, status: 1 })
    await db.collection('bookings').createIndex({ ownerId: 1, status: 1 })
    await db.collection('bookings').createIndex({ carId: 1, status: 1 })
    await db.collection('bookings').createIndex({ status: 1, bookingDate: -1 })

    // Commission collection indexes
    console.log('Creating Commission indexes...')
    await db.collection('commissions').createIndex({ bookingId: 1 }, { unique: true })
    await db.collection('commissions').createIndex({ carId: 1 })
    await db.collection('commissions').createIndex({ sellerId: 1 })
    await db.collection('commissions').createIndex({ buyerId: 1 })
    await db.collection('commissions').createIndex({ status: 1 })
    await db.collection('commissions').createIndex({ createdAt: -1 })
    
    // Compound indexes for commission reporting
    await db.collection('commissions').createIndex({ status: 1, createdAt: -1 })
    await db.collection('commissions').createIndex({ sellerId: 1, status: 1 })

    // Feedback collection indexes
    console.log('Creating Feedback indexes...')
    await db.collection('feedbacks').createIndex({ userId: 1 })
    await db.collection('feedbacks').createIndex({ status: 1 })
    await db.collection('feedbacks').createIndex({ priority: 1 })
    await db.collection('feedbacks').createIndex({ createdAt: -1 })
    
    // Compound indexes for feedback management
    await db.collection('feedbacks').createIndex({ status: 1, priority: -1 })
    await db.collection('feedbacks').createIndex({ userId: 1, status: 1 })

    // CarRequest collection indexes
    console.log('Creating CarRequest indexes...')
    await db.collection('carrequests').createIndex({ userId: 1 })
    await db.collection('carrequests').createIndex({ status: 1 })
    await db.collection('carrequests').createIndex({ brand: 1 })
    await db.collection('carrequests').createIndex({ model: 1 })
    await db.collection('carrequests').createIndex({ createdAt: -1 })
    
    // Compound indexes for car request matching
    await db.collection('carrequests').createIndex({ brand: 1, model: 1 })
    await db.collection('carrequests').createIndex({ status: 1, createdAt: -1 })
    await db.collection('carrequests').createIndex({ userId: 1, status: 1 })

    // Notification collection indexes
    console.log('Creating Notification indexes...')
    await db.collection('notifications').createIndex({ userId: 1 })
    await db.collection('notifications').createIndex({ type: 1 })
    await db.collection('notifications').createIndex({ read: 1 })
    await db.collection('notifications').createIndex({ createdAt: -1 })
    
    // Compound indexes for notification queries
    await db.collection('notifications').createIndex({ userId: 1, read: 1 })
    await db.collection('notifications').createIndex({ userId: 1, createdAt: -1 })
    await db.collection('notifications').createIndex({ type: 1, createdAt: -1 })

    // TTL index for notifications (auto-delete after 90 days)
    await db.collection('notifications').createIndex(
      { createdAt: 1 }, 
      { expireAfterSeconds: 90 * 24 * 60 * 60 } // 90 days
    )

    console.log('All indexes created successfully!')
    
    // List all indexes for verification
    console.log('\nCreated indexes summary:')
    const collections = ['users', 'cars', 'bookings', 'commissions', 'feedbacks', 'carrequests', 'notifications']
    
    for (const collectionName of collections) {
      const indexes = await db.collection(collectionName).listIndexes().toArray()
      console.log(`\n${collectionName} (${indexes.length} indexes):`)
      indexes.forEach(index => {
        console.log(`  - ${index.name}: ${JSON.stringify(index.key)}`)
      })
    }

  } catch (error) {
    console.error('Error creating indexes:', error)
  } finally {
    await mongoose.connection.close()
    console.log('\nDatabase connection closed')
  }
}

// Run the script
if (require.main === module) {
  createIndexes()
}

module.exports = createIndexes