import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'
import dotenv from 'dotenv'

// Load environment variables
dotenv.config()

// Import all models to ensure schemas are registered
import '../models/User.js'
import '../models/Car.js'
import '../models/Booking.js'
import '../models/Commission.js'
import '../models/Feedback.js'
import '../models/CarRequest.js'
import '../models/Notification.js'

/**
 * Database initialization script for MongoDB Atlas
 * Creates collections and inserts dummy data for testing
 */

const User = mongoose.model('User')
const Car = mongoose.model('Car')
const Booking = mongoose.model('Booking')
const Commission = mongoose.model('Commission')
const Feedback = mongoose.model('Feedback')
const CarRequest = mongoose.model('CarRequest')
const Notification = mongoose.model('Notification')

// Dummy data
const dummyUsers = [
  // Admin User
  {
    firstName: 'Admin',
    lastName: 'User',
    email: 'admin@mengedcars.com',
    password: 'Admin123!@#',
    phone: '+251911000001',
    role: 'admin',
    isVerified: true,
    profileImage: 'https://res.cloudinary.com/demo/image/upload/v1234567890/admin-avatar.jpg',
    address: {
      street: 'Bole Road',
      subCity: 'Bole',
      city: 'Addis Ababa',
      region: 'Addis Ababa',
      postalCode: '1000'
    }
  },
  // Manager User
  {
    firstName: 'Manager',
    lastName: 'User',
    email: 'manager@mengedcars.com',
    password: 'Manager123!@#',
    phone: '+251911000002',
    role: 'manager',
    isVerified: true,
    profileImage: 'https://res.cloudinary.com/demo/image/upload/v1234567890/manager-avatar.jpg',
    address: {
      street: 'Kazanchis',
      subCity: 'Kirkos',
      city: 'Addis Ababa',
      region: 'Addis Ababa',
      postalCode: '1001'
    }
  },
  // Customer Users
  {
    firstName: 'John',
    lastName: 'Doe',
    email: 'john.doe@example.com',
    password: 'Customer123!@#',
    phone: '+251911000003',
    role: 'customer',
    isVerified: true,
    profileImage: 'https://res.cloudinary.com/demo/image/upload/v1234567890/customer1-avatar.jpg',
    address: {
      street: 'Megenagna',
      subCity: 'Bole',
      city: 'Addis Ababa',
      region: 'Addis Ababa',
      postalCode: '1002'
    }
  },
  {
    firstName: 'Jane',
    lastName: 'Smith',
    email: 'jane.smith@example.com',
    password: 'Customer123!@#',
    phone: '+251911000004',
    role: 'customer',
    isVerified: true,
    profileImage: 'https://res.cloudinary.com/demo/image/upload/v1234567890/customer2-avatar.jpg',
    address: {
      street: 'CMC',
      subCity: 'Yeka',
      city: 'Addis Ababa',
      region: 'Addis Ababa',
      postalCode: '1003'
    }
  },
  {
    firstName: 'Michael',
    lastName: 'Johnson',
    email: 'michael.johnson@example.com',
    password: 'Customer123!@#',
    phone: '+251911000005',
    role: 'customer',
    isVerified: true,
    profileImage: 'https://res.cloudinary.com/demo/image/upload/v1234567890/customer3-avatar.jpg',
    address: {
      street: 'Piassa',
      subCity: 'Arada',
      city: 'Addis Ababa',
      region: 'Addis Ababa',
      postalCode: '1004'
    }
  },
  {
    firstName: 'Sarah',
    lastName: 'Williams',
    email: 'sarah.williams@example.com',
    password: 'Customer123!@#',
    phone: '+251911000006',
    role: 'customer',
    isVerified: false, // Unverified user for testing
    profileImage: 'https://res.cloudinary.com/demo/image/upload/v1234567890/customer4-avatar.jpg',
    address: {
      street: 'Gerji',
      subCity: 'Bole',
      city: 'Addis Ababa',
      region: 'Addis Ababa',
      postalCode: '1005'
    }
  }
]

