// ============ GAMESENSE SERVICE WORKER ============
// Implements static asset caching for robust offline access.

const CACHE_NAME = 'gamesense-cache-v2';
const ASSETS_TO_CACHE = [
  './',
  './index.html',
  './dashboard.html',
  './analysis.html',
  './challenges.html',
  './coach.html',
  './history.html',
  './match-detail.html',
  './practice.html',
  './profile.html',
  './progress.html',
  './settings.html',
  './css/style.css',
  './css/responsive.css',
  './css/enhancements.css',
  './js/storage.js',
  './js/user.js',
  './js/api.js',
  './js/notification.js',
  './js/profile.js',
  './js/challenge.js',
  './js/practice.js',
  './js/analytics.js',
  './js/data.js',
  './js/app.js',
  './js/navigation.js',
  './js/charts.js',
  './js/enhance.js',
  'https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700;800&family=Poppins:wght@400;500;600;700&family=Inter:wght@400;500;600&display=swap'
];

// Install Event
self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log('[Service Worker] Caching app shell and resources...');
      return cache.addAll(ASSETS_TO_CACHE);
    }).then(() => self.skipWaiting())
  );
});

// Activate Event
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.map((key) => {
          if (key !== CACHE_NAME) {
            console.log('[Service Worker] Removing old cache:', key);
            return caches.delete(key);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

// Fetch Event (Network First for navigation and scripts/styles, Cache First for others)
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;

  const networkFirst = ['document', 'script', 'style'].includes(e.request.destination);

  const fetchAndCache = () => {
    return fetch(e.request).then((networkResponse) => {
      if (networkResponse && networkResponse.status === 200 && networkResponse.type === 'basic') {
        const responseToCache = networkResponse.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(e.request, responseToCache));
      }
      return networkResponse;
    });
  };

  if (networkFirst) {
    e.respondWith(
      fetchAndCache().catch(() => caches.match(e.request).then((cached) => {
        if (cached) return cached;
        if (e.request.mode === 'navigate') return caches.match('./index.html');
      }))
    );
    return;
  }

  e.respondWith(
    caches.match(e.request).then((cachedResponse) => {
      if (cachedResponse) return cachedResponse;
      return fetchAndCache().catch(() => {
        if (e.request.mode === 'navigate') return caches.match('./index.html');
      });
    })
  );
});
