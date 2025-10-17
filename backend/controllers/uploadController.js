import cloudinaryService from '../services/cloudinaryService.js';

/**
 * Upload car images and videos
 * @route POST /api/upload/car-media
 * @access Private
 */
export const uploadCarMedia = async (req, res) => {
  try {
    const { files } = req;
    const uploadResults = {
      images: [],
      videos: []
    };

    // Upload images if provided
    if (files.images && files.images.length > 0) {
      const imageBuffers = files.images.map(file => file.buffer);
      const imageResults = await cloudinaryService.uploadMultipleImages(imageBuffers, {
        folder: 'menged-cars/car-images'
      });
      
      uploadResults.images = imageResults.map(result => ({
        url: result.secure_url,
        publicId: result.public_id,
        width: result.width,
        height: result.height,
        format: result.format,
        bytes: result.bytes
      }));
    }

    // Upload videos if provided
    if (files.videos && files.videos.length > 0) {
      const videoBuffers = files.videos.map(file => file.buffer);
      const videoResults = await cloudinaryService.uploadMultipleVideos(videoBuffers, {
        folder: 'menged-cars/car-videos'
      });
      
      uploadResults.videos = videoResults.map(result => ({
        url: result.secure_url,
        publicId: result.public_id,
        duration: result.duration,
        format: result.format,
        bytes: result.bytes,
        thumbnail: cloudinaryService.generateVideoThumbnail(result.public_id)
      }));
    }

    res.status(200).json({
      success: true,
      message: 'Media uploaded successfully',
      data: uploadResults
    });

  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to upload media',
      error: error.message
    });
  }
};

/**
 * Upload single image (profile picture, etc.)
 * @route POST /api/upload/image
 * @access Private
 */
export const uploadSingleImage = async (req, res) => {
  try {
    const { file } = req;
    
    if (!file) {
      return res.status(400).json({
        success: false,
        message: 'No image file provided'
      });
    }

    const result = await cloudinaryService.uploadImage(file.buffer, {
      folder: 'menged-cars/profile-images'
    });

    res.status(200).json({
      success: true,
      message: 'Image uploaded successfully',
      data: {
        url: result.secure_url,
        publicId: result.public_id,
        width: result.width,
        height: result.height,
        format: result.format,
        bytes: result.bytes
      }
    });

  } catch (error) {
    console.error('Image upload error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to upload image',
      error: error.message
    });
  }
};

/**
 * Delete uploaded file
 * @route DELETE /api/upload/:publicId
 * @access Private
 */
export const deleteUploadedFile = async (req, res) => {
  try {
    const { publicId } = req.params;
    const { resourceType = 'image' } = req.query;

    if (!publicId) {
      return res.status(400).json({
        success: false,
        message: 'Public ID is required'
      });
    }

    const result = await cloudinaryService.deleteFile(publicId, resourceType);

    if (result.result === 'ok') {
      res.status(200).json({
        success: true,
        message: 'File deleted successfully'
      });
    } else {
      res.status(404).json({
        success: false,
        message: 'File not found or already deleted'
      });
    }

  } catch (error) {
    console.error('Delete error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete file',
      error: error.message
    });
  }
};

/**
 * Get optimized image URL
 * @route GET /api/upload/optimize/:publicId
 * @access Public
 */
export const getOptimizedImage = async (req, res) => {
  try {
    const { publicId } = req.params;
    const { width, height, quality = 'auto:good', format = 'auto' } = req.query;

    if (!publicId) {
      return res.status(400).json({
        success: false,
        message: 'Public ID is required'
      });
    }

    const transformations = [
      { quality, fetch_format: format }
    ];

    if (width || height) {
      transformations.push({
        width: width ? parseInt(width) : undefined,
        height: height ? parseInt(height) : undefined,
        crop: 'fill'
      });
    }

    const optimizedUrl = cloudinaryService.getOptimizedImageUrl(publicId, {
      transformation: transformations
    });

    res.status(200).json({
      success: true,
      data: {
        optimizedUrl,
        publicId
      }
    });

  } catch (error) {
    console.error('Optimization error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to generate optimized image',
      error: error.message
    });
  }
};

export default {
  uploadCarMedia,
  uploadSingleImage,
  deleteUploadedFile,
  getOptimizedImage
};