const dummyCars = [
  {
    brand: 'Toyota',
    model: 'Camry',
    year: 2020,
    price: 850000,
    mileage: 45000,
    type: 'sedan',
    transmission: 'automatic',
    fuelType: 'gasoline',
    color: 'White',
    description: 'Well-maintained Toyota Camry in excellent condition. Perfect for city driving and long trips.',
    images: [
      'https://res.cloudinary.com/demo/image/upload/v1234567890/toyota-camry-1.jpg',
      'https://res.cloudinary.com/demo/image/upload/v1234567890/toyota-camry-2.jpg',
      'https://res.cloudinary.com/demo/image/upload/v1234567890/toyota-camry-3.jpg'
    ],
    location: {
      subCity: 'Bole',
      city: 'Addis Ababa',
      region: 'Addis Ababa'
    },
    status: 'approved',
    features: ['Air Conditioning', 'Power Steering', 'ABS', 'Airbags', 'Bluetooth']
  },
  {
    brand: 'Honda',
    model: 'Civic',
    year: 2019,
    price: 720000,
    mileage: 38000,
    type: 'sedan',
    transmission: 'manual',
    fuelType: 'gasoline',
    color: 'Blue',
    description: 'Reliable Honda Civic with low mileage. Great fuel efficiency and sporty design.',
    images: [
      'https://res.cloudinary.com/demo/image/upload/v1234567890/honda-civic-1.jpg',
      'https://res.cloudinary.com/demo/image/upload/v1234567890/honda-civic-2.jpg'
    ],
    location: {
      subCity: 'Kirkos',
      city: 'Addis Ababa',
      region: 'Addis Ababa'
    },
    status: 'approved',
    features: ['Air Conditioning', 'Power Steering', 'ABS', 'Sunroof']
  },
  {
    brand: 'Hyundai',
    model: 'Tucson',
    year: 2021,
    price: 1200000,
    mileage: 25000,
    type: 'suv',
    transmission: 'automatic',
    fuelType: 'gasoline',
    color: 'Black',
    description: 'Modern Hyundai Tucson SUV with advanced features. Perfect for families.',
    images: [
      'https://res.cloudinary.com/demo/image/upload/v1234567890/hyundai-tucson-1.jpg',
      'https://res.cloudinary.com/demo/image/upload/v1234567890/hyundai-tucson-2.jpg',
      'https://res.cloudinary.com/demo/image/upload/v1234567890/hyundai-tucson-3.jpg',
      'https://res.cloudinary.com/demo/image/upload/v1234567890/hyundai-tucson-4.jpg'
    ],
    location: {
      subCity: 'Yeka',
      city: 'Addis Ababa',
      region: 'Addis Ababa'
    },
    status: 'approved',
    features: ['Air Conditioning', 'Power Steering', 'ABS', 'Airbags', 'Bluetooth', 'Backup Camera', 'Leather Seats']
  },
  {
    brand: 'Nissan',
    model: 'Altima',
    year: 2018,
    price: 650000,
    mileage: 55000,
    type: 'sedan',
    transmission: 'automatic',
    fuelType: 'gasoline',
    color: 'Silver',
    description: 'Comfortable Nissan Altima with good maintenance history.',
    images: [
      'https://res.cloudinary.com/demo/image/upload/v1234567890/nissan-altima-1.jpg',
      'https://res.cloudinary.com/demo/image/upload/v1234567890/nissan-altima-2.jpg'
    ],
    location: {
      subCity: 'Arada',
      city: 'Addis Ababa',
      region: 'Addis Ababa'
    },
    status: 'pending', // Pending approval for testing
    features: ['Air Conditioning', 'Power Steering', 'ABS', 'Airbags']
  },
  {
    brand: 'Volkswagen',
    model: 'Golf',
    year: 2020,
    price: 780000,
    mileage: 32000,
    type: 'hatchback',
    transmission: 'manual',
    fuelType: 'gasoline',
    color: 'Red',
    description: 'Sporty Volkswagen Golf with excellent handling and performance.',
    images: [
      'https://res.cloudinary.com/demo/image/upload/v1234567890/vw-golf-1.jpg',
      'https://res.cloudinary.com/demo/image/upload/v1234567890/vw-golf-2.jpg',
      'https://res.cloudinary.com/demo/image/upload/v1234567890/vw-golf-3.jpg'
    ],
    location: {
      subCity: 'Bole',
      city: 'Addis Ababa',
      region: 'Addis Ababa'
    },
    status: 'approved',
    features: ['Air Conditioning', 'Power Steering', 'ABS', 'Airbags', 'Bluetooth', 'Alloy Wheels']
  }
]

