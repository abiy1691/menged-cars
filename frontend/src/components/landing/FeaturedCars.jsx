import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { 
  MapPinIcon, 
  CalendarIcon, 
  CogIcon, 
  BeakerIcon,
  EyeIcon,
  HeartIcon
} from '@heroicons/react/24/outline'
import { HeartIcon as HeartSolidIcon } from '@heroicons/react/24/solid'
import carService from '../../services/carService'

const FeaturedCars = () => {
  const navigate = useNavigate()
  const [featuredCars, setFeaturedCars] = useState([])
  const [loading, setLoading] = useState(true)
  const [favorites, setFavorites] = useState(new Set())

  useEffect(() => {
    fetchFeaturedCars()
  }, [])

  const fetchFeaturedCars = async () => {
    try {
      setLoading(true)
      const response = await carService.getCars({}, 1, 6) // Get first 6 cars as featured
      
      if (response.success) {
        setFeaturedCars(response.cars || [])
      } else {
        // Use mock data as fallback
        setFeaturedCars(getMockFeaturedCars())
      }
    } catch (error) {
      console.error('Error fetching featured cars:', error)
      // Use mock data as fallback
      setFeaturedCars(getMockFeaturedCars())
    } finally {
      setLoading(false)
    }
  }

  const getMockFeaturedCars = () => [
    {
      _id: '1',
      make: 'Toyota',
      model: 'Camry',
      year: 2022,
      price: 2500000,
      images: [{ url: 'https://via.placeholder.com/400x300/0066cc/ffffff?text=Toyota+Camry' }],
      location: { subCity: 'Bole', specificLocation: 'Near Bole Atlas' },
      mileage: 15000,
      transmission: 'automatic',
      fuelType: 'gasoline',
      condition: 'excellent',
      status: 'available',
      views: 245,
      createdAt: '2024-01-15'
    },
    {
      _id: '2',
      make: 'Honda',
      model: 'Civic',
      year: 2021,
      price: 1800000,
      images: [{ url: 'https://via.placeholder.com/400x300/cc6600/ffffff?text=Honda+Civic' }],
      location: { subCity: 'Kirkos', specificLocation: 'Kirkos Center' },
      mileage: 25000,
      transmission: 'manual',
      fuelType: 'gasoline',
      condition: 'good',
      status: 'available',
      views: 189,
      createdAt: '2024-01-10'
    },
    {
      _id: '3',
      make: 'Hyundai',
      model: 'Tucson',
      year: 2023,
      price: 3200000,
      images: [{ url: 'https://via.placeholder.com/400x300/009900/ffffff?text=Hyundai+Tucson' }],
      location: { subCity: 'Yeka', specificLocation: 'Yeka Subcity' },
      mileage: 8000,
      transmission: 'automatic',
      fuelType: 'hybrid',
      condition: 'excellent',
      status: 'available',
      views: 312,
      createdAt: '2024-01-20'
    },
    {
      _id: '4',
      make: 'Nissan',
      model: 'Altima',
      year: 2020,
      price: 1650000,
      images: [{ url: 'https://via.placeholder.com/400x300/ff6600/ffffff?text=Nissan+Altima' }],
      location: { subCity: 'Addis Ketema', specificLocation: 'Addis Ketema Center' },
      mileage: 45000,
      transmission: 'automatic',
      fuelType: 'gasoline',
      condition: 'good',
      status: 'available',
      views: 156,
      createdAt: '2024-01-05'
    },
    {
      _id: '5',
      make: 'Suzuki',
      model: 'Swift',
      year: 2022,
      price: 1200000,
      images: [{ url: 'https://via.placeholder.com/400x300/9900cc/ffffff?text=Suzuki+Swift' }],
      location: { subCity: 'Gulele', specificLocation: 'Gulele Area' },
      mileage: 12000,
      transmission: 'manual',
      fuelType: 'gasoline',
      condition: 'excellent',
      status: 'available',
      views: 203,
      createdAt: '2024-01-12'
    },
    {
      _id: '6',
      make: 'Mitsubishi',
      model: 'Outlander',
      year: 2023,
      price: 2800000,
      images: [{ url: 'https://via.placeholder.com/400x300/cc0066/ffffff?text=Mitsubishi+Outlander' }],
      location: { subCity: 'Bole', specificLocation: 'Bole Road' },
      mileage: 5000,
      transmission: 'automatic',
      fuelType: 'gasoline',
      condition: 'excellent',
      status: 'available',
      views: 278,
      createdAt: '2024-01-18'
    }
  ]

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

  const handleViewDetails = (carId) => {
    navigate(`/cars/${carId}`)
  }

  const handleViewAllCars = () => {
    navigate('/cars')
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
        staggerChildren: 0.1
      }
    }
  }

  const cardVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 }
  }

  return (
    <section className="py-16 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            Featured Cars
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Handpicked premium vehicles from verified sellers across Addis Ababa
          </p>
        </motion.div>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
        >
          {featuredCars.map((car) => (
            <motion.div
              key={car._id || car.id || Math.random()}
              variants={cardVariants}
              className="bg-white rounded-2xl shadow-lg overflow-hidden group hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2"
            >
              {/* Car Image */}
              <div className="relative overflow-hidden">
                <div className="aspect-w-16 aspect-h-10 bg-gradient-to-br from-gray-200 to-gray-300">
                  {/* Placeholder for car image */}
                  <div className="w-full h-48 bg-gradient-to-br from-primary-green/20 to-accent-blue/20 flex items-center justify-center">
                    <div className="text-center">
                      <div className="text-4xl font-bold text-gray-400 mb-2">
                        {(car.make || car.brand || 'C')?.charAt(0)}
                      </div>
                      <div className="text-sm text-gray-500">
                        {car.make || car.brand} {car.model}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Overlay on Hover */}
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-all duration-300 flex items-center justify-center">
                  <motion.button
                    initial={{ opacity: 0, scale: 0.8 }}
                    whileHover={{ opacity: 1, scale: 1 }}
                    className="bg-white text-primary-green px-4 py-2 rounded-lg font-semibold opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-y-4 group-hover:translate-y-0"
                  >
                    View Details
                  </motion.button>
                </div>

                {/* Badges */}
                <div className="absolute top-4 left-4 flex flex-col gap-2">
                  {car.isNew && (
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
              <div className="p-6">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h3 className="text-xl font-bold text-gray-900">
                      {car.make || car.brand} {car.model}
                    </h3>
                    <p className="text-gray-600">{car.year}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold text-primary-green">
                      {formatPrice(car.price)}
                    </p>
                  </div>
                </div>

                {/* Car Specs */}
                <div className="grid grid-cols-2 gap-3 mb-4 text-sm">
                  <div className="flex items-center text-gray-600">
                    <MapPinIcon className="h-4 w-4 mr-1" />
                    {car.location?.subCity || car.location?.city || 'Location not specified'}
                  </div>
                  <div className="flex items-center text-gray-600">
                    <CogIcon className="h-4 w-4 mr-1" />
                    {car.transmission}
                  </div>
                  <div className="flex items-center text-gray-600">
                    <CalendarIcon className="h-4 w-4 mr-1" />
                    {car.mileage.toLocaleString()} km
                  </div>
                  <div className="flex items-center text-gray-600">
                    <BeakerIcon className="h-4 w-4 mr-1" />
                    {car.fuelType}
                  </div>
                </div>

                {/* Views and Action */}
                <div className="flex justify-between items-center pt-4 border-t border-gray-100">
                  <div className="flex items-center text-gray-500 text-sm">
                    <EyeIcon className="h-4 w-4 mr-1" />
                    {car.views} views
                  </div>
                  <button className="bg-primary-green hover:bg-green-700 text-white px-4 py-2 rounded-lg text-sm font-semibold transition-colors">
                    Book Now
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>

        {/* View All Button */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          viewport={{ once: true }}
          className="text-center mt-12"
        >
          <button className="bg-accent-blue hover:bg-blue-700 text-white font-semibold py-3 px-8 rounded-lg transition-all duration-200 transform hover:scale-105 shadow-lg">
            View All Cars
          </button>
        </motion.div>
      </div>
    </section>
  )
}

export default FeaturedCars