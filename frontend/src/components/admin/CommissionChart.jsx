import { motion } from 'framer-motion';
import { useState } from 'react';

const CommissionChart = ({ data, stats }) => {
  const [chartType, setChartType] = useState('commission'); // 'commission', 'sales', 'count'
  const [viewPeriod, setViewPeriod] = useState('6months'); // '6months', '1year'

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-ET', {
      style: 'currency',
      currency: 'ETB',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  const getChartData = () => {
    switch (chartType) {
      case 'commission':
        return data.map(d => d.commissions);
      case 'sales':
        return data.map(d => d.sales);
      case 'count':
        return data.map(d => d.count);
      default:
        return data.map(d => d.commissions);
    }
  };

  const getMaxValue = () => {
    const values = getChartData();
    return Math.max(...values, 1);
  };

  const getChartColor = () => {
    switch (chartType) {
      case 'commission':
        return 'bg-green-500';
      case 'sales':
        return 'bg-blue-500';
      case 'count':
        return 'bg-purple-500';
      default:
        return 'bg-green-500';
    }
  };

  const getChartLabel = () => {
    switch (chartType) {
      case 'commission':
        return 'Commission Amount (ETB)';
      case 'sales':
        return 'Sales Amount (ETB)';
      case 'count':
        return 'Number of Transactions';
      default:
        return 'Commission Amount (ETB)';
    }
  };

  const formatValue = (value) => {
    switch (chartType) {
      case 'commission':
      case 'sales':
        return formatCurrency(value);
      case 'count':
        return value.toString();
      default:
        return formatCurrency(value);
    }
  };

  const chartOptions = [
    { value: 'commission', label: 'Commission Trends', icon: '💰', color: 'text-green-600' },
    { value: 'sales', label: 'Sales Volume', icon: '📈', color: 'text-blue-600' },
    { value: 'count', label: 'Transaction Count', icon: '🔢', color: 'text-purple-600' }
  ];

  const maxValue = getMaxValue();
  const chartData = getChartData();

  return (
    <div className="space-y-6">
      {/* Chart Controls */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Commission Charts & Analytics</h2>
            <p className="mt-1 text-gray-600">Visual representation of commission data and trends</p>
          </div>
        </div>

        {/* Chart Type Selector */}
        <div className="flex flex-wrap gap-2">
          {chartOptions.map((option) => (
            <button
              key={option.value}
              onClick={() => setChartType(option.value)}
              className={`flex items-center px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                chartType === option.value
                  ? 'bg-primary-green text-white'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
              }`}
            >
              <span className="mr-2">{option.icon}</span>
              {option.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Chart */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-lg shadow-sm p-6"
      >
        <div className="mb-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">{getChartLabel()}</h3>
          <p className="text-sm text-gray-600">Monthly breakdown for the last 6 months</p>
        </div>

        {/* Chart Area */}
        <div className="relative">
          {/* Y-axis labels */}
          <div className="absolute left-0 top-0 bottom-0 w-20 flex flex-col justify-between text-xs text-gray-500 py-4">
            <span>{formatValue(maxValue)}</span>
            <span>{formatValue(maxValue * 0.75)}</span>
            <span>{formatValue(maxValue * 0.5)}</span>
            <span>{formatValue(maxValue * 0.25)}</span>
            <span>0</span>
          </div>

          {/* Chart bars */}
          <div className="ml-24 mr-4">
            <div className="flex items-end justify-between h-80 border-l border-b border-gray-200">
              {data.map((month, index) => {
                const value = chartData[index];
                const height = maxValue > 0 ? (value / maxValue) * 100 : 0;
                
                return (
                  <motion.div
                    key={month.month}
                    initial={{ height: 0 }}
                    animate={{ height: `${height}%` }}
                    transition={{ duration: 0.8, delay: index * 0.1 }}
                    className="flex flex-col items-center flex-1 mx-1"
                  >
                    {/* Bar */}
                    <div className="relative w-full max-w-16 group">
                      <div
                        className={`w-full ${getChartColor()} rounded-t-md transition-all duration-300 hover:opacity-80 cursor-pointer`}
                        style={{ height: `${Math.max(height, 2)}%` }}
                      >
                        {/* Tooltip */}
                        <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200 z-10">
                          <div className="bg-gray-900 text-white text-xs rounded-lg px-3 py-2 whitespace-nowrap">
                            <div className="font-medium">{month.month}</div>
                            <div>{formatValue(value)}</div>
                            <div className="text-gray-300">{month.count} transactions</div>
                          </div>
                          <div className="absolute top-full left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-gray-900"></div>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>

            {/* X-axis labels */}
            <div className="flex justify-between mt-4">
              {data.map((month) => (
                <div key={month.month} className="flex-1 text-center">
                  <span className="text-xs text-gray-500 font-medium">
                    {month.month.split(' ')[0]}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </motion.div>

      {/* Chart Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-gradient-to-r from-green-500 to-green-600 rounded-lg p-6 text-white"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-green-100 text-sm font-medium">Highest Month</p>
              <p className="text-xl font-bold">
                {data.length > 0 
                  ? data.reduce((max, month) => 
                      month.commissions > max.commissions ? month : max
                    ).month
                  : 'N/A'
                }
              </p>
              <p className="text-green-100 text-xs">
                {data.length > 0 
                  ? formatCurrency(Math.max(...data.map(d => d.commissions)))
                  : '0 ETB'
                }
              </p>
            </div>
            <div className="bg-white bg-opacity-20 rounded-lg p-3">
              <span className="text-2xl">🏆</span>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-lg p-6 text-white"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-blue-100 text-sm font-medium">Average Monthly</p>
              <p className="text-xl font-bold">
                {data.length > 0 
                  ? formatCurrency(data.reduce((sum, d) => sum + d.commissions, 0) / data.length)
                  : '0 ETB'
                }
              </p>
              <p className="text-blue-100 text-xs">
                {data.length > 0 
                  ? `${Math.round(data.reduce((sum, d) => sum + d.count, 0) / data.length)} transactions`
                  : '0 transactions'
                }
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
          transition={{ delay: 0.4 }}
          className="bg-gradient-to-r from-purple-500 to-purple-600 rounded-lg p-6 text-white"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-purple-100 text-sm font-medium">Growth Trend</p>
              <p className="text-xl font-bold">
                {data.length >= 2 
                  ? `${((data[data.length - 1].commissions - data[data.length - 2].commissions) / data[data.length - 2].commissions * 100).toFixed(1)}%`
                  : '0%'
                }
              </p>
              <p className="text-purple-100 text-xs">
                vs previous month
              </p>
            </div>
            <div className="bg-white bg-opacity-20 rounded-lg p-3">
              <span className="text-2xl">
                {data.length >= 2 && data[data.length - 1].commissions > data[data.length - 2].commissions ? '📈' : '📉'}
              </span>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Detailed Data Table */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="bg-white rounded-lg shadow-sm overflow-hidden"
      >
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">Monthly Breakdown</h3>
          <p className="text-sm text-gray-600">Detailed monthly commission and sales data</p>
        </div>
        
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Month
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Transactions
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Total Sales
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Commission Earned
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Commission Rate
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {data.map((month, index) => (
                <tr key={month.month} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {month.month}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {month.count}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {formatCurrency(month.sales)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-green-600">
                    {formatCurrency(month.commissions)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {month.sales > 0 ? ((month.commissions / month.sales) * 100).toFixed(2) : '0.00'}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>
    </div>
  );
};

export default CommissionChart;