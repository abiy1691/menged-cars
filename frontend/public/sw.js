// Service Worker for Menged Cars Marketplace
// Provides offline functionality and caching strategies

const CACHE_NAME = 'menged-cars-v1'
const STATIC_CACHE = 'menged-cars-static-v1'
const DYNAMIC_CACHE = 'menged-cars-dynamic-v1'
const IMAGE_CACHE = 'menged-cars-images-v1'

// Check if we're in development mode
const isDevelopment = location.hostname === 'localhost' || location.hostname === '127.0.0.1'

// Assets to cache immediately (only in production)
const STATIC_ASSETS = [
  '/',
  '/index.html',
  '/manifest.json',
  '/offline.html'
]

// API endpoints to cache
const API_CACHE_PATTERNS = [
  /\/api\/cars\?/,
  /\/api\/cars\/[a-zA-Z0-9]+$/,
  /\/api\/auth\/me$/
]

// Image patterns to cache
const IMAGE_PATTERNS = [
  /\.(?:png|jpg|jpeg|svg|gif|webp)$/,
  /cloudinary\.com/
]

// Install event - cache static assets
self.addEventListener('install', (event) => {
  console.log('Service Worker: Installing...')
  
  // Skip caching in development mode
  if (isDevelopment) {
    console.log('Service Worker: Development mode - skipping asset caching')
    self.skipWaiting()
    return
  }
  
  event.waitUntil(
    caches.open(STATIC_CACHE)
      .then(cache => {
        console.log('Service Worker: Caching static assets')
        return cache.addAll(STATIC_ASSETS)
      })
      .then(() => {
        console.log('Service Worker: Static assets cached')
        return self.skipWaiting()
      })
      .catch(error => {
        console.error('Service Worker: Error caching static assets', error)
        return self.skipWaiting()
      })
  )
})

// Activate event - clean up old caches
self.addEventListener('activate', (event) => {
  console.log('Service Worker: Activating...')
  
  event.waitUntil(
    caches.keys()
      .then(cacheNames => {
        return Promise.all(
          cacheNames.map(cacheName => {
            if (cacheName !== STATIC_CACHE && 
                cacheName !== DYNAMIC_CACHE && 
                cacheName !== IMAGE_CACHE) {
              console.log('Service Worker: Deleting old cache', cacheName)
              return caches.delete(cacheName)
            }
          })
        )
      })
      .then(() => {
        console.log('Service Worker: Activated')
        return self.clients.claim()
      })
  )
})

// Fetch event - implement caching strategies
self.addEventListener('fetch', (event) => {
  const { request } = event
  const url = new URL(request.url)

  // Skip non-GET requests
  if (request.method !== 'GET') {
    return
  }

  // In development mode, only handle specific requests
  if (isDevelopment) {
    // Only cache images and API requests in development
    if (isImage(request)) {
      event.respondWith(cacheFirst(request, IMAGE_CACHE))
    } else if (isAPIRequest(request)) {
      event.respondWith(networkFirst(request, DYNAMIC_CACHE))
    }
    // Let all other requests pass through normally in development
    return
  }

  // Production mode - handle all requests with caching strategies
  if (isStaticAsset(request)) {
    event.respondWith(cacheFirst(request, STATIC_CACHE))
  } else if (isImage(request)) {
    event.respondWith(cacheFirst(request, IMAGE_CACHE))
  } else if (isAPIRequest(request)) {
    event.respondWith(networkFirst(request, DYNAMIC_CACHE))
  } else if (isNavigationRequest(request)) {
    event.respondWith(networkFirst(request, DYNAMIC_CACHE, '/offline.html'))
  } else {
    event.respondWith(networkFirst(request, DYNAMIC_CACHE))
  }
})

// Cache first strategy - for static assets and images
async function cacheFirst(request, cacheName) {
  try {
    const cache = await caches.open(cacheName)
    const cachedResponse = await cache.match(request)
    
    if (cachedResponse) {
      // Update cache in background
      fetch(request).then(response => {
        if (response.ok) {
          cache.put(request, response.clone())
        }
      }).catch(() => {
        // Ignore network errors for background updates
      })
      
      return cachedResponse
    }
    
    const networkResponse = await fetch(request)
    
    if (networkResponse.ok) {
      cache.put(request, networkResponse.clone())
    }
    
    return networkResponse
  } catch (error) {
    console.error('Cache first strategy failed:', error)
    
    // Return cached version if available
    const cache = await caches.open(cacheName)
    const cachedResponse = await cache.match(request)
    
    if (cachedResponse) {
      return cachedResponse
    }
    
    // Return offline fallback for images
    if (isImage(request)) {
      return new Response(
        '<svg xmlns="http://www.w3.org/2000/svg" width="200" height="150" viewBox="0 0 200 150"><rect width="200" height="150" fill="#f3f4f6"/><text x="100" y="75" text-anchor="middle" fill="#9ca3af" font-family="Arial" font-size="14">Image unavailable</text></svg>',
        { headers: { 'Content-Type': 'image/svg+xml' } }
      )
    }
    
    throw error
  }
}

