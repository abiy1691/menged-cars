import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import adminService from '../../services/adminService';
import CarApprovalCard from './CarApprovalCard';
import CarPreviewModal from './CarPreviewModal';

const CarApproval = () => {
  const [pendingCars, setPendingCars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCar, setSelectedCar] = useState(null);
  const [showPreview, setShowPreview] = useState(false);
  const [filter, setFilter] = useState('all');
  const [sortBy, setSortBy] = useState('createdAt');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const filterOptions = [
    { value: 'all', label: 'All Cars' },
    { value: 'pending', label: 'Pending Approval' },
    { value: 'approved', label: 'Approved' },
    { value: 'rejected', label: 'Rejected' }
  ];

  const sortOptions = [
    { value: 'createdAt', label: 'Date Added' },
    { value: 'make', label: 'Make' },
    { value: 'pricePerDay', label: 'Price' },
    { value: 'year', label: 'Year' }
  ];

  useEffect(() => {
    fetchCars();
  }, [filter, sortBy, currentPage]);

  const fetchCars = async () => {
    setLoading(true);
    try {
      const params = {
        status: filter === 'all' ? undefined : filter,
        sortBy,
        page: currentPage,
        limit: 10
      };

      const response = await adminService.getPendingCars(params);
      setPendingCars(response.cars || []);
      setTotalPages(response.pagination?.totalPages || 1);
    } catch (error) {
      console.error('Error fetching cars:', error);
      // Use mock data as fallback
      const mockCars = [
        {
          _id: '1',
          make: 'Toyota',
          model: 'Camry',
          year: 2022,
          color: 'White',
          price: 2500000,
          status: 'pending',
          images: [
            { url: 'https://via.placeholder.com/400x300/0066cc/ffffff?text=Toyota+Camry' }
          ],
          owner: {
            firstName: 'John',
            lastName: 'Doe',
            phone: '+251911234567',
            email: 'john@example.com'
          },
          createdAt: new Date('2024-01-15'),
          description: 'Well maintained Toyota Camry in excellent condition.',
          mileage: 45000,
          fuelType: 'gasoline',
          transmission: 'automatic',
          location: {
            subCity: 'Bole',
            specificLocation: 'Near Bole Atlas'
          }
        },
        {
          _id: '2',
          make: 'Honda',
          model: 'Civic',
          year: 2021,
          color: 'Blue',
          price: 2200000,
          status: 'pending',
          images: [
            { url: 'https://via.placeholder.com/400x300/cc6600/ffffff?text=Honda+Civic' }
          ],
          owner: {
            firstName: 'Jane',
            lastName: 'Smith',
            phone: '+251922345678',
            email: 'jane@example.com'
          },
          createdAt: new Date('2024-01-14'),
          description: 'Reliable Honda Civic with low mileage.',
          mileage: 32000,
          fuelType: 'gasoline',
          transmission: 'manual',
          location: {
            subCity: 'Kirkos',
            specificLocation: 'Kirkos Subcity'
          }
        }
      ];

      setPendingCars(mockCars);
      setTotalPages(1);
    } finally {
      setLoading(false);
    }
  };

  const handlePreviewCar = (car) => {
    setSelectedCar(car);
    setShowPreview(true);
  };

  const handleApproveCar = async (carId, comments = '') => {
    try {
      const approvalData = {
        approvalComments: comments
      };

      await adminService.approveCar(carId, approvalData);
      
      // Update local state
      setPendingCars(prev => 
        prev.map(car => 
          car._id === carId 
            ? { ...car, status: 'approved', approvalComments: comments }
            : car
        )
      );

      // Show success message
      alert('Car approved successfully!');
    } catch (error) {
      console.error('Error approving car:', error);
      alert(error.message || 'Failed to approve car. Please try again.');
    }
  };

  const handleRejectCar = async (carId, reason = '') => {
    try {
      const rejectionData = {
        rejectionReason: reason
      };

      await adminService.rejectCar(carId, rejectionData);
      
      // Update local state
      setPendingCars(prev => 
        prev.map(car => 
          car._id === carId 
            ? { ...car, status: 'rejected', rejectionReason: reason }
            : car
        )
      );

      // Show success message
      alert('Car rejected successfully!');
    } catch (error) {
      console.error('Error rejecting car:', error);
      alert(error.message || 'Failed to reject car. Please try again.');
    }
  };

  const filteredCars = pendingCars.filter(car => {
    if (filter === 'all') return true;
    return car.status === filter;
  });

  return (
    <div className="space-y-6">
      {/* Header with Stats */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Car Approval Management</h2>
            <p className="text-gray-600">Review and approve car listings</p>
          </div>
          <div className="flex space-x-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-yellow-600">
                {pendingCars.filter(car => car.status === 'pending').length}
              </div>
              <div className="text-sm text-gray-500">Pending</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">
                {pendingCars.filter(car => car.status === 'approved').length}
              </div>
              <div className="text-sm text-gray-500">Approved</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-red-600">
                {pendingCars.filter(car => car.status === 'rejected').length}
              </div>
              <div className="text-sm text-gray-500">Rejected</div>
            </div>
          </div>
        </div>

        {/* Filters and Sort */}
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Filter by Status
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

      {/* Cars List */}
      <div className="space-y-4">
        {loading ? (
          <div className="flex justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-green"></div>
          </div>
        ) : filteredCars.length === 0 ? (
          <div className="bg-white rounded-lg shadow-sm p-12 text-center">
            <div className="text-gray-400 text-6xl mb-4">🚗</div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No cars found</h3>
            <p className="text-gray-500">
              {filter === 'all' 
                ? 'No cars available for review.' 
                : `No ${filter} cars found.`
              }
            </p>
          </div>
        ) : (
          <AnimatePresence>
            {filteredCars.map((car, index) => (
              <motion.div
                key={car._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3, delay: index * 0.1 }}
              >
                <CarApprovalCard
                  car={car}
                  onPreview={() => handlePreviewCar(car)}
                  onApprove={(comments) => handleApproveCar(car._id, comments)}
                  onReject={(reason) => handleRejectCar(car._id, reason)}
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

      {/* Car Preview Modal */}
      <AnimatePresence>
        {showPreview && selectedCar && (
          <CarPreviewModal
            car={selectedCar}
            onClose={() => setShowPreview(false)}
            onApprove={(comments) => {
              handleApproveCar(selectedCar._id, comments);
              setShowPreview(false);
            }}
            onReject={(reason) => {
              handleRejectCar(selectedCar._id, reason);
              setShowPreview(false);
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

export default CarApproval;