import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import BookingManagement from './BookingManagement';
import CommissionReport from './CommissionReport';
import DashboardStats from './DashboardStats';
import FeedbackManagement from './FeedbackManagement';

const ManagerDashboard = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [stats, setStats] = useState({
    totalBookings: 0,
    pendingBookings: 0,
    completedBookings: 0,
    totalCommissions: 0,
    pendingCommissions: 0
  });

  const tabs = [
    { id: 'overview', label: 'Overview', icon: '📊' },
    { id: 'bookings', label: 'Bookings', icon: '📋' },
    { id: 'commissions', label: 'Commissions', icon: '💰' },
    { id: 'feedback', label: 'Feedback', icon: '💬' }
  ];

  useEffect(() => {
    fetchDashboardStats();
  }, []);

  const fetchDashboardStats = async () => {
    try {
      // This would be replaced with actual API calls
      const mockStats = {
        totalBookings: 45,
        pendingBookings: 8,
        completedBookings: 37,
        totalCommissions: 125000,
        pendingCommissions: 15000
      };
      setStats(mockStats);
    } catch (error) {
      console.error('Error fetching dashboard stats:', error);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="py-6">
            <h1 className="text-3xl font-bold text-gray-900">Manager Dashboard</h1>
            <p className="mt-2 text-gray-600">Manage bookings and track commissions</p>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex space-x-8">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                  activeTab === tab.id
                    ? 'border-primary-green text-primary-green'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <span className="mr-2">{tab.icon}</span>
                {tab.label}
              </button>
            ))}
          </nav>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          {activeTab === 'overview' && <DashboardStats stats={stats} />}
          {activeTab === 'bookings' && <BookingManagement />}
          {activeTab === 'commissions' && <CommissionReport />}
          {activeTab === 'feedback' && <FeedbackManagement />}
        </motion.div>
      </div>
    </div>
  );
};

export default ManagerDashboard;