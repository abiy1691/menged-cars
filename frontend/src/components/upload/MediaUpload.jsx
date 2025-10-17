import React, { useState, useEffect } from 'react';
import { Tab } from '@headlessui/react';
import { PhotoIcon, VideoCameraIcon } from '@heroicons/react/24/outline';
import ImageUpload from './ImageUpload';
import VideoUpload from './VideoUpload';
import { motion } from 'framer-motion';

const MediaUpload = ({
  onMediaChange,
  maxImages = 8,
  maxVideos = 2,
  className = '',
  disabled = false,
  existingMedia = { images: [], videos: [] },
  required = false
}) => {
  const [selectedTab, setSelectedTab] = useState(0);
  const [images, setImages] = useState(existingMedia.images || []);
  const [videos, setVideos] = useState(existingMedia.videos || []);

  // Update parent component when media changes
  useEffect(() => {
    onMediaChange({ images, videos });
  }, [images, videos]); // Removed onMediaChange from dependencies to prevent infinite loop

  const handleImagesChange = (newImages) => {
    setImages(newImages);
  };

  const handleVideosChange = (newVideos) => {
    setVideos(newVideos);
  };

  const tabs = [
    {
      name: 'Images',
      icon: PhotoIcon,
      count: images.length,
      max: maxImages,
      component: (
        <ImageUpload
          onImagesChange={handleImagesChange}
          maxImages={maxImages}
          disabled={disabled}
          existingImages={images}
        />
      )
    },
    {
      name: 'Videos',
      icon: VideoCameraIcon,
      count: videos.length,
      max: maxVideos,
      component: (
        <VideoUpload
          onVideosChange={handleVideosChange}
          maxVideos={maxVideos}
          disabled={disabled}
          existingVideos={videos}
        />
      )
    }
  ];

  return (
    <div className={`w-full ${className}`}>
      <Tab.Group selectedIndex={selectedTab} onChange={setSelectedTab}>
        <Tab.List className="flex space-x-1 rounded-xl bg-gray-100 p-1">
          {tabs.map((tab, index) => (
            <Tab
              key={tab.name}
              className={({ selected }) =>
                `w-full rounded-lg py-2.5 text-sm font-medium leading-5 transition-all duration-200
                ${selected
                  ? 'bg-white text-blue-700 shadow'
                  : 'text-gray-600 hover:bg-white/[0.12] hover:text-gray-800'
                }`
              }
            >
              <div className="flex items-center justify-center space-x-2">
                <tab.icon className="h-5 w-5" />
                <span>{tab.name}</span>
                {tab.count > 0 && (
                  <span className={`
                    inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none rounded-full
                    ${selectedTab === index 
                      ? 'text-blue-800 bg-blue-100' 
                      : 'text-gray-600 bg-gray-200'
                    }
                  `}>
                    {tab.count}/{tab.max}
                  </span>
                )}
              </div>
            </Tab>
          ))}
        </Tab.List>

        <Tab.Panels className="mt-6">
          {tabs.map((tab, index) => (
            <Tab.Panel
              key={index}
              className="focus:outline-none"
            >
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2 }}
              >
                {tab.component}
              </motion.div>
            </Tab.Panel>
          ))}
        </Tab.Panels>
      </Tab.Group>

      {/* Media Summary */}
      {(images.length > 0 || videos.length > 0) && (
        <div className="mt-6 p-4 bg-gray-50 rounded-lg">
          <h4 className="text-sm font-medium text-gray-900 mb-2">Media Summary</h4>
          <div className="flex flex-wrap gap-4 text-sm text-gray-600">
            <div className="flex items-center space-x-1">
              <PhotoIcon className="h-4 w-4" />
              <span>{images.length} image{images.length !== 1 ? 's' : ''}</span>
            </div>
            <div className="flex items-center space-x-1">
              <VideoCameraIcon className="h-4 w-4" />
              <span>{videos.length} video{videos.length !== 1 ? 's' : ''}</span>
            </div>
          </div>
        </div>
      )}

      {/* Validation Message */}
      {required && images.length === 0 && videos.length === 0 && (
        <div className="mt-2 text-sm text-red-600">
          At least one image or video is required
        </div>
      )}
    </div>
  );
};

export default MediaUpload;