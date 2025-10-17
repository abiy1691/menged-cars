import React, { useState } from 'react';
import { MediaUpload } from './index';
import uploadService from '../../services/uploadService';
import toast from 'react-hot-toast';

const UploadExample = () => {
  const [media, setMedia] = useState({ images: [], videos: [] });
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadedResults, setUploadedResults] = useState(null);

  const handleMediaChange = (newMedia) => {
    setMedia(newMedia);
    console.log('Media updated:', newMedia);
  };

  const handleUpload = async () => {
    if (media.images.length === 0 && media.videos.length === 0) {
      toast.error('Please select at least one image or video');
      return;
    }

    setUploading(true);
    setUploadProgress(0);

    try {
      const result = await uploadService.uploadCarMedia(media, (progress) => {
        setUploadProgress(progress);
      });

      setUploadedResults(result.data);
      toast.success('Media uploaded successfully!');
      
      // Clear the form after successful upload
      setMedia({ images: [], videos: [] });
    } catch (error) {
      toast.error(error.message || 'Upload failed');
      console.error('Upload error:', error);
    } finally {
      setUploading(false);
      setUploadProgress(0);
    }
  };

  const handleClear = () => {
    setMedia({ images: [], videos: [] });
    setUploadedResults(null);
    toast.success('Form cleared');
  };

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">
          Car Media Upload Example
        </h2>

        {/* Media Upload Component */}
        <MediaUpload
          onMediaChange={handleMediaChange}
          maxImages={8}
          maxVideos={2}
          disabled={uploading}
          existingMedia={media}
          required={true}
        />

        {/* Upload Progress */}
        {uploading && (
          <div className="mt-6">
            <div className="flex justify-between text-sm text-gray-600 mb-2">
              <span>Uploading...</span>
              <span>{uploadProgress}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex space-x-4 mt-6">
          <button
            onClick={handleUpload}
            disabled={uploading || (media.images.length === 0 && media.videos.length === 0)}
            className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
          >
            {uploading ? 'Uploading...' : 'Upload Media'}
          </button>
          
          <button
            onClick={handleClear}
            disabled={uploading}
            className="px-6 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
          >
            Clear
          </button>
        </div>

        {/* Upload Results */}
        {uploadedResults && (
          <div className="mt-8 p-4 bg-green-50 border border-green-200 rounded-lg">
            <h3 className="text-lg font-medium text-green-800 mb-4">
              Upload Successful!
            </h3>
            
            {/* Uploaded Images */}
            {uploadedResults.images && uploadedResults.images.length > 0 && (
              <div className="mb-4">
                <h4 className="font-medium text-green-700 mb-2">
                  Uploaded Images ({uploadedResults.images.length})
                </h4>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
                  {uploadedResults.images.map((image, index) => (
                    <div key={index} className="aspect-square rounded overflow-hidden">
                      <img
                        src={image.url}
                        alt={`Uploaded ${index + 1}`}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Uploaded Videos */}
            {uploadedResults.videos && uploadedResults.videos.length > 0 && (
              <div>
                <h4 className="font-medium text-green-700 mb-2">
                  Uploaded Videos ({uploadedResults.videos.length})
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {uploadedResults.videos.map((video, index) => (
                    <div key={index} className="aspect-video rounded overflow-hidden">
                      <video
                        src={video.url}
                        poster={video.thumbnail}
                        controls
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Technical Details */}
            <details className="mt-4">
              <summary className="cursor-pointer text-sm text-green-600 hover:text-green-800">
                View Technical Details
              </summary>
              <pre className="mt-2 text-xs bg-green-100 p-2 rounded overflow-auto">
                {JSON.stringify(uploadedResults, null, 2)}
              </pre>
            </details>
          </div>
        )}
      </div>

      {/* Usage Instructions */}
      <div className="bg-gray-50 rounded-lg p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">
          How to Use the Upload System
        </h3>
        
        <div className="space-y-4 text-sm text-gray-600">
          <div>
            <h4 className="font-medium text-gray-800">Image Upload:</h4>
            <ul className="list-disc list-inside ml-4 space-y-1">
              <li>Drag and drop images or click to select files</li>
              <li>Maximum 8 images per upload</li>
              <li>Maximum 10MB per image</li>
              <li>Supported formats: JPEG, PNG, WebP</li>
              <li>Images are automatically compressed and optimized</li>
            </ul>
          </div>
          
          <div>
            <h4 className="font-medium text-gray-800">Video Upload:</h4>
            <ul className="list-disc list-inside ml-4 space-y-1">
              <li>Drag and drop videos or click to select files</li>
              <li>Maximum 2 videos per upload</li>
              <li>Maximum 50MB per video</li>
              <li>Supported formats: MP4, WebM, OGG, AVI, MOV</li>
              <li>Thumbnails are automatically generated</li>
            </ul>
          </div>
          
          <div>
            <h4 className="font-medium text-gray-800">Features:</h4>
            <ul className="list-disc list-inside ml-4 space-y-1">
              <li>Real-time upload progress tracking</li>
              <li>File validation and error handling</li>
              <li>Preview before upload</li>
              <li>Secure cloud storage with Cloudinary</li>
              <li>Responsive design for all devices</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UploadExample;