import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'
import dotenv from 'dotenv'

// Load environment variables
dotenv.config()

console.log('🔄 Starting quick database initialization...')

async function quickInit() {
  try {
    // Connect to MongoDB
    console.log('📡 Connecting to MongoDB...')
    await mongoose.connect(process.env.MONGODB_URI)
    console.log('✅ Connected successfully!')

    // Define User schema inline
    const userSchema = new mongoose.Schema({
      firstName: String,
      lastName: String,
      email: { type: String, unique: true },
      password: String,
      phone: String,
      role: { type: String, enum: ['admin', 'manager', 'customer'], default: 'customer' },
      isVerified: { type: Boolean, default: false },
      profileImage: String,
      address: {
        street: String,
        subCity: String,
        city: String,
        region: String,
        postalCode: String
      }
    }, { timestamps: true })

    // Define Car schema inline
    const carSchema = new mongoose.Schema({
      brand: String,
      model: String,
      year: Number,
      price: Number,
      mileage: Number,
      type: String,
      transmission: String,
      fuelType: String,
      color: String,
      description: String,
      images: [String],
      location: {
        subCity: String,
        city: String,
        region: String
      },
      status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
      features: [String],
      ownerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
    }, { timestamps: true })

    // Create models
    const User = mongoose.models.User || mongoose.model('User', userSchema)
    const Car = mongoose.models.Car || mongoose.model('Car', carSchema)

    // Clear existing data
    console.log('🧹 Clearing existing data...')
    await User.deleteMany({})
    await Car.deleteMany({})

    // Create users
    console.log('👥 Creating users...')
    
    const users = [
      {
        firstName: 'Admin',
        lastName: 'User',
        email: 'admin@mengedcars.com',
        password: await bcrypt.hash('Admin123!@#', 12),
        phone: '+251911000001',
        role: 'admin',
        isVerified: true,
        address: {
          street: 'Bole Road',
          subCity: 'Bole',
          city: 'Addis Ababa',
          region: 'Addis Ababa',
          postalCode: '1000'
        }
      },
      {
        firstName: 'Manager',
        lastName: 'User',
        email: 'manager@mengedcars.com',
        password: await bcrypt.hash('Manager123!@#', 12),
        phone: '+251911000002',
        role: 'manager',
        isVerified: true,
        address: {
          street: 'Kazanchis',
          subCity: 'Kirkos',
          city: 'Addis Ababa',
          region: 'Addis Ababa',
          postalCode: '1001'
        }
      },
      {
        firstName: 'John',
        lastName: 'Doe',
        email: 'john.doe@example.com',
        password: await bcrypt.hash('Customer123!@#', 12),
        phone: '+251911000003',
        role: 'customer',
        isVerified: true,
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
        password: await bcrypt.hash('Customer123!@#', 12),
        phone: '+251911000004',
        role: 'customer',
        isVerified: true,
        address: {
          street: 'CMC',
          subCity: 'Yeka',
          city: 'Addis Ababa',
          region: 'Addis Ababa',
          postalCode: '1003'
        }
      }
    ]

    const createdUsers = await User.insertMany(users)
    console.log(`✅ Created ${createdUsers.length} users`)

    // Create cars
    console.log('🚗 Creating cars...')
    
    const customerUsers = createdUsers.filter(user => user.role === 'customer')
    
    const cars = [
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
        description: 'Well-maintained Toyota Camry in excellent condition.',
        images: ['https://via.placeholder.com/400x300?text=Toyota+Camry'],
        location: {
          subCity: 'Bole',
          city: 'Addis Ababa',
          region: 'Addis Ababa'
        },
        status: 'approved',
        features: ['Air Conditioning', 'Power Steering', 'ABS', 'Airbags'],
        ownerId: customerUsers[0]._id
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
        description: 'Reliable Honda Civic with low mileage.',
        images: ['https://via.placeholder.com/400x300?text=Honda+Civic'],
        location: {
          subCity: 'Kirkos',
          city: 'Addis Ababa',
          region: 'Addis Ababa'
        },
        status: 'approved',
        features: ['Air Conditioning', 'Power Steering', 'ABS'],
        ownerId: customerUsers[1]._id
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
        description: 'Modern Hyundai Tucson SUV with advanced features.',
        images: ['https://via.placeholder.com/400x300?text=Hyundai+Tucson'],
        location: {
          subCity: 'Yeka',
          city: 'Addis Ababa',
          region: 'Addis Ababa'
        },
        status: 'approved',
        features: ['Air Conditioning', 'Power Steering', 'ABS', 'Bluetooth'],
        ownerId: customerUsers[0]._id
      }
    ]

    const createdCars = await Car.insertMany(cars)
    console.log(`✅ Created ${createdCars.length} cars`)

    console.log('\n🎉 Database initialization completed successfully!')
    console.log('\n🔑 Test Accounts:')
    console.log('   Admin: admin@mengedcars.com / Admin123!@#')
    console.log('   Manager: manager@mengedcars.com / Manager123!@#')
    console.log('   Customer: john.doe@example.com / Customer123!@#')
    console.log('   Customer: jane.smith@example.com / Customer123!@#')

    console.log('\n📊 Created Collections:')
    console.log(`   👥 Users: ${createdUsers.length}`)
    console.log(`   🚗 Cars: ${createdCars.length}`)

  } catch (error) {
    console.error('❌ Initialization failed:', error)
  } finally {
    await mongoose.connection.close()
    console.log('🔌 Database connection closed')
  }
}

quickInit()
  .then(() => {
    console.log('✅ Quick initialization completed!')
    process.exit(0)
  })
  .catch(error => {
    console.error('💥 Quick initialization failed:', error)
    process.exit(1)
  })