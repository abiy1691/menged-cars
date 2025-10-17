import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import feedbackService from '../../services/feedbackService';

const MyFeedback = () => {
  const [feedback, setFeedback] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  const filterOptions = [
    { value: 'all', label: 'All Feedback', color: 'bg-gray-100 text-gray-800' },
    { value: 'open', label: 'Open', color: 'bg-red-100 text-red-800' },
    { value: 'in_progress', label: 'In Progress', color: 'bg-yellow-100 text-yellow-800' },
    { value: 'resolved', label: 'Resolved', color: 'bg-green-100 text-green-800' },
    { value: 'closed', label: 'Closed', color: 'bg-gray-100 text-gray-600' }
  ];

  useEffect(() => {
    fetchMyFeedback();
  }, [filter]);

  const fetchMyFeedback = async () => {
    try {
      setLoading(true);
      const params = {
        status: filter === 'all' ? undefined : filter
      };
      
      const response = await feedbackService.getMyFeedback(params);
      setFeedback(response.feedback || []);
    } catch (error) {
      console.error('Error fetching feedback:', error);
      // Use mock data as fallback
      setFeedback([
        {
          _id: '1',
          subject: 'Great service!',
          message: 'I had an excellent experience using your platform.',
          category: 'general',
          priority: 'low',
          status: 'resolved',
          adminResponse: 'Thank you for your positive feedback!',
          respondedAt: new Date('2024-01-16'),
          createdAt: new Date('2024-01-14'),
          tags: ['positive', 'service']
        },
        {
          _id: '2',
          subject: 'Issue with car booking',
          message: 'I had trouble booking a car through the platform.',
          category: 'technical',
          priority: 'medium',
          status: 'in_progress',
          createdAt: new Date('2024-01-15'),
          tags: ['booking', 'technical']
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      open: 'bg-red-100 text-red-800 border-red-200',
      in_progress: 'bg-yellow-100 text-yellow-800 border-yellow-200',
      resolved: 'bg-green-100 text-green-800 border-green-200',
      closed: 'bg-gray-100 text-gray-600 border-gray-200'
    };
    return colors[status] || 'bg-gray-100 text-gray-600 border-gray-200';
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

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const filteredFeedback = filter === 'all' 
    ? feedback 
    : feedback.filter(item => item.status === filter);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-green"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">My Feedback</h2>
        <p className="text-gray-600">
          Track the status of your feedback and view responses from our team.
        </p>
      </div>

      {/* Filter Tabs */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="flex flex-wrap gap-2 mb-6">
          {filterOptions.map((option) => (
            <button
              key={option.value}
              onClick={() => setFilter(option.value)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                filter === option.value
                  ? 'bg-primary-green text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {option.label}
              {filteredFeedback.length > 0 && filter === option.value && (
                <span className="ml-2 px-2 py-1 rounded-full text-xs bg-white text-primary-green">
                  {filteredFeedback.length}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Feedback List */}
        {filteredFeedback.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">📝</div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              {filter === 'all' ? 'No feedback submitted yet' : `No ${filter} feedback`}
            </h3>
            <p className="text-gray-500 mb-4">
              {filter === 'all' 
                ? 'Submit your first feedback to get started.'
                : `You don't have any ${filter} feedback at the moment.`
              }
            </p>
            {filter === 'all' && (
              <button className="px-4 py-2 bg-primary-green text-white rounded-md hover:bg-green-700 transition-colors">
                Submit Feedback
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {filteredFeedback.map((item, index) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: index * 0.1 }}
                className="bg-gray-50 border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow"
              >
                {/* Header */}
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <span className="text-2xl">{getCategoryIcon(item.category)}</span>
                      <h3 className="text-lg font-semibold text-gray-900">
                        {item.subject}
                      </h3>
                    </div>
                    
                    <div className="flex items-center gap-4 text-sm text-gray-600">
                      <span>📅 {formatDate(item.createdAt)}</span>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(item.priority)}`}>
                        {item.priority.toUpperCase()}
                      </span>
                      <span className="px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                        {item.category}
                      </span>
                    </div>
                  </div>

                  <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium border ${getStatusColor(item.status)}`}>
                    {item.status.replace('_', ' ').toUpperCase()}
                  </span>
                </div>

                {/* Message */}
                <div className="mb-4">
                  <div className="bg-white rounded-lg p-4 border">
                    <h4 className="font-medium text-gray-900 mb-2">Your Message:</h4>
                    <p className="text-gray-700 whitespace-pre-wrap">{item.message}</p>
                  </div>
                </div>

                {/* Admin Response */}
                {item.adminResponse && (
                  <div className="mb-4">
                    <div className="bg-green-50 border-l-4 border-green-400 rounded-lg p-4">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="text-green-600 font-medium">Admin Response:</span>
                        {item.admin && (
                          <span className="text-sm text-green-600">by {item.admin.name}</span>
                        )}
                        {item.respondedAt && (
                          <span className="text-sm text-green-600">
                            • {formatDate(item.respondedAt)}
                          </span>
                        )}
                      </div>
                      <p className="text-gray-700 whitespace-pre-wrap">{item.adminResponse}</p>
                    </div>
                  </div>
                )}

                {/* Tags */}
                {item.tags && item.tags.length > 0 && (
                  <div className="mb-4">
                    <div className="flex flex-wrap gap-2">
                      {item.tags.map((tag, tagIndex) => (
                        <span
                          key={tagIndex}
                          className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800"
                        >
                          #{tag}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Status Timeline */}
                <div className="pt-4 border-t border-gray-200">
                  <div className="flex items-center justify-between text-xs text-gray-500">
                    <div className="flex items-center gap-4">
                      <span>📝 Created: {formatDate(item.createdAt)}</span>
                      {item.respondedAt && (
                        <span>💬 Responded: {formatDate(item.respondedAt)}</span>
                      )}
                      {item.resolvedAt && (
                        <span>✅ Resolved: {formatDate(item.resolvedAt)}</span>
                      )}
                      {item.closedAt && (
                        <span>🔒 Closed: {formatDate(item.closedAt)}</span>
                      )}
                    </div>
                    <span>ID: {item.id}</span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default MyFeedback;