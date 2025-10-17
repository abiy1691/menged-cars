import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { 
  MapPinIcon, 
  CalendarIcon, 
  CogIcon, 
  FireIcon,
  EyeIcon,
  HeartIcon
} from '@heroicons/react/24/outline'
import { HeartIcon as HeartSolidIcon } from '@heroicons/react/24/solid'
import carService from '../../services/carService'

const CarCard = ({ car, onViewDetails, onBook, className = '' }) => {
  const navigate = useNavigate()
  const [isLiked, setIsLiked] = useState(false)
  const [imageLoaded, setImageLoaded] = useState(false)
  const [imageError, setImageError] = useState(false)

  const handleLikeToggle = (e) => {
    e.stopPropagation()
    setIsLiked(!isLiked)
  }

  const handleViewDetails = (e) => {
    e.stopPropagation()
    if (onViewDetails) {
      onViewDetails(car)
    } else {
      // Navigate to car details page
      navigate(`/cars/${car._id || car.id}`)
    }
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

  const cardVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: { duration: 0.3, ease: 'easeOut' }
    },
    hover: { 
      y: -8,
      transition: { duration: 0.2, ease: 'easeOut' }
    }
  }

  const imageVariants = {
    hidden: { scale: 1 },
    hover: { 
      scale: 1.05,
      transition: { duration: 0.3, ease: 'easeOut' }
    }
  }

  return (
    <motion.div
      variants={cardVariants}
      initial="hidden"
      animate="visible"
      whileHover="hover"
      className={`bg-white rounded-xl shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden h-full flex flex-col ${className}`}
    >
      {/* Image Container */}
      <div className="relative h-40 overflow-hidden bg-gray-200">
        {!imageLoaded && !imageError && (
          <div className="absolute inset-0 bg-gray-200 animate-pulse" />
        )}
        
        {imageError ? (
          <div className="absolute inset-0 flex items-center justify-center bg-gray-100">
            <div className="text-center text-gray-400">
              <CogIcon className="h-12 w-12 mx-auto mb-2" />
              <p className="text-sm">No Image</p>
            </div>
          </div>
        ) : (
          <motion.img
            variants={imageVariants}
            src={
              car?.image || 
              car?.images?.[0]?.url || 
              car?.images?.[0] || 
              `https://via.placeholder.com/400x300/0066cc/ffffff?text=${encodeURIComponent((car?.make || car?.brand || 'Car') + '+' + (car?.model || 'Model'))}`
            }
            alt={`${car?.make || car?.brand || 'Car'} ${car?.model || ''}`}
            className="w-full h-full object-cover"
            onLoad={handleImageLoad}
            onError={handleImageError}
          />
        )}

        {/* New/Used Badge */}
        <div className="absolute top-3 left-3">
          <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide ${
            car?.type === 'brand new' || car?.type === 'new' 
              ? 'bg-blue-600 text-white' 
              : 'bg-gray-600 text-white'
          }`}>
            {car?.type === 'brand new' || car?.type === 'new' ? 'NEW' : 'USED'}
          </span>
        </div>

        {/* Like Button */}
        <button
          onClick={handleLikeToggle}
          className="absolute top-3 right-3 p-2 rounded-full bg-white/90 hover:bg-white transition-colors duration-200 shadow-md"
        >
          {isLiked ? (
            <HeartSolidIcon className="h-5 w-5 text-red-500" />
          ) : (
            <HeartIcon className="h-5 w-5 text-gray-600 hover:text-red-500" />
          )}
        </button>
      </div>

      {/* Content */}
      <div className="p-3 flex-1 flex flex-col">
        {/* Car Name and Brand */}
        <div className="mb-2">
          <h3 className="text-xl font-bold text-gray-900 mb-1">
            {car?.make || car?.brand || 'Unknown'} {car?.model || 'Model'}
          </h3>
          <p className="text-sm text-gray-500 font-medium">
            {car?.year || 'N/A'} • {car?.transmission === 'automatic' ? 'Automatic' : 'Manual'}
          </p>
        </div>

        {/* Price */}
        <div className="mb-3">
          <p className="text-2xl font-bold text-primary-green">
            {car?.price ? `${car.price.toLocaleString()} ETB` : 'Price on request'}
          </p>
          {car?.negotiable === 'yes' && (
            <p className="text-xs text-gray-500 font-medium">Negotiable</p>
          )}
        </div>

        {/* Key Highlights */}
        <div className="grid grid-cols-2 gap-2 mb-3 text-sm">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
              <FireIcon className="h-4 w-4 text-blue-600" />
            </div>
            <div>
              <p className="text-gray-500 text-xs">Fuel</p>
              <p className="font-semibold text-gray-900">{car?.fuelType || 'Petrol'}</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
              <CogIcon className="h-4 w-4 text-green-600" />
            </div>
            <div>
              <p className="text-gray-500 text-xs">Mileage</p>
              <p className="font-semibold text-gray-900">{car?.mileage ? `${car.mileage.toLocaleString()} km` : 'N/A'}</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
              <MapPinIcon className="h-4 w-4 text-purple-600" />
            </div>
            <div>
              <p className="text-gray-500 text-xs">Location</p>
              <p className="font-semibold text-gray-900 truncate">{car?.location?.subCity || car?.location || 'Addis Ababa'}</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center">
              <span className="text-orange-600 font-bold text-xs">C</span>
            </div>
            <div>
              <p className="text-gray-500 text-xs">Condition</p>
              <p className="font-semibold text-gray-900">{car?.condition || 'Good'}</p>
            </div>
          </div>
        </div>

        {/* View Details Button */}
        <div className="mt-auto">
          <button
            onClick={handleViewDetails}
            className="w-full px-4 py-3 bg-primary-green text-white rounded-lg font-semibold hover:bg-green-700 transition-colors duration-200 flex items-center justify-center space-x-2"
          >
            <EyeIcon className="h-5 w-5" />
            <span>View Details</span>
          </button>
        </div>
      </div>
    </motion.div>
  )
}

export default CarCard