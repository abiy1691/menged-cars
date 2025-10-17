# Menged Cars - Car Marketplace

A modern car marketplace platform for Addis Ababa, Ethiopia, featuring secure transactions through admin-approved processes.

## 🚀 Features

- **User Authentication**: JWT-based authentication with role-based access control
- **Car Listings**: Post, browse, and filter cars with advanced search capabilities
- **Booking System**: Secure booking process with manager coordination
- **Admin Dashboard**: Comprehensive admin panel for managing listings and users
- **Premium Requests**: Request specific cars and get notified when available
- **Communication**: Feedback system for customer support
- **File Upload**: Image and video upload with Cloudinary integration
- **Email Notifications**: Automated email notifications for various events

## 🛠 Tech Stack

### Frontend
- **React 18** with Vite
- **Tailwind CSS** with custom theme
- **Framer Motion** for animations
- **React Router** for navigation
- **Axios** for API calls
- **React Hot Toast** for notifications

### Backend
- **Node.js** with Express.js
- **MongoDB Atlas** for database
- **JWT** for authentication
- **Cloudinary** for file storage
- **Nodemailer** for email services
- **Helmet** for security
- **Rate limiting** for API protection

## 📁 Project Structure

```
menged-cars/
├── frontend/                 # React frontend application
│   ├── src/
│   │   ├── components/      # Reusable UI components
│   │   ├── pages/          # Page components
│   │   ├── hooks/          # Custom React hooks
│   │   ├── utils/          # Utility functions
│   │   ├── services/       # API service functions
│   │   └── styles/         # Additional styles
│   ├── public/             # Static assets
│   └── package.json
├── backend/                 # Node.js backend API
│   ├── config/             # Configuration files
│   ├── controllers/        # Route controllers
│   ├── middleware/         # Custom middleware
│   ├── models/            # Database models
│   ├── routes/            # API routes
│   ├── utils/             # Utility functions
│   └── package.json
└── README.md
```

## 🚀 Getting Started

### Prerequisites

- Node.js (v18 or higher)
- MongoDB Atlas account
- Cloudinary account
- Gmail account (for email services)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd menged-cars
   ```

2. **Install backend dependencies**
   ```bash
   cd backend
   npm install
   ```

3. **Install frontend dependencies**
   ```bash
   cd ../frontend
   npm install
   ```

4. **Environment Setup**
   
   **Backend (.env)**
   ```bash
   cd ../backend
   cp .env.example .env
   # Edit .env with your configuration
   ```

   **Frontend (.env)**
   ```bash
   cd ../frontend
   cp .env.example .env
   # Edit .env with your configuration
   ```

5. **Start the development servers**

   **Backend (Terminal 1)**
   ```bash
   cd backend
   npm run dev
   ```

   **Frontend (Terminal 2)**
   ```bash
   cd frontend
   npm run dev
   ```

6. **Access the application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5000
   - API Health Check: http://localhost:5000/api/health

## 🔧 Configuration

### MongoDB Atlas Setup
1. Create a MongoDB Atlas account
2. Create a new cluster
3. Get your connection string
4. Add it to your `.env` file as `MONGODB_URI`

### Cloudinary Setup
1. Create a Cloudinary account
2. Get your cloud name, API key, and API secret
3. Add them to your `.env` file

### Email Setup (Gmail)
1. Enable 2-factor authentication on your Gmail account
2. Generate an app password
3. Add your email and app password to the `.env` file

## 📚 API Documentation

### Health Check
```
GET /api/health
```

### Authentication Endpoints (Coming in next tasks)
```
POST /api/auth/register
POST /api/auth/login
POST /api/auth/logout
POST /api/auth/forgot-password
POST /api/auth/reset-password
```

### Car Endpoints (Coming in next tasks)
```
GET /api/cars
POST /api/cars
GET /api/cars/:id
PUT /api/cars/:id
DELETE /api/cars/:id
```

## 🎨 Design System

The application uses a custom Tailwind CSS theme with Ethiopian flag-inspired colors:

- **Primary Green**: #228B22 (Forest Green)
- **Primary Yellow**: #FFD700 (Gold)
- **Primary Red**: #DC143C (Crimson)
- **Accent Blue**: #2563EB
- **Accent Indigo**: #4F46E5

## 🔒 Security Features

- JWT authentication with refresh tokens
- Rate limiting on API endpoints
- Input validation and sanitization
- CORS configuration
- Helmet for security headers
- Password hashing with bcrypt
- File upload validation

## 🧪 Testing

```bash
# Backend tests
cd backend
npm test

# Frontend tests
cd frontend
npm test
```

## 📦 Deployment

### Backend Deployment
1. Set environment variables on your hosting platform
2. Build and deploy the backend
3. Ensure MongoDB Atlas is accessible

### Frontend Deployment
1. Update API URL in environment variables
2. Build the frontend: `npm run build`
3. Deploy the `dist` folder to your hosting platform

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 📞 Support

For support, email support@mengedcars.com or create an issue in the repository.

---

**Menged Cars** - Your trusted car marketplace in Addis Ababa, Ethiopia 🇪🇹