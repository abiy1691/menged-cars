import { useState } from 'react';
import { motion } from 'framer-motion';

const FeedbackCard = ({ feedback, onRespond, onStatusUpdate, onEscalate, onAssign, priorityColors, userRole }) => {
  const [showFullMessage, setShowFullMessage] = useState(false);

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

  const getPriorityIcon = (priority) => {
    const icons = {
      urgent: '🚨',
      high: '⚠️',
      medium: '📋',
      low: '📝'
    };
    return icons[priority] || '📝';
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

  const truncateMessage = (message, maxLength = 150) => {
    if (message.length <= maxLength) return message;
    return message.substring(0, maxLength) + '...';
  };

  const handleStatusChange = (newStatus) => {
    onStatusUpdate(feedback.id, newStatus);
  };

  return (
    <motion.div
      className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow"
      whileHover={{ y: -2 }}
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-2">
            <span className="text-2xl">{getCategoryIcon(feedback.category)}</span>
            <h3 className="text-lg font-semibold text-gray-900 line-clamp-1">
              {feedback.subject}
            </h3>
          </div>
          
          <div className="flex items-center gap-4 text-sm text-gray-600">
            <div className="flex items-center gap-1">
              <span>👤</span>
              <span>{feedback.customer.name}</span>
            </div>
            <div className="flex items-center gap-1">
              <span>📧</span>
              <span>{feedback.customer.email}</span>
            </div>
            <div className="flex items-center gap-1">
              <span>📅</span>
              <span>{formatDate(feedback.createdAt)}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 ml-4">
          {/* Priority Badge */}
          <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium border ${priorityColors[feedback.priority]}`}>
            {getPriorityIcon(feedback.priority)}
            {feedback.priority.toUpperCase()}
          </span>

          {/* Status Badge */}
          <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium border ${getStatusColor(feedback.status)}`}>
            {feedback.status.replace('_', ' ').toUpperCase()}
          </span>
        </div>
      </div>

      {/* Message */}
      <div className="mb-4">
        <div className="bg-gray-50 rounded-lg p-4">
          <p className="text-gray-700 whitespace-pre-wrap">
            {showFullMessage ? feedback.message : truncateMessage(feedback.message)}
          </p>
          {feedback.message.length > 150 && (
            <button
              onClick={() => setShowFullMessage(!showFullMessage)}
              className="mt-2 text-primary-green text-sm font-medium hover:underline"
            >
              {showFullMessage ? 'Show less' : 'Show more'}
            </button>
          )}
        </div>
      </div>

      {/* Admin Response */}
      {feedback.adminResponse && (
        <div className="mb-4">
          <div className="bg-green-50 border-l-4 border-green-400 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-green-600 font-medium">Admin Response:</span>
              {feedback.admin && (
                <span className="text-sm text-green-600">by {feedback.admin.name}</span>
              )}
              {feedback.respondedAt && (
                <span className="text-sm text-green-600">
                  • {formatDate(feedback.respondedAt)}
                </span>
              )}
            </div>
            <p className="text-gray-700 whitespace-pre-wrap">{feedback.adminResponse}</p>
          </div>
        </div>
      )}

      {/* Escalation Information */}
      {feedback.escalatedBy && (
        <div className="mb-4">
          <div className="bg-red-50 border-l-4 border-red-400 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-red-600 font-medium">🚨 Escalated to Manager:</span>
              <span className="text-sm text-red-600">by {feedback.escalatedBy.name}</span>
              {feedback.escalatedAt && (
                <span className="text-sm text-red-600">
                  • {formatDate(feedback.escalatedAt)}
                </span>
              )}
            </div>
            <div className="space-y-2">
              <div>
                <span className="text-sm font-medium text-red-700">Reason:</span>
                <p className="text-red-700 text-sm">{feedback.escalationReason}</p>
              </div>
              {feedback.escalationNote && (
                <div>
                  <span className="text-sm font-medium text-red-700">Note:</span>
                  <p className="text-red-700 text-sm">{feedback.escalationNote}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Assignment Information */}
      {feedback.assignedTo && (
        <div className="mb-4">
          <div className="bg-blue-50 border-l-4 border-blue-400 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-blue-600 font-medium">📋 Assigned to:</span>
              <span className="text-sm text-blue-600">{feedback.assignedTo.name}</span>
              {feedback.assignedBy && (
                <span className="text-sm text-blue-600">by {feedback.assignedBy.name}</span>
              )}
              {feedback.assignedAt && (
                <span className="text-sm text-blue-600">
                  • {formatDate(feedback.assignedAt)}
                </span>
              )}
            </div>
            {feedback.assignmentNote && (
              <div>
                <span className="text-sm font-medium text-blue-700">Note:</span>
                <p className="text-blue-700 text-sm">{feedback.assignmentNote}</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tags */}
      {feedback.tags && feedback.tags.length > 0 && (
        <div className="mb-4">
          <div className="flex flex-wrap gap-2">
            {feedback.tags.map((tag, index) => (
              <span
                key={index}
                className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800"
              >
                #{tag}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="flex items-center justify-between pt-4 border-t border-gray-200">
        <div className="flex items-center gap-2">
          {/* Status Update Dropdown */}
          <select
            value={feedback.status}
            onChange={(e) => handleStatusChange(e.target.value)}
            className="text-sm border border-gray-300 rounded-md px-3 py-1 focus:outline-none focus:ring-2 focus:ring-primary-green focus:border-transparent"
          >
            <option value="open">Open</option>
            <option value="in_progress">In Progress</option>
            <option value="resolved">Resolved</option>
            <option value="closed">Closed</option>
          </select>

          {/* Category Badge */}
          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-700">
            {getCategoryIcon(feedback.category)}
            {feedback.category}
          </span>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {/* Contact Customer */}
          <a
            href={`mailto:${feedback.customer.email}?subject=Re: ${feedback.subject}`}
            className="inline-flex items-center gap-1 px-3 py-1 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 transition-colors"
          >
            <span>📧</span>
            Email
          </a>

          {/* Escalate Button (Admin only) */}
          {userRole === 'admin' && !feedback.escalatedBy && onEscalate && (
            <button
              onClick={() => onEscalate(feedback)}
              className="inline-flex items-center gap-1 px-3 py-1 text-sm font-medium text-red-700 bg-red-100 rounded-md hover:bg-red-200 transition-colors"
            >
              <span>🚨</span>
              Escalate
            </button>
          )}

          {/* Assign Button (Manager only) */}
          {userRole === 'manager' && onAssign && (
            <button
              onClick={() => onAssign(feedback)}
              className="inline-flex items-center gap-1 px-3 py-1 text-sm font-medium text-blue-700 bg-blue-100 rounded-md hover:bg-blue-200 transition-colors"
            >
              <span>📋</span>
              {feedback.assignedTo ? 'Reassign' : 'Assign'}
            </button>
          )}

          {/* Respond Button */}
          <button
            onClick={() => onRespond(feedback)}
            className="inline-flex items-center gap-1 px-4 py-2 text-sm font-medium text-white bg-primary-green rounded-md hover:bg-green-700 transition-colors"
          >
            <span>💬</span>
            {feedback.adminResponse ? 'Update Response' : 'Respond'}
          </button>
        </div>
      </div>

      {/* Timestamps */}
      <div className="mt-3 pt-3 border-t border-gray-100">
        <div className="flex items-center justify-between text-xs text-gray-500">
          <div className="flex items-center gap-4">
            <span>Created: {formatDate(feedback.createdAt)}</span>
            {feedback.respondedAt && (
              <span>Responded: {formatDate(feedback.respondedAt)}</span>
            )}
            {feedback.resolvedAt && (
              <span>Resolved: {formatDate(feedback.resolvedAt)}</span>
            )}
          </div>
          <span>ID: {feedback.id}</span>
        </div>
      </div>
    </motion.div>
  );
};

export default FeedbackCard;