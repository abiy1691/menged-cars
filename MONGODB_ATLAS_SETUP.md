# MongoDB Atlas Setup Guide for Menged Cars

This guide will walk you through setting up MongoDB Atlas and initializing your database with collections and dummy data.

## Step 1: Create MongoDB Atlas Account

1. **Go to MongoDB Atlas**: Visit [https://www.mongodb.com/atlas](https://www.mongodb.com/atlas)
2. **Sign Up**: Create a free account or sign in if you already have one
3. **Create Organization**: Create a new organization (e.g., "Menged Cars")

## Step 2: Create a New Cluster

1. **Create Cluster**: Click "Create" button
2. **Choose Plan**: Select "M0 Sandbox" (Free tier) for development/testing
3. **Cloud Provider**: Choose your preferred provider (AWS, Google Cloud, or Azure)
4. **Region**: Select a region closest to your users (e.g., Europe for Ethiopia)
5. **Cluster Name**: Name it "menged-cars-cluster"
6. **Create Cluster**: Click "Create Cluster" (takes 1-3 minutes)

## Step 3: Configure Database Access

### Create Database User
1. **Go to Database Access**: In the left sidebar, click "Database Access"
2. **Add New Database User**: Click "Add New Database User"
3. **Authentication Method**: Choose "Password"
4. **Username**: `menged-cars-admin`
5. **Password**: Generate a secure password (save it!)
6. **Database User Privileges**: Select "Read and write to any database"
7. **Add User**: Click "Add User"

### Configure Network Access
1. **Go to Network Access**: In the left sidebar, click "Network Access"
2. **Add IP Address**: Click "Add IP Address"
3. **Access List Entry**: 
   - For development: Click "Allow Access from Anywhere" (0.0.0.0/0)
   - For production: Add your specific IP addresses
4. **Confirm**: Click "Confirm"

## Step 4: Get Connection String

1. **Go to Clusters**: Click "Clusters" in the left sidebar
2. **Connect**: Click "Connect" button on your cluster
3. **Connect Your Application**: Choose "Connect your application"
4. **Driver**: Select "Node.js" and version "4.1 or later"
5. **Copy Connection String**: Copy the connection string
   ```
   mongodb+srv://menged-cars-admin:<password>@menged-cars-cluster.xxxxx.mongodb.net/?retryWrites=true&w=majority
   ```
6. **Replace Password**: Replace `<password>` with your actual password

## Step 5: Configure Environment Variables

1. **Update Backend Environment**: Edit `backend/.env` file:
   ```env
   # Replace with your actual MongoDB Atlas connection string
   MONGODB_URI=mongodb+srv://menged-cars-admin:YOUR_PASSWORD@menged-cars-cluster.xxxxx.mongodb.net/menged-cars?retryWrites=true&w=majority
   
   # Other required variables
   JWT_SECRET=your-super-secure-jwt-secret-key-min-32-chars
   JWT_REFRESH_SECRET=your-super-secure-refresh-secret-key-min-32-chars
   
   # Email configuration (for testing, you can use temporary values)
   EMAIL_HOST=smtp.gmail.com
   EMAIL_USER=your-email@gmail.com
   EMAIL_PASS=your-app-password
   EMAIL_FROM=noreply@mengedcars.com
   
   # Cloudinary (for image uploads - you can get free account)
   CLOUDINARY_CLOUD_NAME=your-cloud-name
   CLOUDINARY_API_KEY=your-api-key
   CLOUDINARY_API_SECRET=your-api-secret
   ```

## Step 6: Initialize Database with Collections and Dummy Data

### Option A: Using the Initialization Script (Recommended)

1. **Navigate to Backend Directory**:
   ```bash
   cd backend
   ```

2. **Install Dependencies** (if not already done):
   ```bash
   npm install
   ```

3. **Run Database Initialization Script**:
   ```bash
   node scripts/initializeDatabase.js
   ```

   This script will:
   - Connect to your MongoDB Atlas cluster
   - Create all necessary collections
   - Insert dummy data for testing
   - Create database indexes for optimal performance

### Option B: Manual Setup via MongoDB Compass

1. **Download MongoDB Compass**: [https://www.mongodb.com/products/compass](https://www.mongodb.com/products/compass)
2. **Connect**: Use your connection string to connect
3. **Create Database**: Create database named `menged-cars`
4. **Create Collections**: Manually create these collections:
   - `users`
   - `cars`
   - `bookings`
   - `commissions`
   - `feedbacks`
   - `carrequests`
   - `notifications`

## Step 7: Verify Database Setup

After running the initialization script, you should see:

### Collections Created:
- ✅ `users` - User accounts (admin, manager, customers)
- ✅ `cars` - Car listings
- ✅ `bookings` - Car booking requests
- ✅ `commissions` - Commission tracking
- ✅ `feedbacks` - User feedback
- ✅ `carrequests` - Car purchase requests
- ✅ `notifications` - System notifications

### Test Accounts Created:
- **Admin**: `admin@mengedcars.com` / `Admin123!@#`
- **Manager**: `manager@mengedcars.com` / `Manager123!@#`
- **Customer 1**: `john.doe@example.com` / `Customer123!@#`
- **Customer 2**: `jane.smith@example.com` / `Customer123!@#`
- **Customer 3**: `michael.johnson@example.com` / `Customer123!@#`
- **Customer 4**: `sarah.williams@example.com` / `Customer123!@#`

### Sample Data:
- 6 users (1 admin, 1 manager, 4 customers)
- 5 cars (4 approved, 1 pending)
- 2 car requests
- 1 sample booking
- 3 feedback entries
- Welcome notifications for all users

## Step 8: Test the Setup

1. **Start Backend Server**:
   ```bash
   cd backend
   npm run dev
   ```

2. **Test API Endpoints**:
   ```bash
   # Health check
   curl http://localhost:5000/api/health
   
   # Get cars
   curl http://localhost:5000/api/cars
   
   # Login as admin
   curl -X POST http://localhost:5000/api/auth/login \
     -H "Content-Type: application/json" \
     -d '{"email":"admin@mengedcars.com","password":"Admin123!@#"}'
   ```

3. **Check MongoDB Atlas Dashboard**:
   - Go to your cluster in MongoDB Atlas
   - Click "Browse Collections"
   - Verify all collections and data are present

## Step 9: Start Frontend (Optional)

1. **Navigate to Frontend**:
   ```bash
   cd frontend
   ```

2. **Install Dependencies**:
   ```bash
   npm install
   ```

3. **Start Development Server**:
   ```bash
   npm run dev
   ```

4. **Test Login**:
   - Open http://localhost:3000
   - Try logging in with test accounts

## Troubleshooting

### Common Issues:

1. **Connection Timeout**:
   - Check your IP is whitelisted in Network Access
   - Verify connection string is correct
   - Ensure password doesn't contain special characters that need encoding

2. **Authentication Failed**:
   - Double-check username and password
   - Ensure user has proper permissions

3. **Script Fails**:
   - Check environment variables are set correctly
   - Ensure MongoDB URI includes database name
   - Verify all dependencies are installed

### Connection String Format:
```
mongodb+srv://username:password@cluster.mongodb.net/database-name?retryWrites=true&w=majority
```

### Environment Variables Check:
```bash
# In backend directory, create a test script
node -e "
require('dotenv').config();
console.log('MONGODB_URI:', process.env.MONGODB_URI ? 'Set' : 'Not Set');
console.log('JWT_SECRET:', process.env.JWT_SECRET ? 'Set' : 'Not Set');
"
```

## Security Notes for Production

1. **IP Whitelist**: Remove "0.0.0.0/0" and add specific IP addresses
2. **Strong Passwords**: Use complex passwords for database users
3. **Environment Variables**: Never commit `.env` files to version control
4. **SSL/TLS**: Always use SSL connections (included in Atlas by default)
5. **Monitoring**: Enable MongoDB Atlas monitoring and alerts

## Next Steps

After successful setup:
1. Customize dummy data as needed
2. Set up Cloudinary for image uploads
3. Configure email service for notifications
4. Set up monitoring and logging
5. Deploy to production environment

---

**Need Help?**
- MongoDB Atlas Documentation: [https://docs.atlas.mongodb.com/](https://docs.atlas.mongodb.com/)
- MongoDB Node.js Driver: [https://docs.mongodb.com/drivers/node/](https://docs.mongodb.com/drivers/node/)
- Mongoose Documentation: [https://mongoosejs.com/docs/](https://mongoosejs.com/docs/)