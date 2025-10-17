import React, { useState, useRef, useCallback } from 'react';
import { VideoCameraIcon, XMarkIcon, ArrowUpTrayIcon, PlayIcon } from '@heroicons/react/24/outline';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';

const VideoUpload = ({ 
  onVideosChange, 
  maxVideos = 2, 
  maxSizePerVideo = 50 * 1024 * 1024, // 50MB
  acceptedFormats = ['video/mp4', 'video/webm', 'video/ogg', 'video/avi', 'video/mov'],
  className = '',
  disabled = false,
  existingVideos = []
}) => {
  const [videos, setVideos] = useState(existingVideos);
  const [dragActive, setDragActive] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [playingVideo, setPlayingVideo] = useState(null);
  const fileInputRef = useRef(null);

  // Validate video file
  const validateVideo = (file) => {
    if (!acceptedFormats.includes(file.type)) {
      toast.error(`Invalid file format. Accepted formats: ${acceptedFormats.join(', ')}`);
      return false;
    }

    if (file.size > maxSizePerVideo) {
      toast.error(`File too large. Maximum size: ${(maxSizePerVideo / (1024 * 1024)).toFixed(1)}MB`);
      return false;
    }

    return true;
  };

  // Generate video thumbnail
  const generateThumbnail = (videoFile) => {
    return new Promise((resolve) => {
      const video = document.createElement('video');
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');

      video.addEventListener('loadedmetadata', () => {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        
        // Seek to 1 second or 10% of duration, whichever is smaller
        const seekTime = Math.min(1, video.duration * 0.1);
        video.currentTime = seekTime;
      });

      video.addEventListener('seeked', () => {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const thumbnail = canvas.toDataURL('image/jpeg', 0.8);
        resolve(thumbnail);
      });

      video.addEventListener('error', () => {
        resolve(null);
      });

      video.src = URL.createObjectURL(videoFile);
    });
  };

  // Get video duration
  const getVideoDuration = (videoFile) => {
    return new Promise((resolve) => {
      const video = document.createElement('video');
      
      video.addEventListener('loadedmetadata', () => {
        resolve(video.duration);
      });

      video.addEventListener('error', () => {
        resolve(0);
      });

      video.src = URL.createObjectURL(videoFile);
    });
  };

  // Process and add videos
  const processVideos = useCallback(async (files) => {
    const validFiles = Array.from(files).filter(validateVideo);
    
    if (videos.length + validFiles.length > maxVideos) {
      toast.error(`Maximum ${maxVideos} videos allowed`);
      return;
    }

    setUploading(true);

    try {
      const newVideos = await Promise.all(
        validFiles.map(async (file) => {
          const [thumbnail, duration] = await Promise.all([
            generateThumbnail(file),
            getVideoDuration(file)
          ]);

          return {
            id: Date.now() + Math.random(),
            file,
            preview: URL.createObjectURL(file),
            thumbnail,
            name: file.name,
            size: file.size,
            type: file.type,
            duration
          };
        })
      );

      const updatedVideos = [...videos, ...newVideos];
      setVideos(updatedVideos);
      onVideosChange(updatedVideos);
      
      toast.success(`${newVideos.length} video(s) added successfully`);
    } catch (error) {
      toast.error('Failed to process videos');
      console.error('Video processing error:', error);
    } finally {
      setUploading(false);
    }
  }, [videos, maxVideos, onVideosChange]);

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
      processVideos(files);
    }
  }, [disabled, uploading, processVideos]);

  // Handle file input change
  const handleFileChange = (e) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      processVideos(files);
    }
    // Reset input value to allow selecting the same file again
    e.target.value = '';
  };

  // Remove video
  const removeVideo = (videoId) => {
    const videoToRemove = videos.find(video => video.id === videoId);
    if (videoToRemove && videoToRemove.preview) {
      URL.revokeObjectURL(videoToRemove.preview);
    }
    
    const updatedVideos = videos.filter(video => video.id !== videoId);
    setVideos(updatedVideos);
    onVideosChange(updatedVideos);
    toast.success('Video removed');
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

  // Format duration
  const formatDuration = (seconds) => {
    if (!seconds || seconds === 0) return '0:00';
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.floor(seconds % 60);
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  // Toggle video playback
  const toggleVideoPlayback = (videoId) => {
    setPlayingVideo(playingVideo === videoId ? null : videoId);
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
              <p className="text-sm text-gray-600">Processing videos...</p>
            </div>
          ) : (
            <>
              <VideoCameraIcon className="mx-auto h-12 w-12 text-gray-400 mb-4" />
              <div className="flex flex-col items-center">
                <p className="text-lg font-medium text-gray-900 mb-2">
                  {dragActive ? 'Drop videos here' : 'Upload Videos'}
                </p>
                <p className="text-sm text-gray-600 mb-2">
                  Drag and drop videos here, or click to select files
                </p>
                <p className="text-xs text-gray-500">
                  Maximum {maxVideos} videos • {formatFileSize(maxSizePerVideo)} per video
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

      {/* Video Previews */}
      {videos.length > 0 && (
        <div className="space-y-3">
          <h4 className="text-sm font-medium text-gray-900">
            Selected Videos ({videos.length}/{maxVideos})
          </h4>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <AnimatePresence>
              {videos.map((video, index) => (
                <motion.div
                  key={video.id}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  transition={{ duration: 0.2 }}
                  className="relative group"
                >
                  <div className="aspect-video rounded-lg overflow-hidden bg-gray-100 border">
                    {playingVideo === video.id ? (
                      <video
                        src={video.preview || video.url}
                        controls
                        autoPlay
                        className="w-full h-full object-cover"
                        onEnded={() => setPlayingVideo(null)}
                      />
                    ) : (
                      <div 
                        className="relative w-full h-full cursor-pointer"
                        onClick={() => toggleVideoPlayback(video.id)}
                      >
                        {video.thumbnail ? (
                          <img
                            src={video.thumbnail}
                            alt={`Video ${index + 1} thumbnail`}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center bg-gray-200">
                            <VideoCameraIcon className="h-12 w-12 text-gray-400" />
                          </div>
                        )}
                        
                        {/* Play button overlay */}
                        <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-30 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                          <div className="bg-white bg-opacity-90 rounded-full p-3">
                            <PlayIcon className="h-8 w-8 text-gray-800" />
                          </div>
                        </div>

                        {/* Duration badge */}
                        {video.duration > 0 && (
                          <div className="absolute bottom-2 right-2 bg-black bg-opacity-70 text-white text-xs px-2 py-1 rounded">
                            {formatDuration(video.duration)}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                  
                  {/* Remove button */}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      removeVideo(video.id);
                    }}
                    className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200 hover:bg-red-600"
                    disabled={disabled || uploading}
                  >
                    <XMarkIcon className="h-4 w-4" />
                  </button>

                  {/* Video info */}
                  <div className="mt-2 text-xs text-gray-600">
                    <p className="font-medium truncate">{video.name}</p>
                    <div className="flex justify-between">
                      <span>{formatFileSize(video.size)}</span>
                      {video.duration > 0 && (
                        <span>{formatDuration(video.duration)}</span>
                      )}
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>
      )}

      {/* Upload Button (alternative to drag-drop) */}
      {videos.length < maxVideos && (
        <button
          type="button"
          onClick={openFileDialog}
          disabled={disabled || uploading}
          className="w-full flex items-center justify-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <VideoCameraIcon className="h-5 w-5 mr-2" />
          Add More Videos ({videos.length}/{maxVideos})
        </button>
      )}
    </div>
  );
};

export default VideoUpload;