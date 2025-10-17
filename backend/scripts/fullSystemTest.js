#!/usr/bin/env node

/**
 * Full System Test Script
 * This script tests all the main functionality:
 * 1. User authentication
 * 2. Car creation (Sell Car)
 * 3. My Listings
 * 4. Car Requests
 */

import fetch from 'node-fetch';
import FormData from 'form-data';
import fs from 'fs';

const BASE_URL = 'http://localhost:5000/api';
let authToken = null;

// Helper function to make API calls
const apiCall = async (endpoint, options = {}) => {
  const url = `${BASE_URL}${endpoint}`;
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers
  };

  if (authToken && !headers.Authorization) {
    headers.Authorization = `Bearer ${authToken}`;
  }

  const response = await fetch(url, {
    ...options,
    headers
  });

  const data = await response.json();
  return { status: response.status, data };
};

const runTests = async () => {
  console.log('🚀 Starting Full System Test...\n');

  try {
    // Test 1: Login
    console.log('1️⃣ Testing Login...');
    const loginResult = await apiCall('/auth/login', {
      method: 'POST',
      body: JSON.stringify({
        email: 'john.doe@example.com',
        password: 'password123'
      })
    });

    console.log(`Status: ${loginResult.status}`);
    if (loginResult.data.success) {
      authToken = loginResult.data.data.accessToken;
      console.log('✅ Login successful');
      console.log(`User: ${loginResult.data.data.user.firstName} ${loginResult.data.data.user.lastName}`);
      console.log(`Role: ${loginResult.data.data.user.role}`);
    } else {
      console.log('❌ Login failed:', loginResult.data.message);
      return;
    }

    // Test 2: My Listings (before creating any cars)
    console.log('\n2️⃣ Testing My Listings (initial)...');
    const initialListingsResult = await apiCall('/cars/my/listings');
    console.log(`Status: ${initialListingsResult.status}`);
    if (initialListingsResult.data.success) {
      console.log(`✅ Found ${initialListingsResult.data.data.cars.length} existing cars`);
    } else {
      console.log('❌ My Listings failed:', initialListingsResult.data.message);
    }

    // Test 3: Create a Car (Sell Car functionality)
    console.log('\n3️⃣ Testing Car Creation (Sell Car)...');
    
    // Create a simple car without images first
    const carData = {
      make: 'Toyota',
      model: 'Corolla',
      year: 2021,
      color: 'Blue',
      mileage: 25000,
      fuelType: 'gasoline',
      transmission: 'automatic',
      condition: 'excellent',
      type: 'used',
      price: 750000,
      negotiable: 'yes',
      description: 'Well maintained Toyota Corolla, perfect for city driving',
      features: JSON.stringify(['Air Conditioning', 'Power Steering', 'ABS', 'Airbags']),
      location: JSON.stringify({
        city: 'Addis Ababa',
        subCity: 'Bole',
        specificLocation: 'Near Edna Mall'
      })
    };

    // For now, let's test without file upload
    const createCarResult = await apiCall('/cars', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(carData)
    });

    console.log(`Status: ${createCarResult.status}`);
    if (createCarResult.data.success) {
      console.log('✅ Car created successfully');
      console.log(`Car ID: ${createCarResult.data.data.car._id}`);
      console.log(`Status: ${createCarResult.data.data.car.status}`);
    } else {
      console.log('❌ Car creation failed:', createCarResult.data.message);
      if (createCarResult.data.errors) {
        console.log('Validation errors:', createCarResult.data.errors);
      }
    }

    // Test 4: My Listings (after creating a car)
    console.log('\n4️⃣ Testing My Listings (after car creation)...');
    const updatedListingsResult = await apiCall('/cars/my/listings');
    console.log(`Status: ${updatedListingsResult.status}`);
    if (updatedListingsResult.data.success) {
      console.log(`✅ Found ${updatedListingsResult.data.data.cars.length} cars`);
      updatedListingsResult.data.data.cars.forEach((car, index) => {
        console.log(`  ${index + 1}. ${car.make} ${car.model} (${car.year}) - ${car.status}`);
      });
    } else {
      console.log('❌ My Listings failed:', updatedListingsResult.data.message);
    }

    // Test 5: Car Requests (get existing)
    console.log('\n5️⃣ Testing Car Requests (get existing)...');
    const existingRequestsResult = await apiCall('/car-requests/my-requests');
    console.log(`Status: ${existingRequestsResult.status}`);
    if (existingRequestsResult.data.success) {
      console.log(`✅ Found ${existingRequestsResult.data.data.carRequests.length} existing requests`);
    } else {
      console.log('❌ Get Car Requests failed:', existingRequestsResult.data.message);
    }

    // Test 6: Create Car Request
    console.log('\n6️⃣ Testing Car Request Creation...');
    const requestData = {
      make: 'BMW',
      model: 'X3',
      yearRange: {
        min: 2018,
        max: 2023
      },
      preferredColors: ['Black', 'White', 'Silver'],
      fuelType: 'gasoline',
      transmission: 'automatic',
      maxBudgetPerDay: 2800,
      preferredLocation: {
        subCity: 'Bole',
        specificLocation: 'Near Bole Airport'
      },
      requiredFeatures: ['Air Conditioning', 'GPS Navigation', 'Leather Seats'],
      rentalPeriod: {
        startDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
        endDate: new Date(Date.now() + 12 * 24 * 60 * 60 * 1000).toISOString()
      },
      additionalRequirements: 'Need a reliable SUV for family vacation',
      priority: 'high'
    };

    const createRequestResult = await apiCall('/car-requests', {
      method: 'POST',
      body: JSON.stringify(requestData)
    });

    console.log(`Status: ${createRequestResult.status}`);
    if (createRequestResult.data.success) {
      console.log('✅ Car request created successfully');
      console.log(`Request ID: ${createRequestResult.data.data.carRequest._id}`);
    } else {
      console.log('❌ Car request creation failed:', createRequestResult.data.message);
      if (createRequestResult.data.errors) {
        console.log('Validation errors:', createRequestResult.data.errors);
      }
    }

    // Test 7: Car Requests (after creating one)
    console.log('\n7️⃣ Testing Car Requests (after creation)...');
    const finalRequestsResult = await apiCall('/car-requests/my-requests');
    console.log(`Status: ${finalRequestsResult.status}`);
    if (finalRequestsResult.data.success) {
      console.log(`✅ Found ${finalRequestsResult.data.data.carRequests.length} total requests`);
      finalRequestsResult.data.data.carRequests.forEach((request, index) => {
        console.log(`  ${index + 1}. ${request.make} ${request.model || '(Any Model)'} - ${request.status}`);
      });
    } else {
      console.log('❌ Get Car Requests failed:', finalRequestsResult.data.message);
    }

    console.log('\n🎉 All tests completed!');
    console.log('\n📋 Summary:');
    console.log('✅ Login: Working');
    console.log(`✅ My Listings: ${updatedListingsResult.data.success ? 'Working' : 'Failed'}`);
    console.log(`✅ Car Creation: ${createCarResult.data.success ? 'Working' : 'Failed'}`);
    console.log(`✅ Car Requests: ${finalRequestsResult.data.success ? 'Working' : 'Failed'}`);

  } catch (error) {
    console.error('❌ Test failed with error:', error.message);
  }
};

// Run the tests
runTests();