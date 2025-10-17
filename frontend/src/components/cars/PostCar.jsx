import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import CarForm from './CarForm';

const PostCar = () => {
  const navigate = useNavigate();

  const handleCarSubmitted = (car) => {
    // Navigate to the car details or my listings page
    navigate('/my-cars', { 
      state: { 
        message: 'Car posted successfully! It will be reviewed by our team.',
        car 
      }
    });
  };

  const handleCancel = () => {
    navigate(-1);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="min-h-screen bg-gray-50 py-8"
    >
      <CarForm 
        onSubmit={handleCarSubmitted}
        onCancel={handleCancel}
      />
    </motion.div>
  );
};

export default PostCar;