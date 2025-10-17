import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  FunnelIcon,
  XMarkIcon,
  ChevronDownIcon,
  ChevronUpIcon,
  AdjustmentsHorizontalIcon,
  MagnifyingGlassIcon,
  MapPinIcon,
  CurrencyDollarIcon,
  CalendarIcon,
  CogIcon,
  BeakerIcon,
  TruckIcon
} from '@heroicons/react/24/outline'

const CarFilters = ({ filters, onFiltersChange, onClearFilters, isOpen, onToggle }) => {
  const [localFilters, setLocalFilters] = useState(filters)
  const [expandedSections, setExpandedSections] = useState({
    search: true,
    location: true,
    price: true,
    specifications: true,
    features: false
  })

  // Addis Ababa sub-cities
  const addisAbabaSubCities = [
    'Addis Ketema', 'Akaky Kaliti', 'Arada', 'Bole', 'Gullele',
    'Kirkos', 'Kolfe Keranio', 'Lideta', 'Nifas Silk-Lafto', 'Yeka'
  ]

  // Car makes (brands)
  const carMakes = [
    'Toyota', 'Honda', 'Hyundai', 'Nissan', 'Suzuki', 'Mitsubishi',
    'Isuzu', 'Mazda', 'Subaru', 'Volkswagen', 'BMW', 'Mercedes-Benz',
    'Audi', 'Ford', 'Chevrolet', 'Kia', 'Peugeot', 'Renault'
  ]

  // Car types
  const carTypes = [
    'sedan', 'suv', 'hatchback', 'coupe', 'convertible', 'wagon',
    'pickup', 'minivan', 'crossover', 'luxury', 'sports', 'compact'
  ]

  // Transmission types
  const transmissionTypes = ['manual', 'automatic']

  // Fuel types
  const fuelTypes = ['gasoline', 'diesel', 'hybrid', 'electric']

  // Condition options
  const conditionOptions = ['excellent', 'very good', 'good', 'fair']

  // Color options
  const colorOptions = [
    'white', 'black', 'silver', 'gray', 'red', 'blue', 'green',
    'yellow', 'brown', 'orange', 'purple', 'gold', 'beige'
  ]

  useEffect(() => {
    setLocalFilters(filters)
  }, [filters])

  const handleFilterChange = (key, value) => {
    const newFilters = { ...localFilters, [key]: value }
    setLocalFilters(newFilters)
    onFiltersChange(newFilters)
  }

  const handleArrayFilterChange = (key, value, checked) => {
    const currentArray = localFilters[key] || []
    let newArray
    
    if (checked) {
      newArray = [...currentArray, value]
    } else {
      newArray = currentArray.filter(item => item !== value)
    }
    
    handleFilterChange(key, newArray)
  }

  const handlePriceChange = (type, value) => {
    const newPriceRange = { ...localFilters.priceRange, [type]: value }
    handleFilterChange('priceRange', newPriceRange)
  }

  const handleYearChange = (type, value) => {
    const newYearRange = { ...localFilters.yearRange, [type]: value }
    handleFilterChange('yearRange', newYearRange)
  }

  const handleMileageChange = (type, value) => {
    const newMileageRange = { ...localFilters.mileageRange, [type]: value }
    handleFilterChange('mileageRange', newMileageRange)
  }

  const toggleSection = (section) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }))
  }

  const clearAllFilters = () => {
    const emptyFilters = {
      search: '',
      location: '',
      brand: [],
      type: [],
      transmission: [],
      fuelType: [],
      condition: [],
      color: [],
      priceRange: { min: '', max: '' },
      yearRange: { min: '', max: '' },
      mileageRange: { min: '', max: '' },
      negotiable: ''
    }
    setLocalFilters(emptyFilters)
    onClearFilters()
  }

  const getActiveFiltersCount = () => {
    let count = 0
    if (localFilters.search) count++
    if (localFilters.location) count++
    if (localFilters.brand?.length) count += localFilters.brand.length
    if (localFilters.type?.length) count += localFilters.type.length
    if (localFilters.transmission?.length) count += localFilters.transmission.length
    if (localFilters.fuelType?.length) count += localFilters.fuelType.length
    if (localFilters.condition?.length) count += localFilters.condition.length
    if (localFilters.color?.length) count += localFilters.color.length
    if (localFilters.priceRange?.min || localFilters.priceRange?.max) count++
    if (localFilters.yearRange?.min || localFilters.yearRange?.max) count++
    if (localFilters.mileageRange?.min || localFilters.mileageRange?.max) count++
    if (localFilters.negotiable) count++
    return count
  }

  const FilterSection = ({ title, icon: Icon, section, children }) => (
    <div className="border-b border-gray-200 last:border-b-0">
      <button
        onClick={() => toggleSection(section)}
        className="w-full flex items-center justify-between p-4 text-left hover:bg-gray-50 transition-colors"
      >
        <div className="flex items-center space-x-3">
          <Icon className="h-5 w-5 text-gray-500" />
          <span className="font-medium text-gray-900">{title}</span>
        </div>
        {expandedSections[section] ? (
          <ChevronUpIcon className="h-5 w-5 text-gray-400" />
        ) : (
          <ChevronDownIcon className="h-5 w-5 text-gray-400" />
        )}
      </button>
      <AnimatePresence>
        {expandedSections[section] && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="px-4 pb-4">
              {children}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )

  const CheckboxGroup = ({ options, selectedValues, onChange, columns = 2 }) => (
    <div className={`grid grid-cols-${columns} gap-2`}>
      {options.map((option) => (
        <label key={option} className="flex items-center space-x-2 cursor-pointer">
          <input
            type="checkbox"
            checked={selectedValues?.includes(option) || false}
            onChange={(e) => onChange(option, e.target.checked)}
            className="rounded border-gray-300 text-primary-green focus:ring-primary-green"
          />
          <span className="text-sm text-gray-700 capitalize">{option}</span>
        </label>
      ))}
    </div>
  )

  const RangeInput = ({ label, min, max, onMinChange, onMaxChange, prefix = '', suffix = '' }) => (
    <div className="space-y-2">
      <label className="text-sm font-medium text-gray-700">{label}</label>
      <div className="grid grid-cols-2 gap-2">
        <div className="relative">
          <input
            type="number"
            placeholder="Min"
            value={min || ''}
            onChange={(e) => onMinChange(e.target.value)}
            className="w-full pl-8 pr-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-green focus:border-transparent text-sm"
          />
          <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 text-sm">
            {prefix}
          </span>
        </div>
        <div className="relative">
          <input
            type="number"
            placeholder="Max"
            value={max || ''}
            onChange={(e) => onMaxChange(e.target.value)}
            className="w-full pl-8 pr-8 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-green focus:border-transparent text-sm"
          />
          <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 text-sm">
            {prefix}
          </span>
          <span className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 text-sm">
            {suffix}
          </span>
        </div>
      </div>
    </div>
  )

  return (
    <>
      {/* Mobile Filter Toggle */}
      <div className="lg:hidden mb-4">
        <button
          onClick={onToggle}
          className="flex items-center justify-between w-full p-3 bg-white border border-gray-300 rounded-lg shadow-sm"
        >
          <div className="flex items-center space-x-2">
            <FunnelIcon className="h-5 w-5 text-gray-500" />
            <span className="font-medium text-gray-900">Filters</span>
            {getActiveFiltersCount() > 0 && (
              <span className="bg-primary-green text-white text-xs px-2 py-1 rounded-full">
                {getActiveFiltersCount()}
              </span>
            )}
          </div>
          <AdjustmentsHorizontalIcon className="h-5 w-5 text-gray-400" />
        </button>
      </div>

      {/* Filter Sidebar */}
      <AnimatePresence>
        {(isOpen || window.innerWidth >= 1024) && (
          <motion.div
            initial={{ x: -300, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -300, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed lg:relative inset-y-0 left-0 z-50 lg:z-auto w-80 bg-white shadow-xl lg:shadow-none border-r border-gray-200 overflow-y-auto"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-gray-200">
              <div className="flex items-center space-x-2">
                <FunnelIcon className="h-5 w-5 text-primary-green" />
                <h2 className="text-lg font-semibold text-gray-900">Filters</h2>
                {getActiveFiltersCount() > 0 && (
                  <span className="bg-primary-green text-white text-xs px-2 py-1 rounded-full">
                    {getActiveFiltersCount()}
                  </span>
                )}
              </div>
              <div className="flex items-center space-x-2">
                <button
                  onClick={clearAllFilters}
                  className="text-sm text-gray-500 hover:text-primary-green transition-colors"
                >
                  Clear All
                </button>
                <button
                  onClick={onToggle}
                  className="lg:hidden p-1 text-gray-400 hover:text-gray-600"
                >
                  <XMarkIcon className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* Filter Sections */}
            <div className="divide-y divide-gray-200">
              {/* Search */}
              <FilterSection title="Search" icon={MagnifyingGlassIcon} section="search">
                <div className="relative">
                  <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search by brand, model, or keyword..."
                    value={localFilters.search || ''}
                    onChange={(e) => handleFilterChange('search', e.target.value)}
                    className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-green focus:border-transparent"
                  />
                </div>
              </FilterSection>

              {/* Location */}
              <FilterSection title="Location" icon={MapPinIcon} section="location">
                <select
                  value={localFilters.location || ''}
                  onChange={(e) => handleFilterChange('location', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-green focus:border-transparent"
                >
                  <option value="">All Locations</option>
                  {addisAbabaSubCities.map((subCity) => (
                    <option key={subCity} value={subCity}>
                      {subCity}
                    </option>
                  ))}
                </select>
              </FilterSection>

              {/* Price Range */}
              <FilterSection title="Price Range" icon={CurrencyDollarIcon} section="price">
                <RangeInput
                  label="Price (ETB)"
                  min={localFilters.priceRange?.min}
                  max={localFilters.priceRange?.max}
                  onMinChange={(value) => handlePriceChange('min', value)}
                  onMaxChange={(value) => handlePriceChange('max', value)}
                  prefix="₹"
                />
                <div className="mt-3">
                  <label className="text-sm font-medium text-gray-700 mb-2 block">
                    Negotiable
                  </label>
                  <select
                    value={localFilters.negotiable || ''}
                    onChange={(e) => handleFilterChange('negotiable', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-green focus:border-transparent"
                  >
                    <option value="">Any</option>
                    <option value="yes">Negotiable</option>
                    <option value="no">Fixed Price</option>
                  </select>
                </div>
              </FilterSection>

              {/* Specifications */}
              <FilterSection title="Specifications" icon={CogIcon} section="specifications">
                <div className="space-y-4">
                  {/* Brand */}
                  <div>
                    <label className="text-sm font-medium text-gray-700 mb-2 block">Brand</label>
                    <CheckboxGroup
                      options={carMakes}
                      selectedValues={localFilters.brand}
                      onChange={(brand, checked) => handleArrayFilterChange('brand', brand, checked)}
                      columns={1}
                    />
                  </div>

                  {/* Year Range */}
                  <RangeInput
                    label="Year"
                    min={localFilters.yearRange?.min}
                    max={localFilters.yearRange?.max}
                    onMinChange={(value) => handleYearChange('min', value)}
                    onMaxChange={(value) => handleYearChange('max', value)}
                  />

                  {/* Mileage Range */}
                  <RangeInput
                    label="Mileage"
                    min={localFilters.mileageRange?.min}
                    max={localFilters.mileageRange?.max}
                    onMinChange={(value) => handleMileageChange('min', value)}
                    onMaxChange={(value) => handleMileageChange('max', value)}
                    suffix="km"
                  />

                  {/* Car Type */}
                  <div>
                    <label className="text-sm font-medium text-gray-700 mb-2 block">Type</label>
                    <CheckboxGroup
                      options={carTypes}
                      selectedValues={localFilters.type}
                      onChange={(type, checked) => handleArrayFilterChange('type', type, checked)}
                    />
                  </div>

                  {/* Transmission */}
                  <div>
                    <label className="text-sm font-medium text-gray-700 mb-2 block">Transmission</label>
                    <CheckboxGroup
                      options={transmissionTypes}
                      selectedValues={localFilters.transmission}
                      onChange={(transmission, checked) => handleArrayFilterChange('transmission', transmission, checked)}
                    />
                  </div>

                  {/* Fuel Type */}
                  <div>
                    <label className="text-sm font-medium text-gray-700 mb-2 block">Fuel Type</label>
                    <CheckboxGroup
                      options={fuelTypes}
                      selectedValues={localFilters.fuelType}
                      onChange={(fuelType, checked) => handleArrayFilterChange('fuelType', fuelType, checked)}
                    />
                  </div>

                  {/* Condition */}
                  <div>
                    <label className="text-sm font-medium text-gray-700 mb-2 block">Condition</label>
                    <CheckboxGroup
                      options={conditionOptions}
                      selectedValues={localFilters.condition}
                      onChange={(condition, checked) => handleArrayFilterChange('condition', condition, checked)}
                    />
                  </div>

                  {/* Color */}
                  <div>
                    <label className="text-sm font-medium text-gray-700 mb-2 block">Color</label>
                    <CheckboxGroup
                      options={colorOptions}
                      selectedValues={localFilters.color}
                      onChange={(color, checked) => handleArrayFilterChange('color', color, checked)}
                    />
                  </div>
                </div>
              </FilterSection>
            </div>

            {/* Apply Button (Mobile) */}
            <div className="lg:hidden p-4 border-t border-gray-200">
              <button
                onClick={onToggle}
                className="w-full bg-primary-green hover:bg-green-700 text-white font-medium py-3 px-4 rounded-lg transition-colors"
              >
                Apply Filters ({getActiveFiltersCount()})
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Overlay for mobile */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={onToggle}
        />
      )}
    </>
  )
}

export default CarFilters