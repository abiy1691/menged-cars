import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../../contexts/AuthContext';
import adminService from '../../services/adminService';
import CarApproval from './CarApproval';
import UserManagement from './UserManagement';
import DashboardStats from './DashboardStats';
import FeedbackManagement from './FeedbackManagement';
import CommissionReport from './CommissionReport';

const AdminDashboard = () => {
  const { user, isManager } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');
  const [stats, setStats] = useState({
    totalCars: 0,
    pendingCars: 0,
    approvedCars: 0,
    rejectedCars: 0,
    totalUsers: 0,
    totalFeedback: 0,
    pendingFeedback: 0,
    totalBookings: 0,
    pendingBookings: 0,
    completedBookings: 0,
    totalCommissions: 0,
    pendingCommissions: 0
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Role-based tabs
  const getTabsForRole = () => {
    const baseTabs = [
      { id: 'overview', label: 'Overview', icon: '📊' },
      { id: 'cars', label: 'Car Approval', icon: '🚗' },
      { id: 'feedback', label: 'Feedback', icon: '💬' }
    ];

    // Only managers can access user management and commissions
    if (isManager()) {
      baseTabs.splice(2, 0, { id: 'users', label: 'User Management', icon: '👥' });
      baseTabs.push({ id: 'commissions', label: 'Commissions', icon: '💰' });
    }

    return baseTabs;
  };

  const tabs = getTabsForRole();

  useEffect(() => {
    fetchDashboardStats();
  }, []);

  const fetchDashboardStats = async () => {
    try {
      setLoading(true);
      const response = await adminService.getDashboardStats();
      setStats(response.stats || {});
      setError('');
    } catch (err) {
      console.error('Error fetching dashboard stats:', err);
      setError('Failed to load dashboard statistics');
      // Use mock data as fallback
      setStats({
        totalCars: 125,
        pendingCars: 15,
        approvedCars: 98,
        rejectedCars: 12,
        totalUsers: 450,
        totalFeedback: 28,
        pendingFeedback: 5,
        totalBookings: 89,
        pendingBookings: 12,
        completedBookings: 67,
        totalCommissions: 2340000,
        pendingCommissions: 156000
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="py-6">
            <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
            <p className="mt-2 text-gray-600">Manage cars, users, and platform operations</p>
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
                className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${activeTab === tab.id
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
        {loading ? (
          <div className="flex justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-green"></div>
          </div>
        ) : error ? (
          <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
            <div className="text-red-600 text-lg font-medium mb-2">Error Loading Dashboard</div>
            <p className="text-red-500 mb-4">{error}</p>
            <button
              onClick={fetchDashboardStats}
              className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg font-medium transition-colors"
            >
              Retry
            </button>
          </div>
        ) : (
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            {activeTab === 'overview' && <DashboardStats stats={stats} />}
            {activeTab === 'cars' && <CarApproval />}
            {activeTab === 'users' && isManager() && <UserManagement />}
            {activeTab === 'feedback' && <FeedbackManagement />}
            {activeTab === 'commissions' && isManager() && <CommissionReport />}
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;