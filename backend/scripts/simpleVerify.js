import mongoose from 'mongoose'
import dotenv from 'dotenv'

dotenv.config()

async function simpleVerify() {
  try {
    console.log('🔄 Connecting to MongoDB...')
    await mongoose.connect(process.env.MONGODB_URI)
    console.log('✅ Connected successfully!')

    const db = mongoose.connection.db
    
    // Get all collections
    const collections = await db.listCollections().toArray()
    console.log('\n📊 Database Status:')
    console.log(`Database: ${mongoose.connection.name}`)
    console.log(`Host: ${mongoose.connection.host}`)
    console.log(`Collections found: ${collections.length}`)

    if (collections.length > 0) {
      console.log('\n📁 Collections:')
      for (const collection of collections) {
        const count = await db.collection(collection.name).countDocuments()
        console.log(`   ${collection.name}: ${count} documents`)
      }
    } else {
      console.log('\n📝 No collections found - database is empty')
    }

  } catch (error) {
    console.error('❌ Verification failed:', error.message)
  } finally {
    await mongoose.connection.close()
    console.log('\n🔌 Connection closed')
  }
}

simpleVerify()