const dummyCarRequests = [
  {
    brand: 'BMW',
    model: 'X5',
    yearRange: { min: 2018, max: 2022 },
    priceRange: { min: 1500000, max: 2500000 },
    preferredTransmission: 'automatic',
    preferredFuelType: 'gasoline',
    preferredColors: ['Black', 'White', 'Silver'],
    description: 'Looking for a BMW X5 in good condition for family use.',
    location: {
      subCity: 'Bole',
      city: 'Addis Ababa',
      region: 'Addis Ababa'
    },
    status: 'active'
  },
  {
    brand: 'Mercedes-Benz',
    model: 'C-Class',
    yearRange: { min: 2019, max: 2023 },
    priceRange: { min: 1200000, max: 2000000 },
    preferredTransmission: 'automatic',
    preferredFuelType: 'gasoline',
    preferredColors: ['Black', 'White'],
    description: 'Interested in purchasing a Mercedes-Benz C-Class sedan.',
    location: {
      subCity: 'Kirkos',
      city: 'Addis Ababa',
      region: 'Addis Ababa'
    },
    status: 'active'
  }
]

const dummyFeedback = [
  {
    type: 'bug',
    subject: 'Image upload issue',
    message: 'Having trouble uploading car images. The upload seems to fail after selecting files.',
    priority: 'medium',
    status: 'open'
  },
  {
    type: 'feature',
    subject: 'Mobile app request',
    message: 'Would love to have a mobile app for easier access to the platform.',
    priority: 'low',
    status: 'open'
  },
  {
    type: 'complaint',
    subject: 'Slow response time',
    message: 'The website seems to load slowly during peak hours.',
    priority: 'high',
    status: 'in_progress'
  }
]

/**
 * Initialize database with collections and dummy data
 */
async function initializeDatabase() {
  try {
    console.log('🔄 Connecting to MongoDB Atlas...')
    
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true
    })
    
    console.log('✅ Connected to MongoDB Atlas')
    
    // Clear existing data (optional - comment out if you want to keep existing data)
    console.log('🧹 Clearing existing data...')
    await User.deleteMany({})
    await Car.deleteMany({})
    await Booking.deleteMany({})
    await Commission.deleteMany({})
    await Feedback.deleteMany({})
    await CarRequest.deleteMany({})
    await Notification.deleteMany({})
    
    console.log('✅ Existing data cleared')
    
    // Create Users
    console.log('👥 Creating users...')
    const createdUsers = []
    
    for (const userData of dummyUsers) {
      const hashedPassword = await bcrypt.hash(userData.password, 12)
      const user = new User({
        ...userData,
        password: hashedPassword
      })
      
      const savedUser = await user.save()
      createdUsers.push(savedUser)
      console.log(`   ✓ Created ${userData.role}: ${userData.email}`)
    }
    
    // Create Cars (assign to customer users)
    console.log('🚗 Creating cars...')
    const customerUsers = createdUsers.filter(user => user.role === 'customer')
    const createdCars = []
    
    for (let i = 0; i < dummyCars.length; i++) {
      const carData = dummyCars[i]
      const owner = customerUsers[i % customerUsers.length] // Rotate through customers
      
      const car = new Car({
        ...carData,
        ownerId: owner._id
      })
      
      const savedCar = await car.save()
      createdCars.push(savedCar)
      console.log(`   ✓ Created car: ${carData.brand} ${carData.model} (Owner: ${owner.firstName})`)
    }
    
    // Create Car Requests
    console.log('📋 Creating car requests...')
    for (let i = 0; i < dummyCarRequests.length; i++) {
      const requestData = dummyCarRequests[i]
      const requester = customerUsers[i % customerUsers.length]
      
      const carRequest = new CarRequest({
        ...requestData,
        userId: requester._id
      })
      
      await carRequest.save()
      console.log(`   ✓ Created car request: ${requestData.brand} ${requestData.model} (Requester: ${requester.firstName})`)
    }
    
    // Create Sample Bookings
    console.log('📅 Creating sample bookings...')
    const approvedCars = createdCars.filter(car => car.status === 'approved')
    
    if (approvedCars.length > 0 && customerUsers.length > 1) {
      // Create a booking for the first approved car
      const car = approvedCars[0]
      const customer = customerUsers.find(user => user._id.toString() !== car.ownerId.toString())
      const owner = customerUsers.find(user => user._id.toString() === car.ownerId.toString())
      
      if (customer && owner) {
        const booking = new Booking({
          carId: car._id,
          customerId: customer._id,
          ownerId: owner._id,
          bookingDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
          message: 'Interested in purchasing this vehicle. Please contact me to arrange a viewing.',
          status: 'pending'
        })
        
        await booking.save()
        console.log(`   ✓ Created booking: ${customer.firstName} -> ${car.brand} ${car.model}`)
      }
    }
    
    // Create Feedback
    console.log('💬 Creating feedback...')
    for (let i = 0; i < dummyFeedback.length; i++) {
      const feedbackData = dummyFeedback[i]
      const user = customerUsers[i % customerUsers.length]
      
      const feedback = new Feedback({
        ...feedbackData,
        userId: user._id
      })
      
      await feedback.save()
      console.log(`   ✓ Created feedback: ${feedbackData.subject} (User: ${user.firstName})`)
    }
    
    // Create Sample Notifications
    console.log('🔔 Creating notifications...')
    for (const user of createdUsers) {
      let notificationMessage = ''
      
      switch (user.role) {
        case 'admin':
          notificationMessage = 'Welcome to Menged Cars Admin Panel. You have full system access.'
          break
        case 'manager':
          notificationMessage = 'Welcome to Menged Cars Management System. You can manage cars and users.'
          break
        case 'customer':
          notificationMessage = 'Welcome to Menged Cars! Start browsing our amazing car collection.'
          break
      }
      
      const notification = new Notification({
        userId: user._id,
        type: 'system',
        title: 'Welcome to Menged Cars',
        message: notificationMessage,
        read: false
      })
      
      await notification.save()
      console.log(`   ✓ Created welcome notification for: ${user.firstName}`)
    }
    
    // Create database indexes
    console.log('📊 Creating database indexes...')
    await createIndexes()
    
    // Display summary
    console.log('\n🎉 Database initialization completed successfully!')
    console.log('📊 Summary:')
    console.log(`   👥 Users: ${createdUsers.length}`)
    console.log(`   🚗 Cars: ${createdCars.length}`)
    console.log(`   📋 Car Requests: ${dummyCarRequests.length}`)
    console.log(`   📅 Bookings: 1`)
    console.log(`   💬 Feedback: ${dummyFeedback.length}`)
    console.log(`   🔔 Notifications: ${createdUsers.length}`)
    
    console.log('\n🔑 Test Accounts:')
    console.log('   Admin: admin@mengedcars.com / Admin123!@#')
    console.log('   Manager: manager@mengedcars.com / Manager123!@#')
    console.log('   Customer: john.doe@example.com / Customer123!@#')
    console.log('   Customer: jane.smith@example.com / Customer123!@#')
    
  } catch (error) {
    console.error('❌ Database initialization failed:', error)
    throw error
  } finally {
    await mongoose.connection.close()
    console.log('🔌 Database connection closed')
  }
}

