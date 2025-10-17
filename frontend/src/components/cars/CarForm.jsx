import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../../contexts/AuthContext';
import { getCurrentUserId } from '../../utils/userUtils';
import { 
  TruckIcon, 
  MapPinIcon, 
  CurrencyDollarIcon,
  InformationCircleIcon,
  PhotoIcon,
  VideoCameraIcon
} from '@heroicons/react/24/outline';

const CarForm = ({ car = null, onSubmit, onCancel }) => {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const isEditing = !!car;

  // Form state - exactly matching the Car model
  const [formData, setFormData] = useState({
    make: car?.make || '',
    model: car?.model || '',
    year: car?.year || '',
    color: car?.color || '',
    mileage: car?.mileage || '',
    fuelType: car?.fuelType || '',
    transmission: car?.transmission || '',
    condition: car?.condition || '',
    type: car?.type || '',
    price: car?.price || '',
    negotiable: car?.negotiable || 'no',
    description: car?.description || '',
    features: car?.features || [],
    location: {
      city: car?.location?.city || 'Addis Ababa',
      subCity: car?.location?.subCity || '',
      specificLocation: car?.location?.specificLocation || ''
    }
  });

  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [images, setImages] = useState([]);
  const [videos, setVideos] = useState([]);

  // Options based on Car model enums
  const fuelTypes = ['gasoline', 'diesel', 'hybrid', 'electric'];
  const transmissionTypes = ['manual', 'automatic'];
  const conditionTypes = ['excellent', 'good', 'fair', 'poor'];
  const carTypes = ['brand new', 'used'];
  const subCities = [
    'Addis Ketema', 'Akaky Kaliti', 'Arada', 'Bole', 'Gullele',
    'Kirkos', 'Kolfe Keranio', 'Lideta', 'Nifas Silk-Lafto', 'Yeka'
  ];

  // Common car features
  const commonFeatures = [
    'Air Conditioning', 'Power Steering', 'Power Windows', 'Central Locking',
    'ABS Brakes', 'Airbags', 'Bluetooth', 'GPS Navigation', 'Backup Camera',
    'Sunroof', 'Leather Seats', 'Heated Seats', 'Cruise Control', 'Alloy Wheels',
    'Fog Lights', 'Parking Sensors', 'Keyless Entry', 'USB Ports', 'CD Player',
    'Premium Sound System'
  ];

  // Handle input changes
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    
    if (name.startsWith('location.')) {
      const locationField = name.split('.')[1];
      setFormData(prev => ({
        ...prev,
        location: {
          ...prev.location,
          [locationField]: value
        }
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }

    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  // Handle feature toggle
  const toggleFeature = (feature) => {
    setFormData(prev => ({
      ...prev,
      features: prev.features.includes(feature)
        ? prev.features.filter(f => f !== feature)
        : [...prev.features, feature]
    }));
  };

  // Handle image upload
  const handleImageUpload = (e) => {
    const files = Array.from(e.target.files);
    if (images.length + files.length > 8) {
      toast.error('Maximum 8 images allowed');
      return;
    }
    
    files.forEach(file => {
      if (file.size > 10 * 1024 * 1024) { // 10MB limit
        toast.error(`Image ${file.name} is too large. Maximum 10MB allowed.`);
        return;
      }
      
      // Create a canvas to resize the image
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const ctx = canvas.getContext('2d');
          
          // Resize image to max 400x300 to reduce size significantly
          const maxWidth = 400;
          const maxHeight = 300;
          let { width, height } = img;
          
          if (width > height) {
            if (width > maxWidth) {
              height = (height * maxWidth) / width;
              width = maxWidth;
            }
          } else {
            if (height > maxHeight) {
              width = (width * maxHeight) / height;
              height = maxHeight;
            }
          }
          
          canvas.width = width;
          canvas.height = height;
          
          ctx.drawImage(img, 0, 0, width, height);
          const resizedDataUrl = canvas.toDataURL('image/jpeg', 0.6); // 60% quality for smaller size
          
          setImages(prev => [...prev, {
            file,
            preview: resizedDataUrl,
            name: file.name
          }]);
        };
        img.src = e.target.result;
      };
      reader.readAsDataURL(file);
    });
  };

  // Handle video upload
  const handleVideoUpload = (e) => {
    const files = Array.from(e.target.files);
    if (videos.length + files.length > 2) {
      toast.error('Maximum 2 videos allowed');
      return;
    }
    
    files.forEach(file => {
      if (file.size > 50 * 1024 * 1024) { // 50MB limit
        toast.error(`Video ${file.name} is too large. Maximum 50MB allowed.`);
        return;
      }
      
      setVideos(prev => [...prev, {
        file,
        name: file.name,
        size: file.size
      }]);
    });
  };

  // Remove image
  const removeImage = (index) => {
    setImages(prev => prev.filter((_, i) => i !== index));
  };

  // Remove video
  const removeVideo = (index) => {
    setVideos(prev => prev.filter((_, i) => i !== index));
  };

  // Validate form based on Car model requirements
  const validateForm = () => {
    const newErrors = {};

    // Required fields from Car model
    if (!formData.make?.trim()) newErrors.make = 'Make is required';
    if (!formData.model?.trim()) newErrors.model = 'Model is required';
    if (!formData.year || formData.year < 1990 || formData.year > new Date().getFullYear() + 1) {
      newErrors.year = `Year must be between 1990 and ${new Date().getFullYear() + 1}`;
    }
    if (!formData.color?.trim()) newErrors.color = 'Color is required';
    if (!formData.mileage || formData.mileage < 0) newErrors.mileage = 'Valid mileage is required';
    if (!formData.fuelType) newErrors.fuelType = 'Fuel type is required';
    if (!formData.transmission) newErrors.transmission = 'Transmission is required';
    if (!formData.condition) newErrors.condition = 'Condition is required';
    if (!formData.type) newErrors.type = 'Car type is required';
    if (!formData.price || formData.price <= 0) newErrors.price = 'Valid price is required';
    if (!formData.location.subCity) newErrors['location.subCity'] = 'Sub-city is required';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    console.log('Form Data:', formData);
    
    if (!validateForm()) {
      toast.error('Please fill in all required fields');
      return;
    }

    setLoading(true);

    try {
      // Get the authenticated user's ID (try both _id and id)
      const userId = user?._id || user?.id;
      const token = localStorage.getItem('token');
      
      console.log('Authentication check:');
      console.log('User:', user);
      console.log('User ID:', userId);
      console.log('Token exists:', !!token);
      console.log('Token preview:', token ? token.substring(0, 20) + '...' : 'No token');
      
      if (!userId || !token) {
        toast.error('Please log in to post a car');
        navigate('/login');
        return;
      }

      console.log('🚗 Sending car data');
      console.log('🆔 User ID:', userId);
      console.log('📸 Images being sent:', images.length);
      console.log('🎥 Videos being sent:', videos.length);

      // Create FormData for proper file upload
      const formDataToSend = new FormData();
      
      // Add all form fields
      formDataToSend.append('make', formData.make.trim());
      formDataToSend.append('model', formData.model.trim());
      formDataToSend.append('year', parseInt(formData.year));
      formDataToSend.append('color', formData.color.trim());
      formDataToSend.append('mileage', parseInt(formData.mileage));
      formDataToSend.append('fuelType', formData.fuelType);
      formDataToSend.append('transmission', formData.transmission);
      formDataToSend.append('condition', formData.condition);
      formDataToSend.append('type', formData.type);
      formDataToSend.append('price', parseFloat(formData.price));
      formDataToSend.append('negotiable', formData.negotiable);
      formDataToSend.append('description', formData.description.trim());
      formDataToSend.append('features', JSON.stringify(formData.features));
      formDataToSend.append('location', JSON.stringify({
        city: formData.location.city,
        subCity: formData.location.subCity,
        specificLocation: formData.location.specificLocation.trim()
      }));
      
      // Add images
      images.forEach((image, index) => {
        formDataToSend.append('images', image.file);
      });
      
      // Add videos
      videos.forEach((video, index) => {
        formDataToSend.append('videos', video.file);
      });

      // Debug: Log what we're sending
      console.log('FormData contents:');
      for (let [key, value] of formDataToSend.entries()) {
        console.log(`${key}:`, value);
      }

      // Send as FormData to the correct port
      const response = await fetch('/api/cars', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: formDataToSend
      });

      const result = await response.json();
      console.log('Response:', result);

      if (result.success) {
        toast.success('Car posted successfully! It will be reviewed by our team.');
        if (onSubmit) {
          onSubmit(result.data.car);
        } else {
          navigate('/dashboard');
        }
      } else {
        console.log('Validation errors:', result.errors);
        if (result.errors && result.errors.length > 0) {
          result.errors.forEach((error, index) => {
            console.log(`Error ${index}:`, error);
            console.log(`Field: ${error.field}`, `Message: ${error.message}`);
          });
          const errorMessages = result.errors.map(e => `${e.field}: ${e.message}`).filter(Boolean);
          toast.error(`Validation failed: ${errorMessages.join(', ')}`);
        } else {
          toast.error(result.message || 'Failed to submit car');
        }
      }

    } catch (error) {
      console.error('Submission error:', error);
      toast.error('Failed to submit car. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="bg-white rounded-lg shadow-lg">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-200">
          <h1 className="text-2xl font-bold text-gray-900">
            {isEditing ? 'Edit Car Listing' : 'Post Your Car'}
          </h1>
          <p className="text-gray-600 mt-1">
            Fill in all the required details to list your car for sale
          </p>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-8">
          {/* Basic Information */}
          <div>
            <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <TruckIcon className="h-5 w-5 mr-2" />
              Basic Information
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {/* Make */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Make *
                </label>
                <input
                  type="text"
                  name="make"
                  value={formData.make}
                  onChange={handleInputChange}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary-green focus:border-transparent ${
                    errors.make ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="e.g., Toyota"
                  required
                />
                {errors.make && <p className="text-red-500 text-sm mt-1">{errors.make}</p>}
              </div>

              {/* Model */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Model *
                </label>
                <input
                  type="text"
                  name="model"
                  value={formData.model}
                  onChange={handleInputChange}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary-green focus:border-transparent ${
                    errors.model ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="e.g., Camry"
                  required
                />
                {errors.model && <p className="text-red-500 text-sm mt-1">{errors.model}</p>}
              </div>

              {/* Year */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Year *
                </label>
                <input
                  type="number"
                  name="year"
                  value={formData.year}
                  onChange={handleInputChange}
                  min="1990"
                  max={new Date().getFullYear() + 1}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary-green focus:border-transparent ${
                    errors.year ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="e.g., 2020"
                  required
                />
                {errors.year && <p className="text-red-500 text-sm mt-1">{errors.year}</p>}
              </div>

              {/* Color */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Color *
                </label>
                <input
                  type="text"
                  name="color"
                  value={formData.color}
                  onChange={handleInputChange}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary-green focus:border-transparent ${
                    errors.color ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="e.g., White"
                  required
                />
                {errors.color && <p className="text-red-500 text-sm mt-1">{errors.color}</p>}
              </div>

              {/* Mileage */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Mileage (km) *
                </label>
                <input
                  type="number"
                  name="mileage"
                  value={formData.mileage}
                  onChange={handleInputChange}
                  min="0"
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary-green focus:border-transparent ${
                    errors.mileage ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="e.g., 50000"
                  required
                />
                {errors.mileage && <p className="text-red-500 text-sm mt-1">{errors.mileage}</p>}
              </div>

              {/* Fuel Type */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Fuel Type *
                </label>
                <select
                  name="fuelType"
                  value={formData.fuelType}
                  onChange={handleInputChange}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary-green focus:border-transparent ${
                    errors.fuelType ? 'border-red-500' : 'border-gray-300'
                  }`}
                  required
                >
                  <option value="">Select fuel type</option>
                  {fuelTypes.map(type => (
                    <option key={type} value={type}>
                      {type.charAt(0).toUpperCase() + type.slice(1)}
                    </option>
                  ))}
                </select>
                {errors.fuelType && <p className="text-red-500 text-sm mt-1">{errors.fuelType}</p>}
              </div>

              {/* Transmission */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Transmission *
                </label>
                <select
                  name="transmission"
                  value={formData.transmission}
                  onChange={handleInputChange}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary-green focus:border-transparent ${
                    errors.transmission ? 'border-red-500' : 'border-gray-300'
                  }`}
                  required
                >
                  <option value="">Select transmission</option>
                  {transmissionTypes.map(type => (
                    <option key={type} value={type}>
                      {type.charAt(0).toUpperCase() + type.slice(1)}
                    </option>
                  ))}
                </select>
                {errors.transmission && <p className="text-red-500 text-sm mt-1">{errors.transmission}</p>}
              </div>

              {/* Condition */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Condition *
                </label>
                <select
                  name="condition"
                  value={formData.condition}
                  onChange={handleInputChange}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary-green focus:border-transparent ${
                    errors.condition ? 'border-red-500' : 'border-gray-300'
                  }`}
                  required
                >
                  <option value="">Select condition</option>
                  {conditionTypes.map(type => (
                    <option key={type} value={type}>
                      {type.charAt(0).toUpperCase() + type.slice(1)}
                    </option>
                  ))}
                </select>
                {errors.condition && <p className="text-red-500 text-sm mt-1">{errors.condition}</p>}
              </div>

              {/* Car Type */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Car Type *
                </label>
                <select
                  name="type"
                  value={formData.type}
                  onChange={handleInputChange}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary-green focus:border-transparent ${
                    errors.type ? 'border-red-500' : 'border-gray-300'
                  }`}
                  required
                >
                  <option value="">Select car type</option>
                  {carTypes.map(type => (
                    <option key={type} value={type}>
                      {type === 'brand new' ? 'Brand New' : 'Used'}
                    </option>
                  ))}
                </select>
                {errors.type && <p className="text-red-500 text-sm mt-1">{errors.type}</p>}
              </div>
            </div>
          </div>

          {/* Pricing */}
          <div>
            <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <CurrencyDollarIcon className="h-5 w-5 mr-2" />
              Pricing
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Price (ETB) *
                </label>
                <input
                  type="number"
                  name="price"
                  value={formData.price}
                  onChange={handleInputChange}
                  min="1"
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary-green focus:border-transparent ${
                    errors.price ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="e.g., 500000"
                  required
                />
                {errors.price && <p className="text-red-500 text-sm mt-1">{errors.price}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Negotiable
                </label>
                <select
                  name="negotiable"
                  value={formData.negotiable}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-green focus:border-transparent"
                >
                  <option value="no">Fixed Price</option>
                  <option value="yes">Negotiable</option>
                </select>
              </div>
            </div>
          </div>

          {/* Location */}
          <div>
            <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <MapPinIcon className="h-5 w-5 mr-2" />
              Location
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Sub-City *
                </label>
                <select
                  name="location.subCity"
                  value={formData.location.subCity}
                  onChange={handleInputChange}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary-green focus:border-transparent ${
                    errors['location.subCity'] ? 'border-red-500' : 'border-gray-300'
                  }`}
                  required
                >
                  <option value="">Select sub-city</option>
                  {subCities.map(city => (
                    <option key={city} value={city}>{city}</option>
                  ))}
                </select>
                {errors['location.subCity'] && <p className="text-red-500 text-sm mt-1">{errors['location.subCity']}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Specific Location
                </label>
                <input
                  type="text"
                  name="location.specificLocation"
                  value={formData.location.specificLocation}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-green focus:border-transparent"
                  placeholder="e.g., Near Bole Airport"
                />
              </div>
            </div>
          </div>

          {/* Features */}
          <div>
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              Features (Optional)
            </h2>
            
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2">
              {commonFeatures.map(feature => (
                <label key={feature} className="flex items-center space-x-2 cursor-pointer p-2 rounded hover:bg-gray-50">
                  <input
                    type="checkbox"
                    checked={formData.features.includes(feature)}
                    onChange={() => toggleFeature(feature)}
                    className="rounded border-gray-300 text-primary-green focus:ring-primary-green"
                  />
                  <span className="text-sm text-gray-700">{feature}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Description */}
          <div>
            <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <InformationCircleIcon className="h-5 w-5 mr-2" />
              Description (Optional)
            </h2>
            
            <textarea
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              rows={4}
              maxLength={1000}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-green focus:border-transparent"
              placeholder="Describe your car's condition, history, and any additional details..."
            />
            <p className="text-sm text-gray-500 mt-1">
              {formData.description.length}/1000 characters
            </p>
          </div>

          {/* Media Upload */}
          <div>
            <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <PhotoIcon className="h-5 w-5 mr-2" />
              Photos & Videos
            </h2>
            
            {/* Image Upload */}
            <div className="mb-6">
              <h3 className="text-md font-medium text-gray-700 mb-2">Images (Max 8)</h3>
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-4">
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                  id="image-upload"
                />
                <label
                  htmlFor="image-upload"
                  className="cursor-pointer flex flex-col items-center justify-center py-4"
                >
                  <PhotoIcon className="h-12 w-12 text-gray-400 mb-2" />
                  <p className="text-sm text-gray-600">Click to upload images</p>
                  <p className="text-xs text-gray-500">JPG, PNG, WebP (Max 10MB each)</p>
                </label>
              </div>
              
              {/* Image Previews */}
              {images.length > 0 && (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
                  {images.map((image, index) => (
                    <div key={index} className="relative">
                      <img
                        src={image.preview}
                        alt={`Preview ${index + 1}`}
                        className="w-full h-24 object-cover rounded-lg"
                      />
                      <button
                        type="button"
                        onClick={() => removeImage(index)}
                        className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs hover:bg-red-600"
                      >
                        ×
                      </button>
                      <p className="text-xs text-gray-500 mt-1 truncate">{image.name}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Video Upload */}
            <div>
              <h3 className="text-md font-medium text-gray-700 mb-2">Videos (Max 2)</h3>
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-4">
                <input
                  type="file"
                  multiple
                  accept="video/mp4,video/webm,video/ogg"
                  onChange={handleVideoUpload}
                  className="hidden"
                  id="video-upload"
                />
                <label
                  htmlFor="video-upload"
                  className="cursor-pointer flex flex-col items-center justify-center py-4"
                >
                  <VideoCameraIcon className="h-12 w-12 text-gray-400 mb-2" />
                  <p className="text-sm text-gray-600">Click to upload videos</p>
                  <p className="text-xs text-gray-500">MP4, WebM, OGG (Max 50MB each)</p>
                </label>
              </div>
              
              {/* Video List */}
              {videos.length > 0 && (
                <div className="mt-4 space-y-2">
                  {videos.map((video, index) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center">
                        <VideoCameraIcon className="h-6 w-6 text-gray-400 mr-2" />
                        <div>
                          <p className="text-sm font-medium text-gray-900">{video.name}</p>
                          <p className="text-xs text-gray-500">
                            {(video.size / (1024 * 1024)).toFixed(2)} MB
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeVideo(index)}
                        className="bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs hover:bg-red-600"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Form Actions */}
          <div className="flex flex-col sm:flex-row gap-4 pt-6 border-t border-gray-200">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 bg-primary-green text-white py-3 px-6 rounded-lg font-medium hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-green disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {loading ? (
                <div className="flex items-center justify-center">
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                  {isEditing ? 'Updating...' : 'Posting...'}
                </div>
              ) : (
                isEditing ? 'Update Car' : 'Post Car'
              )}
            </button>
            
            <button
              type="button"
              onClick={onCancel || (() => navigate(-1))}
              disabled={loading}
              className="flex-1 bg-gray-200 text-gray-800 py-3 px-6 rounded-lg font-medium hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CarForm;