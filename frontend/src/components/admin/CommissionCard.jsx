import { useState } from 'react';
import { motion } from 'framer-motion';

const CommissionCard = ({ commission, onMarkCollected, onMarkFailed }) => {
  const [showCollectForm, setShowCollectForm] = useState(false);
  const [showFailForm, setShowFailForm] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [notes, setNotes] = useState('');

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'collected':
        return 'bg-green-100 text-green-800';
      case 'failed':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const handleMarkCollected = () => {
    onMarkCollected(commission._id, paymentMethod, notes);
    setShowCollectForm(false);
    setNotes('');
  };

  const handleMarkFailed = () => {
    onMarkFailed(commission._id, notes);
    setShowFailForm(false);
    setNotes('');
  };

  const paymentMethods = [
    { value: 'cash', label: 'Cash', icon: '💵' },
    { value: 'bank_transfer', label: 'Bank Transfer', icon: '🏦' },
    { value: 'mobile_money', label: 'Mobile Money', icon: '📱' }
  ];

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow">
      {/* Header */}
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-start justify-between">
          <div className="flex space-x-4">
            <img
              src={commission.car.images[0]?.url || '/api/placeholder/80/80'}
              alt={`${commission.car.make} ${commission.car.model}`}
              className="w-20 h-20 object-cover rounded-lg"
            />
            <div>
              <h3 className="text-lg font-semibold text-gray-900">
                {commission.car.year} {commission.car.make} {commission.car.model}
              </h3>
              <p className="text-sm text-gray-600">
                Sale Price: {commission.saleAmount.toLocaleString()} ETB
              </p>
              <p className="text-sm text-gray-500">
                Sale Date: {formatDate(commission.booking.bookingDate)}
              </p>
            </div>
          </div>
          <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(commission.status)}`}>
            {commission.status.charAt(0).toUpperCase() + commission.status.slice(1)}
          </span>
        </div>
      </div>

      {/* Commission Details */}
      <div className="p-6 border-b border-gray-200">
        <div className="grid grid-cols-2 gap-6">
          <div>
            <h4 className="text-sm font-medium text-gray-900 mb-3">Commission Breakdown</h4>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Commission Rate:</span>
                <span className="font-medium">{(commission.commissionRate * 100)}%</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Commission Amount:</span>
                <span className="font-medium text-green-600">
                  {commission.commissionAmount.toLocaleString()} ETB
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Owner Earnings:</span>
                <span className="font-medium">
                  {commission.ownerEarnings.toLocaleString()} ETB
                </span>
              </div>
            </div>
          </div>

          <div>
            <h4 className="text-sm font-medium text-gray-900 mb-3">Participants</h4>
            <div className="space-y-2">
              <div>
                <p className="text-sm text-gray-600">Owner</p>
                <p className="text-sm font-medium">
                  {commission.owner.firstName} {commission.owner.lastName}
                </p>
                <p className="text-xs text-gray-500">{commission.owner.phone}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Customer</p>
                <p className="text-sm font-medium">
                  {commission.customer.firstName} {commission.customer.lastName}
                </p>
                <p className="text-xs text-gray-500">{commission.customer.phone}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Collection Details (if collected) */}
      {commission.status === 'collected' && (
        <div className="p-6 border-b border-gray-200 bg-green-50">
          <h4 className="text-sm font-medium text-gray-900 mb-2">Collection Details</h4>
          <div className="space-y-1">
            <p className="text-sm text-gray-600">
              📅 Collected on {formatDate(commission.collectedAt)}
            </p>
            <p className="text-sm text-gray-600">
              💳 Payment Method: {paymentMethods.find(m => m.value === commission.paymentMethod)?.label}
            </p>
            {commission.notes && (
              <p className="text-sm text-gray-600">
                📝 Notes: {commission.notes}
              </p>
            )}
          </div>
        </div>
      )}

      {/* Failed Details (if failed) */}
      {commission.status === 'failed' && commission.notes && (
        <div className="p-6 border-b border-gray-200 bg-red-50">
          <h4 className="text-sm font-medium text-gray-900 mb-2">Failure Reason</h4>
          <p className="text-sm text-gray-600">{commission.notes}</p>
        </div>
      )}

      {/* Actions */}
      <div className="p-6">
        {commission.status === 'pending' && (
          <div className="flex flex-col sm:flex-row gap-3">
            <button
              onClick={() => setShowCollectForm(!showCollectForm)}
              className="flex-1 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors text-sm font-medium"
            >
              ✅ Mark as Collected
            </button>
            <button
              onClick={() => setShowFailForm(!showFailForm)}
              className="flex-1 bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors text-sm font-medium"
            >
              ❌ Mark as Failed
            </button>
          </div>
        )}

        {/* Collect Form */}
        {showCollectForm && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mt-4 p-4 bg-green-50 rounded-lg"
          >
            <h5 className="text-sm font-medium text-gray-900 mb-3">Mark Commission as Collected</h5>
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Payment Method
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {paymentMethods.map((method) => (
                    <button
                      key={method.value}
                      type="button"
                      onClick={() => setPaymentMethod(method.value)}
                      className={`p-2 rounded-md text-sm font-medium transition-colors ${
                        paymentMethod === method.value
                          ? 'bg-green-600 text-white'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      <span className="mr-1">{method.icon}</span>
                      {method.label}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Notes (Optional)
                </label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={2}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  placeholder="Add any notes about the collection..."
                />
              </div>
              <div className="flex space-x-3">
                <button
                  onClick={handleMarkCollected}
                  className="flex-1 bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 transition-colors text-sm font-medium"
                >
                  Confirm Collection
                </button>
                <button
                  onClick={() => setShowCollectForm(false)}
                  className="flex-1 bg-gray-300 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-400 transition-colors text-sm font-medium"
                >
                  Cancel
                </button>
              </div>
            </div>
          </motion.div>
        )}

        {/* Fail Form */}
        {showFailForm && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mt-4 p-4 bg-red-50 rounded-lg"
          >
            <h5 className="text-sm font-medium text-gray-900 mb-3">Mark Commission as Failed</h5>
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Failure Reason
                </label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent"
                  placeholder="Explain why the commission collection failed..."
                  required
                />
              </div>
              <div className="flex space-x-3">
                <button
                  onClick={handleMarkFailed}
                  disabled={!notes.trim()}
                  className="flex-1 bg-red-600 text-white px-4 py-2 rounded-md hover:bg-red-700 transition-colors text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Mark as Failed
                </button>
                <button
                  onClick={() => setShowFailForm(false)}
                  className="flex-1 bg-gray-300 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-400 transition-colors text-sm font-medium"
                >
                  Cancel
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default CommissionCard;