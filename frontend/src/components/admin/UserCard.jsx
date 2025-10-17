import { useState } from 'react';
import { motion } from 'framer-motion';

const UserCard = ({ user, onRoleChange, onDelete }) => {
  const [showActions, setShowActions] = useState(false);
  const [showRoleChange, setShowRoleChange] = useState(false);
  const [selectedRole, setSelectedRole] = useState(user.role);

  const getRoleBadge = (role) => {
    const badges = {
      customer: 'bg-blue-100 text-blue-800 border-blue-200',
      admin: 'bg-purple-100 text-purple-800 border-purple-200',
      manager: 'bg-orange-100 text-orange-800 border-orange-200'
    };
    
    const labels = {
      customer: 'Customer',
      admin: 'Admin',
      manager: 'Manager'
    };

    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${badges[role]}`}>
        {labels[role]}
      </span>
    );
  };

  const getVerificationBadge = (isVerified) => {
    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${
        isVerified 
          ? 'bg-green-100 text-green-800 border-green-200' 
          : 'bg-red-100 text-red-800 border-red-200'
      }`}>
        {isVerified ? 'Verified' : 'Unverified'}
      </span>
    );
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const handleRoleChange = () => {
    if (selectedRole !== user.role) {
      onRoleChange(selectedRole);
      setShowRoleChange(false);
    }
  };

  const getRoleStats = () => {
    switch (user.role) {
      case 'customer':
        return [
          { label: 'Cars Listed', value: user.stats?.carsListed || 0 },
          { label: 'Bookings Made', value: user.stats?.bookingsMade || 0 },
          { label: 'Feedback Sent', value: user.stats?.feedbackSubmitted || 0 }
        ];
      case 'admin':
        return [
          { label: 'Cars Approved', value: user.stats?.carsApproved || 0 },
          { label: 'Feedback Responded', value: user.stats?.feedbackResponded || 0 },
          { label: 'Users Managed', value: user.stats?.usersManaged || 0 }
        ];
      case 'manager':
        return [
          { label: 'Bookings Managed', value: user.stats?.bookingsManaged || 0 },
          { label: 'Commissions Processed', value: user.stats?.commissionsProcessed || 0 },
          { label: 'Admins Created', value: user.stats?.adminsCreated || 0 }
        ];
      default:
        return [];
    }
  };

  const roleOptions = [
    { value: 'customer', label: 'Customer' },
    { value: 'admin', label: 'Admin' },
    { value: 'manager', label: 'Manager' }
  ];

  return (
    <motion.div
      className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow"
      onHoverStart={() => setShowActions(true)}
      onHoverEnd={() => setShowActions(false)}
    >
      <div className="p-6">
        <div className="flex items-start justify-between">
          {/* User Info */}
          <div className="flex-1">
            <div className="flex items-center space-x-3 mb-3">
              <div className="w-12 h-12 bg-gradient-to-br from-primary-green to-green-600 rounded-full flex items-center justify-center text-white font-semibold text-lg">
                {user.firstName.charAt(0)}{user.lastName.charAt(0)}
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">
                  {user.firstName} {user.lastName}
                </h3>
                <p className="text-sm text-gray-500">{user.email}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
              <div>
                <span className="text-xs text-gray-500">Phone:</span>
                <p className="text-sm font-medium">{user.phone}</p>
              </div>
              <div>
                <span className="text-xs text-gray-500">Location:</span>
                <p className="text-sm font-medium">{user.address?.region}, {user.address?.city}</p>
              </div>
              <div>
                <span className="text-xs text-gray-500">Joined:</span>
                <p className="text-sm font-medium">{formatDate(user.createdAt)}</p>
              </div>
              <div>
                <span className="text-xs text-gray-500">Status:</span>
                <div className="mt-1">
                  {getVerificationBadge(user.isVerified)}
                </div>
              </div>
            </div>

            {/* Role-specific Stats */}
            <div className="bg-gray-50 p-3 rounded-lg">
              <h4 className="text-sm font-medium text-gray-900 mb-2">Activity Stats</h4>
              <div className="grid grid-cols-3 gap-4 text-sm">
                {getRoleStats().map((stat, index) => (
                  <div key={index} className="text-center">
                    <div className="text-lg font-bold text-gray-900">{stat.value}</div>
                    <div className="text-xs text-gray-500">{stat.label}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Role Badge and Actions */}
          <div className="flex flex-col items-end space-y-3">
            {getRoleBadge(user.role)}
            
            {/* Role Change Form */}
            {showRoleChange && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-white border border-gray-200 rounded-lg p-3 shadow-lg z-10"
              >
                <label className="block text-xs font-medium text-gray-700 mb-2">
                  Change Role
                </label>
                <select
                  value={selectedRole}
                  onChange={(e) => setSelectedRole(e.target.value)}
                  className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-primary-green"
                >
                  {roleOptions.map(option => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
                <div className="flex justify-end space-x-2 mt-2">
                  <button
                    onClick={() => setShowRoleChange(false)}
                    className="px-2 py-1 text-xs text-gray-600 hover:text-gray-800"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleRoleChange}
                    disabled={selectedRole === user.role}
                    className="px-2 py-1 text-xs bg-primary-green text-white rounded hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Update
                  </button>
                </div>
              </motion.div>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: showActions || showRoleChange ? 1 : 0 }}
          className="flex justify-end space-x-3 mt-4 pt-4 border-t border-gray-200"
        >
          <button
            onClick={() => setShowRoleChange(!showRoleChange)}
            className="px-3 py-1 text-sm text-gray-600 border border-gray-300 rounded hover:bg-gray-50 transition-colors"
          >
            Change Role
          </button>
          
          {user.role !== 'manager' && (
            <button
              onClick={onDelete}
              className="px-3 py-1 text-sm text-white bg-red-600 rounded hover:bg-red-700 transition-colors"
            >
              Delete User
            </button>
          )}
        </motion.div>
      </div>
    </motion.div>
  );
};

export default UserCard;