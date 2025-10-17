import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import adminService from '../../services/adminService';
import UserCard from './UserCard';
import CreateAdminModal from './CreateAdminModal';

const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('createdAt');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [showCreateAdmin, setShowCreateAdmin] = useState(false);

  const filterOptions = [
    { value: 'all', label: 'All Users' },
    { value: 'customer', label: 'Customers' },
    { value: 'admin', label: 'Admins' },
    { value: 'manager', label: 'Managers' }
  ];

  const sortOptions = [
    { value: 'createdAt', label: 'Date Joined' },
    { value: 'firstName', label: 'First Name' },
    { value: 'lastName', label: 'Last Name' },
    { value: 'role', label: 'Role' }
  ];

  useEffect(() => {
    fetchUsers();
  }, [filter, searchTerm, sortBy, currentPage]);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const params = {
        role: filter === 'all' ? undefined : filter,
        search: searchTerm || undefined,
        sortBy,
        page: currentPage,
        limit: 10
      };

      const response = await adminService.getAllUsers(params);
      setUsers(response.users || []);
      setTotalPages(response.pagination?.totalPages || 1);
    } catch (error) {
      console.error('Error fetching users:', error);
      // Use mock data as fallback
      const mockUsers = [
        {
          _id: '1',
          firstName: 'John',
          lastName: 'Doe',
          email: 'john@example.com',
          phone: '+251911234567',
          role: 'customer',
          isVerified: true,
          createdAt: new Date('2024-01-15'),
          address: {
            city: 'Addis Ababa',
            region: 'Bole',
            street: '123 Main St'
          },
          stats: {
            carsListed: 3,
            bookingsMade: 5,
            feedbackSubmitted: 2
          }
        },
        {
          _id: '2',
          firstName: 'Jane',
          lastName: 'Smith',
          email: 'jane@example.com',
          phone: '+251922345678',
          role: 'admin',
          isVerified: true,
          createdAt: new Date('2024-01-10'),
          address: {
            city: 'Addis Ababa',
            region: 'Kirkos',
            street: '456 Oak Ave'
          },
          stats: {
            carsApproved: 45,
            feedbackResponded: 23,
            usersManaged: 12
          }
        },
        {
          _id: '3',
          firstName: 'Michael',
          lastName: 'Johnson',
          email: 'michael@example.com',
          phone: '+251933456789',
          role: 'manager',
          isVerified: true,
          createdAt: new Date('2024-01-05'),
          address: {
            city: 'Addis Ababa',
            region: 'Yeka',
            street: '789 Pine Rd'
          },
          stats: {
            bookingsManaged: 67,
            commissionsProcessed: 34,
            adminsCreated: 5
          }
        }
      ];

      setUsers(mockUsers);
      setTotalPages(1);
    } finally {
      setLoading(false);
    }
  };

  const handleRoleChange = async (userId, newRole) => {
    try {
      await adminService.updateUserRole(userId, newRole);
      
      setUsers(prev => 
        prev.map(user => 
          user._id === userId 
            ? { ...user, role: newRole }
            : user
        )
      );

      alert(`User role updated to ${newRole} successfully!`);
    } catch (error) {
      console.error('Error updating user role:', error);
      alert(error.message || 'Failed to update user role. Please try again.');
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!confirm('Are you sure you want to delete this user? This action cannot be undone.')) {
      return;
    }

    try {
      await adminService.deleteUser(userId);
      
      setUsers(prev => prev.filter(user => user._id !== userId));
      alert('User deleted successfully!');
    } catch (error) {
      console.error('Error deleting user:', error);
      alert(error.message || 'Failed to delete user. Please try again.');
    }
  };

  const handleCreateAdmin = async (adminData) => {
    try {
      const response = await adminService.createAdmin(adminData);
      
      if (response.success) {
        // Refresh users list
        fetchUsers();
        setShowCreateAdmin(false);
        alert('Admin created successfully!');
      }
    } catch (error) {
      console.error('Error creating admin:', error);
      alert(error.message || 'Failed to create admin. Please try again.');
    }
  };

  const filteredUsers = users.filter(user => {
    const matchesFilter = filter === 'all' || user.role === filter;
    const matchesSearch = searchTerm === '' || 
      user.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase());
    
    return matchesFilter && matchesSearch;
  });

  const getRoleStats = () => {
    return {
      total: users.length,
      customers: users.filter(u => u.role === 'customer').length,
      admins: users.filter(u => u.role === 'admin').length,
      managers: users.filter(u => u.role === 'manager').length
    };
  };

  const stats = getRoleStats();

  return (
    <div className="space-y-6">
      {/* Header with Stats */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">User Management</h2>
            <p className="text-gray-600">Manage user roles and permissions</p>
          </div>
          <button
            onClick={() => setShowCreateAdmin(true)}
            className="px-4 py-2 bg-primary-green text-white rounded-md hover:bg-green-700 transition-colors"
          >
            Create Admin
          </button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-blue-50 p-4 rounded-lg">
            <div className="text-2xl font-bold text-blue-600">{stats.total}</div>
            <div className="text-sm text-blue-800">Total Users</div>
          </div>
          <div className="bg-green-50 p-4 rounded-lg">
            <div className="text-2xl font-bold text-green-600">{stats.customers}</div>
            <div className="text-sm text-green-800">Customers</div>
          </div>
          <div className="bg-purple-50 p-4 rounded-lg">
            <div className="text-2xl font-bold text-purple-600">{stats.admins}</div>
            <div className="text-sm text-purple-800">Admins</div>
          </div>
          <div className="bg-orange-50 p-4 rounded-lg">
            <div className="text-2xl font-bold text-orange-600">{stats.managers}</div>
            <div className="text-sm text-orange-800">Managers</div>
          </div>
        </div>

        {/* Filters and Search */}
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Search Users
            </label>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by name or email..."
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-green focus:border-transparent"
            />
          </div>
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Filter by Role
            </label>
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-green focus:border-transparent"
            >
              {filterOptions.map(option => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Sort by
            </label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-green focus:border-transparent"
            >
              {sortOptions.map(option => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Users List */}
      <div className="space-y-4">
        {loading ? (
          <div className="flex justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-green"></div>
          </div>
        ) : filteredUsers.length === 0 ? (
          <div className="bg-white rounded-lg shadow-sm p-12 text-center">
            <div className="text-gray-400 text-6xl mb-4">👥</div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No users found</h3>
            <p className="text-gray-500">
              {searchTerm 
                ? `No users match your search "${searchTerm}"`
                : filter === 'all' 
                  ? 'No users available.' 
                  : `No ${filter}s found.`
              }
            </p>
          </div>
        ) : (
          <AnimatePresence>
            {filteredUsers.map((user, index) => (
              <motion.div
                key={user._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3, delay: index * 0.1 }}
              >
                <UserCard
                  user={user}
                  onRoleChange={(newRole) => handleRoleChange(user._id, newRole)}
                  onDelete={() => handleDeleteUser(user._id)}
                />
              </motion.div>
            ))}
          </AnimatePresence>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center space-x-2">
          <button
            onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
            disabled={currentPage === 1}
            className="px-4 py-2 border border-gray-300 rounded-md disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
          >
            Previous
          </button>
          <span className="px-4 py-2 text-gray-700">
            Page {currentPage} of {totalPages}
          </span>
          <button
            onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
            disabled={currentPage === totalPages}
            className="px-4 py-2 border border-gray-300 rounded-md disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
          >
            Next
          </button>
        </div>
      )}

      {/* Create Admin Modal */}
      <AnimatePresence>
        {showCreateAdmin && (
          <CreateAdminModal
            onClose={() => setShowCreateAdmin(false)}
            onSubmit={handleCreateAdmin}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

export default UserManagement;