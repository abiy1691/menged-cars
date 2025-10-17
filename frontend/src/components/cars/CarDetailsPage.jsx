import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
    CalendarIcon,
    MapPinIcon,
    CurrencyDollarIcon,
    ClockIcon,
    CheckCircleIcon,
    XCircleIcon,
    ArrowLeftIcon,
    PencilIcon,
    PhotoIcon
} from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';

const CarDetailsPage = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [car, setCar] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [currentImageIndex, setCurrentImageIndex] = useState(0);
    const [currentUser, setCurrentUser] = useState(null);

    useEffect(() => {
        // Get current user from localStorage
        const userData = localStorage.getItem('user');
        if (userData) {
            setCurrentUser(JSON.parse(userData));
        }
    }, []);

    useEffect(() => {
        const fetchCarDetails = async () => {
            try {
                const response = await fetch(`http://localhost:5005/api/cars/${id}`);
                const data = await response.json();

                if (data.success) {
                    setCar(data.data);
                } else {
                    setError('Car not found');
                }
            } catch (err) {
                console.error('Error fetching car:', err);
                setError('Failed to load car details');
            } finally {
                setLoading(false);
            }
        };

        if (id) {
            fetchCarDetails();
        }
    }, [id]);

    const getStatusBadge = (status) => {
        const statusConfig = {
            pending: { color: 'bg-yellow-100 text-yellow-800 border-yellow-200', icon: ClockIcon },
            approved: { color: 'bg-green-100 text-green-800 border-green-200', icon: CheckCircleIcon },
            rejected: { color: 'bg-red-100 text-red-800 border-red-200', icon: XCircleIcon },
            booked: { color: 'bg-blue-100 text-blue-800 border-blue-200', icon: CurrencyDollarIcon },
            completed: { color: 'bg-purple-100 text-purple-800 border-purple-200', icon: CheckCircleIcon }
        };

        const config = statusConfig[status] || statusConfig.pending;
        const Icon = config.icon;

        return (
            <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium border ${config.color}`}>
                <Icon className="w-4 h-4 mr-2" />
                {status.charAt(0).toUpperCase() + status.slice(1)}
            </span>
        );
    };

    const formatPrice = (price) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'ETB',
            minimumFractionDigits: 0
        }).format(price);
    };

    const handlePrevImage = () => {
        setCurrentImageIndex((prev) =>
            prev === 0 ? (car?.images?.length || 1) - 1 : prev - 1
        );
    };

    const handleNextImage = () => {
        setCurrentImageIndex((prev) =>
            prev === (car?.images?.length || 1) - 1 ? 0 : prev + 1
        );
    };

    if (loading) {
        return (
            <div className="max-w-7xl mx-auto p-6">
                <div className="animate-pulse">
                    <div className="h-8 bg-gray-200 rounded w-1/4 mb-6"></div>
                    <div className="h-64 bg-gray-200 rounded mb-6"></div>
                    <div className="h-4 bg-gray-200 rounded w-3/4 mb-4"></div>
                    <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                </div>
            </div>
        );
    };

    if (error || !car) {
        return (
            <div className="max-w-7xl mx-auto p-6">
                <div className="text-center py-12">
                    <h2 className="text-2xl font-bold text-gray-900 mb-4">Car Not Found</h2>
                    <p className="text-gray-600 mb-6">{error || 'The car you are looking for does not exist.'}</p>
                    <button
                        onClick={() => navigate('/my-listings')}
                        className="bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 transition-colors"
                    >
                        Back to My Listings
                    </button>
                </div>
            </div>
        );
    };

    return (
        <div className="max-w-7xl mx-auto p-6">
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
                <button
                    onClick={() => navigate('/my-listings')}
                    className="flex items-center text-gray-600 hover:text-gray-900 transition-colors"
                >
                    <ArrowLeftIcon className="w-5 h-5 mr-2" />
                    Back to My Listings
                </button>

                {/* Show edit button only if user owns this car */}
                {currentUser && car.owner === (currentUser._id || currentUser.id) && (
                    <button
                        onClick={() => navigate(`/cars/${car._id}/edit`)}
                        className="flex items-center bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
                    >
                        <PencilIcon className="w-4 h-4 mr-2" />
                        Edit Car
                    </button>
                )}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Images Section */}
                <div>
                    <div className="relative">
                        {car.images && car.images.length > 0 ? (
                            <div>
                                <img
                                    src={car.images[currentImageIndex]?.url || car.images[currentImageIndex]}
                                    alt={`${car.make} ${car.model}`}
                                    className="w-full h-96 object-cover rounded-lg"
                                />

                                {/* Navigation arrows */}
                                {car.images.length > 1 && (
                                    <>
                                        <button
                                            onClick={handlePrevImage}
                                            className="absolute left-4 top-1/2 transform -translate-y-1/2 p-2 rounded-full bg-black/50 text-white hover:bg-black/70 transition-colors"
                                        >
                                            <ArrowLeftIcon className="w-5 h-5" />
                                        </button>
                                        <button
                                            onClick={handleNextImage}
                                            className="absolute right-4 top-1/2 transform -translate-y-1/2 p-2 rounded-full bg-black/50 text-white hover:bg-black/70 transition-colors"
                                        >
                                            <ArrowLeftIcon className="w-5 h-5 rotate-180" />
                                        </button>
                                    </>
                                )}

                                {/* Image thumbnails */}
                                {car.images.length > 1 && (
                                    <div className="flex mt-4 space-x-2 overflow-x-auto">
                                        {car.images.map((image, index) => (
                                            <img
                                                key={index}
                                                src={image.url || image}
                                                alt={`${car.make} ${car.model} ${index + 1}`}
                                                className={`w-20 h-20 object-cover rounded cursor-pointer border-2 ${index === currentImageIndex ? 'border-green-500' : 'border-gray-200'
                                                    }`}
                                                onClick={() => setCurrentImageIndex(index)}
                                            />
                                        ))}
                                    </div>
                                )}
                            </div>
                        ) : (
                            <div className="w-full h-96 bg-gray-200 rounded-lg flex items-center justify-center">
                                <div className="text-center text-gray-400">
                                    <PhotoIcon className="mx-auto h-16 w-16 mb-4" />
                                    <p>No images available</p>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* Details Section */}
                <div>
                    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                        {/* Title and Status */}
                        <div className="flex justify-between items-start mb-4">
                            <h1 className="text-3xl font-bold text-gray-900">
                                {car.make} {car.model}
                            </h1>
                            {getStatusBadge(car.status)}
                        </div>

                        {/* Price */}
                        <div className="mb-6">
                            <span className="text-3xl font-bold text-green-600">
                                {formatPrice(car.price)}
                            </span>
                            {car.negotiable === 'yes' && (
                                <span className="ml-2 text-sm text-gray-500">(Negotiable)</span>
                            )}
                        </div>

                        {/* Basic Info */}
                        <div className="grid grid-cols-2 gap-4 mb-6">
                            <div>
                                <label className="text-sm font-medium text-gray-500">Year</label>
                                <p className="text-lg text-gray-900">{car.year}</p>
                            </div>
                            <div>
                                <label className="text-sm font-medium text-gray-500">Mileage</label>
                                <p className="text-lg text-gray-900">{car.mileage?.toLocaleString()} km</p>
                            </div>
                            <div>
                                <label className="text-sm font-medium text-gray-500">Color</label>
                                <p className="text-lg text-gray-900 capitalize">{car.color}</p>
                            </div>
                            <div>
                                <label className="text-sm font-medium text-gray-500">Condition</label>
                                <p className="text-lg text-gray-900 capitalize">{car.condition}</p>
                            </div>
                            <div>
                                <label className="text-sm font-medium text-gray-500">Fuel Type</label>
                                <p className="text-lg text-gray-900 capitalize">{car.fuelType}</p>
                            </div>
                            <div>
                                <label className="text-sm font-medium text-gray-500">Transmission</label>
                                <p className="text-lg text-gray-900 capitalize">{car.transmission}</p>
                            </div>
                        </div>

                        {/* Description */}
                        {car.description && (
                            <div className="mb-6">
                                <label className="text-sm font-medium text-gray-500">Description</label>
                                <p className="text-gray-900 mt-1">{car.description}</p>
                            </div>
                        )}

                        {/* Features */}
                        {car.features && car.features.length > 0 && (
                            <div className="mb-6">
                                <label className="text-sm font-medium text-gray-500 mb-2 block">Features</label>
                                <div className="flex flex-wrap gap-2">
                                    {car.features.map((feature, index) => (
                                        <span
                                            key={index}
                                            className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm"
                                        >
                                            {feature}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Location */}
                        {car.location && (
                            <div className="mb-6">
                                <label className="text-sm font-medium text-gray-500">Location</label>
                                <div className="flex items-center mt-1">
                                    <MapPinIcon className="w-4 h-4 mr-2 text-gray-400" />
                                    <p className="text-gray-900">
                                        {car.location.city}
                                        {car.location.subCity && `, ${car.location.subCity}`}
                                        {car.location.specificLocation && `, ${car.location.specificLocation}`}
                                    </p>
                                </div>
                            </div>
                        )}

                        {/* Posted Date */}
                        <div className="border-t pt-4">
                            <div className="flex items-center text-sm text-gray-500">
                                <CalendarIcon className="w-4 h-4 mr-2" />
                                Posted on {new Date(car.createdAt).toLocaleDateString()}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CarDetailsPage;