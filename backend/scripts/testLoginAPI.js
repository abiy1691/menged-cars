import fetch from 'node-fetch';

const testLoginAPI = async () => {
  try {
    console.log('🔐 Testing Login API...');
    
    const response = await fetch('http://localhost:5000/api/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        email: 'john.doe@example.com',
        password: 'password123'
      })
    });

    const data = await response.json();
    
    console.log('Response Status:', response.status);
    console.log('Response Data:', JSON.stringify(data, null, 2));

    if (data.success && data.data.accessToken) {
      console.log('✅ Login successful!');
      const token = data.data.accessToken;
      
      // Test My Listings API
      console.log('\n🚗 Testing My Listings API...');
      const listingsResponse = await fetch('http://localhost:5000/api/cars/my/listings', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      const listingsData = await listingsResponse.json();
      console.log('My Listings Response Status:', listingsResponse.status);
      console.log('My Listings Data:', JSON.stringify(listingsData, null, 2));

      // Test Car Requests API
      console.log('\n📝 Testing Car Requests API...');
      const requestsResponse = await fetch('http://localhost:5000/api/car-requests/my-requests', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      const requestsData = await requestsResponse.json();
      console.log('Car Requests Response Status:', requestsResponse.status);
      console.log('Car Requests Data:', JSON.stringify(requestsData, null, 2));

      // Test Create Car Request API
      console.log('\n📝 Testing Create Car Request API...');
      const createRequestResponse = await fetch('http://localhost:5000/api/car-requests', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          make: 'Mercedes',
          model: 'C-Class',
          yearRange: {
            min: 2019,
            max: 2023
          },
          preferredColors: ['Silver', 'Black'],
          fuelType: 'gasoline',
          transmission: 'automatic',
          maxBudgetPerDay: 2500,
          preferredLocation: {
            subCity: 'Bole',
            specificLocation: 'Near Edna Mall'
          },
          requiredFeatures: ['Air Conditioning', 'Bluetooth'],
          rentalPeriod: {
            startDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(), // 3 days from now
            endDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString() // 10 days from now
          },
          additionalRequirements: 'Need for business meetings',
          priority: 'normal'
        })
      });

      const createRequestData = await createRequestResponse.json();
      console.log('Create Request Response Status:', createRequestResponse.status);
      console.log('Create Request Data:', JSON.stringify(createRequestData, null, 2));

    } else {
      console.log('❌ Login failed');
    }

  } catch (error) {
    console.error('❌ Error testing APIs:', error);
  }
};

testLoginAPI();