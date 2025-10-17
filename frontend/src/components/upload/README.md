# File Upload and Media Management System

This directory contains a comprehensive file upload and media management system for the Menged Cars marketplace. The system provides secure, user-friendly components for uploading and managing images and videos.

## Components

### 1. ImageUpload
A drag-and-drop image upload component with preview functionality.

**Features:**
- Drag and drop interface
- Multiple image selection
- Real-time preview with thumbnails
- File validation (type, size)
- Image compression
- Remove individual images
- Progress indication

**Props:**
- `onImagesChange`: Callback when images change
- `maxImages`: Maximum number of images (default: 8)
- `maxSizePerImage`: Maximum size per image in bytes (default: 10MB)
- `acceptedFormats`: Array of accepted MIME types
- `disabled`: Disable the component
- `existingImages`: Pre-loaded images array

### 2. VideoUpload
A drag-and-drop video upload component with preview and thumbnail generation.

**Features:**
- Drag and drop interface
- Video preview with custom player
- Automatic thumbnail generation
- Duration detection
- File validation
- Progress indication

**Props:**
- `onVideosChange`: Callback when videos change
- `maxVideos`: Maximum number of videos (default: 2)
- `maxSizePerVideo`: Maximum size per video in bytes (default: 50MB)
- `acceptedFormats`: Array of accepted MIME types
- `disabled`: Disable the component
- `existingVideos`: Pre-loaded videos array

### 3. MediaUpload
A combined component that provides tabbed interface for both images and videos.

**Features:**
- Tabbed interface (Images/Videos)
- Combined media management
- Media summary display
- Validation messages

**Props:**
- `onMediaChange`: Callback when media changes
- `maxImages`: Maximum images (default: 8)
- `maxVideos`: Maximum videos (default: 2)
- `disabled`: Disable the component
- `existingMedia`: Pre-loaded media object
- `required`: Show validation for required media

### 4. VideoPlayer
A custom video player component with full controls.

**Features:**
- Custom video controls
- Fullscreen support
- Volume control
- Progress bar with seeking
- Play/pause toggle
- Auto-hide controls
- Loading and error states

**Props:**
- `src`: Video source URL
- `thumbnail`: Video thumbnail URL
- `autoPlay`: Auto-play video
- `controls`: Show/hide controls
- `muted`: Start muted
- `loop`: Loop video

### 5. UploadExample
A comprehensive example component demonstrating the upload system usage.

## Services

### uploadService.js
Provides API integration for file uploads.

**Functions:**
- `uploadCarMedia(mediaData, onProgress)`: Upload car images and videos
- `uploadSingleImage(imageFile, onProgress)`: Upload single image
- `deleteUploadedFile(publicId, resourceType)`: Delete uploaded file
- `getOptimizedImageUrl(publicId, options)`: Get optimized image URL
- `validateFile(file, options)`: Validate file before upload
- `compressImage(file, options)`: Compress image before upload
- `generateVideoThumbnail(videoFile, seekTime)`: Generate video thumbnail

## Backend Integration

### API Endpoints
- `POST /api/upload/car-media`: Upload car images and videos
- `POST /api/upload/image`: Upload single image
- `DELETE /api/upload/:publicId`: Delete uploaded file
- `GET /api/upload/optimize/:publicId`: Get optimized image URL

### Cloudinary Integration
The system uses Cloudinary for secure cloud storage with the following features:
- Automatic image optimization
- Video transcoding
- Thumbnail generation
- CDN delivery
- Secure URLs

## Usage Examples

### Basic Image Upload
```jsx
import { ImageUpload } from '../components/upload';

const MyComponent = () => {
  const [images, setImages] = useState([]);

  const handleImagesChange = (newImages) => {
    setImages(newImages);
  };

  return (
    <ImageUpload
      onImagesChange={handleImagesChange}
      maxImages={5}
      maxSizePerImage={5 * 1024 * 1024} // 5MB
    />
  );
};
```

### Combined Media Upload
```jsx
import { MediaUpload } from '../components/upload';

const CarForm = () => {
  const [media, setMedia] = useState({ images: [], videos: [] });

  const handleMediaChange = (newMedia) => {
    setMedia(newMedia);
  };

  return (
    <MediaUpload
      onMediaChange={handleMediaChange}
      maxImages={8}
      maxVideos={2}
      required={true}
    />
  );
};
```

### Upload to Server
```jsx
import uploadService from '../services/uploadService';

const handleUpload = async () => {
  try {
    const result = await uploadService.uploadCarMedia(media, (progress) => {
      console.log(`Upload progress: ${progress}%`);
    });
    
    console.log('Upload successful:', result.data);
  } catch (error) {
    console.error('Upload failed:', error.message);
  }
};
```

## File Validation

The system includes comprehensive file validation:

### Image Validation
- **Formats**: JPEG, PNG, WebP
- **Size**: Maximum 10MB per image
- **Count**: Maximum 8 images per upload
- **Dimensions**: Automatically optimized

### Video Validation
- **Formats**: MP4, WebM, OGG, AVI, MOV
- **Size**: Maximum 50MB per video
- **Count**: Maximum 2 videos per upload
- **Duration**: Automatically detected

## Security Features

1. **File Type Validation**: Server-side MIME type checking
2. **Size Limits**: Enforced on both client and server
3. **Authentication**: JWT token required for uploads
4. **Secure Storage**: Cloudinary secure URLs
5. **Input Sanitization**: File names and metadata sanitized

## Performance Optimizations

1. **Image Compression**: Automatic client-side compression
2. **Lazy Loading**: Components load efficiently
3. **Progress Tracking**: Real-time upload progress
4. **Error Handling**: Graceful error recovery
5. **CDN Delivery**: Fast global content delivery

## Browser Support

- Chrome 60+
- Firefox 55+
- Safari 12+
- Edge 79+

## Dependencies

### Frontend
- React 18+
- Framer Motion (animations)
- Heroicons (icons)
- React Hot Toast (notifications)
- Headless UI (tabs)
- Axios (HTTP client)

### Backend
- Multer (file upload middleware)
- Cloudinary (cloud storage)
- Express (web framework)

## Environment Variables

```env
# Cloudinary Configuration
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret

# Frontend API URL
VITE_API_URL=http://localhost:5000/api
```

## Error Handling

The system provides comprehensive error handling:

1. **Client-side Validation**: Immediate feedback for invalid files
2. **Network Errors**: Retry mechanisms and user notifications
3. **Server Errors**: Detailed error messages
4. **Upload Failures**: Graceful degradation and recovery options

## Testing

To test the upload system:

1. Start the backend server
2. Configure Cloudinary credentials
3. Use the `UploadExample` component
4. Test with various file types and sizes
5. Verify uploads in Cloudinary dashboard

## Future Enhancements

- [ ] Batch upload optimization
- [ ] Resume interrupted uploads
- [ ] Advanced image editing
- [ ] Video trimming capabilities
- [ ] Metadata extraction
- [ ] Duplicate detection