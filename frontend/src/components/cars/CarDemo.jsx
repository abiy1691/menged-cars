import { useState } from 'react'
import { CarList, CarDetails } from './index'

// Sample car data for demonstration
const sampleCars = [
  {
    _id: '1',
    brand: 'Toyota',
    model: 'Camry',
    year: 2022,
    type: 'used',
    mileage: 25000,
    price: 850000,
    negotiable: 'yes',
    condition: 'Excellent',
    color: 'White',
    transmission: 'automatic',
    fuelType: 'Gasoline',
    engine: '2.5L 4-Cylinder',
    description: 'Well-maintained Toyota Camry with low mileage. Perfect for city driving and long trips. All maintenance records available.',
    images: [
      'https://images.unsplash.com/photo-1549924231-f129b911e442?w=800',
      'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=800'
    ],
    videos: [],
    status: 'available',
    location: {
      city: 'Addis Ababa',
      subCity: 'Bole',
      woreda: 'Woreda 03'
    },
    owner: {
      firstName: 'John',
      lastName: 'Doe',
      phone: '+251911123456',
      email: 'john.doe@example.com'
    },
    createdAt: new Date().toISOString()
  },
  {
    _id: '2',
    brand: 'Honda',
    model: 'Civic',
    year: 2023,
    type: 'brand new',
    mileage: 0,
    price: 1200000,
    negotiable: 'no',
    condition: 'Brand New',
    color: 'Black',
    transmission: 'manual',
    fuelType: 'Gasoline',
    engine: '1.5L Turbo',
    description: 'Brand new Honda Civic with latest features and technology. Zero mileage, factory warranty included.',
    images: [
      'https://images.unsplash.com/photo-1606664515524-ed2f786a0bd6?w=800',
      'https://images.unsplash.com/photo-1605559424843-9e4c228bf1c2?w=800'
    ],
    videos: [],
    status: 'available',
    location: {
      city: 'Addis Ababa',
      subCity: 'Kirkos',
      woreda: 'Woreda 08'
    },
    owner: {
      firstName: 'Jane',
      lastName: 'Smith',
      phone: '+251922234567',
      email: 'jane.smith@example.com'
    },
    createdAt: new Date(Date.now() - 86400000).toISOString() // 1 day ago
  },
  {
    _id: '3',
    brand: 'BMW',
    model: 'X5',
    year: 2021,
    type: 'used',
    mileage: 45000,
    price: 2500000,
    negotiable: 'yes',
    condition: 'Very Good',
    color: 'Blue',
    transmission: 'automatic',
    fuelType: 'Diesel',
    engine: '3.0L 6-Cylinder Turbo',
    description: 'Luxury BMW X5 with premium features. Well-maintained with service history. Perfect for families.',
    images: [
      'https://images.unsplash.com/photo-1555215695-3004980ad54e?w=800',
      'https://images.unsplash.com/photo-1617788138017-80ad40651399?w=800'
    ],
    videos: [],
    status: 'booked',
    location: {
      city: 'Addis Ababa',
      subCity: 'Yeka',
      woreda: 'Woreda 12'
    },
    owner: {
      firstName: 'Michael',
      lastName: 'Johnson',
      phone: '+251933345678',
      email: 'michael.johnson@example.com'
    },
    createdAt: new Date(Date.now() - 172800000).toISOString() // 2 days ago
  }
]

const CarDemo = () => {
  const [selectedCar, setSelectedCar] = useState(null)
  const [isDetailsOpen, setIsDetailsOpen] = useState(false)

  const handleViewDetails = (car) => {
    setSelectedCar(car)
    setIsDetailsOpen(true)
  }

  const handleCloseDetails = () => {
    setIsDetailsOpen(false)
    setSelectedCar(null)
  }

  const handleBook = (car) => {
    alert(`Booking ${car.brand} ${car.model}...`)
    // In real app, this would open booking modal or redirect to booking page
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Car Display Components Demo</h1>
          <p className="text-gray-600">
            This demo shows the CarCard, CarList, and CarDetails components with sample data.
          </p>
        </div>

        <CarList
          cars={sampleCars}
          loading={false}
          onViewDetails={handleViewDetails}
          onBook={handleBook}
          showFilters={true}
          showSearch={true}
        />

        <CarDetails
          car={selectedCar}
          isOpen={isDetailsOpen}
          onClose={handleCloseDetails}
          onBook={handleBook}
        />
      </div>
    </div>
  )
}

export default CarDemo