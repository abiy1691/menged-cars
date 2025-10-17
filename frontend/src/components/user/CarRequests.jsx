import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../../contexts/AuthContext';
import toast from 'react-hot-toast';
import axios from 'axios';
import { 
  MagnifyingGlassIcon,
  CalendarIcon,
  MapPinIcon,
  PhoneIcon,
  EnvelopeIcon,
  XCircleIcon,
  CheckCircleIcon,
  ClockIcon,
  CurrencyDollarIcon,
  PlusIcon
} from '@heroicons/react/24/outline';

const CarRequests = () => {
  const { user } = useAuth();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formLoading, setFormLoading] = useState(false);
  const [showCreateForm, setShowCreateForm] = useState(true); // Always show form by default
  
  const [formData, setFormData] = useState({
    make: '',
    model: '',
    yearRange: {
      min: '',
      max: ''
    },
    preferredColors: [''],
    fuelType: 'any',
    transmission: 'any',
    maxBudgetPerDay: '',
    preferredLocation: {
      subCity: '',
      specificLocation: ''
    },
    requiredFeatures: [''],
    rentalPeriod: {
      startDate: '',
      endDate: ''
    },
    additionalRequirements: '',
    priority: 'normal'
  });

  const subCities = [
    'Addis Ketema', 'Akaky Kaliti', 'Arada', 'Bole', 'Gullele',
    'Kirkos', 'Kolfe Keranio', 'Lideta', 'Nifas Silk-Lafto', 'Yeka'
  ];

  const fuelTypes = [
    { value: 'any', label: 'Any' },
    { value: 'gasoline', label: 'Gasoline' },
    { value: 'diesel', label: 'Diesel' },
    { value: 'hybrid', label: 'Hybrid' },
    { value: 'electric', label: 'Electric' }
  ];

  const transmissionTypes = [
    { value: 'any', label: 'Any' },
    { value: 'manual', label: 'Manual' },
    { value: 'automatic', label: 'Automatic' }
  ];

  const priorityLevels = [
    { value: 'normal', label: 'Normal' },
    { value: 'high', label: 'High' },
    { value: 'urgent', label: 'Urgent' }
  ];

  useEffect(() => {
    fetchCarRequests();
  }, []);

  const fetchCarRequests = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/car-requests/my-requests');
      setRequests(response.data.data?.carRequests || []);
    } catch (error) {
      console.error('Failed to fetch car requests:', error);
      // Use mock data as fallback
      setRequests([
        {
          _id: '1',
          make: 'Toyota',
          model: 'Prius',
          yearRange: { min: 2020, max: 2023 },
          maxBudgetPerDay: 2800,
          preferredLocation: { subCity: 'Bole' },
          additionalRequirements: 'Looking for a well-maintained Toyota Prius in good condition',
          status: 'active',
          matchedCars: [{ car: '1' }, { car: '2' }, { car: '3' }],
          createdAt: '2024-01-15T00:00:00.000Z'
        },
        {
          _id: '2',
          make: 'Honda',
          model: 'CR-V',
          yearRange: { min: 2019, max: 2022 },
          maxBudgetPerDay: 3500,
          preferredLocation: { subCity: 'Kirkos' },
          additionalRequirements: 'Need a Honda CR-V for family use, automatic transmission preferred',
          status: 'active',
          matchedCars: [{ car: '1' }],
          createdAt: '2024-01-10T00:00:00.000Z'
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    
    if (name.includes('.')) {
      const [parent, child] = name.split('.');
      setFormData(prev => ({
        ...prev,
        [parent]: {
          ...prev[parent],
          [child]: value
        }
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
  };

  const handleArrayChange = (field, index, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: prev[field].map((item, i) => i === index ? value : item)
    }));
  };

  const addArrayItem = (field) => {
    setFormData(prev => ({
      ...prev,
      [field]: [...prev[field], '']
    }));
  };

  const removeArrayItem = (field, index) => {
    if (formData[field].length > 1) {
      setFormData(prev => ({
        ...prev,
        [field]: prev[field].filter((_, i) => i !== index)
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!user) {
      toast.error('Please login to submit a car request');
      return;
    }

    setFormLoading(true);

    try {
      // Clean up the data before sending
      const cleanedData = {
        ...formData,
        preferredColors: formData.preferredColors.filter(color => color.trim() !== ''),
        requiredFeatures: formData.requiredFeatures.filter(feature => feature.trim() !== ''),
        yearRange: {
          min: formData.yearRange.min ? parseInt(formData.yearRange.min) : undefined,
          max: formData.yearRange.max ? parseInt(formData.yearRange.max) : undefined
        },
        maxBudgetPerDay: parseFloat(formData.maxBudgetPerDay)
      };

      // Remove empty yearRange if both min and max are undefined
      if (!cleanedData.yearRange.min && !cleanedData.yearRange.max) {
        delete cleanedData.yearRange;
      }

      const response = await axios.post('/api/car-requests', cleanedData);

      if (response.data.success) {
        toast.success('Car request submitted successfully!');
        // Reset form
        setFormData({
          make: '',
          model: '',
          yearRange: { min: '', max: '' },
          preferredColors: [''],
          fuelType: 'any',
          transmission: 'any',
          maxBudgetPerDay: '',
          preferredLocation: { subCity: '', specificLocation: '' },
          requiredFeatures: [''],
          rentalPeriod: { startDate: '', endDate: '' },
          additionalRequirements: '',
          priority: 'normal'
        });
        // Refresh the requests list
        fetchCarRequests();
      } else {
        toast.error(response.data.message || 'Failed to submit car request');
      }
    } catch (error) {
      console.error('Error submitting car request:', error);
      if (error.response?.data?.message) {
        toast.error(error.response.data.message);
      } else if (error.response?.data?.errors) {
        // Handle validation errors
        const errorMessages = error.response.data.errors.map(err => err.msg).join(', ');
        toast.error(`Validation errors: ${errorMessages}`);
      } else {
        toast.error('Failed to submit car request. Please try again.');
      }
    } finally {
      setFormLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return 'text-green-600 bg-green-100';
      case 'fulfilled': return 'text-blue-600 bg-blue-100';
      case 'expired': return 'text-gray-600 bg-gray-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-green"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Car Requests</h1>
          <p className="mt-2 text-gray-600">
            Request specific cars you're looking for and view your existing requests
          </p>
        </div>

        {/* Create Request Form */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-lg shadow-sm p-6 mb-8"
        >
          <h2 className="text-xl font-semibold mb-6">Request a Car</h2>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Basic Car Information */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium text-gray-900 border-b pb-2">Car Details</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Car Make *
                  </label>
                  <input
                    type="text"
                    name="make"
                    value={formData.make}
                    onChange={handleInputChange}
                    placeholder="e.g., Toyota, Honda, BMW"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                    maxLength={50}
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Car Model (Optional)
                  </label>
                  <input
                    type="text"
                    name="model"
                    value={formData.model}
                    onChange={handleInputChange}
                    placeholder="e.g., Camry, Civic, X5"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    maxLength={50}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Minimum Year
                  </label>
                  <input
                    type="number"
                    name="yearRange.min"
                    value={formData.yearRange.min}
                    onChange={handleInputChange}
                    min="1990"
                    max={new Date().getFullYear() + 1}
                    placeholder="e.g., 2015"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Maximum Year
                  </label>
                  <input
                    type="number"
                    name="yearRange.max"
                    value={formData.yearRange.max}
                    onChange={handleInputChange}
                    min="1990"
                    max={new Date().getFullYear() + 1}
                    placeholder="e.g., 2023"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Fuel Type
                  </label>
                  <select
                    name="fuelType"
                    value={formData.fuelType}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    {fuelTypes.map(type => (
                      <option key={type.value} value={type.value}>
                        {type.label}
                      </option>
                    ))}
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Transmission
                  </label>
                  <select
                    name="transmission"
                    value={formData.transmission}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    {transmissionTypes.map(type => (
                      <option key={type.value} value={type.value}>
                        {type.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Preferred Colors */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium text-gray-900 border-b pb-2">Preferred Colors</h3>
              {formData.preferredColors.map((color, index) => (
                <div key={index} className="flex gap-2 items-center">
                  <input
                    type="text"
                    value={color}
                    onChange={(e) => handleArrayChange('preferredColors', index, e.target.value)}
                    placeholder="e.g., White, Black, Silver"
                    maxLength={30}
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  {formData.preferredColors.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeArrayItem('preferredColors', index)}
                      className="px-3 py-2 bg-red-500 text-white rounded-md hover:bg-red-600 transition-colors"
                    >
                      Remove
                    </button>
                  )}
                </div>
              ))}
              <button
                type="button"
                onClick={() => addArrayItem('preferredColors')}
                className="px-4 py-2 bg-green-500 text-white rounded-md hover:bg-green-600 transition-colors"
              >
                Add Another Color
              </button>
            </div>

            {/* Budget and Location */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium text-gray-900 border-b pb-2">Budget & Location</h3>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Maximum Budget Per Day (ETB) *
                </label>
                <input
                  type="number"
                  name="maxBudgetPerDay"
                  value={formData.maxBudgetPerDay}
                  onChange={handleInputChange}
                  placeholder="e.g., 1500"
                  min="1"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Preferred Sub-City
                  </label>
                  <select
                    name="preferredLocation.subCity"
                    value={formData.preferredLocation.subCity}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Select Sub-City</option>
                    {subCities.map(city => (
                      <option key={city} value={city}>
                        {city}
                      </option>
                    ))}
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Specific Location
                  </label>
                  <input
                    type="text"
                    name="preferredLocation.specificLocation"
                    value={formData.preferredLocation.specificLocation}
                    onChange={handleInputChange}
                    placeholder="e.g., Near Bole Airport"
                    maxLength={200}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
            </div>

            {/* Required Features */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium text-gray-900 border-b pb-2">Required Features</h3>
              {formData.requiredFeatures.map((feature, index) => (
                <div key={index} className="flex gap-2 items-center">
                  <input
                    type="text"
                    value={feature}
                    onChange={(e) => handleArrayChange('requiredFeatures', index, e.target.value)}
                    placeholder="e.g., Air Conditioning, GPS, Bluetooth"
                    maxLength={100}
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  {formData.requiredFeatures.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeArrayItem('requiredFeatures', index)}
                      className="px-3 py-2 bg-red-500 text-white rounded-md hover:bg-red-600 transition-colors"
                    >
                      Remove
                    </button>
                  )}
                </div>
              ))}
              <button
                type="button"
                onClick={() => addArrayItem('requiredFeatures')}
                className="px-4 py-2 bg-green-500 text-white rounded-md hover:bg-green-600 transition-colors"
              >
                Add Another Feature
              </button>
            </div>

            {/* Rental Period */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium text-gray-900 border-b pb-2">Rental Period</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Start Date *
                  </label>
                  <input
                    type="date"
                    name="rentalPeriod.startDate"
                    value={formData.rentalPeriod.startDate}
                    onChange={handleInputChange}
                    min={new Date().toISOString().split('T')[0]}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    End Date *
                  </label>
                  <input
                    type="date"
                    name="rentalPeriod.endDate"
                    value={formData.rentalPeriod.endDate}
                    onChange={handleInputChange}
                    min={formData.rentalPeriod.startDate || new Date().toISOString().split('T')[0]}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
              </div>
            </div>

            {/* Additional Information */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium text-gray-900 border-b pb-2">Additional Information</h3>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Request Priority
                </label>
                <select
                  name="priority"
                  value={formData.priority}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {priorityLevels.map(level => (
                    <option key={level.value} value={level.value}>
                      {level.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Additional Requirements
                </label>
                <textarea
                  name="additionalRequirements"
                  value={formData.additionalRequirements}
                  onChange={handleInputChange}
                  placeholder="Any other specific requirements or preferences..."
                  maxLength={1000}
                  rows={4}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={formLoading}
                className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {formLoading ? 'Submitting...' : 'Submit Request'}
              </button>
            </div>
          </form>
        </motion.div>

        {/* Requests List */}
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-bold text-gray-900">Your Car Requests</h2>
            {requests.length > 0 && (
              <span className="text-sm text-gray-500">{requests.length} request{requests.length !== 1 ? 's' : ''}</span>
            )}
          </div>

          {loading ? (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
              <p className="mt-4 text-gray-600">Loading your requests...</p>
            </div>
          ) : requests.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-lg shadow-sm">
              <div className="text-gray-400 text-6xl mb-4">🚗</div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">No car requests yet</h3>
              <p className="text-gray-500">
                Your submitted car requests will appear here. Use the form above to create your first request.
              </p>
            </div>
          ) : (
            requests.map((request, index) => (
              <motion.div
                key={request._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="bg-white rounded-lg shadow-sm p-6"
              >
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-xl font-semibold text-gray-900">
                      {request.make} {request.model || '(Any Model)'}
                    </h3>
                    <div className="flex flex-wrap items-center gap-4 mt-2 text-sm text-gray-500">
                      <span className="flex items-center">
                        <CalendarIcon className="h-4 w-4 mr-1" />
                        {request.yearRange?.min || 'Any'} - {request.yearRange?.max || 'Any'}
                      </span>
                      <span className="flex items-center">
                        <CurrencyDollarIcon className="h-4 w-4 mr-1" />
                        Up to {request.maxBudgetPerDay?.toLocaleString()} ETB/day
                      </span>
                      {request.preferredLocation?.subCity && (
                        <span className="flex items-center">
                          <MapPinIcon className="h-4 w-4 mr-1" />
                          {request.preferredLocation.subCity}
                        </span>
                      )}
                      {request.fuelType && request.fuelType !== 'any' && (
                        <span className="capitalize">
                          {request.fuelType}
                        </span>
                      )}
                      {request.transmission && request.transmission !== 'any' && (
                        <span className="capitalize">
                          {request.transmission}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(request.status)}`}>
                      {request.status}
                    </span>
                    <span className="text-sm text-gray-500">
                      {request.matchedCars?.length || 0} matches
                    </span>
                  </div>
                </div>

                {/* Additional details */}
                <div className="space-y-2 mb-4">
                  {request.preferredColors && request.preferredColors.length > 0 && (
                    <div className="text-sm">
                      <span className="font-medium text-gray-700">Preferred Colors: </span>
                      <span className="text-gray-600">{request.preferredColors.join(', ')}</span>
                    </div>
                  )}
                  {request.requiredFeatures && request.requiredFeatures.length > 0 && (
                    <div className="text-sm">
                      <span className="font-medium text-gray-700">Required Features: </span>
                      <span className="text-gray-600">{request.requiredFeatures.join(', ')}</span>
                    </div>
                  )}
                  {request.rentalPeriod && (
                    <div className="text-sm">
                      <span className="font-medium text-gray-700">Rental Period: </span>
                      <span className="text-gray-600">
                        {new Date(request.rentalPeriod.startDate).toLocaleDateString()} - {new Date(request.rentalPeriod.endDate).toLocaleDateString()}
                      </span>
                    </div>
                  )}
                  {request.priority && request.priority !== 'normal' && (
                    <div className="text-sm">
                      <span className="font-medium text-gray-700">Priority: </span>
                      <span className={`capitalize ${request.priority === 'urgent' ? 'text-red-600' : 'text-orange-600'}`}>
                        {request.priority}
                      </span>
                    </div>
                  )}
                </div>

                {request.additionalRequirements && (
                  <p className="text-gray-700 mb-4 text-sm bg-gray-50 p-3 rounded-md">
                    <span className="font-medium">Additional Requirements: </span>
                    {request.additionalRequirements}
                  </p>
                )}

                <div className="flex justify-between items-center text-sm text-gray-500 pt-4 border-t">
                  <span>Posted {new Date(request.createdAt).toLocaleDateString()}</span>
                  <div className="flex space-x-3">
                    <button className="text-blue-600 hover:text-blue-700 font-medium">
                      View Matches
                    </button>
                    <button className="text-gray-600 hover:text-gray-800 font-medium">
                      Edit
                    </button>
                    <button className="text-red-600 hover:text-red-800 font-medium">
                      Cancel
                    </button>
                  </div>
                </div>
              </motion.div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default CarRequests;