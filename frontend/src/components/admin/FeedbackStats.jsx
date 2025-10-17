import { motion } from 'framer-motion';

const FeedbackStats = ({ stats }) => {
  const {
    statusStatistics = {},
    categoryStatistics = {},
    priorityStatistics = {},
    recentFeedbackCount = 0,
    escalationStatistics = {},
    responseTimeStatistics = {}
  } = stats;

  const statCards = [
    {
      title: 'Total Feedback',
      value: Object.values(statusStatistics).reduce((sum, count) => sum + count, 0),
      icon: '📝',
      color: 'bg-blue-500',
      textColor: 'text-blue-600',
      bgColor: 'bg-blue-50'
    },
    {
      title: 'Open Issues',
      value: statusStatistics.open || 0,
      icon: '🔴',
      color: 'bg-red-500',
      textColor: 'text-red-600',
      bgColor: 'bg-red-50'
    },
    {
      title: 'In Progress',
      value: statusStatistics.in_progress || 0,
      icon: '🟡',
      color: 'bg-yellow-500',
      textColor: 'text-yellow-600',
      bgColor: 'bg-yellow-50'
    },
    {
      title: 'Resolved',
      value: statusStatistics.resolved || 0,
      icon: '✅',
      color: 'bg-green-500',
      textColor: 'text-green-600',
      bgColor: 'bg-green-50'
    },
    {
      title: 'Recent (7 days)',
      value: recentFeedbackCount,
      icon: '📅',
      color: 'bg-purple-500',
      textColor: 'text-purple-600',
      bgColor: 'bg-purple-50'
    },
    {
      title: 'Escalated',
      value: escalationStatistics.totalEscalated || 0,
      icon: '🚨',
      color: 'bg-red-500',
      textColor: 'text-red-600',
      bgColor: 'bg-red-50'
    },
    {
      title: 'Avg Response Time',
      value: responseTimeStatistics.avgResponseTime 
        ? `${Math.round(responseTimeStatistics.avgResponseTime)}h`
        : 'N/A',
      icon: '⏱️',
      color: 'bg-indigo-500',
      textColor: 'text-indigo-600',
      bgColor: 'bg-indigo-50'
    }
  ];

  const categoryData = [
    { name: 'General', count: categoryStatistics.general || 0, icon: '💬', color: 'bg-gray-100' },
    { name: 'Complaints', count: categoryStatistics.complaint || 0, icon: '😠', color: 'bg-red-100' },
    { name: 'Suggestions', count: categoryStatistics.suggestion || 0, icon: '💡', color: 'bg-yellow-100' },
    { name: 'Technical', count: categoryStatistics.technical || 0, icon: '🔧', color: 'bg-blue-100' },
    { name: 'Billing', count: categoryStatistics.billing || 0, icon: '💳', color: 'bg-green-100' }
  ];

  const priorityData = [
    { name: 'Urgent', count: priorityStatistics.urgent || 0, icon: '🚨', color: 'bg-red-100 text-red-800' },
    { name: 'High', count: priorityStatistics.high || 0, icon: '⚠️', color: 'bg-orange-100 text-orange-800' },
    { name: 'Medium', count: priorityStatistics.medium || 0, icon: '📋', color: 'bg-yellow-100 text-yellow-800' },
    { name: 'Low', count: priorityStatistics.low || 0, icon: '📝', color: 'bg-green-100 text-green-800' }
  ];

  return (
    <div className="space-y-6">
      {/* Main Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {statCards.map((stat, index) => (
          <motion.div
            key={stat.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: index * 0.1 }}
            className={`${stat.bgColor} rounded-lg p-4 shadow-sm hover:shadow-md transition-shadow`}
          >
            <div className="flex items-center">
              <div className={`${stat.color} rounded-lg p-2 text-white text-lg`}>
                {stat.icon}
              </div>
              <div className="ml-3">
                <p className="text-xs font-medium text-gray-600">{stat.title}</p>
                <p className={`text-xl font-bold ${stat.textColor}`}>
                  {stat.value}
                </p>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Category and Priority Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Category Breakdown */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.3, delay: 0.2 }}
          className="bg-white rounded-lg shadow-sm p-6"
        >
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Feedback by Category</h3>
          <div className="space-y-3">
            {categoryData.map((category, index) => (
              <div key={category.name} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`${category.color} rounded-lg p-2 text-sm`}>
                    {category.icon}
                  </div>
                  <span className="text-sm font-medium text-gray-700">{category.name}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-gray-900">{category.count}</span>
                  <div className="w-16 bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-primary-green h-2 rounded-full transition-all duration-300"
                      style={{
                        width: `${Math.max(5, (category.count / Math.max(1, Math.max(...categoryData.map(c => c.count)))) * 100)}%`
                      }}
                    ></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Priority Breakdown */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.3, delay: 0.3 }}
          className="bg-white rounded-lg shadow-sm p-6"
        >
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Feedback by Priority</h3>
          <div className="space-y-3">
            {priorityData.map((priority, index) => (
              <div key={priority.name} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`${priority.color} rounded-lg p-2 text-sm font-medium`}>
                    {priority.icon}
                  </div>
                  <span className="text-sm font-medium text-gray-700">{priority.name}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-gray-900">{priority.count}</span>
                  <div className="w-16 bg-gray-200 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full transition-all duration-300 ${
                        priority.name === 'Urgent' ? 'bg-red-500' :
                        priority.name === 'High' ? 'bg-orange-500' :
                        priority.name === 'Medium' ? 'bg-yellow-500' :
                        'bg-green-500'
                      }`}
                      style={{
                        width: `${Math.max(5, (priority.count / Math.max(1, Math.max(...priorityData.map(p => p.count)))) * 100)}%`
                      }}
                    ></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Response Time Insights */}
      {responseTimeStatistics.avgResponseTime > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.4 }}
          className="bg-white rounded-lg shadow-sm p-6"
        >
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Response Time Analysis</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <div className="text-2xl font-bold text-blue-600">
                {Math.round(responseTimeStatistics.avgResponseTime)}h
              </div>
              <div className="text-sm text-blue-600 font-medium">Average Response</div>
            </div>
            <div className="text-center p-4 bg-green-50 rounded-lg">
              <div className="text-2xl font-bold text-green-600">
                {Math.round(responseTimeStatistics.minResponseTime || 0)}h
              </div>
              <div className="text-sm text-green-600 font-medium">Fastest Response</div>
            </div>
            <div className="text-center p-4 bg-orange-50 rounded-lg">
              <div className="text-2xl font-bold text-orange-600">
                {Math.round(responseTimeStatistics.maxResponseTime || 0)}h
              </div>
              <div className="text-sm text-orange-600 font-medium">Slowest Response</div>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
};

export default FeedbackStats;