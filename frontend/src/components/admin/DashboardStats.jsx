import { motion } from 'framer-motion';

const DashboardStats = ({ stats }) => {
  const statCards = [
    {
      title: 'Total Cars',
      value: stats?.totalCars || 0,
      icon: '🚗',
      color: 'bg-blue-500',
      textColor: 'text-blue-600',
      bgColor: 'bg-blue-50'
    },
    {
      title: 'Pending Cars',
      value: stats?.pendingCars || 0,
      icon: '⏳',
      color: 'bg-yellow-500',
      textColor: 'text-yellow-600',
      bgColor: 'bg-yellow-50'
    },
    {
      title: 'Approved Cars',
      value: stats?.approvedCars || 0,
      icon: '✅',
      color: 'bg-green-500',
      textColor: 'text-green-600',
      bgColor: 'bg-green-50'
    },
    {
      title: 'Total Users',
      value: stats?.totalUsers || 0,
      icon: '👥',
      color: 'bg-primary-green',
      textColor: 'text-primary-green',
      bgColor: 'bg-green-50'
    },
    {
      title: 'Total Feedback',
      value: stats?.totalFeedback || 0,
      icon: '💬',
      color: 'bg-orange-500',
      textColor: 'text-orange-600',
      bgColor: 'bg-orange-50'
    }
  ];

  return (
    <div className="space-y-8">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
        {statCards.map((stat, index) => (
          <motion.div
            key={stat.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: index * 0.1 }}
            className={`${stat.bgColor} rounded-lg p-6 shadow-sm hover:shadow-md transition-shadow`}
          >
            <div className="flex items-center">
              <div className={`${stat.color} rounded-lg p-3 text-white text-xl`}>
                {stat.icon}
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                <p className={`text-2xl font-bold ${stat.textColor}`}>
                  {stat.value}
                </p>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <button className="flex items-center justify-center p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-primary-green hover:bg-green-50 transition-colors">
            <div className="text-center">
              <div className="text-2xl mb-2">📋</div>
              <p className="text-sm font-medium text-gray-700">View All Bookings</p>
            </div>
          </button>
          
          <button className="flex items-center justify-center p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-primary-green hover:bg-green-50 transition-colors">
            <div className="text-center">
              <div className="text-2xl mb-2">⏳</div>
              <p className="text-sm font-medium text-gray-700">Pending Approvals</p>
            </div>
          </button>
          
          <button className="flex items-center justify-center p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-primary-green hover:bg-green-50 transition-colors">
            <div className="text-center">
              <div className="text-2xl mb-2">💰</div>
              <p className="text-sm font-medium text-gray-700">Commission Report</p>
            </div>
          </button>
          
          <button className="flex items-center justify-center p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-primary-green hover:bg-green-50 transition-colors">
            <div className="text-center">
              <div className="text-2xl mb-2">📊</div>
              <p className="text-sm font-medium text-gray-700">Analytics</p>
            </div>
          </button>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Activity</h3>
        <div className="space-y-4">
          {[
            { action: 'New booking created', car: '2020 Toyota Camry', time: '2 hours ago', type: 'booking' },
            { action: 'Meeting scheduled', car: '2019 Honda Civic', time: '4 hours ago', type: 'meeting' },
            { action: 'Sale completed', car: '2021 Nissan Altima', time: '1 day ago', type: 'sale' },
            { action: 'Commission collected', car: '2018 Hyundai Elantra', time: '2 days ago', type: 'commission' }
          ].map((activity, index) => (
            <div key={index} className="flex items-center p-3 bg-gray-50 rounded-lg">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm ${
                activity.type === 'booking' ? 'bg-blue-100 text-blue-600' :
                activity.type === 'meeting' ? 'bg-yellow-100 text-yellow-600' :
                activity.type === 'sale' ? 'bg-green-100 text-green-600' :
                'bg-purple-100 text-purple-600'
              }`}>
                {activity.type === 'booking' ? '📋' :
                 activity.type === 'meeting' ? '📅' :
                 activity.type === 'sale' ? '✅' : '💰'}
              </div>
              <div className="ml-3 flex-1">
                <p className="text-sm font-medium text-gray-900">{activity.action}</p>
                <p className="text-sm text-gray-500">{activity.car}</p>
              </div>
              <div className="text-sm text-gray-400">{activity.time}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default DashboardStats;