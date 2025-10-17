import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { MagnifyingGlassIcon, MapPinIcon } from '@heroicons/react/24/outline'

const HeroSection = () => {
  const navigate = useNavigate()
  const [searchQuery, setSearchQuery] = useState('')
  const [location, setLocation] = useState('')

  const addisAbabaSubCities = [
    'Addis Ketema', 'Akaky Kaliti', 'Arada', 'Bole', 'Gullele',
    'Kirkos', 'Kolfe Keranio', 'Lideta', 'Nifas Silk-Lafto', 'Yeka'
  ]

  const handleSearch = (e) => {
    e.preventDefault()
    
    // Build search parameters
    const searchParams = new URLSearchParams()
    if (searchQuery.trim()) {
      searchParams.set('search', searchQuery.trim())
    }
    if (location) {
      searchParams.set('subCity', location)
    }
    
    // Navigate to cars page with search parameters
    const queryString = searchParams.toString()
    navigate(`/cars${queryString ? `?${queryString}` : ''}`)
  }

  return (
    <div className="relative min-h-screen flex items-center justify-center overflow-hidden">
      {/* Animated Gradient Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary-green via-primary-yellow to-primary-red opacity-90">
        <div className="absolute inset-0 bg-gradient-to-r from-black/20 via-transparent to-black/20"></div>
        <motion.div
          className="absolute inset-0 bg-gradient-to-l from-accent-blue/30 via-transparent to-accent-indigo/30"
          animate={{
            background: [
              'linear-gradient(45deg, rgba(34,139,34,0.3) 0%, transparent 50%, rgba(79,70,229,0.3) 100%)',
              'linear-gradient(135deg, rgba(79,70,229,0.3) 0%, transparent 50%, rgba(34,139,34,0.3) 100%)',
              'linear-gradient(225deg, rgba(34,139,34,0.3) 0%, transparent 50%, rgba(79,70,229,0.3) 100%)',
              'linear-gradient(315deg, rgba(79,70,229,0.3) 0%, transparent 50%, rgba(34,139,34,0.3) 100%)'
            ]
          }}
          transition={{
            duration: 8,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        />
      </div>

      {/* Hero Content */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="mb-8"
        >
          <h1 className="text-5xl md:text-7xl font-bold text-white mb-6 leading-tight">
            Find Your Perfect
            <span className="block text-primary-yellow">Car in Addis</span>
          </h1>
          <p className="text-xl md:text-2xl text-white/90 max-w-3xl mx-auto mb-8">
            Ethiopia's most trusted car marketplace. Buy and sell cars with confidence 
            through our secure, admin-approved platform.
          </p>
        </motion.div>

        {/* Search Bar */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="max-w-4xl mx-auto mb-12"
        >
          <form onSubmit={handleSearch} className="bg-white/95 backdrop-blur-sm rounded-2xl p-6 shadow-2xl">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="relative">
                <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search by brand, model, or keyword..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-green focus:border-transparent"
                />
              </div>
              <div className="relative">
                <MapPinIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                <select
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-green focus:border-transparent appearance-none"
                >
                  <option value="">All Locations</option>
                  {addisAbabaSubCities.map((subCity) => (
                    <option key={subCity} value={subCity}>
                      {subCity}
                    </option>
                  ))}
                </select>
              </div>
              <button
                type="submit"
                className="bg-primary-green hover:bg-green-700 text-white font-semibold py-3 px-6 rounded-lg transition-all duration-200 transform hover:scale-105 shadow-lg"
              >
                Search Cars
              </button>
            </div>
          </form>
        </motion.div>

        {/* Call to Action Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="flex flex-col sm:flex-row gap-4 justify-center items-center"
        >
          <button className="bg-white text-primary-green hover:bg-gray-100 font-semibold py-4 px-8 rounded-lg transition-all duration-200 transform hover:scale-105 shadow-lg min-w-[200px]">
            Browse All Cars
          </button>
          <button className="bg-primary-yellow text-gray-900 hover:bg-yellow-400 font-semibold py-4 px-8 rounded-lg transition-all duration-200 transform hover:scale-105 shadow-lg min-w-[200px]">
            Sell Your Car
          </button>
        </motion.div>
      </div>

      {/* Scroll Indicator */}
      <motion.div
        className="absolute bottom-8 left-1/2 transform -translate-x-1/2"
        animate={{ y: [0, 10, 0] }}
        transition={{ duration: 2, repeat: Infinity }}
      >
        <div className="w-6 h-10 border-2 border-white/50 rounded-full flex justify-center">
          <div className="w-1 h-3 bg-white/70 rounded-full mt-2"></div>
        </div>
      </motion.div>
    </div>
  )
}

export default HeroSection