import { useState } from 'react';
import { motion } from 'framer-motion';

const FeedbackResponseModal = ({ feedback, onClose, onResponseSubmitted }) => {
  const [response, setResponse] = useState(feedback.adminResponse || '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!response.trim()) {
      setError('Response is required');
      return;
    }

    try {
      setLoading(true);
      setError('');
      
      const token = localStorage.getItem('token');
      const responseData = await fetch(`/api/feedback/${feedback.id}/respond`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ response: response.trim() })
      });

      if (responseData.ok) {
        onResponseSubmitted();
      } else {
        const errorData = await responseData.json();
        setError(errorData.message || 'Failed to submit response');
      }
    } catch (error) {
      console.error('Error submitting response:', error);
      setError('Failed to submit response. Please try again.');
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

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-hidden"
      >
        {/* Header */}
        <div className="bg-gray-50 px-6 py-4 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="text-2xl">{getCategoryIcon(feedback.category)}</span>
              <div>
                <h2 className="text-xl font-semibold text-gray-900">
                  {feedback.adminResponse ? 'Update Response' : 'Respond to Feedback'}
                </h2>
                <p className="text-sm text-gray-600">
                  From {feedback.customer.name} • {formatDate(feedback.createdAt)}
                </p>
              </div>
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
        </div>

        {/* Content */}
        <div className="p-6 max-h-[calc(90vh-200px)] overflow-y-auto">
          {/* Feedback Details */}
          <div className="mb-6">
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold text-gray-900">{feedback.subject}</h3>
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
                  {feedback.customer.phone && (
                    <span>📞 {feedback.customer.phone}</span>
                  )}
                </div>
              </div>
              
              <div className="border-t border-gray-200 pt-3">
                <p className="text-gray-700 whitespace-pre-wrap">{feedback.message}</p>
              </div>
            </div>
          </div>

          {/* Previous Response (if exists) */}
          {feedback.adminResponse && (
            <div className="mb-6">
              <h4 className="font-medium text-gray-900 mb-2">Previous Response:</h4>
              <div className="bg-green-50 border-l-4 border-green-400 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-2 text-sm text-green-600">
                  {feedback.admin && <span>by {feedback.admin.name}</span>}
                  {feedback.respondedAt && (
                    <span>• {formatDate(feedback.respondedAt)}</span>
                  )}
                </div>
                <p className="text-gray-700 whitespace-pre-wrap">{feedback.adminResponse}</p>
              </div>
            </div>
          )}

          {/* Response Form */}
          <form onSubmit={handleSubmit}>
            <div className="mb-4">
              <label htmlFor="response" className="block text-sm font-medium text-gray-700 mb-2">
                {feedback.adminResponse ? 'Update Response' : 'Your Response'}
              </label>
              <textarea
                id="response"
                value={response}
                onChange={(e) => setResponse(e.target.value)}
                rows={6}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-green focus:border-transparent resize-vertical"
                placeholder="Type your response to the customer here..."
                required
              />
              <div className="mt-1 text-sm text-gray-500">
                {response.length}/2000 characters
              </div>
            </div>

            {error && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md">
                <p className="text-sm text-red-600">{error}</p>
              </div>
            )}

            {/* Quick Response Templates */}
            <div className="mb-6">
              <h4 className="font-medium text-gray-700 mb-2">Quick Response Templates:</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {[
                  {
                    label: 'Thank & Acknowledge',
                    text: 'Thank you for your feedback. We have received your message and are looking into this matter.'
                  },
                  {
                    label: 'Issue Resolved',
                    text: 'Thank you for bringing this to our attention. We have resolved the issue and implemented measures to prevent it from happening again.'
                  },
                  {
                    label: 'Need More Info',
                    text: 'Thank you for your feedback. To better assist you, could you please provide more details about the issue you experienced?'
                  },
                  {
                    label: 'Escalate to Manager',
                    text: 'Thank you for your feedback. This matter has been escalated to our management team for further review and action.'
                  }
                ].map((template, index) => (
                  <button
                    key={index}
                    type="button"
                    onClick={() => setResponse(template.text)}
                    className="text-left p-2 text-sm border border-gray-200 rounded-md hover:bg-gray-50 transition-colors"
                  >
                    <div className="font-medium text-gray-700">{template.label}</div>
                    <div className="text-gray-500 text-xs mt-1 line-clamp-2">{template.text}</div>
                  </button>
                ))}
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
                disabled={loading || !response.trim()}
                className="px-6 py-2 text-sm font-medium text-white bg-primary-green rounded-md hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {loading ? (
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    Sending...
                  </div>
                ) : (
                  feedback.adminResponse ? 'Update Response' : 'Send Response'
                )}
              </button>
            </div>
          </form>
        </div>
      </motion.div>
    </div>
  );
};

export default FeedbackResponseModal;