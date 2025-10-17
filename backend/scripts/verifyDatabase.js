import mongoose from 'mongoose'
import dotenv from 'dotenv'

// Load environment variables
dotenv.config()

/**
 * Database verification script
 * Checks if all collections exist and contain expected data
 */

async function verifyDatabase() {
  try {
    console.log('🔄 Connecting to MongoDB Atlas...')
    
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true
    })
    
    console.log('✅ Connected to MongoDB Atlas')
    
    const db = mongoose.connection.db
    
    // Get all collections
    const collections = await db.listCollections().toArray()
    const collectionNames = collections.map(col => col.name)
    
    console.log('\n📊 Database Verification Report')
    console.log('================================')
    
    // Expected collections
    const expectedCollections = [
      'users',
      'cars', 
      'bookings',
      'commissions',
      'feedbacks',
      'carrequests',
      'notifications'
    ]
    
    console.log('\n📁 Collections Status:')
    for (const expectedCol of expectedCollections) {
      const exists = collectionNames.includes(expectedCol)
      const count = exists ? await db.collection(expectedCol).countDocuments() : 0
      
      console.log(`   ${exists ? '✅' : '❌'} ${expectedCol}: ${exists ? `${count} documents` : 'Not found'}`)
    }
    
    // Check indexes
    console.log('\n📊 Index Status:')
    for (const colName of expectedCollections) {
      if (collectionNames.includes(colName)) {
        const indexes = await db.collection(colName).listIndexes().toArray()
        console.log(`   📋 ${colName}: ${indexes.length} indexes`)
      }
    }
    
    // Verify test users
    if (collectionNames.includes('users')) {
      console.log('\n👥 Test Users:')
      const users = await db.collection('users').find({}, { 
        projection: { firstName: 1, lastName: 1, email: 1, role: 1, isVerified: 1 } 
      }).toArray()
      
      for (const user of users) {
        console.log(`   ${user.role === 'admin' ? '👑' : user.role === 'manager' ? '👨‍💼' : '👤'} ${user.firstName} ${user.lastName} (${user.email}) - ${user.role} ${user.isVerified ? '✅' : '❌'}`)
      }
    }
    
    // Verify sample cars
    if (collectionNames.includes('cars')) {
      console.log('\n🚗 Sample Cars:')
      const cars = await db.collection('cars').find({}, {
        projection: { brand: 1, model: 1, year: 1, price: 1, status: 1 }
      }).toArray()
      
      for (const car of cars) {
        const statusIcon = car.status === 'approved' ? '✅' : car.status === 'pending' ? '⏳' : '❌'
        console.log(`   ${statusIcon} ${car.brand} ${car.model} (${car.year}) - $${car.price.toLocaleString()} - ${car.status}`)
      }
    }
    
    // Database statistics
    console.log('\n📈 Database Statistics:')
    const stats = await db.stats()
    console.log(`   📦 Database Size: ${(stats.dataSize / 1024 / 1024).toFixed(2)} MB`)
    console.log(`   📄 Collections: ${stats.collections}`)
    console.log(`   📊 Objects: ${stats.objects}`)
    console.log(`   🗂️  Indexes: ${stats.indexes}`)
    
    // Connection info
    console.log('\n🔗 Connection Info:')
    console.log(`   🌐 Host: ${mongoose.connection.host}`)
    console.log(`   🗄️  Database: ${mongoose.connection.name}`)
    console.log(`   📡 Ready State: ${mongoose.connection.readyState === 1 ? 'Connected' : 'Disconnected'}`)
    
    console.log('\n✅ Database verification completed successfully!')
    
  } catch (error) {
    console.error('❌ Database verification failed:', error.message)
    
    // Common error solutions
    if (error.message.includes('authentication failed')) {
      console.log('\n💡 Solution: Check your MongoDB username and password')
    } else if (error.message.includes('connection')) {
      console.log('\n💡 Solution: Check your network connection and IP whitelist in MongoDB Atlas')
    } else if (error.message.includes('MONGODB_URI')) {
      console.log('\n💡 Solution: Make sure MONGODB_URI is set in your .env file')
    }
    
    throw error
  } finally {
    await mongoose.connection.close()
    console.log('🔌 Database connection closed')
  }
}

// Test specific functionality
async function testDatabaseOperations() {
  try {
    console.log('\n🧪 Testing Database Operations...')
    
    await mongoose.connect(process.env.MONGODB_URI)
    const db = mongoose.connection.db
    
    // Test read operation
    const userCount = await db.collection('users').countDocuments()
    console.log(`   ✅ Read Test: Found ${userCount} users`)
    
    // Test write operation (insert a test document)
    const testDoc = {
      test: true,
      timestamp: new Date(),
      message: 'Database write test'
    }
    
    await db.collection('test').insertOne(testDoc)
    console.log('   ✅ Write Test: Successfully inserted test document')
    
    // Test update operation
    await db.collection('test').updateOne(
      { test: true },
      { $set: { updated: true } }
    )
    console.log('   ✅ Update Test: Successfully updated test document')
    
    // Test delete operation
    await db.collection('test').deleteOne({ test: true })
    console.log('   ✅ Delete Test: Successfully deleted test document')
    
    // Test aggregation
    const carsByBrand = await db.collection('cars').aggregate([
      { $group: { _id: '$brand', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]).toArray()
    
    console.log('   ✅ Aggregation Test: Cars by brand:')
    carsByBrand.forEach(item => {
      console.log(`      ${item._id}: ${item.count} cars`)
    })
    
    console.log('\n✅ All database operations working correctly!')
    
  } catch (error) {
    console.error('❌ Database operations test failed:', error.message)
    throw error
  } finally {
    await mongoose.connection.close()
  }
}

// Run verification
if (process.argv[1] === new URL(import.meta.url).pathname) {
  const runTests = process.argv.includes('--test')
  
  verifyDatabase()
    .then(() => {
      if (runTests) {
        return testDatabaseOperations()
      }
    })
    .then(() => {
      console.log('\n🎉 All verifications completed successfully!')
      process.exit(0)
    })
    .catch((error) => {
      console.error('\n💥 Verification failed:', error.message)
      process.exit(1)
    })
}

export { verifyDatabase, testDatabaseOperations }