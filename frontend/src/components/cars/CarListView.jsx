import { motion } from 'framer-motion'
import { 
  MapPinIcon, 
  CalendarIcon, 
  CogIcon, 
  BeakerIcon,
  EyeIcon,
  HeartIcon,
  PhoneIcon
} from '@heroicons/react/24/outline'
import { HeartIcon as HeartSolidIcon } from '@heroicons/react/24/solid'
import { useState } from 'react'

const CarListView = ({ cars }) => {
  const [favorites, setFavorites] = useState(new Set())

  const toggleFavorite = (carId) => {
    setFavorites(prev => {
      const newFavorites = new Set(prev)
      if (newFavorites.has(carId)) {
        newFavorites.delete(carId)
      } else {
        newFavorites.add(carId)
      }
      return newFavorites
    })
  }

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-ET', {
      style: 'currency',
      currency: 'ETB',
      minimumFractionDigits: 0
    }).format(price)
  }

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.05
      }
    }
  }

  const itemVariants = {
    hidden: { opacity: 0, x: -20 },
    visible: { 
      opacity: 1, 
      x: 0,
      transition: {
        duration: 0.4
      }
    }
  }

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-4"
    >
      {cars.map((car) => (
        <motion.div
          key={car.id}
          variants={itemVariants}
          layout
          className="bg-white rounded-xl shadow-md hover:shadow-lg transition-all duration-300 overflow-hidden group"
        >
          <div className="flex flex-col md:flex-row">
            {/* Car Image */}
            <div className="md:w-80 h-48 md:h-auto relative overflow-hidden">
              <div className="w-full h-full bg-gradient-to-br from-primary-green/20 to-accent-blue/20 flex items-center justify-center">
                {/* Placeholder for car image */}
                <div className="text-center">
                  <div className="text-4xl font-bold text-gray-400 mb-2">
                    {car.brand.charAt(0)}
                  </div>
                  <div className="text-sm text-gray-500">
                    {car.brand} {car.model}
                  </div>
                </div>
              </div>

              {/* Badges */}
              <div className="absolute top-4 left-4 flex flex-col gap-2">
                {car.type === 'brand new' && (
                  <span className="bg-primary-green text-white px-2 py-1 rounded-full text-xs font-semibold">
                    New
                  </span>
                )}
                <span className="bg-white/90 text-gray-700 px-2 py-1 rounded-full text-xs font-medium">
                  {car.condition}
                </span>
              </div>

              {/* Favorite Button */}
              <button
                onClick={() => toggleFavorite(car.id)}
                className="absolute top-4 right-4 p-2 bg-white/90 rounded-full hover:bg-white transition-colors"
              >
                {favorites.has(car.id) ? (
                  <HeartSolidIcon className="h-5 w-5 text-red-500" />
                ) : (
                  <HeartIcon className="h-5 w-5 text-gray-600" />
                )}
              </button>
            </div>

            {/* Car Details */}
            <div className="flex-1 p-6">
              <div className="flex flex-col h-full">
                {/* Header */}
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-xl font-bold text-gray-900 mb-1">
                      {car.brand} {car.model}
                    </h3>
                    <p className="text-gray-600">{car.year}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold text-primary-green">
                      {formatPrice(car.price)}
                    </p>
                    {car.negotiable === 'yes' && (
                      <p className="text-sm text-gray-500">Negotiable</p>
                    )}
                  </div>
                </div>

                {/* Specifications Grid */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                  <div className="flex items-center text-gray-600 text-sm">
                    <MapPinIcon className="h-4 w-4 mr-2 flex-shrink-0" />
                    <span>{car.location}</span>
                  </div>
                  <div className="flex items-center text-gray-600 text-sm">
                    <CalendarIcon className="h-4 w-4 mr-2 flex-shrink-0" />
                    <span>{car.mileage.toLocaleString()} km</span>
                  </div>
                  <div className="flex items-center text-gray-600 text-sm">
                    <CogIcon className="h-4 w-4 mr-2 flex-shrink-0" />
                    <span>{car.transmission}</span>
                  </div>
                  <div className="flex items-center text-gray-600 text-sm">
                    <BeakerIcon className="h-4 w-4 mr-2 flex-shrink-0" />
                    <span>{car.fuelType}</span>
                  </div>
                </div>

                {/* Additional Details */}
                <div className="flex flex-wrap gap-2 mb-4">
                  <span className="bg-gray-100 text-gray-700 px-2 py-1 rounded-full text-xs">
                    Color: {car.color}
                  </span>
                  <span className="bg-gray-100 text-gray-700 px-2 py-1 rounded-full text-xs">
                    Type: {car.type}
                  </span>
                </div>

                {/* Footer */}
                <div className="flex justify-between items-center mt-auto pt-4 border-t border-gray-100">
                  <div className="flex items-center text-gray-500 text-sm">
                    <EyeIcon className="h-4 w-4 mr-1" />
                    {car.views} views
                  </div>
                  
                  <div className="flex items-center space-x-3">
                    <button className="flex items-center space-x-1 text-gray-600 hover:text-primary-green transition-colors text-sm">
                      <PhoneIcon className="h-4 w-4" />
                      <span>Contact</span>
                    </button>
                    <button className="bg-primary-green hover:bg-green-700 text-white px-4 py-2 rounded-lg text-sm font-semibold transition-colors">
                      View Details
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      ))}
    </motion.div>
  )
}

export default CarListView