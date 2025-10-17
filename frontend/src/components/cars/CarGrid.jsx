import { motion } from 'framer-motion'
import CarCard from './CarCard'

const CarGrid = ({ cars }) => {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  }

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: {
        duration: 0.5
      }
    }
  }

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
    >
      {cars.map((car) => (
        <motion.div
          key={car._id || car.id}
          variants={itemVariants}
          layout
        >
          <CarCard car={car} />
        </motion.div>
      ))}
    </motion.div>
  )
}

export default CarGrid