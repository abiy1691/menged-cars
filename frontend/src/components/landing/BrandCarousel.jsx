import { motion } from 'framer-motion'

const BrandCarousel = () => {
  const carBrands = [
    { name: 'Toyota', logo: '/brands/toyota.png' },
    { name: 'Honda', logo: '/brands/honda.png' },
    { name: 'Hyundai', logo: '/brands/hyundai.png' },
    { name: 'Nissan', logo: '/brands/nissan.png' },
    { name: 'Suzuki', logo: '/brands/suzuki.png' },
    { name: 'Mitsubishi', logo: '/brands/mitsubishi.png' },
    { name: 'Isuzu', logo: '/brands/isuzu.png' },
    { name: 'Mazda', logo: '/brands/mazda.png' },
    { name: 'Subaru', logo: '/brands/subaru.png' },
    { name: 'Volkswagen', logo: '/brands/volkswagen.png' },
    { name: 'BMW', logo: '/brands/bmw.png' },
    { name: 'Mercedes', logo: '/brands/mercedes.png' }
  ]

  // Duplicate brands for seamless infinite scroll
  const duplicatedBrands = [...carBrands, ...carBrands]

  return (
    <section className="py-16 bg-white overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            Popular Car Brands
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Discover vehicles from the most trusted automotive brands available in Ethiopia
          </p>
        </motion.div>

        {/* Infinite Scrolling Carousel */}
        <div className="relative">
          <div className="flex overflow-hidden">
            <motion.div
              className="flex space-x-12 md:space-x-16"
              animate={{
                x: ['0%', '-50%']
              }}
              transition={{
                x: {
                  repeat: Infinity,
                  repeatType: "loop",
                  duration: 30,
                  ease: "linear",
                },
              }}
            >
              {duplicatedBrands.map((brand, index) => (
                <motion.div
                  key={`${brand.name}-${index}`}
                  className="flex-shrink-0 group cursor-pointer"
                  whileHover={{ scale: 1.1 }}
                  transition={{ duration: 0.2 }}
                >
                  <div className="w-24 h-24 md:w-32 md:h-32 bg-gray-100 rounded-2xl flex items-center justify-center group-hover:bg-gray-200 transition-colors duration-200 shadow-md group-hover:shadow-lg">
                    {/* Placeholder for brand logo - using text for now */}
                    <div className="text-center">
                      <div className="w-16 h-16 md:w-20 md:h-20 bg-gradient-to-br from-primary-green to-accent-blue rounded-full flex items-center justify-center mb-2">
                        <span className="text-white font-bold text-lg md:text-xl">
                          {brand.name.charAt(0)}
                        </span>
                      </div>
                      <span className="text-xs md:text-sm font-medium text-gray-700 group-hover:text-primary-green transition-colors">
                        {brand.name}
                      </span>
                    </div>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </div>

          {/* Gradient Overlays for Fade Effect */}
          <div className="absolute left-0 top-0 w-20 h-full bg-gradient-to-r from-white to-transparent pointer-events-none"></div>
          <div className="absolute right-0 top-0 w-20 h-full bg-gradient-to-l from-white to-transparent pointer-events-none"></div>
        </div>

        {/* Brand Statistics */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          viewport={{ once: true }}
          className="mt-12 text-center"
        >
          <p className="text-gray-600">
            <span className="font-semibold text-primary-green">12+ Premium Brands</span> available with 
            <span className="font-semibold text-accent-blue"> 500+ Verified Listings</span>
          </p>
        </motion.div>
      </div>
    </section>
  )
}

export default BrandCarousel