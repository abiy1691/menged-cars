import React, { useState, useEffect } from 'react';
import { 
  BellIcon, 
  EnvelopeIcon, 
  DevicePhoneMobileIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon
} from '@heroicons/react/24/outline';
import api from '../../services/api';

const NotificationPreferences = () => {
  const [preferences, setPreferences] = useState({
    email: true,
    push: true,
    carMatches: true,
    bookingUpdates: true,
    systemAnnouncements: true
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  // Fetch current preferences
  useEffect(() => {
    fetchPreferences();
  }, []);

  const fetchPreferences = async () => {
    try {
      const response = await api.get('/notifications/preferences');
      setPreferences(response.data.data.preferences);
    } catch (error) {
      console.error('Failed to fetch preferences:', error);
      setMessage({
        type: 'error',
        text: 'Failed to load notification preferences'
      });
    } finally {
      setLoading(false);
    }
  };

  const updatePreferences = async (newPreferences) => {
    setSaving(true);
    try {
      await api.patch('/notifications/preferences', {
        preferences: newPreferences
      });
      
      setPreferences(newPreferences);
      setMessage({
        type: 'success',
        text: 'Notification preferences updated successfully'
      });
      
      // Clear message after 3 seconds
      setTimeout(() => setMessage({ type: '', text: '' }), 3000);
    } catch (error) {
      console.error('Failed to update preferences:', error);
      setMessage({
        type: 'error',
        text: 'Failed to update notification preferences'
      });
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = (key) => {
    const newPreferences = {
      ...preferences,
      [key]: !preferences[key]
    };
    updatePreferences(newPreferences);
  };

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow p-6">
        <div className="animate-pulse">
          <div className="h-6 bg-gray-200 rounded w-1/3 mb-4"></div>
          <div className="space-y-4">
            {[1, 2, 3, 4, 5].map(i => (
              <div key={i} className="flex items-center justify-between">
                <div className="h-4 bg-gray-200 rounded w-2/3"></div>
                <div className="h-6 bg-gray-200 rounded w-12"></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow">
      <div className="px-6 py-4 border-b border-gray-200">
        <div className="flex items-center">
          <BellIcon className="h-6 w-6 text-green-600 mr-2" />
          <h2 className="text-lg font-semibold text-gray-900">
            Notification Preferences
          </h2>
        </div>
        <p className="text-sm text-gray-600 mt-1">
          Choose how you want to be notified about important updates
        </p>
      </div>

      <div className="p-6">
        {/* Message */}
        {message.text && (
          <div className={`
            mb-6 p-4 rounded-lg flex items-center
            ${message.type === 'success' 
              ? 'bg-green-50 text-green-800 border border-green-200' 
              : 'bg-red-50 text-red-800 border border-red-200'
            }
          `}>
            {message.type === 'success' ? (
              <CheckCircleIcon className="h-5 w-5 mr-2" />
            ) : (
              <ExclamationTriangleIcon className="h-5 w-5 mr-2" />
            )}
            {message.text}
          </div>
        )}

        <div className="space-y-6">
          {/* Delivery Methods */}
          <div>
            <h3 className="text-sm font-medium text-gray-900 mb-3">
              Delivery Methods
            </h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <EnvelopeIcon className="h-5 w-5 text-gray-400 mr-3" />
                  <div>
                    <p className="text-sm font-medium text-gray-900">Email</p>
                    <p className="text-xs text-gray-500">
                      Receive notifications via email
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => handleToggle('email')}
                  disabled={saving}
                  className={`
                    relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent 
                    transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2
                    ${preferences.email ? 'bg-green-600' : 'bg-gray-200'}
                    ${saving ? 'opacity-50 cursor-not-allowed' : ''}
                  `}
                >
                  <span
                    className={`
                      pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 
                      transition duration-200 ease-in-out
                      ${preferences.email ? 'translate-x-5' : 'translate-x-0'}
                    `}
                  />
                </button>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <DevicePhoneMobileIcon className="h-5 w-5 text-gray-400 mr-3" />
                  <div>
                    <p className="text-sm font-medium text-gray-900">Push Notifications</p>
                    <p className="text-xs text-gray-500">
                      Receive real-time notifications in the app
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => handleToggle('push')}
                  disabled={saving}
                  className={`
                    relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent 
                    transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2
                    ${preferences.push ? 'bg-green-600' : 'bg-gray-200'}
                    ${saving ? 'opacity-50 cursor-not-allowed' : ''}
                  `}
                >
                  <span
                    className={`
                      pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 
                      transition duration-200 ease-in-out
                      ${preferences.push ? 'translate-x-5' : 'translate-x-0'}
                    `}
                  />
                </button>
              </div>
            </div>
          </div>

          {/* Notification Types */}
          <div>
            <h3 className="text-sm font-medium text-gray-900 mb-3">
              Notification Types
            </h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-900">Car Matches</p>
                  <p className="text-xs text-gray-500">
                    When we find cars that match your requests
                  </p>
                </div>
                <button
                  onClick={() => handleToggle('carMatches')}
                  disabled={saving}
                  className={`
                    relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent 
                    transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2
                    ${preferences.carMatches ? 'bg-green-600' : 'bg-gray-200'}
                    ${saving ? 'opacity-50 cursor-not-allowed' : ''}
                  `}
                >
                  <span
                    className={`
                      pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 
                      transition duration-200 ease-in-out
                      ${preferences.carMatches ? 'translate-x-5' : 'translate-x-0'}
                    `}
                  />
                </button>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-900">Booking Updates</p>
                  <p className="text-xs text-gray-500">
                    Updates about your car bookings and viewings
                  </p>
                </div>
                <button
                  onClick={() => handleToggle('bookingUpdates')}
                  disabled={saving}
                  className={`
                    relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent 
                    transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2
                    ${preferences.bookingUpdates ? 'bg-green-600' : 'bg-gray-200'}
                    ${saving ? 'opacity-50 cursor-not-allowed' : ''}
                  `}
                >
                  <span
                    className={`
                      pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 
                      transition duration-200 ease-in-out
                      ${preferences.bookingUpdates ? 'translate-x-5' : 'translate-x-0'}
                    `}
                  />
                </button>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-900">System Announcements</p>
                  <p className="text-xs text-gray-500">
                    Important updates and announcements from Menged Cars
                  </p>
                </div>
                <button
                  onClick={() => handleToggle('systemAnnouncements')}
                  disabled={saving}
                  className={`
                    relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent 
                    transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2
                    ${preferences.systemAnnouncements ? 'bg-green-600' : 'bg-gray-200'}
                    ${saving ? 'opacity-50 cursor-not-allowed' : ''}
                  `}
                >
                  <span
                    className={`
                      pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 
                      transition duration-200 ease-in-out
                      ${preferences.systemAnnouncements ? 'translate-x-5' : 'translate-x-0'}
                    `}
                  />
                </button>
              </div>
            </div>
          </div>
        </div>

        {saving && (
          <div className="mt-6 flex items-center justify-center">
            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-green-600"></div>
            <span className="ml-2 text-sm text-gray-600">Saving preferences...</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default NotificationPreferences;