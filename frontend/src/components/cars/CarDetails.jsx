import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  ChevronLeftIcon,
  ChevronRightIcon,
  MapPinIcon,
  CalendarIcon,
  CogIcon,
  FireIcon,
  HeartIcon,
  ShareIcon,
  TruckIcon,
  PaintBrushIcon,
  ClockIcon,
  TagIcon,
  SparklesIcon,
  BoltIcon,
  PencilIcon
} from '@heroicons/react/24/outline';
import { HeartIcon as HeartSolidIcon } from '@heroicons/react/24/solid';
import { useAuth } from '../../contexts/AuthContext';

const CarDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  
  const [car, setCar] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isLiked, setIsLiked] = useState(false);
  const [showImageModal, setShowImageModal] = useState(false);

  useEffect(() => {
    const fetchCarDetails = async () => {
      try {
        setLoading(true);
        setError('');
        
        console.log('CarDetails - Fetching car with ID:', id);
        console.log('CarDetails - Current user:', user);
        
        // First try to fetch as public (approved cars only)
        let response = await fetch(`http://localhost:5005/api/cars/${id}`);
        let data = await response.json();
        
        console.log('CarDetails - Public API response:', data);
        
        // If not found and user is logged in, try with owner parameter
        if (!data.success && user) {
          const currentUserId = user._id || user.id;
          console.log('CarDetails - Trying with owner parameter:', currentUserId);
          
          response = await fetch(`http://localhost:5005/api/cars/${id}?owner=${currentUserId}`);
          data = await response.json();
          
          console.log('CarDetails - Owner API response:', data);
        }
        
        if (data.success && data.data) {
          setCar(data.data);
          console.log('CarDetails - Car data loaded:', data.data);
        } else {
          console.log('CarDetails - Car not found or not available');
          setError(data.message || 'Car not found or not available');
        }
        
      } catch (err) {
        console.error('Error fetching car details:', err);
        setError('Failed to load car details');
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchCarDetails();
    }
  }, [id, user]);

  const handlePrevImage = () => {
    setCurrentImageIndex((prev) => 
      prev === 0 ? (car?.images?.length || 1) - 1 : prev - 1
    );
  };

  const handleNextImage = () => {
    setCurrentImageIndex((prev) => 
      prev === (car?.images?.length || 1) - 1 ? 0 : prev + 1
    );
  };

  const handleLikeToggle = () => {
    setIsLiked(!isLiked);
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${car.make} ${car.model}`,
          text: `Check out this ${car.year} ${car.make} ${car.model}`,
          url: window.location.href
        });
      } catch (error) {
        console.log('Error sharing:', error);
      }
    } else {
      navigator.clipboard.writeText(window.location.href);
    }
  };

  const handleBookNow = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    alert('Booking functionality will be implemented soon!');
  };

  const handleEditCar = () => {
    navigate(`/cars/${id}/edit`);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-500 text-6xl mb-4">⚠️</div>
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Car Not Found</h2>
          <p className="text-gray-600 mb-6">{error}</p>
          <button
            onClick={() => navigate('/cars')}
            className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg font-semibold transition-colors"
          >
            Browse Cars
          </button>
        </div>
      </div>
    );
  }

  if (!car) return null;

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-7xl mx-auto px-6 py-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6 pb-4 border-b border-gray-200">
          <div className="flex items-center space-x-4">
            <button
              onClick={() => navigate('/cars')}
              className="flex items-center text-gray-600 hover:text-gray-900 transition-colors"
            >
              <ChevronLeftIcon className="h-5 w-5 mr-2" />
              Back to Cars
            </button>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                {car.make} {car.model}
              </h1>
              <p className="text-gray-500">
                {car.year} • {car.transmission} • {car.fuelType}
              </p>
            </div>
          </div>
          
          <div className="flex items-center space-x-3">
            {/* Edit button for owner */}
            {user && car.owner === (user._id || user.id) && (
              <button
                onClick={handleEditCar}
                className="flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
              >
                <PencilIcon className="h-4 w-4 mr-2" />
                Edit Car
              </button>
            )}
            
            <button
              onClick={handleLikeToggle}
              className="p-2 rounded-full hover:bg-gray-100 transition-colors duration-200"
            >
              {isLiked ? (
                <HeartSolidIcon className="h-6 w-6 text-red-500" />
              ) : (
                <HeartIcon className="h-6 w-6 text-gray-600" />
              )}
            </button>
            
            <button
              onClick={handleShare}
              className="p-2 rounded-full hover:bg-gray-100 transition-colors duration-200"
            >
              <ShareIcon className="h-6 w-6 text-gray-600" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Image Gallery - Left Side */}
          <div className="space-y-4">
            {car.images && car.images.length > 0 ? (
              <>
                {/* Main Image */}
                <div className="relative">
                  <img
                    src={car.images[currentImageIndex]?.url || car.images[currentImageIndex]}
                    alt={`${car.make} ${car.model} - Image ${currentImageIndex + 1}`}
                    className="w-full h-96 object-cover rounded-lg cursor-pointer hover:opacity-95 transition-opacity shadow-lg"
                    onClick={() => setShowImageModal(true)}
                  />

                  {/* Navigation Arrows */}
                  {car.images.length > 1 && (
                    <>
                      <button
                        onClick={handlePrevImage}
                        className="absolute left-4 top-1/2 transform -translate-y-1/2 p-2 rounded-full bg-white/90 text-gray-800 hover:bg-white shadow-lg transition-all duration-200"
                      >
                        <ChevronLeftIcon className="h-5 w-5" />
                      </button>
                      <button
                        onClick={handleNextImage}
                        className="absolute right-4 top-1/2 transform -translate-y-1/2 p-2 rounded-full bg-white/90 text-gray-800 hover:bg-white shadow-lg transition-all duration-200"
                      >
                        <ChevronRightIcon className="h-5 w-5" />
                      </button>
                    </>
                  )}

                  {/* Image Counter */}
                  <div className="absolute bottom-4 right-4 px-3 py-1 bg-black/70 text-white rounded-full text-sm">
                    {currentImageIndex + 1} / {car.images.length}
                  </div>
                </div>

                {/* Thumbnail Images */}
                {car.images.length > 1 && (
                  <div className="flex space-x-2 overflow-x-auto pb-2">
                    {car.images.map((image, index) => (
                      <img
                        key={index}
                        src={image?.url || image}
                        alt={`Thumbnail ${index + 1}`}
                        className={`w-20 h-20 object-cover rounded-lg cursor-pointer border-2 hover:opacity-80 transition-all duration-200 flex-shrink-0 ${
                          index === currentImageIndex ? 'border-green-500 shadow-md' : 'border-gray-200'
                        }`}
                        onClick={() => setCurrentImageIndex(index)}
                      />
                    ))}
                  </div>
                )}
              </>
            ) : (
              <div className="h-96 flex items-center justify-center bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
                <div className="text-center text-gray-400">
                  <CogIcon className="h-16 w-16 mx-auto mb-4" />
                  <p>No images available</p>
                </div>
              </div>
            )}
          </div>

          {/* Car Details - Right Side */}
          <div className="space-y-6">
            {/* Price and Status */}
            <div className="border-b border-gray-200 pb-6">
              <div className="flex items-center justify-between mb-3">
                <div className="text-3xl font-bold text-green-600">
                  {car.price ? `${car.price.toLocaleString()} ETB` : 'Price on request'}
                </div>
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                  car.status === 'approved' ? 'bg-green-100 text-green-800' : 
                  car.status === 'pending' ? 'bg-yellow-100 text-yellow-800' : 
                  'bg-red-100 text-red-800'
                }`}>
                  {car.status === 'approved' ? 'Available' : car.status.charAt(0).toUpperCase() + car.status.slice(1)}
                </span>
              </div>
              {car.negotiable === 'yes' && (
                <p className="text-sm text-gray-500">💰 Price is negotiable</p>
              )}
            </div>

            {/* Vehicle Specifications */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Vehicle Specifications</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                
                <div className="flex items-center space-x-2">
                  <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                    <CalendarIcon className="h-4 w-4 text-blue-600" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs text-gray-500">Year</p>
                    <p className="font-semibold text-gray-900 text-sm">{car.year || 'N/A'}</p>
                  </div>
                </div>

                {car.mileage && (
                  <div className="flex items-center space-x-2">
                    <div className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center flex-shrink-0">
                      <CogIcon className="h-4 w-4 text-orange-600" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs text-gray-500">Mileage</p>
                      <p className="font-semibold text-gray-900 text-sm">{car.mileage.toLocaleString()} km</p>
                    </div>
                  </div>
                )}

                {car.transmission && (
                  <div className="flex items-center space-x-2">
                    <div className="w-8 h-8 bg-indigo-100 rounded-full flex items-center justify-center flex-shrink-0">
                      <BoltIcon className="h-4 w-4 text-indigo-600" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs text-gray-500">Transmission</p>
                      <p className="font-semibold text-gray-900 text-sm capitalize">{car.transmission}</p>
                    </div>
                  </div>
                )}

                {car.fuelType && (
                  <div className="flex items-center space-x-2">
                    <div className="w-8 h-8 bg-red-100 rounded-full flex items-center justify-center flex-shrink-0">
                      <FireIcon className="h-4 w-4 text-red-600" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs text-gray-500">Fuel Type</p>
                      <p className="font-semibold text-gray-900 text-sm capitalize">{car.fuelType}</p>
                    </div>
                  </div>
                )}

                {car.color && (
                  <div className="flex items-center space-x-2">
                    <div className="w-8 h-8 bg-pink-100 rounded-full flex items-center justify-center flex-shrink-0">
                      <PaintBrushIcon className="h-4 w-4 text-pink-600" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs text-gray-500">Color</p>
                      <p className="font-semibold text-gray-900 text-sm capitalize">{car.color}</p>
                    </div>
                  </div>
                )}

                {car.condition && (
                  <div className="flex items-center space-x-2">
                    <div className="w-8 h-8 bg-emerald-100 rounded-full flex items-center justify-center flex-shrink-0">
                      <SparklesIcon className="h-4 w-4 text-emerald-600" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs text-gray-500">Condition</p>
                      <p className="font-semibold text-gray-900 text-sm capitalize">{car.condition}</p>
                    </div>
                  </div>
                )}

                {car.type && (
                  <div className="flex items-center space-x-2">
                    <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center flex-shrink-0">
                      <TagIcon className="h-4 w-4 text-purple-600" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs text-gray-500">Type</p>
                      <p className="font-semibold text-gray-900 text-sm capitalize">{car.type === 'new' ? 'Brand New' : car.type}</p>
                    </div>
                  </div>
                )}

                {car.negotiable && (
                  <div className="flex items-center space-x-2">
                    <div className="w-8 h-8 bg-yellow-100 rounded-full flex items-center justify-center flex-shrink-0">
                      <span className="text-yellow-600 font-bold text-xs">₦</span>
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs text-gray-500">Negotiable</p>
                      <p className="font-semibold text-gray-900 text-sm">{car.negotiable === 'yes' ? 'Yes' : 'No'}</p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Description */}
            {car.description && (
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-3">Description</h3>
                <p className="text-gray-700 leading-relaxed">{car.description}</p>
              </div>
            )}

            {/* Features */}
            {car.features && car.features.length > 0 && (
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-3">Features</h3>
                <div className="flex flex-wrap gap-2">
                  {car.features.map((feature, index) => (
                    <span key={index} className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm font-medium">
                      ✓ {feature}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Location & Date */}
            <div className="border-t border-gray-200 pt-6">
              {car.location && (
                <div className="flex items-center space-x-3 mb-3">
                  <div className="w-10 h-10 bg-cyan-100 rounded-full flex items-center justify-center">
                    <MapPinIcon className="h-5 w-5 text-cyan-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Location</p>
                    <p className="font-semibold text-gray-900">
                      {car.location.subCity}, {car.location.city}
                      {car.location.specificLocation && ` - ${car.location.specificLocation}`}
                    </p>
                  </div>
                </div>
              )}
              
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center">
                  <ClockIcon className="h-5 w-5 text-gray-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-500">Posted</p>
                  <p className="font-semibold text-gray-900">{new Date(car.createdAt).toLocaleDateString()}</p>
                </div>
              </div>
            </div>

            {/* Book Car Button */}
            {car.status === 'approved' && (
              <button
                onClick={handleBookNow}
                className="w-full px-6 py-3 bg-green-600 text-white rounded-lg font-semibold text-lg hover:bg-green-700 transition-colors duration-200 shadow-lg"
              >
                {isAuthenticated ? '🚗 Book This Car' : '🔐 Login to Book'}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Image Modal */}
      {showImageModal && car.images && car.images.length > 0 && (
        <div className="fixed inset-0 bg-black bg-opacity-90 flex items-center justify-center z-50">
          <div className="relative max-w-4xl max-h-full p-4">
            {/* Close button */}
            <button
              onClick={() => setShowImageModal(false)}
              className="absolute top-4 right-4 text-white hover:text-gray-300 z-10"
            >
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>

            {/* Modal Image */}
            <img
              src={car.images[currentImageIndex]?.url || car.images[currentImageIndex]}
              alt={`${car.make} ${car.model} - Full size`}
              className="max-w-full max-h-full object-contain"
            />

            {/* Navigation in modal */}
            {car.images.length > 1 && (
              <>
                <button
                  onClick={handlePrevImage}
                  className="absolute left-4 top-1/2 transform -translate-y-1/2 p-3 rounded-full bg-black/50 text-white hover:bg-black/70 transition-colors duration-200"
                >
                  <ChevronLeftIcon className="h-8 w-8" />
                </button>
                <button
                  onClick={handleNextImage}
                  className="absolute right-4 top-1/2 transform -translate-y-1/2 p-3 rounded-full bg-black/50 text-white hover:bg-black/70 transition-colors duration-200"
                >
                  <ChevronRightIcon className="h-8 w-8" />
                </button>
              </>
            )}

            {/* Image counter in modal */}
            <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 px-4 py-2 bg-black/50 text-white rounded-full">
              {currentImageIndex + 1} of {car.images.length}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CarDetails;