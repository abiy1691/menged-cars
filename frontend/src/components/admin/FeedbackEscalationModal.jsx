import { useState } from 'react';
import { motion } from 'framer-motion';

const FeedbackEscalationModal = ({ feedback, onClose, onEscalationSubmitted }) => {
    const [escalationReason, setEscalationReason] = useState('');
    const [escalationNote, setEscalationNote] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!escalationReason.trim()) {
            setError('Escalation reason is required');
            return;
        }

        try {
            setLoading(true);
            setError('');

            const token = localStorage.getItem('token');
            const response = await fetch(`/api/feedback/${feedback.id}/escalate`, {
                method: 'PUT',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    escalationReason: escalationReason.trim(),
                    escalationNote: escalationNote.trim()
                })
            });

            if (response.ok) {
                onEscalationSubmitted();
            } else {
                const errorData = await response.json();
                setError(errorData.message || 'Failed to escalate feedback');
            }
        } catch (error) {
            console.error('Error escalating feedback:', error);
            setError('Failed to escalate feedback. Please try again.');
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

    const escalationReasons = [
        'Complex technical issue requiring manager expertise',
        'Customer complaint about service quality',
        'Policy clarification needed',
        'Escalation requested by customer',
        'Issue beyond admin authority',
        'Requires management decision',
        'High-priority customer concern',
        'Other (specify in note)'
    ];

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-hidden"
            >
                {/* Header */}
                <div className="bg-red-50 px-6 py-4 border-b border-red-200">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <span className="text-2xl">🚨</span>
                            <div>
                                <h2 className="text-xl font-semibold text-red-900">
                                    Escalate to Manager
                                </h2>
                                <p className="text-sm text-red-600">
                                    This will notify all managers and set priority to HIGH
                                </p>
                            </div>
                        </div>
                        <button
                            onClick={onClose}
                            className="text-red-400 hover:text-red-600 transition-colors"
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
                                <p className="text-gray-700 whitespace-pre-wrap">{feedback.message}</p>
                            </div>
                        </div>
                    </div>

                    {/* Escalation Form */}
                    <form onSubmit={handleSubmit}>
                        <div className="mb-4">
                            <label htmlFor="escalationReason" className="block text-sm font-medium text-gray-700 mb-2">
                                Escalation Reason <span className="text-red-500">*</span>
                            </label>
                            <select
                                id="escalationReason"
                                value={escalationReason}
                                onChange={(e) => setEscalationReason(e.target.value)}
                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent"
                                required
                            >
                                <option value="">Select escalation reason...</option>
                                {escalationReasons.map((reason, index) => (
                                    <option key={index} value={reason}>
                                        {reason}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="mb-4">
                            <label htmlFor="escalationNote" className="block text-sm font-medium text-gray-700 mb-2">
                                Additional Notes (Optional)
                            </label>
                            <textarea
                                id="escalationNote"
                                value={escalationNote}
                                onChange={(e) => setEscalationNote(e.target.value)}
                                rows={4}
                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent resize-vertical"
                                placeholder="Provide additional context or specific instructions for the manager..."
                            />
                            <div className="mt-1 text-sm text-gray-500">
                                {escalationNote.length}/1000 characters
                            </div>
                        </div>

                        {error && (
                            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md">
                                <p className="text-sm text-red-600">{error}</p>
                            </div>
                        )}

                        {/* Warning Notice */}
                        <div className="mb-6 p-4 bg-yellow-50 border border-yellow-200 rounded-md">
                            <div className="flex items-start gap-3">
                                <span className="text-yellow-600 text-lg">⚠️</span>
                                <div>
                                    <h4 className="font-medium text-yellow-800 mb-1">Escalation Notice</h4>
                                    <ul className="text-sm text-yellow-700 space-y-1">
                                        <li>• All managers will be notified immediately</li>
                                        <li>• Feedback priority will be set to HIGH</li>
                                        <li>• Status will change to IN PROGRESS</li>
                                        <li>• This action cannot be undone</li>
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
                                disabled={loading || !escalationReason.trim()}
                                className="px-6 py-2 text-sm font-medium text-white bg-red-600 rounded-md hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                            >
                                {loading ? (
                                    <div className="flex items-center gap-2">
                                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                        Escalating...
                                    </div>
                                ) : (
                                    <>
                                        <span className="mr-2">🚨</span>
                                        Escalate to Manager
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

export default FeedbackEscalationModal;