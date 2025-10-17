import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import BookingCard from './BookingCard';
import MeetingScheduleModal from './MeetingScheduleModal';
import BookingStatusModal from './BookingStatusModal';

const BookingManagement = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('bookingDate');
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    scheduled: 0,
    completed: 0,
    cancelled: 0
  });

  const filterOptions = [
    { value: 'all', label: 'All Bookings' },
    { value: 'booked', label: 'Pending' },
    { value: 'scheduled', label: 'Scheduled' },
    { value: 'completed', label: 'Completed' },
    { value: 'cancelled', label: 'Cancelled' }
  ];

  const sortOptions = [
    { value: 'bookingDate', label: 'Booking Date' },
    { value: 'meetingDate', label: 'Meeting Date' },
    { value: 'carPrice', label: 'Car Price' },
    { value: 'customerName', label: 'Customer Name' }
  ];

  useEffect(() => {
    fetchBookings();
  }, [filter, searchTerm, sortBy]);

  const fetchBookings = async () => {
    try {
      setLoading(true);
      // Mock data - replace with actual API call
      const mockBookings = [
        {
          _id: '1',
          car: {
            _id: 'car1',
            make: 'Toyota',
            model: 'Camry',
            year: 2020,
            price: 850000,
            images: [{ url: 'https://via.placeholder.com/300x200/0066cc/ffffff?text=Toyota+Camry' }]
          },
          customer: {
            _id: 'customer1',
            firstName: 'John',
            lastName: 'Doe',
            phone: '+251911234567',
            email: 'john@example.com'
          },
          owner: {
            _id: 'owner1',
            firstName: 'Jane',
            lastName: 'Smith',
            phone: '+251922345678',
            email: 'jane@example.com'
          },
          status: 'booked',
          bookingDate: new Date('2024-01-15'),
          notes: 'Interested in immediate purchase',
          meetingSchedule: null,
          priority: 'high'
        },
        {
          _id: '2',
          car: {
            _id: 'car2',
            make: 'Honda',
            model: 'Civic',
            year: 2019,
            price: 720000,
            images: [{ url: 'https://via.placeholder.com/300x200/cc6600/ffffff?text=Honda+Civic' }]
          },
          customer: {
            _id: 'customer2',
            firstName: 'Alice',
            lastName: 'Johnson',
            phone: '+251933456789',
            email: 'alice@example.com'
          },
          owner: {
            _id: 'owner2',
            firstName: 'Bob',
            lastName: 'Wilson',
            phone: '+251944567890',
            email: 'bob@example.com'
          },
          status: 'scheduled',
          bookingDate: new Date('2024-01-14'),
          notes: 'Looking for family car',
          meetingSchedule: {
            date: new Date('2024-01-20'),
            time: '14:00',
            place: 'Bole Atlas, near Edna Mall',
            notes: 'Customer will bring mechanic for inspection'
          },
          priority: 'medium'
        },
        {
          _id: '3',
          car: {
            _id: 'car3',
            make: 'Hyundai',
            model: 'Elantra',
            year: 2021,
            price: 950000,
            images: [{ url: 'https://via.placeholder.com/300x200/009900/ffffff?text=Hyundai+Elantra' }]
          },
          customer: {
            _id: 'customer3',
            firstName: 'Michael',
            lastName: 'Brown',
            phone: '+251944567890',
            email: 'michael@example.com'
          },
          owner: {
            _id: 'owner3',
            firstName: 'Sarah',
            lastName: 'Davis',
            phone: '+251955678901',
            email: 'sarah@example.com'
          },
          status: 'completed',
          bookingDate: new Date('2024-01-10'),
          completedDate: new Date('2024-01-18'),
          finalPrice: 920000,
          commission: 18400,
          notes: 'Quick sale needed',
          meetingSchedule: {
            date: new Date('2024-01-16'),
            time: '10:00',
            place: 'Merkato, near Anwar Mosque',
            notes: 'Completed successfully'
          },
          priority: 'low'
        }
      ];

      // Calculate stats
      const newStats = {
        total: mockBookings.length,
        pending: mockBookings.filter(b => b.status === 'booked').length,
        scheduled: mockBookings.filter(b => b.status === 'scheduled').length,
        completed: mockBookings.filter(b => b.status === 'completed').length,
        cancelled: mockBookings.filter(b => b.status === 'cancelled').length
      };
      setStats(newStats);

      // Filter and sort bookings
      let filteredBookings = mockBookings;
      
      // Apply status filter
      if (filter !== 'all') {
        filteredBookings = filteredBookings.filter(booking => booking.status === filter);
      }

      // Apply search filter
      if (searchTerm) {
        filteredBookings = filteredBookings.filter(booking =>
          booking.customer.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
          booking.customer.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
          booking.car.make.toLowerCase().includes(searchTerm.toLowerCase()) ||
          booking.car.model.toLowerCase().includes(searchTerm.toLowerCase())
        );
      }

      // Apply sorting
      filteredBookings.sort((a, b) => {
        switch (sortBy) {
          case 'bookingDate':
            return new Date(b.bookingDate) - new Date(a.bookingDate);
          case 'meetingDate':
            if (!a.meetingSchedule && !b.meetingSchedule) return 0;
            if (!a.meetingSchedule) return 1;
            if (!b.meetingSchedule) return -1;
            return new Date(a.meetingSchedule.date) - new Date(b.meetingSchedule.date);
          case 'carPrice':
            return b.car.price - a.car.price;
          case 'customerName':
            return `${a.customer.firstName} ${a.customer.lastName}`.localeCompare(
              `${b.customer.firstName} ${b.customer.lastName}`
            );
          default:
            return 0;
        }
      });

      setBookings(filteredBookings);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching bookings:', error);
      setLoading(false);
    }
  };

  const handleScheduleMeeting = (booking) => {
    setSelectedBooking(booking);
    setShowScheduleModal(true);
  };

  const handleUpdateStatus = (booking) => {
    setSelectedBooking(booking);
    setShowStatusModal(true);
  };

  const handleCompleteBooking = async (bookingId, finalPrice) => {
    try {
      // API call to complete booking
      console.log('Completing booking:', bookingId, 'Final price:', finalPrice);
      
      // Update local state
      setBookings(prev => prev.map(booking => 
        booking._id === bookingId 
          ? { 
              ...booking, 
              status: 'completed',
              finalPrice,
              commission: finalPrice * 0.02,
              completedDate: new Date()
            }
          : booking
      ));
      
      // Refresh bookings to update stats
      fetchBookings();
    } catch (error) {
      console.error('Error completing booking:', error);
    }
  };

  const handleCancelBooking = async (bookingId, reason) => {
    try {
      // API call to cancel booking
      console.log('Cancelling booking:', bookingId, 'Reason:', reason);
      
      // Update local state
      setBookings(prev => prev.map(booking => 
        booking._id === bookingId 
          ? { 
              ...booking, 
              status: 'cancelled',
              cancellationReason: reason,
              cancelledDate: new Date()
            }
          : booking
      ));
      
      fetchBookings();
    } catch (error) {
      console.error('Error cancelling booking:', error);
    }
  };

  const handleMeetingScheduled = (bookingId, meetingData) => {
    // Update the booking with meeting schedule
    setBookings(prev => prev.map(booking => 
      booking._id === bookingId 
        ? { 
            ...booking, 
            meetingSchedule: meetingData,
            status: 'scheduled'
          }
        : booking
    ));
    setShowScheduleModal(false);
    setSelectedBooking(null);
    fetchBookings(); // Refresh to update stats
  };

  const handleStatusUpdate = (bookingId, newStatus, data = {}) => {
    setBookings(prev => prev.map(booking => 
      booking._id === bookingId 
        ? { ...booking, status: newStatus, ...data }
        : booking
    ));
    setShowStatusModal(false);
    setSelectedBooking(null);
    fetchBookings(); // Refresh to update stats
  };

  return (
    <div className="space-y-6">
      {/* Header with Stats */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Booking Management</h2>
            <p className="mt-1 text-gray-600">Coordinate meetings and manage car sales</p>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
          <div className="bg-blue-50 p-4 rounded-lg">
            <div className="text-2xl font-bold text-blue-600">{stats.total}</div>
            <div className="text-sm text-blue-800">Total Bookings</div>
          </div>
          <div className="bg-yellow-50 p-4 rounded-lg">
            <div className="text-2xl font-bold text-yellow-600">{stats.pending}</div>
            <div className="text-sm text-yellow-800">Pending</div>
          </div>
          <div className="bg-purple-50 p-4 rounded-lg">
            <div className="text-2xl font-bold text-purple-600">{stats.scheduled}</div>
            <div className="text-sm text-purple-800">Scheduled</div>
          </div>
          <div className="bg-green-50 p-4 rounded-lg">
            <div className="text-2xl font-bold text-green-600">{stats.completed}</div>
            <div className="text-sm text-green-800">Completed</div>
          </div>
          <div className="bg-red-50 p-4 rounded-lg">
            <div className="text-2xl font-bold text-red-600">{stats.cancelled}</div>
            <div className="text-sm text-red-800">Cancelled</div>
          </div>
        </div>

        {/* Filters and Search */}
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Search Bookings
            </label>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by customer name or car..."
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-green focus:border-transparent"
            />
          </div>
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Filter by Status
            </label>
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-green focus:border-transparent"
            >
              {filterOptions.map(option => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Sort by
            </label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-green focus:border-transparent"
            >
              {sortOptions.map(option => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Bookings List */}
      {loading ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {[...Array(4)].map((_, index) => (
            <div key={index} className="bg-white rounded-lg shadow-sm p-6 animate-pulse">
              <div className="flex space-x-4">
                <div className="w-24 h-24 bg-gray-200 rounded-lg"></div>
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                  <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                  <div className="h-4 bg-gray-200 rounded w-2/3"></div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : bookings.length === 0 ? (
        <div className="bg-white rounded-lg shadow-sm p-12 text-center">
          <div className="text-gray-400 text-6xl mb-4">📋</div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No bookings found</h3>
          <p className="text-gray-500">
            {searchTerm 
              ? `No bookings match your search "${searchTerm}"`
              : filter === 'all' 
                ? 'No bookings have been created yet.'
                : `No ${filter} bookings found.`
            }
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          <AnimatePresence>
            {bookings.map((booking, index) => (
              <motion.div
                key={booking._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3, delay: index * 0.1 }}
              >
                <BookingCard
                  booking={booking}
                  onScheduleMeeting={handleScheduleMeeting}
                  onCompleteBooking={handleCompleteBooking}
                  onCancelBooking={handleCancelBooking}
                  onUpdateStatus={handleUpdateStatus}
                />
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* Meeting Schedule Modal */}
      <AnimatePresence>
        {showScheduleModal && selectedBooking && (
          <MeetingScheduleModal
            booking={selectedBooking}
            onClose={() => {
              setShowScheduleModal(false);
              setSelectedBooking(null);
            }}
            onSchedule={handleMeetingScheduled}
          />
        )}
      </AnimatePresence>

      {/* Booking Status Modal */}
      <AnimatePresence>
        {showStatusModal && selectedBooking && (
          <BookingStatusModal
            booking={selectedBooking}
            onClose={() => {
              setShowStatusModal(false);
              setSelectedBooking(null);
            }}
            onStatusUpdate={handleStatusUpdate}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

export default BookingManagement;