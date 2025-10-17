import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { 
  Squares2X2Icon, 
  ListBulletIcon,
  AdjustmentsHorizontalIcon,
  ChevronLeftIcon,
  ChevronRightIcon
} from '@heroicons/react/24/outline'
import carService from '../../services/carService'
import CarFilters from './CarFilters'
import CarGrid from './CarGrid'
import CarListView from './CarListView'
import LoadingSkeleton from './LoadingSkeleton'
import SortOptions from './SortOptions'

const CarListingPage = () => {
  const [cars, setCars] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [viewMode, setViewMode] = useState('grid') // 'grid' or 'list'
  const [isFilterOpen, setIsFilterOpen] = useState(false)
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [totalCars, setTotalCars] = useState(0)
  const [sortBy, setSortBy] = useState('createdAt')
  const [filters, setFilters] = useState({
    search: '',
    subCity: '',
    make: [],
    fuelType: [],
    transmission: [],
    condition: [],
    color: [],
    priceRange: { min: '', max: '' },
    yearRange: { min: '', max: '' },
    mileageRange: { min: '', max: '' },
    negotiable: ''
  })

  const carsPerPage = 12

  // Mock data - in real app this would come from API
  const mockCars = [
    {
      id: 1,
      brand: 'Toyota',
      model: 'Camry',
      year: 2022,
      price: 2500000,
      image: '/cars/toyota-camry.jpg',
      location: 'Bole',
      mileage: 15000,
      transmission: 'Automatic',
      fuelType: 'Petrol',
      condition: 'Excellent',
      color: 'White',
      type: 'used',
      negotiable: 'yes',
      views: 245,
      createdAt: '2024-01-15'
    },
    {
      id: 2,
      brand: 'Honda',
      model: 'Civic',
      year: 2021,
      price: 1800000,
      image: '/cars/honda-civic.jpg',
      location: 'Kirkos',
      mileage: 25000,
      transmission: 'Manual',
      fuelType: 'Petrol',
      condition: 'Very Good',
      color: 'Black',
      type: 'used',
      negotiable: 'no',
      views: 189,
      createdAt: '2024-01-10'
    },
    {
      id: 3,
      brand: 'Hyundai',
      model: 'Tucson',
      year: 2023,
      price: 3200000,
      image: '/cars/hyundai-tucson.jpg',
      location: 'Yeka',
      mileage: 8000,
      transmission: 'Automatic',
      fuelType: 'Hybrid',
      condition: 'Like New',
      color: 'Silver',
      type: 'brand new',
      negotiable: 'yes',
      views: 312,
      createdAt: '2024-01-20'
    },
    // Add more mock cars...
    ...Array.from({ length: 20 }, (_, i) => ({
      id: i + 4,
      brand: ['Toyota', 'Honda', 'Hyundai', 'Nissan', 'Suzuki'][i % 5],
      model: ['Corolla', 'Accord', 'Elantra', 'Altima', 'Swift'][i % 5],
      year: 2018 + (i % 6),
      price: 1000000 + (i * 100000),
      image: `/cars/car-${i + 4}.jpg`,
      location: ['Bole', 'Kirkos', 'Yeka', 'Addis Ketema', 'Gulele'][i % 5],
      mileage: 10000 + (i * 5000),
      transmission: i % 2 === 0 ? 'Automatic' : 'Manual',
      fuelType: ['Petrol', 'Diesel', 'Hybrid'][i % 3],
      condition: ['Excellent', 'Very Good', 'Good'][i % 3],
      color: ['White', 'Black', 'Silver', 'Red', 'Blue'][i % 5],
      type: i % 3 === 0 ? 'brand new' : 'used',
      negotiable: i % 2 === 0 ? 'yes' : 'no',
      views: 50 + (i * 10),
      createdAt: `2024-01-${String(i + 1).padStart(2, '0')}`
    }))
  ]

  useEffect(() => {
    fetchCars()
  }, [filters, sortBy, currentPage])

  const fetchCars = async () => {
    try {
      setLoading(true)
      setError('')

      // Prepare API parameters
      const apiFilters = {
        search: filters.search || undefined,
        subCity: filters.subCity || undefined,
        make: filters.make?.length ? filters.make.join(',') : undefined,
        fuelType: filters.fuelType?.length ? filters.fuelType.join(',') : undefined,
        transmission: filters.transmission?.length ? filters.transmission.join(',') : undefined,
        condition: filters.condition?.length ? filters.condition.join(',') : undefined,
        color: filters.color?.length ? filters.color.join(',') : undefined,
        minPrice: filters.priceRange.min || undefined,
        maxPrice: filters.priceRange.max || undefined,
        minYear: filters.yearRange.min || undefined,
        maxYear: filters.yearRange.max || undefined,
        minMileage: filters.mileageRange.min || undefined,
        maxMileage: filters.mileageRange.max || undefined,
        negotiable: filters.negotiable || undefined,
        sortBy: sortBy || 'createdAt',
        sortOrder: sortBy === 'price-low' || sortBy === 'year-old' || sortBy === 'mileage-low' ? 'asc' : 'desc'
      }

      // Try to fetch from API first
      try {
        const apiResponse = await fetch('http://localhost:5002/api/cars')
        const data = await apiResponse.json()
        
        if (data.success) {
          setCars(data.data || [])
          setTotalPages(1)
          setTotalCars(data.count || 0)
          return
        }
      } catch (apiError) {
        console.log('API not available, using carService fallback')
      }

      // Fallback to carService
      const response = await carService.getCars(apiFilters, currentPage, carsPerPage)
      
      if (response.success) {
        setCars(response.cars || [])
        setTotalPages(response.pagination?.totalPages || 1)
        setTotalCars(response.total || 0)
      } else {
        setError(response.message || 'No approved cars found')
        setCars([])
        setTotalPages(1)
        setTotalCars(0)
      }
    } catch (err) {
      console.error('Error fetching cars:', err)
      setError('Failed to load approved cars')
      setCars([])
      setTotalPages(1)
      setTotalCars(0)
    } finally {
      setLoading(false)
    }
  }

  const getMockCars = () => []



  const handleFiltersChange = (newFilters) => {
    setFilters(newFilters)
    setCurrentPage(1) // Reset to first page when filters change
  }

  const handleClearFilters = () => {
    setFilters({
      search: '',
      subCity: '',
      make: [],
      fuelType: [],
      transmission: [],
      condition: [],
      color: [],
      priceRange: { min: '', max: '' },
      yearRange: { min: '', max: '' },
      mileageRange: { min: '', max: '' },
      negotiable: ''
    })
  }

  // Pagination is now handled server-side

  const handlePageChange = (page) => {
    setCurrentPage(page)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const renderPagination = () => {
    if (totalPages <= 1) return null

    const pages = []
    const maxVisiblePages = 5
    let startPage = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2))
    let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1)

    if (endPage - startPage + 1 < maxVisiblePages) {
      startPage = Math.max(1, endPage - maxVisiblePages + 1)
    }

    for (let i = startPage; i <= endPage; i++) {
      pages.push(i)
    }

    return (
      <div className="flex items-center justify-center space-x-2 mt-8">
        <button
          onClick={() => handlePageChange(currentPage - 1)}
          disabled={currentPage === 1}
          className="p-2 rounded-md border border-gray-300 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
        >
          <ChevronLeftIcon className="h-5 w-5" />
        </button>

        {startPage > 1 && (
          <>
            <button
              onClick={() => handlePageChange(1)}
              className="px-3 py-2 rounded-md border border-gray-300 hover:bg-gray-50"
            >
              1
            </button>
            {startPage > 2 && <span className="px-2">...</span>}
          </>
        )}

        {pages.map(page => (
          <button
            key={page}
            onClick={() => handlePageChange(page)}
            className={`px-3 py-2 rounded-md border ${
              currentPage === page
                ? 'bg-primary-green text-white border-primary-green'
                : 'border-gray-300 hover:bg-gray-50'
            }`}
          >
            {page}
          </button>
        ))}

        {endPage < totalPages && (
          <>
            {endPage < totalPages - 1 && <span className="px-2">...</span>}
            <button
              onClick={() => handlePageChange(totalPages)}
              className="px-3 py-2 rounded-md border border-gray-300 hover:bg-gray-50"
            >
              {totalPages}
            </button>
          </>
        )}

        <button
          onClick={() => handlePageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
          className="p-2 rounded-md border border-gray-300 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
        >
          <ChevronRightIcon className="h-5 w-5" />
        </button>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Filters Sidebar */}
          <div className="lg:w-80 flex-shrink-0">
            <CarFilters
              filters={filters}
              onFiltersChange={handleFiltersChange}
              onClearFilters={handleClearFilters}
              isOpen={isFilterOpen}
              onToggle={() => setIsFilterOpen(!isFilterOpen)}
            />
          </div>

          {/* Main Content */}
          <div className="flex-1">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6">
              <div>
                <h1 className="text-2xl font-bold text-gray-900 mb-2">
                  Available Cars
                </h1>
                <p className="text-gray-600">
                  {loading ? 'Loading...' : `${totalCars} cars found`}
                </p>
              </div>

              <div className="flex items-center space-x-4 mt-4 sm:mt-0">
                {/* Sort Options */}
                <SortOptions
                  sortBy={sortBy}
                  onSortChange={setSortBy}
                />

                {/* View Mode Toggle */}
                <div className="flex items-center bg-white border border-gray-300 rounded-lg p-1">
                  <button
                    onClick={() => setViewMode('grid')}
                    className={`p-2 rounded-md transition-colors ${
                      viewMode === 'grid'
                        ? 'bg-primary-green text-white'
                        : 'text-gray-500 hover:text-gray-700'
                    }`}
                  >
                    <Squares2X2Icon className="h-5 w-5" />
                  </button>
                  <button
                    onClick={() => setViewMode('list')}
                    className={`p-2 rounded-md transition-colors ${
                      viewMode === 'list'
                        ? 'bg-primary-green text-white'
                        : 'text-gray-500 hover:text-gray-700'
                    }`}
                  >
                    <ListBulletIcon className="h-5 w-5" />
                  </button>
                </div>

                {/* Mobile Filter Toggle */}
                <button
                  onClick={() => setIsFilterOpen(!isFilterOpen)}
                  className="lg:hidden p-2 bg-white border border-gray-300 rounded-lg"
                >
                  <AdjustmentsHorizontalIcon className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* Car Listings */}
            {loading ? (
              <LoadingSkeleton viewMode={viewMode} />
            ) : error ? (
              <div className="text-center py-12">
                <div className="text-red-400 mb-4">
                  <svg className="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">Error Loading Cars</h3>
                <p className="text-gray-500 mb-4">{error}</p>
                <button
                  onClick={fetchCars}
                  className="bg-primary-green hover:bg-green-700 text-white px-4 py-2 rounded-lg font-medium transition-colors"
                >
                  Try Again
                </button>
              </div>
            ) : cars.length === 0 ? (
              <div className="text-center py-12">
                <div className="text-gray-400 mb-4">
                  <svg className="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 12h6m-6-4h6m2 5.291A7.962 7.962 0 0112 15c-2.34 0-4.29-1.009-5.824-2.562M15 6.306a7.962 7.962 0 00-6 0m6 0V5a2 2 0 00-2-2H9a2 2 0 00-2 2v1.306m8 0V7a2 2 0 012 2v6.414l-1.293-1.293a1 1 0 00-1.414 0L12 17.414l-2.293-2.293a1 1 0 00-1.414 0L7 16.414V9a2 2 0 012-2h8a2 2 0 012 2v7.414z" />
                  </svg>
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">No approved cars found</h3>
                <p className="text-gray-500 mb-4">
                  There are currently no cars approved for sale. Try adjusting your filters or check back later.
                </p>
                <button
                  onClick={handleClearFilters}
                  className="bg-primary-green hover:bg-green-700 text-white px-4 py-2 rounded-lg font-medium transition-colors"
                >
                  Clear All Filters
                </button>
              </div>
            ) : (
              <>
                {viewMode === 'grid' ? (
                  <CarGrid cars={cars} />
                ) : (
                  <CarListView cars={cars} />
                )}

                {/* Pagination */}
                {renderPagination()}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default CarListingPage