import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from '../models/User.js';

// Load environment variables
dotenv.config();

const testLogin = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/menged-cars');
    console.log('Connected to MongoDB');

    // Find the test user
    const user = await User.findByEmail('john.doe@example.com');
    if (!user) {
      console.log('❌ User not found');
      return;
    }

    console.log('✅ User found:');
    console.log('- ID:', user._id);
    console.log('- Email:', user.email);
    console.log('- Name:', user.firstName, user.lastName);
    console.log('- Role:', user.role);
    console.log('- Is Verified:', user.isVerified);
    console.log('- Password Hash:', user.passwordHash);

    // Test password comparison
    const testPassword = 'password123';
    console.log('\n🔐 Testing password comparison...');
    console.log('Test password:', testPassword);
    
    const isPasswordValid = await user.comparePassword(testPassword);
    console.log('Password valid:', isPasswordValid);

    if (!isPasswordValid) {
      console.log('\n❌ Password comparison failed. Let\'s update the password...');
      
      // Update the password
      user.passwordHash = testPassword; // This will be hashed by pre-save middleware
      await user.save();
      
      console.log('✅ Password updated. Testing again...');
      
      // Test again
      const updatedUser = await User.findByEmail('john.doe@example.com');
      const isNewPasswordValid = await updatedUser.comparePassword(testPassword);
      console.log('New password valid:', isNewPasswordValid);
    }

  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
  }
};

testLogin();