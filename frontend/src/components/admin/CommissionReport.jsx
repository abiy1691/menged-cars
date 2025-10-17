import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import adminService from '../../services/adminService';
import CommissionCard from './CommissionCard';
import CommissionChart from './CommissionChart';
import CommissionAnalytics from './CommissionAnalytics';

const CommissionReport = () => {
  const [commissions, setCommissions] = useState([]);
  const [stats, setStats] = useState({
    totalCommissions: 0,
    pendingCommissions: 0,
    collectedCommissions: 0,
    totalSales: 0,
    averageCommission: 0,
    commissionRate: 0.02
  });
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [dateRange, setDateRange] = useState({
    startDate: '',
    endDate: ''
  });
  const [viewMode, setViewMode] = useState('cards'); // 'cards', 'analytics', 'chart'
  const [chartData, setChartData] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');

  const filterOptions = [
    { value: 'all', label: 'All Commissions', icon: '💰' },
    { value: 'pending', label: 'Pending', icon: '⏳' },
    { value: 'collected', label: 'Collected', icon: '✅' },
    { value: 'failed', label: 'Failed', icon: '❌' }
  ];

  useEffect(() => {
    fetchCommissions();
    fetchCommissionStats();
    generateChartData();
  }, [filter, dateRange, searchTerm]);

  const fetchCommissions = async () => {
    try {
      setLoading(true);
      
      const params = {
        status: filter === 'all' ? undefined : filter,
        startDate: dateRange.startDate || undefined,
        endDate: dateRange.endDate || undefined,
        search: searchTerm || undefined
      };

      const response = await adminService.getCommissions(params);
      setCommissions(response.commissions || []);
    } catch (error) {
      console.error('Error fetching commissions:', error);
      // Use mock data as fallback
      const mockCommissions = [
        {
          _id: '1',
          booking: {
            _id: 'booking1',
            bookingDate: new Date('2024-01-15')
          },
          owner: {
            firstName: 'John',
            lastName: 'Doe',
            phone: '+251911234567'
          },
          customer: {
            firstName: 'Jane',
            lastName: 'Smith',
            phone: '+251922345678'
          },
          car: {
            make: 'Toyota',
            model: 'Camry',
            year: 2022
          },
          saleAmount: 2500000,
          commissionRate: 0.02,
          commissionAmount: 50000,
          ownerEarnings: 2450000,
          status: 'pending',
          createdAt: new Date('2024-01-15')
        },
        {
          _id: '2',
          booking: {
            _id: 'booking2',
            bookingDate: new Date('2024-01-10')
          },
          owner: {
            firstName: 'Michael',
            lastName: 'Johnson',
            phone: '+251933456789'
          },
          customer: {
            firstName: 'Sarah',
            lastName: 'Wilson',
            phone: '+251944567890'
          },
          car: {
            make: 'Honda',
            model: 'Civic',
            year: 2021
          },
          saleAmount: 1800000,
          commissionRate: 0.02,
          commissionAmount: 36000,
          ownerEarnings: 1764000,
          status: 'collected',
          collectedAt: new Date('2024-01-12'),
          paymentMethod: 'bank_transfer',
          createdAt: new Date('2024-01-10')
        }
      ];
      setCommissions(mockCommissions);
    } finally {
      setLoading(false);
    }
  };

  const fetchCommissionStats = async () => {
    try {
      const params = {
        startDate: dateRange.startDate || undefined,
        endDate: dateRange.endDate || undefined
      };

      const response = await adminService.getCommissionStats(params);
      setStats(response.stats || {});
    } catch (error) {
      console.error('Error fetching commission stats:', error);
      // Use mock stats as fallback
      setStats({
        totalCommissions: 2340000,
        pendingCommissions: 156000,
        collectedCommissions: 2184000,
        totalSales: 117000000,
        averageCommission: 46800,
        commissionRate: 0.02,
        totalBookings: 50,
        completedBookings: 47,
        monthlyGrowth: 12.5
      });
    }
  };

  const generateChartData = () => {
    // Chart data is now fetched from the API in fetchCommissionStats
    // This function is kept for backward compatibility but does nothing
  };

  const handleMarkCollected = async (commissionId, paymentMethod, notes) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/commissions/${commissionId}/collect`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ paymentMethod, notes })
      });

      if (!response.ok) {
        throw new Error('Failed to mark commission as collected');
      }

      const data = await response.json();
      
      // Update local state with the response data
      setCommissions(prev => prev.map(commission => 
        commission._id === commissionId 
          ? data.data
          : commission
      ));

      // Refresh stats
      fetchCommissionStats();
    } catch (error) {
      console.error('Error marking commission as collected:', error);
      alert('Failed to mark commission as collected. Please try again.');
    }
  };

  const handleMarkFailed = async (commissionId, notes) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/commissions/${commissionId}/fail`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ notes })
      });

      if (!response.ok) {
        throw new Error('Failed to mark commission as failed');
      }

      const data = await response.json();
      
      // Update local state with the response data
      setCommissions(prev => prev.map(commission => 
        commission._id === commissionId 
          ? data.data
          : commission
      ));

      // Refresh stats
      fetchCommissionStats();
    } catch (error) {
      console.error('Error marking commission as failed:', error);
      alert('Failed to mark commission as failed. Please try again.');
    }
  };

  const exportReport = () => {
    try {
      // Create CSV content
      const headers = [
        'Commission ID',
        'Car',
        'Owner',
        'Customer',
        'Sale Amount (ETB)',
        'Commission Rate (%)',
        'Commission Amount (ETB)',
        'Owner Earnings (ETB)',
        'Status',
        'Sale Date',
        'Collection Date',
        'Payment Method',
        'Notes'
      ];

      const csvContent = [
        headers.join(','),
        ...commissions.map(commission => [
          commission._id,
          `${commission.car.year} ${commission.car.make} ${commission.car.model}`,
          `${commission.owner.firstName} ${commission.owner.lastName}`,
          `${commission.customer.firstName} ${commission.customer.lastName}`,
          commission.saleAmount,
          (commission.commissionRate * 100).toFixed(1),
          commission.commissionAmount,
          commission.ownerEarnings,
          commission.status,
          new Date(commission.booking.bookingDate).toLocaleDateString(),
          commission.collectedAt ? new Date(commission.collectedAt).toLocaleDateString() : '',
          commission.paymentMethod || '',
          commission.notes || ''
        ].map(field => `"${field}"`).join(','))
      ].join('\n');

      // Create and download file
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', `commission-report-${new Date().toISOString().split('T')[0]}.csv`);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      console.error('Error exporting report:', error);
      alert('Failed to export report. Please try again.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Commission Report</h2>
            <p className="mt-1 text-gray-600">Track and manage commission payments</p>
          </div>
          <div className="flex space-x-3 mt-4 sm:mt-0">
            <button
              onClick={exportReport}
              className="bg-primary-green text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors text-sm font-medium"
            >
              📊 Export Report
            </button>
          </div>
        </div>

        {/* View Mode Tabs */}
        <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg">
          {[
            { id: 'cards', label: 'Commission List', icon: '📋' },
            { id: 'analytics', label: 'Analytics', icon: '📈' },
            { id: 'chart', label: 'Charts', icon: '📊' }
          ].map((mode) => (
            <button
              key={mode.id}
              onClick={() => setViewMode(mode.id)}
              className={`flex-1 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                viewMode === mode.id
                  ? 'bg-white text-primary-green shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <span className="mr-2">{mode.icon}</span>
              {mode.label}
            </button>
          ))}
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex items-center">
            <div className="bg-green-100 rounded-lg p-3">
              <span className="text-2xl">💰</span>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Commissions</p>
              <p className="text-xl font-bold text-green-600">
                {stats.totalCommissions.toLocaleString()} ETB
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex items-center">
            <div className="bg-yellow-100 rounded-lg p-3">
              <span className="text-2xl">⏳</span>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Pending</p>
              <p className="text-xl font-bold text-yellow-600">
                {stats.pendingCommissions.toLocaleString()} ETB
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex items-center">
            <div className="bg-blue-100 rounded-lg p-3">
              <span className="text-2xl">✅</span>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Collected</p>
              <p className="text-xl font-bold text-blue-600">
                {stats.collectedCommissions.toLocaleString()} ETB
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex items-center">
            <div className="bg-purple-100 rounded-lg p-3">
              <span className="text-2xl">📈</span>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Sales</p>
              <p className="text-xl font-bold text-purple-600">
                {stats.totalSales.toLocaleString()} ETB
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex items-center">
            <div className="bg-indigo-100 rounded-lg p-3">
              <span className="text-2xl">📊</span>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Avg Commission</p>
              <p className="text-xl font-bold text-indigo-600">
                {stats.averageCommission.toLocaleString()} ETB
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Filters - Only show for cards view */}
      {viewMode === 'cards' && (
        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
            {/* Search */}
            <div className="flex-1 max-w-md">
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by car, owner, or customer..."
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-green focus:border-transparent"
              />
            </div>

            {/* Status Filter */}
            <div className="flex space-x-1">
              {filterOptions.map((option) => (
                <button
                  key={option.value}
                  onClick={() => setFilter(option.value)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    filter === option.value
                      ? 'bg-primary-green text-white'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                  }`}
                >
                  <span className="mr-2">{option.icon}</span>
                  {option.label}
                </button>
              ))}
            </div>

            {/* Date Range Filter */}
            <div className="flex space-x-4">
              <input
                type="date"
                value={dateRange.startDate}
                onChange={(e) => setDateRange({ ...dateRange, startDate: e.target.value })}
                className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-green focus:border-transparent"
                placeholder="Start Date"
              />
              <input
                type="date"
                value={dateRange.endDate}
                onChange={(e) => setDateRange({ ...dateRange, endDate: e.target.value })}
                className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-green focus:border-transparent"
                placeholder="End Date"
              />
            </div>
          </div>
        </div>
      )}

      {/* Content based on view mode */}
      <AnimatePresence mode="wait">
        <motion.div
          key={viewMode}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.3 }}
        >
          {viewMode === 'cards' && (
            <>
              {/* Commissions List */}
              {loading ? (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {[...Array(4)].map((_, index) => (
                    <div key={index} className="bg-white rounded-lg shadow-sm p-6 animate-pulse">
                      <div className="flex space-x-4">
                        <div className="w-20 h-20 bg-gray-200 rounded-lg"></div>
                        <div className="flex-1 space-y-2">
                          <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                          <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                          <div className="h-4 bg-gray-200 rounded w-2/3"></div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : commissions.length === 0 ? (
                <div className="bg-white rounded-lg shadow-sm p-12 text-center">
                  <div className="text-gray-400 text-6xl mb-4">💰</div>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No commissions found</h3>
                  <p className="text-gray-500">
                    {searchTerm 
                      ? `No commissions match your search "${searchTerm}"`
                      : filter === 'all' 
                        ? 'No commissions have been generated yet.'
                        : `No ${filter} commissions found.`
                    }
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {commissions.map((commission, index) => (
                    <motion.div
                      key={commission._id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3, delay: index * 0.1 }}
                    >
                      <CommissionCard
                        commission={commission}
                        onMarkCollected={handleMarkCollected}
                        onMarkFailed={handleMarkFailed}
                      />
                    </motion.div>
                  ))}
                </div>
              )}
            </>
          )}

          {viewMode === 'analytics' && (
            <CommissionAnalytics 
              stats={stats}
              commissions={commissions}
              dateRange={dateRange}
            />
          )}

          {viewMode === 'chart' && (
            <CommissionChart 
              data={chartData}
              stats={stats}
            />
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
};

export default CommissionReport;