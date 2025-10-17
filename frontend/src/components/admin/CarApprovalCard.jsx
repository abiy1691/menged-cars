import { useState } from 'react';
import { motion } from 'framer-motion';

const CarApprovalCard = ({ car, onPreview, onApprove, onReject }) => {
  const [showActions, setShowActions] = useState(false);
  const [approvalComment, setApprovalComment] = useState('');
  const [rejectionReason, setRejectionReason] = useState('');
  const [showApprovalForm, setShowApprovalForm] = useState(false);
  const [showRejectionForm, setShowRejectionForm] = useState(false);

  const getStatusBadge = (status) => {
    const badges = {
      pending: 'bg-yellow-100 text-yellow-800 border-yellow-200',
      approved: 'bg-green-100 text-green-800 border-green-200',
      rejected: 'bg-red-100 text-red-800 border-red-200'
    };
    
    const labels = {
      pending: 'Pending Review',
      approved: 'Approved',
      rejected: 'Rejected'
    };

    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${badges[status]}`}>
        {labels[status]}
      </span>
    );
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-ET', {
      style: 'currency',
      currency: 'ETB',
      minimumFractionDigits: 0
    }).format(price);
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const handleApprove = () => {
    if (showApprovalForm) {
      onApprove(approvalComment);
      setApprovalComment('');
      setShowApprovalForm(false);
    } else {
      setShowApprovalForm(true);
      setShowRejectionForm(false);
    }
  };

  const handleReject = () => {
    if (showRejectionForm) {
      if (!rejectionReason.trim()) {
        alert('Please provide a reason for rejection');
        return;
      }
      onReject(rejectionReason);
      setRejectionReason('');
      setShowRejectionForm(false);
    } else {
      setShowRejectionForm(true);
      setShowApprovalForm(false);
    }
  };

  return (
    <motion.div
      className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow"
      onHoverStart={() => setShowActions(true)}
      onHoverEnd={() => setShowActions(false)}
    >
      <div className="p-6">
        <div className="flex items-start space-x-4">
          {/* Car Image */}
          <div className="flex-shrink-0">
            <div className="w-24 h-24 rounded-lg overflow-hidden bg-gray-100">
              {car.images && car.images.length > 0 ? (
                <img
                  src={car.images[0].url}
                  alt={`${car.make} ${car.model}`}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-gray-400">
                  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                </div>
              )}
            </div>
          </div>

          {/* Car Details */}
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">
                  {car.year} {car.make} {car.model}
                </h3>
                <p className="text-sm text-gray-500 mt-1">
                  {car.color} • {car.mileage?.toLocaleString()} km • {car.fuelType} • {car.transmission}
                </p>
                <p className="text-lg font-bold text-primary-green mt-2">
                  {formatPrice(car.pricePerDay)}/day
                </p>
              </div>
              <div className="flex flex-col items-end space-y-2">
                {getStatusBadge(car.status)}
                <span className="text-xs text-gray-500">
                  Added {formatDate(car.createdAt)}
                </span>
              </div>
            </div>

            {/* Owner Information */}
            <div className="mt-4 p-3 bg-gray-50 rounded-lg">
              <h4 className="text-sm font-medium text-gray-900 mb-2">Owner Information</h4>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-gray-500">Name:</span>
                  <span className="ml-2 text-gray-900">
                    {car.owner.firstName} {car.owner.lastName}
                  </span>
                </div>
                <div>
                  <span className="text-gray-500">Phone:</span>
                  <span className="ml-2 text-gray-900">{car.owner.phone}</span>
                </div>
                <div className="col-span-2">
                  <span className="text-gray-500">Email:</span>
                  <span className="ml-2 text-gray-900">{car.owner.email}</span>
                </div>
              </div>
            </div>

            {/* Description */}
            {car.description && (
              <div className="mt-4">
                <h4 className="text-sm font-medium text-gray-900 mb-1">Description</h4>
                <p className="text-sm text-gray-600 line-clamp-2">{car.description}</p>
              </div>
            )}

            {/* Action Forms */}
            {showApprovalForm && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="mt-4 p-4 bg-green-50 rounded-lg border border-green-200"
              >
                <label className="block text-sm font-medium text-green-800 mb-2">
                  Approval Comments (Optional)
                </label>
                <textarea
                  value={approvalComment}
                  onChange={(e) => setApprovalComment(e.target.value)}
                  placeholder="Add any comments about the approval..."
                  className="w-full px-3 py-2 border border-green-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  rows={3}
                />
                <div className="flex justify-end space-x-2 mt-3">
                  <button
                    onClick={() => setShowApprovalForm(false)}
                    className="px-4 py-2 text-sm text-gray-600 hover:text-gray-800"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleApprove}
                    className="px-4 py-2 bg-green-600 text-white text-sm rounded-md hover:bg-green-700"
                  >
                    Confirm Approval
                  </button>
                </div>
              </motion.div>
            )}

            {showRejectionForm && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="mt-4 p-4 bg-red-50 rounded-lg border border-red-200"
              >
                <label className="block text-sm font-medium text-red-800 mb-2">
                  Rejection Reason (Required)
                </label>
                <textarea
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  placeholder="Please provide a clear reason for rejection..."
                  className="w-full px-3 py-2 border border-red-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent"
                  rows={3}
                  required
                />
                <div className="flex justify-end space-x-2 mt-3">
                  <button
                    onClick={() => setShowRejectionForm(false)}
                    className="px-4 py-2 text-sm text-gray-600 hover:text-gray-800"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleReject}
                    className="px-4 py-2 bg-red-600 text-white text-sm rounded-md hover:bg-red-700"
                  >
                    Confirm Rejection
                  </button>
                </div>
              </motion.div>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: showActions || showApprovalForm || showRejectionForm ? 1 : 0 }}
          className="flex justify-end space-x-3 mt-4 pt-4 border-t border-gray-200"
        >
          <button
            onClick={onPreview}
            className="px-4 py-2 text-sm text-gray-600 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
          >
            Preview Details
          </button>
          
          {car.status === 'pending' && (
            <>
              <button
                onClick={handleReject}
                className="px-4 py-2 text-sm text-white bg-red-600 rounded-md hover:bg-red-700 transition-colors"
              >
                {showRejectionForm ? 'Provide Reason' : 'Reject'}
              </button>
              <button
                onClick={handleApprove}
                className="px-4 py-2 text-sm text-white bg-green-600 rounded-md hover:bg-green-700 transition-colors"
              >
                {showApprovalForm ? 'Add Comments' : 'Approve'}
              </button>
            </>
          )}
        </motion.div>
      </div>
    </motion.div>
  );
};

export default CarApprovalCard;