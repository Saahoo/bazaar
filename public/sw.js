/**
 * Service Worker for Bazaar PWA
 * Handles offline support, caching, and push notifications
 */

const CACHE_NAME = 'bazaar-v1';
const STATIC_ASSETS = [
  '/',
  '/en',
  '/ps',
  '/fa',
  '/en/search',
  '/ps/search',
  '/fa/search',
  '/manifest.json',
  '/icon-192.png',
  '/icon-512.png',
];

const CACHE_STRATEGIES = {
  // Cache first for static assets
  static: 'cache-first',
  // Network first for API calls
  api: 'network-first',
  // Stale while revalidate for pages
  pages: 'stale-while-revalidate',
};

const MAX_CACHE_AGE = 30 * 24 * 60 * 60 * 1000; // 30 days

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(STATIC_ASSETS);
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames
          .filter((name) => name !== CACHE_NAME)
          .map((name) => caches.delete(name))
      );
    })
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Skip non-GET requests
  if (request.method !== 'GET') {
    return;
  }

  // Skip chrome-extension and other non-http requests
  if (!url.protocol.startsWith('http')) {
    return;
  }

  // Determine cache strategy based on request type
  const strategy = getCacheStrategy(request);

  event.respondWith(handleRequest(request, strategy));
});

function getCacheStrategy(request: Request): string {
  const url = new URL(request.url);

  // Static assets - cache first
  if (
    request.destination === 'image' ||
    request.destination === 'font' ||
    request.destination === 'style' ||
    request.destination === 'script' ||
    url.pathname.match(/\.(js|css|woff2|woff|ttf|otf|ico|svg|png|jpg|jpeg|webp|avif)$/)
  ) {
    return 'cache-first';
  }

  // API calls - network first
  if (url.pathname.startsWith('/api/')) {
    return 'network-first';
  }

  // Pages - stale while revalidate
  return 'stale-while-revalidate';
}

async function handleRequest(request: Request, strategy: string): Promise<Response> {
  const cache = await caches.open(CACHE_NAME);

  switch (strategy) {
    case 'cache-first':
      return cacheFirst(request, cache);
    case 'network-first':
      return networkFirst(request, cache);
    case 'stale-while-revalidate':
      return staleWhileRevalidate(request, cache);
    default:
      return networkFirst(request, cache);
  }
}

async function cacheFirst(request: Request, cache: Cache): Promise<Response> {
  const cachedResponse = await cache.match(request);
  if (cachedResponse) {
    return cachedResponse;
  }

  try {
    const networkResponse = await fetch(request);
    if (networkResponse.ok) {
      cache.put(request, networkResponse.clone());
    }
    return networkResponse;
  } catch (error) {
    return new Response('Offline', { status: 503 });
  }
}

async function networkFirst(request: Request, cache: Cache): Promise<Response> {
  try {
    const networkResponse = await fetch(request);
    if (networkResponse.ok) {
      cache.put(request, networkResponse.clone());
    }
    return networkResponse;
  } catch (error) {
    const cachedResponse = await cache.match(request);
    if (cachedResponse) {
      return cachedResponse;
    }
    return new Response('Offline', { status: 503 });
  }
}

async function staleWhileRevalidate(request: Request, cache: Cache): Promise<Response> {
  const cachedResponse = await cache.match(request);

  const networkResponsePromise = fetch(request).then((networkResponse) => {
    if (networkResponse.ok) {
      cache.put(request, networkResponse.clone());
    }
    return networkResponse;
  }).catch(() => {
    // Network failed, will return cached response
  });

  return cachedResponse || (await networkResponsePromise);
}

// Push notification handling
self.addEventListener('push', (event) => {
  if (!event.data) return;

  const data = event.data.json();
  const options = {
    body: data.body,
    icon: data.icon || '/icon-192.png',
    badge: data.badge || '/badge-72.png',
    image: data.image,
    data: data.data,
    actions: data.actions || [],
    vibrate: data.vibrate || [200, 100, 200],
    tag: data.tag,
    renotify: data.renotify,
    requireInteraction: data.requireInteraction,
    silent: data.silent,
    timestamp: data.timestamp || Date.now(),
  };

  event.waitUntil(
    self.registration.showNotification(data.title, options)
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();

  if (event.action) {
    // Handle action buttons
    const actionData = event.notification.data;
    if (actionData?.url) {
      event.waitUntil(
        clients.openWindow(actionData.url)
      );
    }
    return;
  }

  // Default click behavior - open the app
  const data = event.notification.data;
  if (data?.url) {
    event.waitUntil(
      clients.openWindow(data.url)
    );
  } else {
    event.waitUntil(
      clients.openWindow('/')
    );
  }
});

self.addEventListener('notificationclose', (event) => {
  // Track notification dismissal if needed
  console.log('Notification closed:', event.notification.tag);
});

// Background sync for offline actions
self.addEventListener('sync', (event) => {
  if (event.tag === 'sync-favorites') {
    event.waitUntil(syncFavorites());
  } else if (event.tag === 'sync-messages') {
    event.waitUntil(syncMessages());
  }
});

async function syncFavorites() {
  // Sync offline favorites when back online
  console.log('Syncing favorites...');
}

async function syncMessages() {
  // Sync offline messages when back online
  console.log('Syncing messages...');
}

// Periodic background sync (if supported)
self.addEventListener('periodicsync', (event) => {
  if (event.tag === 'update-cache') {
    event.waitUntil(updateCache());
  }
});

async function updateCache() {
  const cache = await caches.open(CACHE_NAME);
  await cache.addAll(STATIC_ASSETS);
}