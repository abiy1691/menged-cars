import { useState, useEffect, useRef } from 'react'
import { motion, useInView } from 'framer-motion'
import { 
  UserGroupIcon, 
  TruckIcon, 
  CheckCircleIcon, 
  StarIcon 
} from '@heroicons/react/24/outline'

const StatisticsCounter = () => {
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true })
  
  const [counters, setCounters] = useState({
    cars: 0,
    customers: 0,
    sales: 0,
    rating: 0
  })

  const finalValues = {
    cars: 1250,
    customers: 3500,
    sales: 890,
    rating: 4.8
  }

  const statistics = [
    {
      id: 'cars',
      label: 'Cars Available',
      value: counters.cars,
      finalValue: finalValues.cars,
      icon: TruckIcon,
      suffix: '+',
      color: 'text-primary-green',
      bgColor: 'bg-primary-green/10'
    },
    {
      id: 'customers',
      label: 'Happy Customers',
      value: counters.customers,
      finalValue: finalValues.customers,
      icon: UserGroupIcon,
      suffix: '+',
      color: 'text-accent-blue',
      bgColor: 'bg-accent-blue/10'
    },
    {
      id: 'sales',
      label: 'Successful Sales',
      value: counters.sales,
      finalValue: finalValues.sales,
      icon: CheckCircleIcon,
      suffix: '+',
      color: 'text-primary-yellow',
      bgColor: 'bg-primary-yellow/10'
    },
    {
      id: 'rating',
      label: 'Customer Rating',
      value: counters.rating,
      finalValue: finalValues.rating,
      icon: StarIcon,
      suffix: '/5',
      color: 'text-orange-500',
      bgColor: 'bg-orange-500/10',
      decimal: true
    }
  ]

  useEffect(() => {
    if (!isInView) return

    const duration = 2000 // 2 seconds
    const steps = 60 // 60 steps for smooth animation
    const stepDuration = duration / steps

    const intervals = {}

    statistics.forEach(stat => {
      const increment = stat.finalValue / steps
      let currentValue = 0

      intervals[stat.id] = setInterval(() => {
        currentValue += increment
        
        if (currentValue >= stat.finalValue) {
          currentValue = stat.finalValue
          clearInterval(intervals[stat.id])
        }

        setCounters(prev => ({
          ...prev,
          [stat.id]: stat.decimal ? 
            parseFloat(currentValue.toFixed(1)) : 
            Math.floor(currentValue)
        }))
      }, stepDuration)
    })

    return () => {
      Object.values(intervals).forEach(interval => clearInterval(interval))
    }
  }, [isInView])

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2
      }
    }
  }

  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: {
        duration: 0.6,
        ease: "easeOut"
      }
    }
  }

  return (
    <section className="py-16 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            Trusted by Thousands
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Join Ethiopia's fastest-growing car marketplace community
          </p>
        </motion.div>

        <motion.div
          ref={ref}
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="grid grid-cols-2 lg:grid-cols-4 gap-8"
        >
          {statistics.map((stat) => {
            const IconComponent = stat.icon
            
            return (
              <motion.div
                key={stat.id}
                variants={itemVariants}
                className="text-center group"
              >
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  className="relative"
                >
                  {/* Icon Background */}
                  <div className={`inline-flex items-center justify-center w-16 h-16 ${stat.bgColor} rounded-2xl mb-4 group-hover:scale-110 transition-transform duration-300`}>
                    <IconComponent className={`h-8 w-8 ${stat.color}`} />
                  </div>

                  {/* Animated Ring */}
                  <motion.div
                    className={`absolute inset-0 w-16 h-16 border-2 ${stat.color.replace('text-', 'border-')} rounded-2xl opacity-0 group-hover:opacity-30`}
                    animate={isInView ? {
                      scale: [1, 1.2, 1],
                      opacity: [0, 0.3, 0]
                    } : {}}
                    transition={{
                      duration: 2,
                      repeat: Infinity,
                      delay: statistics.indexOf(stat) * 0.2
                    }}
                  />
                </motion.div>

                {/* Counter */}
                <div className="mb-2">
                  <span className={`text-4xl md:text-5xl font-bold ${stat.color} block`}>
                    {stat.decimal ? stat.value.toFixed(1) : stat.value.toLocaleString()}
                    <span className="text-2xl md:text-3xl">{stat.suffix}</span>
                  </span>
                </div>

                {/* Label */}
                <p className="text-gray-600 font-medium text-sm md:text-base">
                  {stat.label}
                </p>

                {/* Progress Bar */}
                <div className="mt-3 w-full bg-gray-200 rounded-full h-1 overflow-hidden">
                  <motion.div
                    className={`h-full ${stat.color.replace('text-', 'bg-')}`}
                    initial={{ width: 0 }}
                    animate={isInView ? { width: '100%' } : { width: 0 }}
                    transition={{ 
                      duration: 2, 
                      delay: statistics.indexOf(stat) * 0.1,
                      ease: "easeOut"
                    }}
                  />
                </div>
              </motion.div>
            )
          })}
        </motion.div>

        {/* Trust Indicators */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          viewport={{ once: true }}
          className="mt-16 text-center"
        >
          <div className="flex flex-wrap justify-center items-center gap-8 text-gray-500">
            <div className="flex items-center">
              <CheckCircleIcon className="h-5 w-5 text-primary-green mr-2" />
              <span className="text-sm font-medium">Verified Sellers</span>
            </div>
            <div className="flex items-center">
              <CheckCircleIcon className="h-5 w-5 text-primary-green mr-2" />
              <span className="text-sm font-medium">Secure Transactions</span>
            </div>
            <div className="flex items-center">
              <CheckCircleIcon className="h-5 w-5 text-primary-green mr-2" />
              <span className="text-sm font-medium">Admin Approved</span>
            </div>
            <div className="flex items-center">
              <CheckCircleIcon className="h-5 w-5 text-primary-green mr-2" />
              <span className="text-sm font-medium">24/7 Support</span>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}

export default StatisticsCounter