import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { 
  EyeIcon, 
  PencilIcon, 
  TrashIcon,
  MagnifyingGlassIcon,
  FunnelIcon,
  CalendarIcon,
  CurrencyDollarIcon,
  ClockIcon,
  CheckCircleIcon,
  XCircleIcon,
  ChartBarIcon
} from '@heroicons/react/24/outline';

const MyListings = () => {
  const { user } = useAuth();
  const [cars, setCars] = useState([]);
  const [filteredCars, setFilteredCars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('newest');

  useEffect(() => {
    const fetchMyCars = async () => {
      try {
        const currentUserId = user?._id || user?.id;
        
        console.log('Current user:', user);
        console.log('Current user ID:', currentUserId);
        
        if (!currentUserId) {
          console.log('No user ID found');
          setLoading(false);
          return;
        }

        console.log('Fetching cars for user:', currentUserId);
        const response = await fetch('/api/cars/my/listings', {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          }
        });
        
        console.log('Response status:', response.status);
        
        if (!response.ok) {
          console.error('API Error:', response.status, response.statusText);
          const errorText = await response.text();
          console.error('Error details:', errorText);
          
          // If authentication error, try to handle it
          if (response.status === 401) {
            console.log('Authentication failed - token might be expired');
            // You might want to redirect to login or refresh token here
          }
          return;
        }
        
        const data = await response.json();
        console.log('API Response:', data);
        
        if (data.success) {
          setCars(data.data.cars || []);
          setFilteredCars(data.data.cars || []);
        }
      } catch (error) {
        console.error('Error:', error);
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      fetchMyCars();
    }
  }, [user]);

  // Filter and sort cars
  useEffect(() => {
    let filtered = [...cars];

    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter(car => 
        car.make.toLowerCase().includes(searchTerm.toLowerCase()) ||
        car.model.toLowerCase().includes(searchTerm.toLowerCase()) ||
        car.year.toString().includes(searchTerm)
      );
    }

    // Apply status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter(car => car.status === statusFilter);
    }

    // Apply sorting
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'newest':
          return new Date(b.createdAt) - new Date(a.createdAt);
        case 'oldest':
          return new Date(a.createdAt) - new Date(b.createdAt);
        case 'price-high':
          return b.price - a.price;
        case 'price-low':
          return a.price - b.price;
        case 'make':
          return a.make.localeCompare(b.make);
        default:
          return 0;
      }
    });

    setFilteredCars(filtered);
  }, [cars, searchTerm, statusFilter, sortBy]);

  const getStatusBadge = (status) => {
    const statusConfig = {
      pending: { color: 'bg-yellow-100 text-yellow-800 border-yellow-200', icon: ClockIcon },
      approved: { color: 'bg-green-100 text-green-800 border-green-200', icon: CheckCircleIcon },
      rejected: { color: 'bg-red-100 text-red-800 border-red-200', icon: XCircleIcon },
      booked: { color: 'bg-blue-100 text-blue-800 border-blue-200', icon: CurrencyDollarIcon },
      completed: { color: 'bg-purple-100 text-purple-800 border-purple-200', icon: CheckCircleIcon }
    };

    const config = statusConfig[status] || statusConfig.pending;
    const Icon = config.icon;

    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${config.color}`}>
        <Icon className="w-3 h-3 mr-1" />
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    );
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'ETB',
      minimumFractionDigits: 0
    }).format(price);
  };

  const getAnalytics = () => {
    return {
      total: cars.length,
      pending: cars.filter(car => car.status === 'pending').length,
      approved: cars.filter(car => car.status === 'approved').length,
      rejected: cars.filter(car => car.status === 'rejected').length,
      booked: cars.filter(car => car.status === 'booked').length,
      completed: cars.filter(car => car.status === 'completed').length
    };
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto p-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-6"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
                <div className="h-48 bg-gray-200 rounded mb-4"></div>
                <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                <div className="h-4 bg-gray-200 rounded w-1/2"></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const analytics = getAnalytics();

  return (
    <div className="max-w-7xl mx-auto p-4 bg-gray-50 h-screen overflow-hidden flex flex-col">
      {/* Header */}
      <div className="mb-4">
        <h1 className="text-2xl font-bold text-gray-900 mb-1">My Car Listings</h1>
        <p className="text-sm text-gray-600">Manage and track your posted vehicles</p>
      </div>

      {/* Analytics Cards */}
      <div className="grid grid-cols-3 md:grid-cols-6 gap-2 mb-4">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-2">
          <div className="text-center">
            <div className="text-lg font-bold text-gray-900">{analytics.total}</div>
            <div className="text-xs text-gray-500">Total</div>
          </div>
        </div>
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-2">
          <div className="text-center">
            <div className="text-lg font-bold text-yellow-600">{analytics.pending}</div>
            <div className="text-xs text-gray-500">Pending</div>
          </div>
        </div>
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-2">
          <div className="text-center">
            <div className="text-lg font-bold text-green-600">{analytics.approved}</div>
            <div className="text-xs text-gray-500">Approved</div>
          </div>
        </div>
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-2">
          <div className="text-center">
            <div className="text-lg font-bold text-red-600">{analytics.rejected}</div>
            <div className="text-xs text-gray-500">Rejected</div>
          </div>
        </div>
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-2">
          <div className="text-center">
            <div className="text-lg font-bold text-blue-600">{analytics.booked}</div>
            <div className="text-xs text-gray-500">Booked</div>
          </div>
        </div>
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-2">
          <div className="text-center">
            <div className="text-lg font-bold text-purple-600">{analytics.completed}</div>
            <div className="text-xs text-gray-500">Sold</div>
          </div>
        </div>
      </div>

      {/* Filters and Search */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-3 mb-4">
        <div className="flex flex-col md:flex-row gap-2">
          {/* Search */}
          <div className="flex-1">
            <div className="relative">
              <MagnifyingGlassIcon className="h-4 w-4 absolute left-2 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-8 pr-3 py-1.5 text-sm border border-gray-300 rounded focus:ring-1 focus:ring-green-500 focus:border-transparent"
              />
            </div>
          </div>

          {/* Status Filter */}
          <div className="md:w-32">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full px-2 py-1.5 text-sm border border-gray-300 rounded focus:ring-1 focus:ring-green-500 focus:border-transparent"
            >
              <option value="all">All</option>
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
              <option value="booked">Booked</option>
              <option value="completed">Sold</option>
            </select>
          </div>

          {/* Sort */}
          <div className="md:w-32">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full px-2 py-1.5 text-sm border border-gray-300 rounded focus:ring-1 focus:ring-green-500 focus:border-transparent"
            >
              <option value="newest">Newest</option>
              <option value="oldest">Oldest</option>
              <option value="price-high">Price ↓</option>
              <option value="price-low">Price ↑</option>
              <option value="make">A-Z</option>
            </select>
          </div>
        </div>

        {/* Results Count */}
        <div className="mt-2 text-xs text-gray-600">
          {filteredCars.length} of {cars.length} cars
        </div>
      </div>

      {/* Car Listings */}
      <div className="flex-1 overflow-hidden">
        {filteredCars.length === 0 ? (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8 text-center h-full flex flex-col justify-center">
            <div className="text-gray-400 mb-3">
              <svg className="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
              </svg>
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              {cars.length === 0 ? 'No cars posted yet' : 'No cars match your filters'}
            </h3>
            <p className="text-sm text-gray-500 mb-4">
              {cars.length === 0 
                ? 'Start by posting your first car' 
                : 'Try adjusting your filters'
              }
            </p>
            {cars.length === 0 && (
              <button
                onClick={() => window.location.href = '/sell'}
                className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 transition-colors text-sm"
              >
                Post Your First Car
              </button>
            )}
          </div>
        ) : (
          <div className="h-full overflow-y-auto">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
              {filteredCars.map((car) => (
                <div key={car._id} className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow">
                  {/* Car Image */}
                  <div className="relative h-32 bg-gray-200">
                    {car.images && car.images.length > 0 ? (
                      <img
                        src={car.images[0].url || car.images[0]}
                        alt={`${car.make} ${car.model}`}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-gray-400">
                        <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                        </svg>
                      </div>
                    )}
                    
                    {/* Status Badge */}
                    <div className="absolute top-2 right-2">
                      {getStatusBadge(car.status)}
                    </div>
                  </div>

                  {/* Car Details */}
                  <div className="p-3">
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="text-sm font-bold text-gray-900 truncate">
                        {car.make} {car.model}
                      </h3>
                      <span className="text-sm font-bold text-green-600">
                        {formatPrice(car.price)}
                      </span>
                    </div>

                    <div className="text-xs text-gray-600 space-y-1 mb-3">
                      <div>{car.year} • {car.mileage?.toLocaleString()} km</div>
                      <div className="capitalize">{car.transmission} • {car.fuelType}</div>
                      <div className="text-xs text-gray-500">
                        {new Date(car.createdAt).toLocaleDateString()}
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex space-x-1">
                      <button
                        onClick={() => window.location.href = `/cars/${car._id}`}
                        className="flex-1 flex items-center justify-center px-2 py-1.5 border border-gray-300 rounded text-xs font-medium text-gray-700 hover:bg-gray-50 transition-colors"
                      >
                        <EyeIcon className="w-3 h-3 mr-1" />
                        View
                      </button>
                      
                      <button
                        onClick={() => window.location.href = `/cars/${car._id}/edit`}
                        className="flex-1 flex items-center justify-center px-2 py-1.5 bg-green-600 text-white rounded text-xs font-medium hover:bg-green-700 transition-colors"
                      >
                        <PencilIcon className="w-3 h-3 mr-1" />
                        Edit
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MyListings;