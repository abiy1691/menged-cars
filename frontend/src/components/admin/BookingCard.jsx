import { useState } from 'react';
import { motion } from 'framer-motion';

const BookingCard = ({ booking, onScheduleMeeting, onCompleteBooking, onCancelBooking, onUpdateStatus }) => {
  const [showCompleteForm, setShowCompleteForm] = useState(false);
  const [finalPrice, setFinalPrice] = useState(booking.finalPrice || booking.car.price);
  const [showActions, setShowActions] = useState(false);

  const getStatusColor = (status) => {
    switch (status) {
      case 'booked':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'scheduled':
        return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'completed':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'cancelled':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high':
        return 'bg-red-500';
      case 'medium':
        return 'bg-yellow-500';
      case 'low':
        return 'bg-green-500';
      default:
        return 'bg-gray-500';
    }
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const formatTime = (time) => {
    return new Date(`2000-01-01T${time}`).toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
  };

  const handleComplete = () => {
    onCompleteBooking(booking._id, finalPrice);
    setShowCompleteForm(false);
  };

  return (
    <motion.div
      className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow"
      onHoverStart={() => setShowActions(true)}
      onHoverEnd={() => setShowActions(false)}
    >
      {/* Header */}
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-start justify-between">
          <div className="flex space-x-4">
            <div className="relative">
              <img
                src={booking.car.images[0]?.url || 'https://via.placeholder.com/80x80/cccccc/ffffff?text=No+Image'}
                alt={`${booking.car.make} ${booking.car.model}`}
                className="w-20 h-20 object-cover rounded-lg"
              />
              {booking.priority && (
                <div className={`absolute -top-1 -right-1 w-3 h-3 rounded-full ${getPriorityColor(booking.priority)}`}></div>
              )}
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">
                {booking.car.year} {booking.car.make} {booking.car.model}
              </h3>
              <p className="text-sm text-gray-600">
                Price: {booking.car.price.toLocaleString()} ETB
              </p>
              {booking.finalPrice && booking.finalPrice !== booking.car.price && (
                <p className="text-sm text-green-600 font-medium">
                  Final: {booking.finalPrice.toLocaleString()} ETB
                </p>
              )}
              <p className="text-sm text-gray-500">
                Booked on {formatDate(booking.bookingDate)}
              </p>
            </div>
          </div>
          <div className="flex flex-col items-end space-y-2">
            <span className={`px-3 py-1 rounded-full text-sm font-medium border ${getStatusColor(booking.status)}`}>
              {booking.status === 'scheduled' ? 'Scheduled' : booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
            </span>
            {booking.priority && (
              <span className={`px-2 py-1 rounded text-xs font-medium text-white ${getPriorityColor(booking.priority)}`}>
                {booking.priority.toUpperCase()}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Customer & Owner Info */}
      <div className="p-6 border-b border-gray-200">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h4 className="text-sm font-medium text-gray-900 mb-2">Customer</h4>
            <div className="space-y-1">
              <p className="text-sm text-gray-600">
                {booking.customer.firstName} {booking.customer.lastName}
              </p>
              <p className="text-sm text-gray-600">{booking.customer.phone}</p>
              <p className="text-sm text-gray-600">{booking.customer.email}</p>
            </div>
          </div>
          <div>
            <h4 className="text-sm font-medium text-gray-900 mb-2">Owner</h4>
            <div className="space-y-1">
              <p className="text-sm text-gray-600">
                {booking.owner.firstName} {booking.owner.lastName}
              </p>
              <p className="text-sm text-gray-600">{booking.owner.phone}</p>
              <p className="text-sm text-gray-600">{booking.owner.email}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Meeting Schedule */}
      {booking.meetingSchedule && (
        <div className="p-6 border-b border-gray-200 bg-green-50">
          <h4 className="text-sm font-medium text-gray-900 mb-2">Meeting Scheduled</h4>
          <div className="space-y-1">
            <p className="text-sm text-gray-600">
              📅 {formatDate(booking.meetingSchedule.date)} at {formatTime(booking.meetingSchedule.time)}
            </p>
            <p className="text-sm text-gray-600">
              📍 {booking.meetingSchedule.place}
            </p>
            {booking.meetingSchedule.notes && (
              <p className="text-sm text-gray-600">
                📝 {booking.meetingSchedule.notes}
              </p>
            )}
          </div>
        </div>
      )}

      {/* Notes */}
      {booking.notes && (
        <div className="p-6 border-b border-gray-200">
          <h4 className="text-sm font-medium text-gray-900 mb-2">Customer Notes</h4>
          <p className="text-sm text-gray-600">{booking.notes}</p>
        </div>
      )}

      {/* Completion/Cancellation Details */}
      {booking.status === 'completed' && (
        <div className="p-6 border-b border-gray-200 bg-green-50">
          <h4 className="text-sm font-medium text-green-800 mb-2">Sale Completed</h4>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-green-600">Final Price:</span>
              <span className="ml-2 font-medium">{booking.finalPrice?.toLocaleString()} ETB</span>
            </div>
            <div>
              <span className="text-green-600">Commission:</span>
              <span className="ml-2 font-medium">{booking.commission?.toLocaleString()} ETB</span>
            </div>
            <div className="col-span-2">
              <span className="text-green-600">Completed:</span>
              <span className="ml-2 font-medium">{formatDate(booking.completedDate)}</span>
            </div>
          </div>
        </div>
      )}

      {booking.status === 'cancelled' && (
        <div className="p-6 border-b border-gray-200 bg-red-50">
          <h4 className="text-sm font-medium text-red-800 mb-2">Booking Cancelled</h4>
          <div className="space-y-1 text-sm">
            <div>
              <span className="text-red-600">Cancelled:</span>
              <span className="ml-2 font-medium">{formatDate(booking.cancelledDate)}</span>
            </div>
            {booking.cancellationReason && (
              <div>
                <span className="text-red-600">Reason:</span>
                <span className="ml-2 text-red-700">{booking.cancellationReason}</span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Actions */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: showActions || showCompleteForm ? 1 : 0 }}
        className="p-6"
      >
        {booking.status === 'booked' && (
          <div className="flex flex-col sm:flex-row gap-3">
            <button
              onClick={() => onScheduleMeeting(booking)}
              className="flex-1 bg-primary-green text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors text-sm font-medium"
            >
              📅 {booking.meetingSchedule ? 'Edit Meeting' : 'Schedule Meeting'}
            </button>
            
            <button
              onClick={() => onUpdateStatus(booking)}
              className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
            >
              📝 Update Status
            </button>
          </div>
        )}

        {booking.status === 'scheduled' && (
          <div className="flex flex-col sm:flex-row gap-3">
            <button
              onClick={() => setShowCompleteForm(!showCompleteForm)}
              className="flex-1 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors text-sm font-medium"
            >
              ✅ Complete Sale
            </button>
            
            <button
              onClick={() => onScheduleMeeting(booking)}
              className="flex-1 bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700 transition-colors text-sm font-medium"
            >
              ✏️ Edit Meeting
            </button>

            <button
              onClick={() => onUpdateStatus(booking)}
              className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
            >
              📝 Update Status
            </button>
          </div>
        )}

        {(booking.status === 'completed' || booking.status === 'cancelled') && (
          <div className="flex justify-center">
            <button
              onClick={() => onUpdateStatus(booking)}
              className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors text-sm font-medium"
            >
              📝 View Details
            </button>
          </div>
        )}

        {/* Complete Sale Form */}
        {showCompleteForm && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mt-4 p-4 bg-green-50 rounded-lg border border-green-200"
          >
            <h5 className="text-sm font-medium text-green-800 mb-3">Complete Sale</h5>
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-green-700 mb-1">
                  Final Sale Price (ETB)
                </label>
                <input
                  type="number"
                  value={finalPrice}
                  onChange={(e) => setFinalPrice(Number(e.target.value))}
                  className="w-full px-3 py-2 border border-green-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  placeholder="Enter final sale price"
                />
                <div className="text-xs text-green-600 mt-1 space-y-1">
                  <div>Commission (2%): {(finalPrice * 0.02).toLocaleString()} ETB</div>
                  <div>Owner receives: {(finalPrice * 0.98).toLocaleString()} ETB</div>
                </div>
              </div>
              <div className="flex space-x-3">
                <button
                  onClick={handleComplete}
                  className="flex-1 bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 transition-colors text-sm font-medium"
                >
                  Confirm Sale
                </button>
                <button
                  onClick={() => setShowCompleteForm(false)}
                  className="flex-1 bg-gray-300 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-400 transition-colors text-sm font-medium"
                >
                  Cancel
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </motion.div>
    </motion.div>
  );
};

export default BookingCard;