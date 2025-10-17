import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5002/api';

// Create axios instance with default config
const uploadAPI = axios.create({
  baseURL: `${API_BASE_URL}/upload`,
  timeout: 300000, // 5 minutes for large file uploads
});

// Add auth token to requests
uploadAPI.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

/**
 * Upload car media (images and videos)
 * @param {Object} mediaData - Object containing images and videos arrays
 * @param {Function} onProgress - Progress callback function
 * @returns {Promise<Object>} - Upload result
 */
export const uploadCarMedia = async (mediaData, onProgress) => {
  try {
    const formData = new FormData();
    
    // Add images to form data
    if (mediaData.images && mediaData.images.length > 0) {
      mediaData.images.forEach((image) => {
        if (image.file) {
          formData.append('images', image.file);
        }
      });
    }
    
    // Add videos to form data
    if (mediaData.videos && mediaData.videos.length > 0) {
      mediaData.videos.forEach((video) => {
        if (video.file) {
          formData.append('videos', video.file);
        }
      });
    }

    const response = await uploadAPI.post('/car-media', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      onUploadProgress: (progressEvent) => {
        if (onProgress) {
          const percentCompleted = Math.round(
            (progressEvent.loaded * 100) / progressEvent.total
          );
          onProgress(percentCompleted);
        }
      },
    });

    return response.data;
  } catch (error) {
    console.error('Car media upload error:', error);
    throw new Error(
      error.response?.data?.message || 'Failed to upload car media'
    );
  }
};

/**
 * Upload single image (profile picture, etc.)
 * @param {File} imageFile - Image file to upload
 * @param {Function} onProgress - Progress callback function
 * @returns {Promise<Object>} - Upload result
 */
export const uploadSingleImage = async (imageFile, onProgress) => {
  try {
    const formData = new FormData();
    formData.append('image', imageFile);

    const response = await uploadAPI.post('/image', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      onUploadProgress: (progressEvent) => {
        if (onProgress) {
          const percentCompleted = Math.round(
            (progressEvent.loaded * 100) / progressEvent.total
          );
          onProgress(percentCompleted);
        }
      },
    });

    return response.data;
  } catch (error) {
    console.error('Image upload error:', error);
    throw new Error(
      error.response?.data?.message || 'Failed to upload image'
    );
  }
};

/**
 * Delete uploaded file
 * @param {string} publicId - Cloudinary public ID
 * @param {string} resourceType - 'image' or 'video'
 * @returns {Promise<Object>} - Deletion result
 */
export const deleteUploadedFile = async (publicId, resourceType = 'image') => {
  try {
    const response = await uploadAPI.delete(`/${publicId}`, {
      params: { resourceType }
    });

    return response.data;
  } catch (error) {
    console.error('File deletion error:', error);
    throw new Error(
      error.response?.data?.message || 'Failed to delete file'
    );
  }
};

/**
 * Get optimized image URL
 * @param {string} publicId - Cloudinary public ID
 * @param {Object} options - Optimization options
 * @returns {Promise<Object>} - Optimized URL result
 */
export const getOptimizedImageUrl = async (publicId, options = {}) => {
  try {
    const response = await uploadAPI.get(`/optimize/${publicId}`, {
      params: options
    });

    return response.data;
  } catch (error) {
    console.error('Image optimization error:', error);
    throw new Error(
      error.response?.data?.message || 'Failed to optimize image'
    );
  }
};

/**
 * Validate file before upload
 * @param {File} file - File to validate
 * @param {Object} options - Validation options
 * @returns {Object} - Validation result
 */
export const validateFile = (file, options = {}) => {
  const {
    maxSize = 50 * 1024 * 1024, // 50MB default
    allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'video/mp4', 'video/webm'],
    isImage = false,
    isVideo = false
  } = options;

  const errors = [];

  // Check file size
  if (file.size > maxSize) {
    errors.push(`File size exceeds ${(maxSize / (1024 * 1024)).toFixed(1)}MB limit`);
  }

  // Check file type
  if (isImage && !file.type.startsWith('image/')) {
    errors.push('File must be an image');
  }

  if (isVideo && !file.type.startsWith('video/')) {
    errors.push('File must be a video');
  }

  if (!allowedTypes.includes(file.type)) {
    errors.push(`File type ${file.type} is not allowed`);
  }

  return {
    isValid: errors.length === 0,
    errors
  };
};

/**
 * Compress image before upload
 * @param {File} file - Image file to compress
 * @param {Object} options - Compression options
 * @returns {Promise<File>} - Compressed image file
 */
export const compressImage = (file, options = {}) => {
  return new Promise((resolve) => {
    const {
      maxWidth = 1920,
      maxHeight = 1080,
      quality = 0.8,
      format = 'image/jpeg'
    } = options;

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const img = new Image();

    img.onload = () => {
      // Calculate new dimensions
      let { width, height } = img;
      
      if (width > maxWidth) {
        height = (height * maxWidth) / width;
        width = maxWidth;
      }
      
      if (height > maxHeight) {
        width = (width * maxHeight) / height;
        height = maxHeight;
      }

      // Set canvas dimensions
      canvas.width = width;
      canvas.height = height;

      // Draw and compress
      ctx.drawImage(img, 0, 0, width, height);
      
      canvas.toBlob(
        (blob) => {
          const compressedFile = new File([blob], file.name, {
            type: format,
            lastModified: Date.now()
          });
          resolve(compressedFile);
        },
        format,
        quality
      );
    };

    img.src = URL.createObjectURL(file);
  });
};

/**
 * Generate video thumbnail
 * @param {File} videoFile - Video file
 * @param {number} seekTime - Time in seconds to capture thumbnail
 * @returns {Promise<string>} - Thumbnail data URL
 */
export const generateVideoThumbnail = (videoFile, seekTime = 1) => {
  return new Promise((resolve, reject) => {
    const video = document.createElement('video');
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');

    video.addEventListener('loadedmetadata', () => {
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      video.currentTime = Math.min(seekTime, video.duration * 0.1);
    });

    video.addEventListener('seeked', () => {
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const thumbnail = canvas.toDataURL('image/jpeg', 0.8);
      resolve(thumbnail);
    });

    video.addEventListener('error', () => {
      reject(new Error('Failed to generate video thumbnail'));
    });

    video.src = URL.createObjectURL(videoFile);
  });
};

export default {
  uploadCarMedia,
  uploadSingleImage,
  deleteUploadedFile,
  getOptimizedImageUrl,
  validateFile,
  compressImage,
  generateVideoThumbnail
};