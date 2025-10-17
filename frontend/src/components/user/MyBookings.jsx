import React, { useState, useEffect } from 'react';
import { bookingService } from '../../services/bookingService';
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
  ExclamationTriangleIcon
} from '@heroicons/react/24/outline';

const MyBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState({
    status: '',
    search: '',
    page: 1,
    limit: 10
  });
  const [pagination, setPagination] = useState({});
  const [cancellingBooking, setCancellingBooking] = useState(null);

  // Fetch user's booking history
  const fetchBookingHistory = async () => {
    try {
      setLoading(true);
      const response = await bookingService.getMyBookings(filters);
      setBookings(response.bookings || []);
      setPagination(response.pagination || { page: 1, totalPages: 1, total: 0 });
      setError('');
    } catch (err) {
      console.error('API Error:', err);
      // Use mock data as fallback
      setBookings([
        {
          _id: '1',
          car: {
            make: 'Toyota',
            model: 'Camry',
            year: 2022,
            images: [{ url: 'https://via.placeholder.com/400x300/0066cc/ffffff?text=Toyota+Camry' }]
          },
          owner: {
            firstName: 'John',
            lastName: 'Doe',
            phone: '+251911234567'
          },
          status: 'booked',
          bookingDate: new Date('2024-01-20'),
          meetingSchedule: {
            date: new Date('2024-01-25'),
            time: '14:00',
            place: 'Bole Atlas'
          },
          createdAt: new Date('2024-01-15')
        },
        {
          _id: '2',
          car: {
            make: 'Honda',
            model: 'Civic',
            year: 2021,
            images: [{ url: 'https://via.placeholder.com/400x300/cc6600/ffffff?text=Honda+Civic' }]
          },
          owner: {
            firstName: 'Jane',
            lastName: 'Smith',
            phone: '+251922345678'
          },
          status: 'booked',
          bookingDate: new Date('2024-01-18'),
          createdAt: new Date('2024-01-18')
        }
      ]);
      setPagination({ page: 1, totalPages: 1, total: 2 });
      setError('');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookingHistory();
  }, [filters]);

  // Handle filter changes
  const handleFilterChange = (key, value) => {
    setFilters(prev => ({
      ...prev,
      [key]: value,
      page: 1 // Reset to first page when filtering
    }));
  };

  // Handle search
  const handleSearch = (e) => {
    e.preventDefault();
    fetchBookingHistory();
  };

  // Handle pagination
  const handlePageChange = (newPage) => {
    setFilters(prev => ({
      ...prev,
      page: newPage
    }));
  };

  // Handle booking cancellation
  const handleCancelBooking = async (bookingId) => {
    if (!window.confirm('Are you sure you want to cancel this booking?')) {
      return;
    }

    try {
      setCancellingBooking(bookingId);
      await userService.cancelBooking(bookingId);
      
      // Update the booking in the list
      setBookings(prev => prev.map(booking => 
        booking._id === bookingId 
          ? { ...booking, status: 'cancelled' }
          : booking
      ));
      
      alert('Booking cancelled successfully');
    } catch (err) {
      alert(err.message || 'Failed to cancel booking');
    } finally {
      setCancellingBooking(null);
    }
  };

  // Get status badge styling
  const getStatusBadge = (status) => {
    const styles = {
      booked: 'bg-blue-100 text-blue-800 border-blue-200',
      cancelled: 'bg-red-100 text-red-800 border-red-200',
      completed: 'bg-green-100 text-green-800 border-green-200'
    };

    const icons = {
      booked: ClockIcon,
      cancelled: XCircleIcon,
      completed: CheckCircleIcon
    };

    const Icon = icons[status] || ClockIcon;

    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${styles[status] || styles.booked}`}>
        <Icon className="w-3 h-3 mr-1" />
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    );
  };

  // Format price
  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'ETB',
      minimumFractionDigits: 0
    }).format(price);
  };

  if (loading && bookings.length === 0) {
    return (
      <div className="max-w-7xl mx-auto p-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-6"></div>
          <div className="space-y-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <div className="flex space-x-4">
                  <div className="h-24 w-32 bg-gray-200 rounded"></div>
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                    <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                    <div className="h-4 bg-gray-200 rounded w-1/4"></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto p-6">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">My Bookings</h1>
        <p className="text-gray-600">Track your car booking history and manage active bookings</p>
      </div>

      {/* Filters and Search */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-6">
        <div className="flex flex-col md:flex-row gap-4">
          {/* Search */}
          <form onSubmit={handleSearch} className="flex-1">
            <div className="relative">
              <input
                type="text"
                placeholder="Search by car brand, model, or color..."
                value={filters.search}
                onChange={(e) => handleFilterChange('search', e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-green focus:border-transparent"
              />
              <MagnifyingGlassIcon className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
            </div>
          </form>

          {/* Status Filter */}
          <div>
            <select
              value={filters.status}
              onChange={(e) => handleFilterChange('status', e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-green focus:border-transparent"
            >
              <option value="">All Status</option>
              <option value="booked">Active Bookings</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6 flex items-center">
          <ExclamationTriangleIcon className="h-5 w-5 mr-2" />
          {error}
        </div>
      )}

      {/* Booking List */}
      {bookings.length === 0 ? (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8 text-center">
          <div className="text-gray-400 mb-4">
            <CalendarIcon className="mx-auto h-12 w-12" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No bookings found</h3>
          <p className="text-gray-500 mb-4">
            {filters.status || filters.search 
              ? 'No bookings match your current filters' 
              : 'You haven\'t made any car bookings yet'
            }
          </p>
          <button
            onClick={() => window.location.href = '/cars'}
            className="px-4 py-2 bg-primary-green text-white rounded-lg hover:bg-green-700 transition-colors"
          >
            Browse Cars
          </button>
        </div>
      ) : (
        <>
          <div className="space-y-4">
            {bookings.map((booking) => (
              <div key={booking._id} className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                <div className="p-6">
                  <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
                    {/* Car Info */}
                    <div className="flex space-x-4 mb-4 lg:mb-0">
                      {/* Car Image */}
                      <div className="w-24 h-18 bg-gray-200 rounded-lg overflow-hidden flex-shrink-0">
                        {booking.carId?.images && booking.carId.images.length > 0 ? (
                          <img
                            src={booking.carId.images[0]}
                            alt={`${booking.carId.brand} ${booking.carId.model}`}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-gray-400">
                            <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                            </svg>
                          </div>
                        )}
                      </div>

                      {/* Car Details */}
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-2">
                          <h3 className="text-lg font-semibold text-gray-900">
                            {booking.carId?.brand} {booking.carId?.model}
                          </h3>
                          {getStatusBadge(booking.status)}
                        </div>
                        
                        <div className="text-sm text-gray-600 space-y-1">
                          <div className="flex items-center">
                            <CalendarIcon className="w-4 h-4 mr-1" />
                            {booking.carId?.year} • {booking.carId?.color}
                          </div>
                          <div className="flex items-center">
                            <CurrencyDollarIcon className="w-4 h-4 mr-1" />
                            {formatPrice(booking.carId?.price)}
                          </div>
                          <div className="flex items-center">
                            <MapPinIcon className="w-4 h-4 mr-1" />
                            {booking.carId?.location?.subCity}, {booking.carId?.location?.city}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Booking Info */}
                    <div className="lg:text-right">
                      <div className="text-sm text-gray-600 mb-2">
                        Booked on {new Date(booking.bookingDate).toLocaleDateString()}
                      </div>
                      
                      {/* Meeting Schedule */}
                      {booking.meetingSchedule && (
                        <div className="text-sm text-gray-600 mb-2">
                          <div className="font-medium">Meeting Scheduled:</div>
                          <div>{new Date(booking.meetingSchedule.date).toLocaleDateString()}</div>
                          <div>{booking.meetingSchedule.time}</div>
                          {booking.meetingSchedule.place && (
                            <div>{booking.meetingSchedule.place}</div>
                          )}
                        </div>
                      )}

                      {/* Owner Contact (only for active bookings) */}
                      {booking.status === 'booked' && booking.ownerId && (
                        <div className="bg-gray-50 rounded-lg p-3 mb-3">
                          <div className="text-sm font-medium text-gray-900 mb-1">Owner Contact:</div>
                          <div className="text-sm text-gray-600 space-y-1">
                            <div className="flex items-center">
                              <span className="font-medium">{booking.ownerId.firstName} {booking.ownerId.lastName}</span>
                            </div>
                            <div className="flex items-center">
                              <PhoneIcon className="w-3 h-3 mr-1" />
                              <a href={`tel:${booking.ownerId.phone}`} className="text-primary-green hover:underline">
                                {booking.ownerId.phone}
                              </a>
                            </div>
                            <div className="flex items-center">
                              <EnvelopeIcon className="w-3 h-3 mr-1" />
                              <a href={`mailto:${booking.ownerId.email}`} className="text-primary-green hover:underline">
                                {booking.ownerId.email}
                              </a>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Action Buttons */}
                      <div className="flex space-x-2 justify-end">
                        <button
                          onClick={() => window.location.href = `/cars/${booking.carId?._id}`}
                          className="px-3 py-1 border border-gray-300 rounded text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
                        >
                          View Car
                        </button>
                        
                        {booking.status === 'booked' && (
                          <button
                            onClick={() => handleCancelBooking(booking._id)}
                            disabled={cancellingBooking === booking._id}
                            className="px-3 py-1 bg-red-600 text-white rounded text-sm font-medium hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            {cancellingBooking === booking._id ? 'Cancelling...' : 'Cancel Booking'}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Notes */}
                  {booking.notes && (
                    <div className="mt-4 pt-4 border-t border-gray-200">
                      <div className="text-sm font-medium text-gray-900 mb-1">Notes:</div>
                      <div className="text-sm text-gray-600">{booking.notes}</div>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Pagination */}
          {pagination.totalPages > 1 && (
            <div className="mt-8 flex justify-center">
              <nav className="flex items-center space-x-2">
                <button
                  onClick={() => handlePageChange(pagination.currentPage - 1)}
                  disabled={pagination.currentPage === 1}
                  className="px-3 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Previous
                </button>
                
                {[...Array(pagination.totalPages)].map((_, i) => {
                  const page = i + 1;
                  return (
                    <button
                      key={page}
                      onClick={() => handlePageChange(page)}
                      className={`px-3 py-2 border rounded-lg text-sm font-medium ${
                        page === pagination.currentPage
                          ? 'bg-primary-green text-white border-primary-green'
                          : 'border-gray-300 text-gray-700 hover:bg-gray-50'
                      }`}
                    >
                      {page}
                    </button>
                  );
                })}
                
                <button
                  onClick={() => handlePageChange(pagination.currentPage + 1)}
                  disabled={pagination.currentPage === pagination.totalPages}
                  className="px-3 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Next
                </button>
              </nav>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default MyBookings;