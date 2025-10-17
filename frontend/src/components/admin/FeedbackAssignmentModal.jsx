import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';

const FeedbackAssignmentModal = ({ feedback, onClose, onAssignmentSubmitted }) => {
  const [availableAdmins, setAvailableAdmins] = useState([]);
  const [selectedAdminId, setSelectedAdminId] = useState('');
  const [assignmentNote, setAssignmentNote] = useState('');
  const [loading, setLoading] = useState(false);
  const [loadingAdmins, setLoadingAdmins] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchAvailableAdmins();
  }, []);

  const fetchAvailableAdmins = async () => {
    try {
      setLoadingAdmins(true);
      const token = localStorage.getItem('token');
      const response = await fetch('/api/feedback/available-admins', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        setAvailableAdmins(data.data.admins);
      } else {
        setError('Failed to load available admins');
      }
    } catch (error) {
      console.error('Error fetching available admins:', error);
      setError('Failed to load available admins');
    } finally {
      setLoadingAdmins(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!selectedAdminId) {
      setError('Please select an admin to assign');
      return;
    }

    try {
      setLoading(true);
      setError('');
      
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/feedback/${feedback.id}/assign`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ 
          adminId: selectedAdminId,
          assignmentNote: assignmentNote.trim()
        })
      });

      if (response.ok) {
        onAssignmentSubmitted();
      } else {
        const errorData = await response.json();
        setError(errorData.message || 'Failed to assign feedback');
      }
    } catch (error) {
      console.error('Error assigning feedback:', error);
      setError('Failed to assign feedback. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getCategoryIcon = (category) => {
    const icons = {
      general: '💬',
      complaint: '😠',
      suggestion: '💡',
      technical: '🔧',
      billing: '💳'
    };
    return icons[category] || '💬';
  };

  const getPriorityColor = (priority) => {
    const colors = {
      urgent: 'text-red-600 bg-red-100',
      high: 'text-orange-600 bg-orange-100',
      medium: 'text-yellow-600 bg-yellow-100',
      low: 'text-green-600 bg-green-100'
    };
    return colors[priority] || 'text-gray-600 bg-gray-100';
  };

  const getWorkloadColor = (workload) => {
    if (workload === 0) return 'text-green-600 bg-green-100';
    if (workload <= 2) return 'text-yellow-600 bg-yellow-100';
    if (workload <= 5) return 'text-orange-600 bg-orange-100';
    return 'text-red-600 bg-red-100';
  };

  const getWorkloadLabel = (workload) => {
    if (workload === 0) return 'Available';
    if (workload <= 2) return 'Light Load';
    if (workload <= 5) return 'Moderate Load';
    return 'Heavy Load';
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-hidden"
      >
        {/* Header */}
        <div className="bg-blue-50 px-6 py-4 border-b border-blue-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="text-2xl">📋</span>
              <div>
                <h2 className="text-xl font-semibold text-blue-900">
                  Assign to Admin
                </h2>
                <p className="text-sm text-blue-600">
                  Assign this feedback to a specific admin for handling
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="text-blue-400 hover:text-blue-600 transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 max-h-[calc(90vh-200px)] overflow-y-auto">
          {/* Feedback Details */}
          <div className="mb-6">
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                  {getCategoryIcon(feedback.category)}
                  {feedback.subject}
                </h3>
                <div className="flex items-center gap-2">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(feedback.priority)}`}>
                    {feedback.priority.toUpperCase()}
                  </span>
                  <span className="px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                    {feedback.category}
                  </span>
                </div>
              </div>
              
              <div className="mb-3">
                <div className="flex items-center gap-4 text-sm text-gray-600 mb-2">
                  <span>👤 {feedback.customer.name}</span>
                  <span>📧 {feedback.customer.email}</span>
                  <span>📅 {formatDate(feedback.createdAt)}</span>
                </div>
              </div>
              
              <div className="border-t border-gray-200 pt-3">
                <p className="text-gray-700 whitespace-pre-wrap line-clamp-3">{feedback.message}</p>
              </div>
            </div>
          </div>

          {/* Assignment Form */}
          <form onSubmit={handleSubmit}>
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-3">
                Select Admin <span className="text-red-500">*</span>
              </label>
              
              {loadingAdmins ? (
                <div className="flex items-center justify-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                  <span className="ml-2 text-gray-600">Loading admins...</span>
                </div>
              ) : availableAdmins.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <span className="text-4xl mb-2 block">👥</span>
                  <p>No admins available for assignment</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {availableAdmins.map((admin) => (
                    <div
                      key={admin.id}
                      className={`border rounded-lg p-4 cursor-pointer transition-all ${
                        selectedAdminId === admin.id
                          ? 'border-blue-500 bg-blue-50 ring-2 ring-blue-200'
                          : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                      }`}
                      onClick={() => setSelectedAdminId(admin.id)}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <input
                            type="radio"
                            name="adminSelection"
                            value={admin.id}
                            checked={selectedAdminId === admin.id}
                            onChange={() => setSelectedAdminId(admin.id)}
                            className="text-blue-600 focus:ring-blue-500"
                          />
                          <span className="font-medium text-gray-900">{admin.name}</span>
                        </div>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getWorkloadColor(admin.workload)}`}>
                          {getWorkloadLabel(admin.workload)}
                        </span>
                      </div>
                      
                      <div className="text-sm text-gray-600 ml-6">
                        <div className="flex items-center gap-4">
                          <span>📧 {admin.email}</span>
                        </div>
                        <div className="flex items-center gap-4 mt-1">
                          <span>📋 {admin.assignedCount} assigned</span>
                          <span>✅ {admin.respondedCount} responded</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="mb-4">
              <label htmlFor="assignmentNote" className="block text-sm font-medium text-gray-700 mb-2">
                Assignment Notes (Optional)
              </label>
              <textarea
                id="assignmentNote"
                value={assignmentNote}
                onChange={(e) => setAssignmentNote(e.target.value)}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-vertical"
                placeholder="Provide specific instructions or context for the assigned admin..."
              />
              <div className="mt-1 text-sm text-gray-500">
                {assignmentNote.length}/500 characters
              </div>
            </div>

            {error && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md">
                <p className="text-sm text-red-600">{error}</p>
              </div>
            )}

            {/* Assignment Notice */}
            <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-md">
              <div className="flex items-start gap-3">
                <span className="text-blue-600 text-lg">ℹ️</span>
                <div>
                  <h4 className="font-medium text-blue-800 mb-1">Assignment Notice</h4>
                  <ul className="text-sm text-blue-700 space-y-1">
                    <li>• The selected admin will be notified via email</li>
                    <li>• Feedback status will change to IN PROGRESS</li>
                    <li>• Admin will be responsible for responding to the customer</li>
                    <li>• You can reassign if needed later</li>
                  </ul>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-200">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading || !selectedAdminId || loadingAdmins}
                className="px-6 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {loading ? (
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    Assigning...
                  </div>
                ) : (
                  <>
                    <span className="mr-2">📋</span>
                    Assign to Admin
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </motion.div>
    </div>
  );
};

export default FeedbackAssignmentModal;