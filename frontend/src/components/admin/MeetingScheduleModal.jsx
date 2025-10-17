import { useState } from 'react';
import { motion } from 'framer-motion';

const MeetingScheduleModal = ({ booking, onClose, onSchedule }) => {
  const [formData, setFormData] = useState({
    date: booking.meetingSchedule?.date ? 
      new Date(booking.meetingSchedule.date).toISOString().split('T')[0] : '',
    time: booking.meetingSchedule?.time || '',
    place: booking.meetingSchedule?.place || '',
    notes: booking.meetingSchedule?.notes || ''
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      // API call to schedule meeting
      const meetingData = {
        date: new Date(formData.date),
        time: formData.time,
        place: formData.place,
        notes: formData.notes
      };

      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      onSchedule(booking._id, meetingData);
    } catch (error) {
      console.error('Error scheduling meeting:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  // Popular meeting locations in Addis Ababa
  const popularLocations = [
    'Bole Atlas, near Edna Mall',
    'Megenagna, near Friendship City Center',
    'Piazza, near St. George Cathedral',
    'CMC, near Mebrat Hail',
    'Kazanchis, near ECA',
    'Mexico, near Meskel Square',
    'Sarbet, near Addis Ababa Stadium'
  ];

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-gray-900">
              {booking.meetingSchedule ? 'Edit Meeting' : 'Schedule Meeting'}
            </h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        {/* Car and Participants Info */}
        <div className="px-6 py-4 bg-gray-50 border-b border-gray-200">
          <div className="flex items-center space-x-4">
            <img
              src={booking.car.images[0]?.url || '/api/placeholder/60/60'}
              alt={`${booking.car.make} ${booking.car.model}`}
              className="w-16 h-16 object-cover rounded-lg"
            />
            <div>
              <h3 className="font-semibold text-gray-900">
                {booking.car.year} {booking.car.make} {booking.car.model}
              </h3>
              <p className="text-sm text-gray-600">
                Customer: {booking.customer.firstName} {booking.customer.lastName}
              </p>
              <p className="text-sm text-gray-600">
                Owner: {booking.owner.firstName} {booking.owner.lastName}
              </p>
            </div>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="px-6 py-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Date */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Meeting Date *
              </label>
              <input
                type="date"
                name="date"
                value={formData.date}
                onChange={handleChange}
                min={new Date().toISOString().split('T')[0]}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-green focus:border-transparent"
              />
            </div>

            {/* Time */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Meeting Time *
              </label>
              <input
                type="time"
                name="time"
                value={formData.time}
                onChange={handleChange}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-green focus:border-transparent"
              />
            </div>
          </div>

          {/* Location */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Meeting Place *
            </label>
            <input
              type="text"
              name="place"
              value={formData.place}
              onChange={handleChange}
              placeholder="Enter meeting location"
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-green focus:border-transparent"
            />
            
            {/* Popular Locations */}
            <div className="mt-2">
              <p className="text-sm text-gray-600 mb-2">Popular locations:</p>
              <div className="flex flex-wrap gap-2">
                {popularLocations.map((location, index) => (
                  <button
                    key={index}
                    type="button"
                    onClick={() => setFormData({ ...formData, place: location })}
                    className="px-3 py-1 text-xs bg-gray-100 text-gray-700 rounded-full hover:bg-gray-200 transition-colors"
                  >
                    {location}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Meeting Notes
            </label>
            <textarea
              name="notes"
              value={formData.notes}
              onChange={handleChange}
              rows={4}
              placeholder="Add any special instructions or notes for the meeting..."
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-green focus:border-transparent"
            />
          </div>

          {/* Contact Information Display */}
          <div className="bg-blue-50 rounded-lg p-4">
            <h4 className="text-sm font-medium text-blue-900 mb-2">Contact Information</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div>
                <p className="font-medium text-blue-800">Customer</p>
                <p className="text-blue-700">{booking.customer.phone}</p>
                <p className="text-blue-700">{booking.customer.email}</p>
              </div>
              <div>
                <p className="font-medium text-blue-800">Owner</p>
                <p className="text-blue-700">{booking.owner.phone}</p>
                <p className="text-blue-700">{booking.owner.email}</p>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex space-x-4 pt-4">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 bg-primary-green text-white px-6 py-3 rounded-lg hover:bg-green-700 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <div className="flex items-center justify-center">
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                  Scheduling...
                </div>
              ) : (
                booking.meetingSchedule ? 'Update Meeting' : 'Schedule Meeting'
              )}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="flex-1 bg-gray-300 text-gray-700 px-6 py-3 rounded-lg hover:bg-gray-400 transition-colors font-medium"
            >
              Cancel
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};

export default MeetingScheduleModal;