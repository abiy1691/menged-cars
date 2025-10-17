import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../../contexts/AuthContext';
import feedbackService from '../../services/feedbackService';
import FeedbackCard from './FeedbackCard';
import FeedbackResponseModal from './FeedbackResponseModal';
import FeedbackEscalationModal from './FeedbackEscalationModal';
import FeedbackAssignmentModal from './FeedbackAssignmentModal';
import FeedbackStats from './FeedbackStats';

const FeedbackManagement = () => {
  const { user } = useAuth();
  const [feedback, setFeedback] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [selectedFeedback, setSelectedFeedback] = useState(null);
  const [showResponseModal, setShowResponseModal] = useState(false);
  const [showEscalationModal, setShowEscalationModal] = useState(false);
  const [showAssignmentModal, setShowAssignmentModal] = useState(false);
  const [stats, setStats] = useState({});
  const userRole = user?.role || 'admin';

  const filterOptions = [
    { value: 'all', label: 'All Feedback', count: 0, color: 'bg-gray-100 text-gray-800' },
    { value: 'open', label: 'Open', count: 0, color: 'bg-red-100 text-red-800' },
    { value: 'in_progress', label: 'In Progress', count: 0, color: 'bg-yellow-100 text-yellow-800' },
    { value: 'resolved', label: 'Resolved', count: 0, color: 'bg-green-100 text-green-800' },
    { value: 'closed', label: 'Closed', count: 0, color: 'bg-gray-100 text-gray-600' }
  ];

  const priorityColors = {
    urgent: 'bg-red-100 text-red-800 border-red-200',
    high: 'bg-orange-100 text-orange-800 border-orange-200',
    medium: 'bg-yellow-100 text-yellow-800 border-yellow-200',
    low: 'bg-green-100 text-green-800 border-green-200'
  };

  useEffect(() => {
    fetchFeedback();
    fetchFeedbackStats();
  }, [filter]);

  const fetchFeedback = async () => {
    try {
      setLoading(true);
      const params = {
        status: filter === 'all' ? undefined : filter
      };

      const response = await feedbackService.getAllFeedback(params);
      setFeedback(response.feedback || []);
    } catch (error) {
      console.error('Error fetching feedback:', error);
      // Use mock data as fallback
      const mockFeedback = [
        {
          _id: '1',
          customer: {
            firstName: 'John',
            lastName: 'Doe',
            email: 'john@example.com',
            phone: '+251911234567'
          },
          subject: 'Issue with car booking',
          message: 'I had trouble booking a car through the platform. The payment process was confusing.',
          category: 'technical',
          priority: 'medium',
          status: 'open',
          createdAt: new Date('2024-01-15'),
          tags: ['booking', 'payment']
        },
        {
          _id: '2',
          customer: {
            firstName: 'Jane',
            lastName: 'Smith',
            email: 'jane@example.com',
            phone: '+251922345678'
          },
          subject: 'Great service!',
          message: 'I had an excellent experience using your platform. The car was exactly as described.',
          category: 'general',
          priority: 'low',
          status: 'resolved',
          adminResponse: 'Thank you for your positive feedback!',
          respondedAt: new Date('2024-01-16'),
          createdAt: new Date('2024-01-14'),
          tags: ['positive', 'service']
        }
      ];
      setFeedback(mockFeedback);
    } finally {
      setLoading(false);
    }
  };

  const fetchFeedbackStats = async () => {
    try {
      const response = await feedbackService.getFeedbackStats();
      setStats(response.stats || {});
    } catch (error) {
      console.error('Error fetching feedback statistics:', error);
      // Use mock stats as fallback
      setStats({
        total: 28,
        open: 5,
        in_progress: 8,
        resolved: 12,
        closed: 3,
        byCategory: {
          general: 10,
          complaint: 8,
          suggestion: 6,
          technical: 4
        },
        byPriority: {
          urgent: 2,
          high: 6,
          medium: 15,
          low: 5
        }
      });
    }
  };

  const handleRespondToFeedback = (feedbackItem) => {
    setSelectedFeedback(feedbackItem);
    setShowResponseModal(true);
  };

  const handleResponseSubmitted = () => {
    setShowResponseModal(false);
    setSelectedFeedback(null);
    fetchFeedback(); // Refresh the list
  };

  const handleEscalateFeedback = (feedbackItem) => {
    setSelectedFeedback(feedbackItem);
    setShowEscalationModal(true);
  };

  const handleEscalationSubmitted = () => {
    setShowEscalationModal(false);
    setSelectedFeedback(null);
    fetchFeedback(); // Refresh the list
    fetchFeedbackStats(); // Refresh stats
  };

  const handleAssignFeedback = (feedbackItem) => {
    setSelectedFeedback(feedbackItem);
    setShowAssignmentModal(true);
  };

  const handleAssignmentSubmitted = () => {
    setShowAssignmentModal(false);
    setSelectedFeedback(null);
    fetchFeedback(); // Refresh the list
  };

  const handleStatusUpdate = async (feedbackId, newStatus) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/feedback/${feedbackId}/status`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ status: newStatus })
      });

      if (response.ok) {
        fetchFeedback(); // Refresh the list
        fetchFeedbackStats(); // Refresh stats
      } else {
        console.error('Failed to update feedback status');
      }
    } catch (error) {
      console.error('Error updating feedback status:', error);
    }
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
      {/* Feedback Statistics */}
      <FeedbackStats stats={stats} />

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
              {option.count > 0 && (
                <span className={`ml-2 px-2 py-1 rounded-full text-xs ${
                  filter === option.value ? 'bg-white text-primary-green' : 'bg-gray-200 text-gray-600'
                }`}>
                  {option.count}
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
              {filter === 'all' ? 'No feedback yet' : `No ${filter} feedback`}
            </h3>
            <p className="text-gray-500">
              {filter === 'all' 
                ? 'Customer feedback will appear here when submitted.'
                : `There are no ${filter} feedback items at the moment.`
              }
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredFeedback.map((item, index) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: index * 0.1 }}
              >
                <FeedbackCard
                  feedback={item}
                  onRespond={handleRespondToFeedback}
                  onStatusUpdate={handleStatusUpdate}
                  onEscalate={handleEscalateFeedback}
                  onAssign={handleAssignFeedback}
                  priorityColors={priorityColors}
                  userRole={userRole}
                />
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Response Modal */}
      {showResponseModal && selectedFeedback && (
        <FeedbackResponseModal
          feedback={selectedFeedback}
          onClose={() => setShowResponseModal(false)}
          onResponseSubmitted={handleResponseSubmitted}
        />
      )}

      {/* Escalation Modal */}
      {showEscalationModal && selectedFeedback && (
        <FeedbackEscalationModal
          feedback={selectedFeedback}
          onClose={() => setShowEscalationModal(false)}
          onEscalationSubmitted={handleEscalationSubmitted}
        />
      )}

      {/* Assignment Modal */}
      {showAssignmentModal && selectedFeedback && (
        <FeedbackAssignmentModal
          feedback={selectedFeedback}
          onClose={() => setShowAssignmentModal(false)}
          onAssignmentSubmitted={handleAssignmentSubmitted}
        />
      )}
    </div>
  );
};

export default FeedbackManagement;