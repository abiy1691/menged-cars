import { v2 as cloudinary } from 'cloudinary';
import { Readable } from 'stream';

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

/**
 * Upload image to Cloudinary
 * @param {Buffer} buffer - Image buffer from multer
 * @param {Object} options - Upload options
 * @returns {Promise<Object>} - Cloudinary upload result
 */
export const uploadImage = async (buffer, options = {}) => {
  try {
    const defaultOptions = {
      resource_type: 'image',
      folder: 'menged-cars/images',
      transformation: [
        { quality: 'auto:good' },
        { fetch_format: 'auto' }
      ],
      ...options
    };

    return new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        defaultOptions,
        (error, result) => {
          if (error) {
            reject(error);
          } else {
            resolve(result);
          }
        }
      );

      // Convert buffer to stream and pipe to Cloudinary
      const stream = Readable.from(buffer);
      stream.pipe(uploadStream);
    });
  } catch (error) {
    throw new Error(`Image upload failed: ${error.message}`);
  }
};

/**
 * Upload video to Cloudinary
 * @param {Buffer} buffer - Video buffer from multer
 * @param {Object} options - Upload options
 * @returns {Promise<Object>} - Cloudinary upload result
 */
export const uploadVideo = async (buffer, options = {}) => {
  try {
    const defaultOptions = {
      resource_type: 'video',
      folder: 'menged-cars/videos',
      transformation: [
        { quality: 'auto:good' },
        { format: 'mp4' }
      ],
      ...options
    };

    return new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        defaultOptions,
        (error, result) => {
          if (error) {
            reject(error);
          } else {
            resolve(result);
          }
        }
      );

      // Convert buffer to stream and pipe to Cloudinary
      const stream = Readable.from(buffer);
      stream.pipe(uploadStream);
    });
  } catch (error) {
    throw new Error(`Video upload failed: ${error.message}`);
  }
};

/**
 * Delete file from Cloudinary
 * @param {string} publicId - Cloudinary public ID
 * @param {string} resourceType - 'image' or 'video'
 * @returns {Promise<Object>} - Deletion result
 */
export const deleteFile = async (publicId, resourceType = 'image') => {
  try {
    const result = await cloudinary.uploader.destroy(publicId, {
      resource_type: resourceType
    });
    return result;
  } catch (error) {
    throw new Error(`File deletion failed: ${error.message}`);
  }
};

/**
 * Generate thumbnail for video
 * @param {string} publicId - Video public ID
 * @param {Object} options - Thumbnail options
 * @returns {string} - Thumbnail URL
 */
export const generateVideoThumbnail = (publicId, options = {}) => {
  const defaultOptions = {
    resource_type: 'video',
    format: 'jpg',
    transformation: [
      { width: 300, height: 200, crop: 'fill' },
      { quality: 'auto:good' }
    ],
    ...options
  };

  return cloudinary.url(publicId, defaultOptions);
};

/**
 * Optimize image URL with transformations
 * @param {string} publicId - Image public ID
 * @param {Object} options - Transformation options
 * @returns {string} - Optimized image URL
 */
export const getOptimizedImageUrl = (publicId, options = {}) => {
  const defaultOptions = {
    resource_type: 'image',
    transformation: [
      { quality: 'auto:good' },
      { fetch_format: 'auto' }
    ],
    ...options
  };

  return cloudinary.url(publicId, defaultOptions);
};

/**
 * Upload multiple images
 * @param {Array} imageBuffers - Array of image buffers
 * @param {Object} options - Upload options
 * @returns {Promise<Array>} - Array of upload results
 */
export const uploadMultipleImages = async (imageBuffers, options = {}) => {
  try {
    const uploadPromises = imageBuffers.map((buffer, index) => 
      uploadImage(buffer, {
        ...options,
        public_id: options.public_id ? `${options.public_id}_${index}` : undefined
      })
    );

    return await Promise.all(uploadPromises);
  } catch (error) {
    throw new Error(`Multiple image upload failed: ${error.message}`);
  }
};

/**
 * Upload multiple videos
 * @param {Array} videoBuffers - Array of video buffers
 * @param {Object} options - Upload options
 * @returns {Promise<Array>} - Array of upload results
 */
export const uploadMultipleVideos = async (videoBuffers, options = {}) => {
  try {
    const uploadPromises = videoBuffers.map((buffer, index) => 
      uploadVideo(buffer, {
        ...options,
        public_id: options.public_id ? `${options.public_id}_video_${index}` : undefined
      })
    );

    return await Promise.all(uploadPromises);
  } catch (error) {
    throw new Error(`Multiple video upload failed: ${error.message}`);
  }
};

export default {
  uploadImage,
  uploadVideo,
  deleteFile,
  generateVideoThumbnail,
  getOptimizedImageUrl,
  uploadMultipleImages,
  uploadMultipleVideos
};