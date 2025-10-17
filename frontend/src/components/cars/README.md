# Car Display Components

This directory contains components for displaying cars in the Menged Cars marketplace.

## Components

### CarCard
A card component for displaying individual cars in a grid layout.

**Props:**
- `car` (object, required): Car data object
- `onViewDetails` (function): Callback when "View Details" is clicked
- `onBook` (function): Callback when "Book Now" is clicked
- `className` (string): Additional CSS classes

**Features:**
- Hover animations with framer-motion
- Image loading states and error handling
- Status badges (available, booked, etc.)
- Like/favorite functionality
- Quick action overlay on hover
- Responsive design

### CarList
A container component that displays multiple cars with filtering and view options.

**Props:**
- `cars` (array, required): Array of car objects
- `loading` (boolean): Loading state
- `onViewDetails` (function): Callback for viewing car details
- `onBook` (function): Callback for booking cars
- `onLoadMore` (function): Callback for loading more cars
- `hasMore` (boolean): Whether more cars are available
- `showFilters` (boolean): Show/hide filter controls
- `showSearch` (boolean): Show/hide search functionality
- `className` (string): Additional CSS classes

**Features:**
- Grid/list view toggle
- Search functionality
- Sorting options (price, year, mileage, date)
- Loading states and pagination
- Responsive grid layout
- Animated transitions

### CarListItem
A horizontal list item component for displaying cars in list view.

**Props:**
- `car` (object, required): Car data object
- `onViewDetails` (function): Callback when "View Details" is clicked
- `onBook` (function): Callback when "Book Now" is clicked
- `className` (string): Additional CSS classes

**Features:**
- Horizontal layout with image and details
- Hover animations
- Responsive design
- Action buttons

### CarDetails
A modal component for displaying detailed car information with image gallery.

**Props:**
- `car` (object, required): Car data object
- `isOpen` (boolean, required): Modal open state
- `onClose` (function, required): Callback to close modal
- `onBook` (function): Callback for booking the car

**Features:**
- Full-screen modal with backdrop
- Image/video gallery with navigation
- Thumbnail strip
- Detailed specifications
- Contact information (protected until booking)
- Like/share functionality
- Responsive design
- Keyboard navigation support

## Services

### carService
A service class for car-related API calls and utility functions.

**Methods:**
- `getCars(filters, page, limit)`: Fetch cars with filtering and pagination
- `getCarById(carId)`: Fetch single car by ID
- `searchCars(searchTerm, filters, page, limit)`: Search cars
- `getFeaturedCars(limit)`: Fetch featured cars
- `bookCar(carId, bookingData)`: Book a car
- `formatPrice(price)`: Format price for display
- `formatMileage(mileage)`: Format mileage for display
- `getStatusColor(status)`: Get CSS classes for status badges
- `getTransmissionText(transmission)`: Get display text for transmission
- `getTypeText(type)`: Get display text for car type

## Usage Example

```jsx
import { CarList, CarDetails } from '../components/cars'
import { useState, useEffect } from 'react'
import carService from '../services/carService'

function CarsPage() {
  const [cars, setCars] = useState([])
  const [selectedCar, setSelectedCar] = useState(null)
  const [isDetailsOpen, setIsDetailsOpen] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadCars()
  }, [])

  const loadCars = async () => {
    setLoading(true)
    const result = await carService.getCars()
    if (result.success) {
      setCars(result.cars)
    }
    setLoading(false)
  }

  const handleViewDetails = (car) => {
    setSelectedCar(car)
    setIsDetailsOpen(true)
  }

  const handleCloseDetails = () => {
    setIsDetailsOpen(false)
    setSelectedCar(null)
  }

  const handleBook = async (car) => {
    // Handle booking logic
    console.log('Booking car:', car)
  }

  return (
    <div>
      <CarList
        cars={cars}
        loading={loading}
        onViewDetails={handleViewDetails}
        onBook={handleBook}
      />
      
      <CarDetails
        car={selectedCar}
        isOpen={isDetailsOpen}
        onClose={handleCloseDetails}
        onBook={handleBook}
      />
    </div>
  )
}
```

## Styling

The components use Tailwind CSS with custom colors defined in the theme:
- `primary-green`: #228B22 (Ethiopian flag green)
- `primary-yellow`: #FFD700 (Ethiopian flag yellow)
- `primary-red`: #DC143C (Ethiopian flag red)

## Animations

Components use Framer Motion for smooth animations:
- Card hover effects
- Modal transitions
- List item animations
- Image gallery transitions

## Accessibility

- Keyboard navigation support
- Screen reader friendly
- Focus management
- ARIA labels where appropriate
- Color contrast compliance

## Dependencies

- React 18+
- Framer Motion
- Heroicons React
- Tailwind CSS
- Axios (for API calls)