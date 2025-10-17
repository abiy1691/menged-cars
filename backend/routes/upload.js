import express from 'express';
import { uploadCarMedia, uploadSingleImage, handleUploadError } from '../middleware/upload.js';
import { authenticate } from '../middleware/auth.js';
import uploadController from '../controllers/uploadController.js';

const router = express.Router();

// Upload car media (images and videos)
router.post('/car-media', 
  authenticate,
  uploadCarMedia,
  handleUploadError,
  uploadController.uploadCarMedia
);

// Upload single image (profile picture, etc.)
router.post('/image',
  authenticate,
  uploadSingleImage,
  handleUploadError,
  uploadController.uploadSingleImage
);

// Delete uploaded file
router.delete('/:publicId',
  authenticate,
  uploadController.deleteUploadedFile
);

// Get optimized image URL (public endpoint)
router.get('/optimize/:publicId',
  uploadController.getOptimizedImage
);

export default router;