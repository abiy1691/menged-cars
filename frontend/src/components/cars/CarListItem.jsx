import { useState } from 'react'
import { motion } from 'framer-motion'
import { 
  MapPinIcon, 
  CalendarIcon, 
  CogIcon, 
  FireIcon,
  EyeIcon,
  HeartIcon,
  ChevronRightIcon
} from '@heroicons/react/24/outline'
import { HeartIcon as HeartSolidIcon } from '@heroicons/react/24/solid'
import carService from '../../services/carService'

const CarListItem = ({ car, onViewDetails, onBook, className = '' }) => {
  const [isLiked, setIsLiked] = useState(false)
  const [imageLoaded, setImageLoaded] = useState(false)
  const [imageError, setImageError] = useState(false)

  const handleLikeToggle = (e) => {
    e.stopPropagation()
    setIsLiked(!isLiked)
  }

  const handleViewDetails = (e) => {
    e.stopPropagation()
    onViewDetails?.(car)
  }

  const handleBookNow = (e) => {
    e.stopPropagation()
    onBook?.(car)
  }

  const handleImageLoad = () => {
    setImageLoaded(true)
  }

  const handleImageError = () => {
    setImageError(true)
    setImageLoaded(true)
  }

  const itemVariants = {
    hidden: { opacity: 0, x: -20 },
    visible: { 
      opacity: 1, 
      x: 0,
      transition: { duration: 0.3, ease: 'easeOut' }
    },
    hover: { 
      scale: 1.02,
      transition: { duration: 0.2, ease: 'easeOut' }
    }
  }

  return (
    <motion.div
      variants={itemVariants}
      initial="hidden"
      animate="visible"
      whileHover="hover"
      className={`bg-white rounded-lg shadow-md hover:shadow-lg transition-all duration-300 overflow-hidden cursor-pointer group ${className}`}
      onClick={handleViewDetails}
    >
      <div className="flex">
        {/* Image */}
        <div className="relative w-48 h-32 flex-shrink-0 bg-gray-200">
          {!imageLoaded && !imageError && (
            <div className="absolute inset-0 bg-gray-200 animate-pulse" />
          )}
          
          {imageError ? (
            <div className="absolute inset-0 flex items-center justify-center bg-gray-100">
              <div className="text-center text-gray-400">
                <CogIcon className="h-8 w-8 mx-auto mb-1" />
                <p className="text-xs">No Image</p>
              </div>
            </div>
          ) : (
            <img
              src={car.images?.[0] || '/placeholder-car.jpg'}
              alt={`${car.brand} ${car.model}`}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              onLoad={handleImageLoad}
              onError={handleImageError}
            />
          )}

          {/* Status Badge */}
          <div className="absolute top-2 left-2">
            <span className={`px-2 py-1 rounded-full text-xs font-medium ${carService.getStatusColor(car.status)}`}>
              {car.status === 'available' ? 'Available' : car.status.charAt(0).toUpperCase() + car.status.slice(1)}
            </span>
          </div>

          {/* Like Button */}
          <button
            onClick={handleLikeToggle}
            className="absolute top-2 right-2 p-1.5 rounded-full bg-white/90 hover:bg-white transition-colors duration-200 shadow-md"
          >
            {isLiked ? (
              <HeartSolidIcon className="h-4 w-4 text-red-500" />
            ) : (
              <HeartIcon className="h-4 w-4 text-gray-600 hover:text-red-500" />
            )}
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 p-4 flex flex-col justify-between">
          <div>
            {/* Header */}
            <div className="flex justify-between items-start mb-2">
              <div className="flex-1 min-w-0">
                <h3 className="text-lg font-semibold text-gray-900 truncate">
                  {car.brand} {car.model}
                </h3>
                <div className="flex items-center space-x-4 text-sm text-gray-500">
                  <span>{car.year}</span>
                  <span>•</span>
                  <span>{carService.getTransmissionText(car.transmission)}</span>
                  <span>•</span>
                  <span className={`px-2 py-0.5 rounded text-xs font-medium ${
                    car.type === 'brand new' ? 'bg-blue-100 text-blue-800' : 'bg-gray-100 text-gray-800'
                  }`}>
                    {carService.getTypeText(car.type)}
                  </span>
                </div>
              </div>
              
              <div className="text-right ml-4">
                <p className="text-xl font-bold text-primary-green">
                  {carService.formatPrice(car.price)}
                </p>
                {car.negotiable === 'yes' && (
                  <p className="text-xs text-gray-500">Negotiable</p>
                )}
              </div>
            </div>

            {/* Details Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-3 text-sm text-gray-600">
              <div className="flex items-center space-x-1">
                <FireIcon className="h-4 w-4 flex-shrink-0" />
                <span className="truncate">{car.fuelType}</span>
              </div>
              <div className="flex items-center space-x-1">
                <CogIcon className="h-4 w-4 flex-shrink-0" />
                <span className="truncate">{carService.formatMileage(car.mileage)}</span>
              </div>
              <div className="flex items-center space-x-1">
                <MapPinIcon className="h-4 w-4 flex-shrink-0" />
                <span className="truncate">{car.location?.subCity || 'Addis Ababa'}</span>
              </div>
              <div className="flex items-center space-x-1">
                <CalendarIcon className="h-4 w-4 flex-shrink-0" />
                <span className="truncate">{new Date(car.createdAt).toLocaleDateString()}</span>
              </div>
            </div>

            {/* Additional Info */}
            <div className="flex flex-wrap gap-4 text-sm text-gray-600 mb-3">
              <span>Condition: <span className="font-medium text-gray-900">{car.condition}</span></span>
              <span>Color: <span className="font-medium text-gray-900">{car.color}</span></span>
              <span>Engine: <span className="font-medium text-gray-900">{car.engine}</span></span>
            </div>

            {/* Description */}
            {car.description && (
              <p className="text-sm text-gray-600 line-clamp-2 mb-3">
                {car.description}
              </p>
            )}
          </div>

          {/* Actions */}
          <div className="flex items-center justify-between">
            <div className="flex space-x-3">
              <button
                onClick={handleViewDetails}
                className="flex items-center space-x-1 px-3 py-1.5 text-sm border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors duration-200"
              >
                <EyeIcon className="h-4 w-4" />
                <span>View Details</span>
              </button>
              
              {car.status === 'available' && (
                <button
                  onClick={handleBookNow}
                  className="px-3 py-1.5 text-sm bg-primary-green text-white rounded-lg hover:bg-green-700 transition-colors duration-200"
                >
                  Book Now
                </button>
              )}
            </div>

            <ChevronRightIcon className="h-5 w-5 text-gray-400 group-hover:text-gray-600 transition-colors duration-200" />
          </div>
        </div>
      </div>
    </motion.div>
  )
}

export default CarListItem