import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';

const CommissionAnalytics = ({ stats, commissions, dateRange }) => {
  const [analyticsData, setAnalyticsData] = useState({
    monthlyTrends: [],
    statusDistribution: [],
    paymentMethodBreakdown: [],
    topPerformers: []
  });

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-ET', {
      style: 'currency',
      currency: 'ETB',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  const formatPercentage = (value) => {
    return `${(value * 100).toFixed(1)}%`;
  };

  useEffect(() => {
    generateAnalyticsData();
  }, [commissions, dateRange]);

  const generateAnalyticsData = () => {
    // Monthly trends for the last 6 months
    const monthlyTrends = [];
    const now = new Date();
    
    for (let i = 5; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const monthName = date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
      
      const monthCommissions = commissions.filter(c => {
        const commissionDate = new Date(c.createdAt || c.booking.bookingDate);
        return commissionDate.getMonth() === date.getMonth() && 
               commissionDate.getFullYear() === date.getFullYear();
      });

      const monthlyTotal = monthCommissions.reduce((sum, c) => sum + c.commissionAmount, 0);
      const monthlySales = monthCommissions.reduce((sum, c) => sum + c.saleAmount, 0);
      
      monthlyTrends.push({
        month: monthName,
        commissions: monthlyTotal,
        sales: monthlySales,
        count: monthCommissions.length
      });
    }

    // Status distribution
    const statusCounts = commissions.reduce((acc, c) => {
      acc[c.status] = (acc[c.status] || 0) + 1;
      return acc;
    }, {});

    const statusDistribution = Object.entries(statusCounts).map(([status, count]) => ({
      status: status.charAt(0).toUpperCase() + status.slice(1),
      count,
      percentage: count / commissions.length,
      amount: commissions
        .filter(c => c.status === status)
        .reduce((sum, c) => sum + c.commissionAmount, 0)
    }));

    // Payment method breakdown (for collected commissions)
    const collectedCommissions = commissions.filter(c => c.status === 'collected');
    const paymentMethodCounts = collectedCommissions.reduce((acc, c) => {
      const method = c.paymentMethod || 'unknown';
      acc[method] = (acc[method] || 0) + 1;
      return acc;
    }, {});

    const paymentMethodBreakdown = Object.entries(paymentMethodCounts).map(([method, count]) => ({
      method: method.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase()),
      count,
      percentage: count / collectedCommissions.length,
      amount: collectedCommissions
        .filter(c => c.paymentMethod === method)
        .reduce((sum, c) => sum + c.commissionAmount, 0)
    }));

    // Top performing cars/owners by commission amount
    const ownerPerformance = commissions.reduce((acc, c) => {
      const ownerId = c.owner._id;
      if (!acc[ownerId]) {
        acc[ownerId] = {
          owner: c.owner,
          totalCommission: 0,
          totalSales: 0,
          carsSold: 0
        };
      }
      acc[ownerId].totalCommission += c.commissionAmount;
      acc[ownerId].totalSales += c.saleAmount;
      acc[ownerId].carsSold += 1;
      return acc;
    }, {});

    const topPerformers = Object.values(ownerPerformance)
      .sort((a, b) => b.totalCommission - a.totalCommission)
      .slice(0, 5);

    setAnalyticsData({
      monthlyTrends,
      statusDistribution,
      paymentMethodBreakdown,
      topPerformers
    });
  };

  const getStatusColor = (status) => {
    switch (status.toLowerCase()) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'collected':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'failed':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getPaymentMethodIcon = (method) => {
    switch (method.toLowerCase()) {
      case 'cash':
        return '💵';
      case 'bank transfer':
        return '🏦';
      case 'mobile money':
        return '📱';
      default:
        return '💳';
    }
  };

  return (
    <div className="space-y-6">
      {/* Key Metrics Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-r from-green-500 to-green-600 rounded-lg p-6 text-white"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-green-100 text-sm font-medium">Collection Rate</p>
              <p className="text-2xl font-bold">
                {commissions.length > 0 
                  ? formatPercentage(commissions.filter(c => c.status === 'collected').length / commissions.length)
                  : '0%'
                }
              </p>
            </div>
            <div className="bg-white bg-opacity-20 rounded-lg p-3">
              <span className="text-2xl">📈</span>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-lg p-6 text-white"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-blue-100 text-sm font-medium">Avg Commission</p>
              <p className="text-2xl font-bold">
                {formatCurrency(stats.averageCommission)}
              </p>
            </div>
            <div className="bg-white bg-opacity-20 rounded-lg p-3">
              <span className="text-2xl">💰</span>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-gradient-to-r from-purple-500 to-purple-600 rounded-lg p-6 text-white"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-purple-100 text-sm font-medium">Commission Rate</p>
              <p className="text-2xl font-bold">
                {formatPercentage(stats.commissionRate)}
              </p>
            </div>
            <div className="bg-white bg-opacity-20 rounded-lg p-3">
              <span className="text-2xl">📊</span>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-gradient-to-r from-indigo-500 to-indigo-600 rounded-lg p-6 text-white"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-indigo-100 text-sm font-medium">Total Transactions</p>
              <p className="text-2xl font-bold">{commissions.length}</p>
            </div>
            <div className="bg-white bg-opacity-20 rounded-lg p-3">
              <span className="text-2xl">🔄</span>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Monthly Trends */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="bg-white rounded-lg shadow-sm p-6"
      >
        <h3 className="text-lg font-semibold text-gray-900 mb-6">Monthly Commission Trends</h3>
        <div className="space-y-4">
          {analyticsData.monthlyTrends.map((month, index) => (
            <div key={month.month} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div className="flex items-center space-x-4">
                <div className="bg-primary-green text-white rounded-lg p-2 text-sm font-medium min-w-[80px] text-center">
                  {month.month}
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900">
                    {month.count} transactions
                  </p>
                  <p className="text-xs text-gray-500">
                    Total Sales: {formatCurrency(month.sales)}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-lg font-bold text-green-600">
                  {formatCurrency(month.commissions)}
                </p>
                <div className="w-32 bg-gray-200 rounded-full h-2 mt-1">
                  <div
                    className="bg-green-500 h-2 rounded-full transition-all duration-500"
                    style={{
                      width: `${Math.max(10, (month.commissions / Math.max(...analyticsData.monthlyTrends.map(m => m.commissions))) * 100)}%`
                    }}
                  ></div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Status Distribution */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="bg-white rounded-lg shadow-sm p-6"
        >
          <h3 className="text-lg font-semibold text-gray-900 mb-6">Commission Status Distribution</h3>
          <div className="space-y-4">
            {analyticsData.statusDistribution.map((status, index) => (
              <div key={status.status} className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <span className={`px-3 py-1 rounded-full text-sm font-medium border ${getStatusColor(status.status)}`}>
                    {status.status}
                  </span>
                  <span className="text-sm text-gray-600">
                    {status.count} transactions
                  </span>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium text-gray-900">
                    {formatPercentage(status.percentage)}
                  </p>
                  <p className="text-xs text-gray-500">
                    {formatCurrency(status.amount)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Payment Method Breakdown */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="bg-white rounded-lg shadow-sm p-6"
        >
          <h3 className="text-lg font-semibold text-gray-900 mb-6">Payment Method Breakdown</h3>
          <div className="space-y-4">
            {analyticsData.paymentMethodBreakdown.length > 0 ? (
              analyticsData.paymentMethodBreakdown.map((method, index) => (
                <div key={method.method} className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <span className="text-2xl">{getPaymentMethodIcon(method.method)}</span>
                    <div>
                      <p className="text-sm font-medium text-gray-900">{method.method}</p>
                      <p className="text-xs text-gray-500">{method.count} payments</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium text-gray-900">
                      {formatPercentage(method.percentage)}
                    </p>
                    <p className="text-xs text-gray-500">
                      {formatCurrency(method.amount)}
                    </p>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-gray-500">
                <span className="text-4xl mb-2 block">💳</span>
                <p>No payment data available</p>
              </div>
            )}
          </div>
        </motion.div>
      </div>

      {/* Top Performers */}
      <motion.div
        initial={{ opacity: 0, 
      y
: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.7 }}
        className="bg-white rounded-lg shadow-sm p-6"
      >
        <h3 className="text-lg font-semibold text-gray-900 mb-6">Top Performing Sellers</h3>
        <div className="space-y-4">
          {analyticsData.topPerformers.length > 0 ? (
            analyticsData.topPerformers.map((performer, index) => (
              <div key={performer.owner._id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center space-x-4">
                  <div className="bg-primary-green text-white rounded-full w-8 h-8 flex items-center justify-center text-sm font-bold">
                    {index + 1}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">
                      {performer.owner.firstName} {performer.owner.lastName}
                    </p>
                    <p className="text-xs text-gray-500">
                      {performer.carsSold} cars sold • {formatCurrency(performer.totalSales)} in sales
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-green-600">
                    {formatCurrency(performer.totalCommission)}
                  </p>
                  <p className="text-xs text-gray-500">commission earned</p>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-8 text-gray-500">
              <span className="text-4xl mb-2 block">🏆</span>
              <p>No performance data available</p>
            </div>
          )}
        </div>
      </motion.div>

      {/* Commission Processing Summary */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.8 }}
        className="bg-white rounded-lg shadow-sm p-6"
      >
        <h3 className="text-lg font-semibold text-gray-900 mb-6">Commission Processing Summary</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center p-4 bg-yellow-50 rounded-lg border border-yellow-200">
            <div className="text-3xl mb-2">⏳</div>
            <p className="text-2xl font-bold text-yellow-600">
              {commissions.filter(c => c.status === 'pending').length}
            </p>
            <p className="text-sm text-yellow-700">Pending Collection</p>
            <p className="text-xs text-yellow-600 mt-1">
              {formatCurrency(stats.pendingCommissions)} total
            </p>
          </div>
          
          <div className="text-center p-4 bg-green-50 rounded-lg border border-green-200">
            <div className="text-3xl mb-2">✅</div>
            <p className="text-2xl font-bold text-green-600">
              {commissions.filter(c => c.status === 'collected').length}
            </p>
            <p className="text-sm text-green-700">Successfully Collected</p>
            <p className="text-xs text-green-600 mt-1">
              {formatCurrency(stats.collectedCommissions)} total
            </p>
          </div>
          
          <div className="text-center p-4 bg-red-50 rounded-lg border border-red-200">
            <div className="text-3xl mb-2">❌</div>
            <p className="text-2xl font-bold text-red-600">
              {commissions.filter(c => c.status === 'failed').length}
            </p>
            <p className="text-sm text-red-700">Failed Collections</p>
            <p className="text-xs text-red-600 mt-1">
              {formatCurrency(commissions.filter(c => c.status === 'failed').reduce((sum, c) => sum + c.commissionAmount, 0))} lost
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default CommissionAnalytics;