// Network first strategy - for API requests and navigation
async function networkFirst(request, cacheName, fallbackUrl = null) {
  try {
    const networkResponse = await fetch(request)
    
    if (networkResponse.ok) {
      const cache = await caches.open(cacheName)
      cache.put(request, networkResponse.clone())
    }
    
    return networkResponse
  } catch (error) {
    console.error('Network first strategy failed:', error)
    
    const cache = await caches.open(cacheName)
    const cachedResponse = await cache.match(request)
    
    if (cachedResponse) {
      return cachedResponse
    }
    
    // Return fallback for navigation requests
    if (fallbackUrl && isNavigationRequest(request)) {
      const fallbackResponse = await cache.match(fallbackUrl)
      if (fallbackResponse) {
        return fallbackResponse
      }
    }
    
    throw error
  }
}

// Helper functions
function isStaticAsset(request) {
  return request.url.includes('/assets/') || 
         request.url.includes('/manifest.json') ||
         request.url.endsWith('.css') ||
         request.url.endsWith('.js')
}

function isImage(request) {
  return IMAGE_PATTERNS.some(pattern => pattern.test(request.url))
}

function isAPIRequest(request) {
  return request.url.includes('/api/') ||
         API_CACHE_PATTERNS.some(pattern => pattern.test(request.url))
}

function isNavigationRequest(request) {
  return request.mode === 'navigate' ||
         (request.method === 'GET' && request.headers.get('accept').includes('text/html'))
}

// Background sync for offline actions
self.addEventListener('sync', (event) => {
  console.log('Service Worker: Background sync triggered', event.tag)
  
  if (event.tag === 'car-booking') {
    event.waitUntil(syncCarBookings())
  } else if (event.tag === 'car-upload') {
    event.waitUntil(syncCarUploads())
  }
})

// Sync offline car bookings
async function syncCarBookings() {
  try {
    const bookings = await getOfflineBookings()
    
    for (const booking of bookings) {
      try {
        const response = await fetch('/api/bookings', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${booking.token}`
          },
          body: JSON.stringify(booking.data)
        })
        
        if (response.ok) {
          await removeOfflineBooking(booking.id)
          console.log('Offline booking synced successfully')
        }
      } catch (error) {
        console.error('Failed to sync booking:', error)
      }
    }
  } catch (error) {
    console.error('Background sync failed:', error)
  }
}

// Sync offline car uploads
async function syncCarUploads() {
  try {
    const uploads = await getOfflineUploads()
    
    for (const upload of uploads) {
      try {
        const formData = new FormData()
        Object.keys(upload.data).forEach(key => {
          formData.append(key, upload.data[key])
        })
        
        const response = await fetch('/api/cars', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${upload.token}`
          },
          body: formData
        })
        
        if (response.ok) {
          await removeOfflineUpload(upload.id)
          console.log('Offline car upload synced successfully')
        }
      } catch (error) {
        console.error('Failed to sync car upload:', error)
      }
    }
  } catch (error) {
    console.error('Background sync failed:', error)
  }
}

// IndexedDB helpers for offline storage
async function getOfflineBookings() {
  // Implementation would use IndexedDB to store offline bookings
  return []
}

async function removeOfflineBooking(id) {
  // Implementation would remove booking from IndexedDB
}

async function getOfflineUploads() {
  // Implementation would use IndexedDB to store offline uploads
  return []
}

async function removeOfflineUpload(id) {
  // Implementation would remove upload from IndexedDB
}

// Push notification handling
self.addEventListener('push', (event) => {
  console.log('Service Worker: Push notification received')
  
  const options = {
    body: event.data ? event.data.text() : 'New notification from Menged Cars',
    icon: '/icon-192x192.png',
    badge: '/badge-72x72.png',
    vibrate: [100, 50, 100],
    data: {
      dateOfArrival: Date.now(),
      primaryKey: 1
    },
    actions: [
      {
        action: 'explore',
        title: 'View Details',
        icon: '/icon-explore.png'
      },
      {
        action: 'close',
        title: 'Close',
        icon: '/icon-close.png'
      }
    ]
  }
  
  event.waitUntil(
    self.registration.showNotification('Menged Cars', options)
  )
})

// Notification click handling
self.addEventListener('notificationclick', (event) => {
  console.log('Service Worker: Notification clicked')
  
  event.notification.close()
  
  if (event.action === 'explore') {
    event.waitUntil(
      clients.openWindow('/')
    )
  }
})