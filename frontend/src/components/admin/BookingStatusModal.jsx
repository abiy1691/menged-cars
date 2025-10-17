import { useState } from 'react';
import { motion } from 'framer-motion';

const BookingStatusModal = ({ booking, onClose, onStatusUpdate }) => {
  const [selectedStatus, setSelectedStatus] = useState(booking.status);
  const [finalPrice, setFinalPrice] = useState(booking.finalPrice || booking.car.price);
  const [cancellationReason, setCancellationReason] = useState('');
  const [notes, setNotes] = useState('');

  const statusOptions = [
    { value: 'booked', label: 'Pending', color: 'yellow', description: 'Booking is pending meeting schedule' },
    { value: 'scheduled', label: 'Scheduled', color: 'purple', description: 'Meeting has been scheduled' },
    { value: 'completed', label: 'Completed', color: 'green', description: 'Sale has been completed successfully' },
    { value: 'cancelled', label: 'Cancelled', color: 'red', description: 'Booking has been cancelled' }
  ];

  const getStatusColor = (status) => {
    const option = statusOptions.find(opt => opt.value === status);
    return option ? option.color : 'gray';
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    const updateData = { notes };
    
    if (selectedStatus === 'completed') {
      if (!finalPrice || finalPrice <= 0) {
        alert('Please enter a valid final price');
        return;
      }
      updateData.finalPrice = finalPrice;
      updateData.commission = finalPrice * 0.02;
      updateData.completedDate = new Date();
    }
    
    if (selectedStatus === 'cancelled') {
      if (!cancellationReason.trim()) {
        alert('Please provide a cancellation reason');
        return;
      }
      updateData.cancellationReason = cancellationReason;
      updateData.cancelledDate = new Date();
    }

    onStatusUpdate(booking._id, selectedStatus, updateData);
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-ET', {
      style: 'currency',
      currency: 'ETB',
      minimumFractionDigits: 0
    }).format(price);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Update Booking Status</h2>
            <p className="text-gray-600">
              {booking.car.year} {booking.car.make} {booking.car.model}
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Current Status */}
          <div className="bg-gray-50 p-4 rounded-lg">
            <h3 className="text-sm font-medium text-gray-900 mb-2">Current Status</h3>
            <div className="flex items-center space-x-2">
              <span className={`px-3 py-1 rounded-full text-sm font-medium bg-${getStatusColor(booking.status)}-100 text-${getStatusColor(booking.status)}-800`}>
                {statusOptions.find(opt => opt.value === booking.status)?.label}
              </span>
              <span className="text-sm text-gray-600">
                since {new Date(booking.bookingDate).toLocaleDateString()}
              </span>
            </div>
          </div>

          {/* Status Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              New Status
            </label>
            <div className="space-y-3">
              {statusOptions.map((option) => (
                <label
                  key={option.value}
                  className={`flex items-start p-4 border rounded-lg cursor-pointer transition-colors ${
                    selectedStatus === option.value
                      ? `border-${option.color}-500 bg-${option.color}-50`
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <input
                    type="radio"
                    name="status"
                    value={option.value}
                    checked={selectedStatus === option.value}
                    onChange={(e) => setSelectedStatus(e.target.value)}
                    className={`mt-1 text-${option.color}-600 focus:ring-${option.color}-500`}
                  />
                  <div className="ml-3">
                    <div className="flex items-center space-x-2">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium bg-${option.color}-100 text-${option.color}-800`}>
                        {option.label}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 mt-1">{option.description}</p>
                  </div>
                </label>
              ))}
            </div>
          </div>

          {/* Completion Details */}
          {selectedStatus === 'completed' && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="space-y-4 p-4 bg-green-50 rounded-lg border border-green-200"
            >
              <h4 className="text-sm font-medium text-green-800">Sale Completion Details</h4>
              
              <div>
                <label className="block text-sm font-medium text-green-700 mb-2">
                  Final Sale Price (ETB) *
                </label>
                <input
                  type="number"
                  value={finalPrice}
                  onChange={(e) => setFinalPrice(Number(e.target.value))}
                  className="w-full px-3 py-2 border border-green-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                  placeholder="Enter final sale price"
                  required
                />
                <div className="mt-2 text-sm text-green-600">
                  <div>Original Price: {formatPrice(booking.car.price)}</div>
                  <div>Commission (2%): {formatPrice(finalPrice * 0.02)}</div>
                  <div className="font-medium">Owner Receives: {formatPrice(finalPrice * 0.98)}</div>
                </div>
              </div>
            </motion.div>
          )}

          {/* Cancellation Details */}
          {selectedStatus === 'cancelled' && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="space-y-4 p-4 bg-red-50 rounded-lg border border-red-200"
            >
              <h4 className="text-sm font-medium text-red-800">Cancellation Details</h4>
              
              <div>
                <label className="block text-sm font-medium text-red-700 mb-2">
                  Cancellation Reason *
                </label>
                <textarea
                  value={cancellationReason}
                  onChange={(e) => setCancellationReason(e.target.value)}
                  className="w-full px-3 py-2 border border-red-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500"
                  rows={3}
                  placeholder="Please provide a reason for cancellation..."
                  required
                />
              </div>
            </motion.div>
          )}

          {/* Additional Notes */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Additional Notes (Optional)
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-green"
              rows={3}
              placeholder="Add any additional notes about this status update..."
            />
          </div>

          {/* Booking Details Summary */}
          <div className="bg-gray-50 p-4 rounded-lg">
            <h4 className="text-sm font-medium text-gray-900 mb-3">Booking Summary</h4>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-gray-500">Customer:</span>
                <div className="font-medium">
                  {booking.customer.firstName} {booking.customer.lastName}
                </div>
                <div className="text-gray-600">{booking.customer.phone}</div>
              </div>
              <div>
                <span className="text-gray-500">Owner:</span>
                <div className="font-medium">
                  {booking.owner.firstName} {booking.owner.lastName}
                </div>
                <div className="text-gray-600">{booking.owner.phone}</div>
              </div>
              <div>
                <span className="text-gray-500">Booking Date:</span>
                <div className="font-medium">
                  {new Date(booking.bookingDate).toLocaleDateString()}
                </div>
              </div>
              <div>
                <span className="text-gray-500">Car Price:</span>
                <div className="font-medium">{formatPrice(booking.car.price)}</div>
              </div>
            </div>
            
            {booking.meetingSchedule && (
              <div className="mt-3 pt-3 border-t border-gray-200">
                <span className="text-gray-500">Meeting Scheduled:</span>
                <div className="font-medium">
                  {new Date(booking.meetingSchedule.date).toLocaleDateString()} at {booking.meetingSchedule.time}
                </div>
                <div className="text-gray-600">{booking.meetingSchedule.place}</div>
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex justify-end space-x-3 pt-6 border-t border-gray-200">
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-2 text-gray-600 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2 bg-primary-green text-white rounded-md hover:bg-green-700 transition-colors"
            >
              Update Status
            </button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
};

export default BookingStatusModal;