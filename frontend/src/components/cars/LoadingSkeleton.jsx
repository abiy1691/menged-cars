import { motion } from 'framer-motion'

const LoadingSkeleton = ({ viewMode = 'grid' }) => {
  const skeletonItems = Array.from({ length: viewMode === 'grid' ? 12 : 6 }, (_, i) => i)

  const GridSkeleton = () => (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {skeletonItems.map((item) => (
        <motion.div
          key={item}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: item * 0.05 }}
          className="bg-white rounded-2xl shadow-md overflow-hidden"
        >
          {/* Image Skeleton */}
          <div className="aspect-w-16 aspect-h-10 bg-gray-200 animate-pulse">
            <div className="w-full h-48 bg-gradient-to-r from-gray-200 via-gray-300 to-gray-200 animate-pulse"></div>
          </div>

          {/* Content Skeleton */}
          <div className="p-6">
            {/* Title */}
            <div className="flex justify-between items-start mb-3">
              <div className="space-y-2">
                <div className="h-5 bg-gray-200 rounded animate-pulse w-32"></div>
                <div className="h-4 bg-gray-200 rounded animate-pulse w-16"></div>
              </div>
              <div className="h-6 bg-gray-200 rounded animate-pulse w-20"></div>
            </div>

            {/* Specs */}
            <div className="grid grid-cols-2 gap-3 mb-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="flex items-center space-x-2">
                  <div className="h-4 w-4 bg-gray-200 rounded animate-pulse"></div>
                  <div className="h-3 bg-gray-200 rounded animate-pulse flex-1"></div>
                </div>
              ))}
            </div>

            {/* Footer */}
            <div className="flex justify-between items-center pt-4 border-t border-gray-100">
              <div className="h-4 bg-gray-200 rounded animate-pulse w-16"></div>
              <div className="h-8 bg-gray-200 rounded animate-pulse w-20"></div>
            </div>
          </div>
        </motion.div>
      ))}
    </div>
  )

  const ListSkeleton = () => (
    <div className="space-y-4">
      {skeletonItems.map((item) => (
        <motion.div
          key={item}
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4, delay: item * 0.05 }}
          className="bg-white rounded-xl shadow-md overflow-hidden"
        >
          <div className="flex flex-col md:flex-row">
            {/* Image Skeleton */}
            <div className="md:w-80 h-48 md:h-auto bg-gray-200 animate-pulse">
              <div className="w-full h-full bg-gradient-to-r from-gray-200 via-gray-300 to-gray-200 animate-pulse"></div>
            </div>

            {/* Content Skeleton */}
            <div className="flex-1 p-6">
              <div className="flex flex-col h-full">
                {/* Header */}
                <div className="flex justify-between items-start mb-4">
                  <div className="space-y-2">
                    <div className="h-6 bg-gray-200 rounded animate-pulse w-48"></div>
                    <div className="h-4 bg-gray-200 rounded animate-pulse w-16"></div>
                  </div>
                  <div className="space-y-2">
                    <div className="h-6 bg-gray-200 rounded animate-pulse w-24"></div>
                    <div className="h-3 bg-gray-200 rounded animate-pulse w-16"></div>
                  </div>
                </div>

                {/* Specs Grid */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <div key={i} className="flex items-center space-x-2">
                      <div className="h-4 w-4 bg-gray-200 rounded animate-pulse"></div>
                      <div className="h-3 bg-gray-200 rounded animate-pulse flex-1"></div>
                    </div>
                  ))}
                </div>

                {/* Tags */}
                <div className="flex gap-2 mb-4">
                  <div className="h-6 bg-gray-200 rounded-full animate-pulse w-16"></div>
                  <div className="h-6 bg-gray-200 rounded-full animate-pulse w-20"></div>
                </div>

                {/* Footer */}
                <div className="flex justify-between items-center mt-auto pt-4 border-t border-gray-100">
                  <div className="h-4 bg-gray-200 rounded animate-pulse w-16"></div>
                  <div className="flex space-x-3">
                    <div className="h-8 bg-gray-200 rounded animate-pulse w-16"></div>
                    <div className="h-8 bg-gray-200 rounded animate-pulse w-24"></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      ))}
    </div>
  )

  return (
    <div className="animate-pulse">
      {viewMode === 'grid' ? <GridSkeleton /> : <ListSkeleton />}
    </div>
  )
}

export default LoadingSkeleton