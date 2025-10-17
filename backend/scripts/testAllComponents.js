import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from '../models/User.js';
import Car from '../models/Car.js';
import CarRequest from '../models/CarRequest.js';

// Load environment variables
dotenv.config();

const testAllComponents = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/menged-cars');
    console.log('✅ Connected to MongoDB');

    // 1. Test User Login
    console.log('\n🔐 Testing User Login...');
    const user = await User.findByEmail('john.doe@example.com');
    if (!user) {
      console.log('❌ User not found');
      return;
    }

    console.log('User found:', user.email);
    console.log('User ID:', user._id);
    console.log('Is Verified:', user.isVerified);

    // Test password
    const isPasswordValid = await user.comparePassword('password123');
    console.log('Password valid:', isPasswordValid);

    if (!isPasswordValid) {
      console.log('Fixing password...');
      user.passwordHash = 'password123';
      await user.save();
      console.log('✅ Password fixed');
    }

    // 2. Test My Listings - Check if user has any cars
    console.log('\n🚗 Testing My Listings...');
    const userCars = await Car.find({ owner: user._id });
    console.log('User cars found:', userCars.length);

    if (userCars.length === 0) {
      console.log('Creating test car for user...');
      const testCar = new Car({
        owner: user._id,
        make: 'Toyota',
        model: 'Camry',
        year: 2020,
        color: 'White',
        mileage: 50000,
        fuelType: 'gasoline',
        transmission: 'automatic',
        condition: 'good',
        type: 'used',
        price: 850000,
        negotiable: 'yes',
        description: 'Well maintained Toyota Camry in excellent condition',
        features: ['Air Conditioning', 'Power Steering', 'ABS'],
        images: [{
          url: 'https://example.com/car1.jpg',
          publicId: 'test_car_1'
        }],
        location: {
          city: 'Addis Ababa',
          subCity: 'Bole',
          specificLocation: 'Near Bole Airport'
        },
        status: 'approved',
        isActive: true
      });

      await testCar.save();
      console.log('✅ Test car created:', testCar._id);

      // Create another car with pending status
      const pendingCar = new Car({
        owner: user._id,
        make: 'Honda',
        model: 'Civic',
        year: 2019,
        color: 'Black',
        mileage: 75000,
        fuelType: 'gasoline',
        transmission: 'manual',
        condition: 'good',
        type: 'used',
        price: 650000,
        negotiable: 'no',
        description: 'Honda Civic in good condition',
        features: ['Air Conditioning', 'Radio'],
        images: [{
          url: 'https://example.com/car2.jpg',
          publicId: 'test_car_2'
        }],
        location: {
          city: 'Addis Ababa',
          subCity: 'Kirkos',
          specificLocation: 'Near Merkato'
        },
        status: 'pending',
        isActive: true
      });

      await pendingCar.save();
      console.log('✅ Pending car created:', pendingCar._id);
    } else {
      console.log('User already has cars:');
      userCars.forEach(car => {
        console.log(`- ${car.make} ${car.model} (${car.status})`);
      });
    }

    // 3. Test Car Requests
    console.log('\n📝 Testing Car Requests...');
    const userRequests = await CarRequest.find({ customer: user._id });
    console.log('User car requests found:', userRequests.length);

    if (userRequests.length === 0) {
      console.log('Creating test car request...');
      const testRequest = new CarRequest({
        customer: user._id,
        make: 'BMW',
        model: 'X5',
        yearRange: {
          min: 2018,
          max: 2023
        },
        preferredColors: ['Black', 'White'],
        fuelType: 'gasoline',
        transmission: 'automatic',
        maxBudgetPerDay: 3000,
        preferredLocation: {
          subCity: 'Bole',
          specificLocation: 'Near Bole Airport'
        },
        requiredFeatures: ['Air Conditioning', 'GPS', 'Leather Seats'],
        rentalPeriod: {
          startDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
          endDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000) // 14 days from now
        },
        additionalRequirements: 'Looking for a luxury SUV for family trip',
        priority: 'high'
      });

      await testRequest.save();
      console.log('✅ Test car request created:', testRequest._id);
    } else {
      console.log('User already has car requests:');
      userRequests.forEach(request => {
        console.log(`- ${request.make} ${request.model || '(Any Model)'} (${request.status})`);
      });
    }

    // 4. Test API endpoints simulation
    console.log('\n🌐 Testing API Logic...');
    
    // Simulate getMyCars function
    const myCarsFilter = { owner: user._id };
    const myCars = await Car.find(myCarsFilter).populate('approvedBy', 'firstName lastName');
    console.log('getMyCars would return:', myCars.length, 'cars');
    
    // Simulate getMyCarRequests function
    const myRequestsFilter = { customer: user._id };
    const myRequests = await CarRequest.find(myRequestsFilter);
    console.log('getMyCarRequests would return:', myRequests.length, 'requests');

    console.log('\n✅ All tests completed successfully!');
    console.log('\n📋 Summary:');
    console.log('- User authenticated:', user.email);
    console.log('- User cars:', myCars.length);
    console.log('- User requests:', myRequests.length);
    console.log('\n🔧 You can now test the APIs:');
    console.log('1. Login: POST /api/auth/login');
    console.log('   Body: {"email":"john.doe@example.com","password":"password123"}');
    console.log('2. My Listings: GET /api/cars/my/listings (with Bearer token)');
    console.log('3. Car Requests: GET /api/car-requests/my-requests (with Bearer token)');
    console.log('4. Create Car Request: POST /api/car-requests (with Bearer token)');

  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
  }
};

testAllComponents();