/**
 * Create database indexes for optimal performance
 */
async function createIndexes() {
  const db = mongoose.connection.db
  
  // User indexes
  await db.collection('users').createIndex({ email: 1 }, { unique: true })
  await db.collection('users').createIndex({ role: 1 })
  await db.collection('users').createIndex({ isVerified: 1 })
  
  // Car indexes
  await db.collection('cars').createIndex({ status: 1 })
  await db.collection('cars').createIndex({ ownerId: 1 })
  await db.collection('cars').createIndex({ brand: 1 })
  await db.collection('cars').createIndex({ model: 1 })
  await db.collection('cars').createIndex({ price: 1 })
  await db.collection('cars').createIndex({ year: -1 })
  await db.collection('cars').createIndex({ 'location.subCity': 1 })
  await db.collection('cars').createIndex({ status: 1, createdAt: -1 })
  
  // Text search index for cars
  await db.collection('cars').createIndex({
    brand: 'text',
    model: 'text',
    description: 'text',
    color: 'text'
  })
  
  // Booking indexes
  await db.collection('bookings').createIndex({ carId: 1 })
  await db.collection('bookings').createIndex({ customerId: 1 })
  await db.collection('bookings').createIndex({ ownerId: 1 })
  await db.collection('bookings').createIndex({ status: 1 })
  
  // Notification indexes
  await db.collection('notifications').createIndex({ userId: 1 })
  await db.collection('notifications').createIndex({ read: 1 })
  await db.collection('notifications').createIndex({ createdAt: -1 })
  
  console.log('   ✓ Database indexes created')
}

// Run the initialization if this script is executed directly
if (process.argv[1] === new URL(import.meta.url).pathname) {
  initializeDatabase()
    .then(() => {
      console.log('✅ Database initialization script completed')
      process.exit(0)
    })
    .catch((error) => {
      console.error('❌ Database initialization script failed:', error)
      process.exit(1)
    })
}

export default initializeDatabase