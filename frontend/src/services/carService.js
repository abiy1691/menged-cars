import axios from 'axios'

class CarService {
  // Get all cars with filtering and pagination
  async getCars(filters = {}, page = 1, limit = 12) {
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: limit.toString(),
        ...filters
      })

      const response = await axios.get(`/api/cars?${params}`)
      
      if (response.data.success) {
        return {
          success: true,
          cars: response.data.cars,
          pagination: response.data.pagination,
          total: response.data.total
        }
      }
      
      return { success: false, message: response.data.message }
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to fetch cars'
      }
    }
  }

  // Get car by ID
  async getCarById(carId) {
    try {
      const response = await axios.get(`/api/cars/${carId}`)
      
      if (response.data.success) {
        return { success: true, car: response.data.car }
      }
      
      return { success: false, message: response.data.message }
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to fetch car details'
      }
    }
  }

  // Create a new car
  async createCar(formData) {
    try {
      const response = await axios.post('/api/cars', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      })
      
      if (response.data.success) {
        return { success: true, car: response.data.car }
      }
      
      return { success: false, message: response.data.message }
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to create car listing')
    }
  }

  // Update an existing car
  async updateCar(carId, formData) {
    try {
      const response = await axios.put(`/api/cars/${carId}`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      })
      
      if (response.data.success) {
        return { success: true, car: response.data.car }
      }
      
      return { success: false, message: response.data.message }
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to update car listing')
    }
  }

  // Get user's cars
  async getMyCars(filters = {}, page = 1, limit = 12) {
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: limit.toString(),
        ...filters
      })

      const response = await axios.get(`/api/cars/my/listings?${params}`)
      
      if (response.data.success) {
        return {
          success: true,
          cars: response.data.cars,
          pagination: response.data.pagination
        }
      }
      
      return { success: false, message: response.data.message }
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to fetch your cars'
      }
    }
  }

  // Search cars
  async searchCars(searchTerm, filters = {}, page = 1, limit = 12) {
    try {
      const params = new URLSearchParams({
        q: searchTerm,
        page: page.toString(),
        limit: limit.toString(),
        ...filters
      })

      const response = await axios.get(`/api/cars/search/advanced?${params}`)
      
      if (response.data.success) {
        return {
          success: true,
          cars: response.data.cars,
          pagination: response.data.pagination,
          total: response.data.total
        }
      }
      
      return { success: false, message: response.data.message }
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Search failed'
      }
    }
  }

  // Get featured cars
  async getFeaturedCars(limit = 6) {
    try {
      const response = await axios.get(`/api/cars/featured?limit=${limit}`)
      
      if (response.data.success) {
        return { success: true, cars: response.data.cars }
      }
      
      return { success: false, message: response.data.message }
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to fetch featured cars'
      }
    }
  }

  // Book a car (moved to booking service)
  async bookCar(carId, bookingData) {
    try {
      const response = await axios.post('/api/bookings', {
        carId,
        ...bookingData
      })
      
      if (response.data.success) {
        return { success: true, booking: response.data.booking }
      }
      
      return { success: false, message: response.data.message }
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Booking failed',
        errors: error.response?.data?.errors
      }
    }
  }

  // Get filter options
  async getFilterOptions() {
    try {
      const response = await axios.get('/api/cars/search/filters')
      
      if (response.data.success) {
        return { success: true, filters: response.data.filters }
      }
      
      return { success: false, message: response.data.message }
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to fetch filter options'
      }
    }
  }

  // Get cars by location
  async getCarsByLocation(subCity, filters = {}, page = 1, limit = 12) {
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: limit.toString(),
        ...filters
      })

      const response = await axios.get(`/api/cars/location/${subCity}?${params}`)
      
      if (response.data.success) {
        return {
          success: true,
          cars: response.data.cars,
          pagination: response.data.pagination,
          total: response.data.total
        }
      }
      
      return { success: false, message: response.data.message }
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to fetch cars by location'
      }
    }
  }

  // Format price for display
  formatPrice(price) {
    return new Intl.NumberFormat('en-ET', {
      style: 'currency',
      currency: 'ETB',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(price)
  }

  // Format mileage for display
  formatMileage(mileage) {
    return new Intl.NumberFormat('en-US').format(mileage) + ' km'
  }

  // Get car status badge color
  getStatusColor(status) {
    const colors = {
      available: 'bg-green-100 text-green-800',
      booked: 'bg-yellow-100 text-yellow-800',
      completed: 'bg-blue-100 text-blue-800',
      pending: 'bg-gray-100 text-gray-800',
      rejected: 'bg-red-100 text-red-800'
    }
    return colors[status] || colors.pending
  }

  // Get transmission display text
  getTransmissionText(transmission) {
    return transmission === 'manual' ? 'Manual' : 'Automatic'
  }

  // Get car type display text
  getTypeText(type) {
    return type === 'brand new' ? 'Brand New' : 'Used'
  }
}

export default new CarService()