import React, { useState, useRef, useCallback } from 'react';
import { PhotoIcon, XMarkIcon, ArrowUpTrayIcon } from '@heroicons/react/24/outline';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';

const ImageUpload = ({ 
  onImagesChange, 
  maxImages = 8, 
  maxSizePerImage = 10 * 1024 * 1024, // 10MB
  acceptedFormats = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'],
  className = '',
  disabled = false,
  existingImages = []
}) => {
  const [images, setImages] = useState(existingImages);
  const [dragActive, setDragActive] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef(null);

  // Validate image file
  const validateImage = (file) => {
    if (!acceptedFormats.includes(file.type)) {
      toast.error(`Invalid file format. Accepted formats: ${acceptedFormats.join(', ')}`);
      return false;
    }

    if (file.size > maxSizePerImage) {
      toast.error(`File too large. Maximum size: ${(maxSizePerImage / (1024 * 1024)).toFixed(1)}MB`);
      return false;
    }

    return true;
  };

  // Process and add images
  const processImages = useCallback(async (files) => {
    const validFiles = Array.from(files).filter(validateImage);
    
    if (images.length + validFiles.length > maxImages) {
      toast.error(`Maximum ${maxImages} images allowed`);
      return;
    }

    setUploading(true);

    try {
      const newImages = await Promise.all(
        validFiles.map(async (file) => {
          return new Promise((resolve) => {
            const reader = new FileReader();
            reader.onload = (e) => {
              resolve({
                id: Date.now() + Math.random(),
                file,
                preview: e.target.result,
                name: file.name,
                size: file.size,
                type: file.type
              });
            };
            reader.readAsDataURL(file);
          });
        })
      );

      const updatedImages = [...images, ...newImages];
      setImages(updatedImages);
      onImagesChange(updatedImages);
      
      toast.success(`${newImages.length} image(s) added successfully`);
    } catch (error) {
      toast.error('Failed to process images');
      console.error('Image processing error:', error);
    } finally {
      setUploading(false);
    }
  }, [images, maxImages, onImagesChange]);

  // Handle drag events
  const handleDrag = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  }, []);

  // Handle drop
  const handleDrop = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (disabled || uploading) return;

    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      processImages(files);
    }
  }, [disabled, uploading, processImages]);

  // Handle file input change
  const handleFileChange = (e) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      processImages(files);
    }
    // Reset input value to allow selecting the same file again
    e.target.value = '';
  };

  // Remove image
  const removeImage = (imageId) => {
    const updatedImages = images.filter(img => img.id !== imageId);
    setImages(updatedImages);
    onImagesChange(updatedImages);
    toast.success('Image removed');
  };

  // Open file dialog
  const openFileDialog = () => {
    if (!disabled && !uploading) {
      fileInputRef.current?.click();
    }
  };

  // Format file size
  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className={`space-y-4 ${className}`}>
      {/* Upload Area */}
      <div
        className={`
          relative border-2 border-dashed rounded-lg p-6 transition-all duration-300
          ${dragActive 
            ? 'border-blue-500 bg-blue-50' 
            : 'border-gray-300 hover:border-gray-400'
          }
          ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
          ${uploading ? 'pointer-events-none' : ''}
        `}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        onClick={openFileDialog}
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept={acceptedFormats.join(',')}
          onChange={handleFileChange}
          className="hidden"
          disabled={disabled || uploading}
        />

        <div className="text-center">
          {uploading ? (
            <div className="flex flex-col items-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mb-4"></div>
              <p className="text-sm text-gray-600">Processing images...</p>
            </div>
          ) : (
            <>
              <PhotoIcon className="mx-auto h-12 w-12 text-gray-400 mb-4" />
              <div className="flex flex-col items-center">
                <p className="text-lg font-medium text-gray-900 mb-2">
                  {dragActive ? 'Drop images here' : 'Upload Images'}
                </p>
                <p className="text-sm text-gray-600 mb-2">
                  Drag and drop images here, or click to select files
                </p>
                <p className="text-xs text-gray-500">
                  Maximum {maxImages} images • {formatFileSize(maxSizePerImage)} per image
                </p>
                <p className="text-xs text-gray-500">
                  Supported formats: {acceptedFormats.map(format => format.split('/')[1]).join(', ')}
                </p>
              </div>
            </>
          )}
        </div>

        {dragActive && (
          <div className="absolute inset-0 bg-blue-500 bg-opacity-10 rounded-lg flex items-center justify-center">
            <ArrowUpTrayIcon className="h-16 w-16 text-blue-500" />
          </div>
        )}
      </div>

      {/* Image Previews */}
      {images.length > 0 && (
        <div className="space-y-3">
          <h4 className="text-sm font-medium text-gray-900">
            Selected Images ({images.length}/{maxImages})
          </h4>
          
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            <AnimatePresence>
              {images.map((image, index) => (
                <motion.div
                  key={image.id}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  transition={{ duration: 0.2 }}
                  className="relative group"
                >
                  <div className="aspect-square rounded-lg overflow-hidden bg-gray-100 border">
                    <img
                      src={image.preview || image.url}
                      alt={image.name || `Image ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  
                  {/* Remove button */}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      removeImage(image.id);
                    }}
                    className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200 hover:bg-red-600"
                    disabled={disabled || uploading}
                  >
                    <XMarkIcon className="h-4 w-4" />
                  </button>

                  {/* Image info */}
                  <div className="mt-2 text-xs text-gray-600 truncate">
                    <p className="font-medium truncate">{image.name}</p>
                    <p>{formatFileSize(image.size)}</p>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>
      )}

      {/* Upload Button (alternative to drag-drop) */}
      {images.length < maxImages && (
        <button
          type="button"
          onClick={openFileDialog}
          disabled={disabled || uploading}
          className="w-full flex items-center justify-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <PhotoIcon className="h-5 w-5 mr-2" />
          Add More Images ({images.length}/{maxImages})
        </button>
      )}
    </div>
  );
};

export default ImageUpload;