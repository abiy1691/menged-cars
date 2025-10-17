#!/usr/bin/env node

/**
 * Simple script to verify commission reporting endpoints are working
 * Run this script to test the commission reporting functionality
 */

import fetch from 'node-fetch';
import jwt from 'jsonwebtoken';

const BASE_URL = 'http://localhost:5000';
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';

// Create a test manager token
const managerToken = jwt.sign(
  { userId: 'test-manager-id', role: 'manager' },
  JWT_SECRET,
  { expiresIn: '1h' }
);

const testEndpoints = async () => {
  console.log('🧪 Testing Commission Reporting Endpoints...\n');

  const endpoints = [
    {
      name: 'Get All Commissions',
      url: `${BASE_URL}/api/commissions`,
      method: 'GET'
    },
    {
      name: 'Get Commission Stats',
      url: `${BASE_URL}/api/commissions/stats`,
      method: 'GET'
    },
    {
      name: 'Get Pending Commissions',
      url: `${BASE_URL}/api/commissions/pending`,
      method: 'GET'
    },
    {
      name: 'Get Commissions with Status Filter',
      url: `${BASE_URL}/api/commissions?status=pending`,
      method: 'GET'
    },
    {
      name: 'Get Commissions with Date Filter',
      url: `${BASE_URL}/api/commissions?startDate=2024-01-01&endDate=2024-12-31`,
      method: 'GET'
    }
  ];

  for (const endpoint of endpoints) {
    try {
      console.log(`📡 Testing: ${endpoint.name}`);
      
      const response = await fetch(endpoint.url, {
        method: endpoint.method,
        headers: {
          'Authorization': `Bearer ${managerToken}`,
          'Content-Type': 'application/json'
        }
      });

      const status = response.status;
      const statusText = response.statusText;
      
      if (response.ok) {
        const data = await response.json();
        console.log(`✅ ${endpoint.name}: ${status} ${statusText}`);
        console.log(`   Response structure: ${JSON.stringify(Object.keys(data), null, 2)}`);
      } else {
        console.log(`❌ ${endpoint.name}: ${status} ${statusText}`);
        const errorText = await response.text();
        console.log(`   Error: ${errorText}`);
      }
      
      console.log('');
    } catch (error) {
      console.log(`💥 ${endpoint.name}: Connection Error`);
      console.log(`   Error: ${error.message}`);
      console.log('');
    }
  }

  console.log('🏁 Commission endpoint testing completed!');
  console.log('\n📋 Summary:');
  console.log('- All endpoints should return 200 OK status');
  console.log('- Each response should have a "success" field');
  console.log('- Data endpoints should return arrays or objects');
  console.log('- Stats endpoint should return breakdown data');
  console.log('\n💡 If you see connection errors, make sure the server is running on port 5000');
};

// Run the tests
testEndpoints().catch(console.error);