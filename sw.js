const CACHE = 'congress-trades-v1';
const ASSETS = ['/', '/index.html', '/manifest.json'];

self.addEventListener('install', function(e) {
  e.waitUntil(
    caches.open(CACHE).then(function(c) { return c.addAll(ASSETS); })
  );
  self.skipWaiting();
});

self.addEventListener('activate', function(e) {
  e.waitUntil(
    caches.keys().then(function(keys) {
      return Promise.all(keys.filter(function(k){ return k!==CACHE; }).map(function(k){ return caches.delete(k); }));
    })
  );
  self.clients.claim();
});

self.addEventListener('fetch', function(e) {
  e.respondWith(
    fetch(e.request).catch(function() {
      return caches.match(e.request);
    })
  );
});

// Daily background sync — sends a notification if new high-conviction trade found
self.addEventListener('periodicsync', function(e) {
  if (e.tag === 'daily-refresh') {
    e.waitUntil(checkForNewTrades());
  }
});

async function checkForNewTrades() {
  // In production: fetch from Capitol Trades API and compare against stored state
  // This is where you'd add real API calls
  const clients = await self.clients.matchAll();
  if (clients.length === 0) {
    self.registration.showNotification('Congressional Trades', {
      body: 'New high-conviction trades filed today. Tap to view.',
      icon: '/icon-192.png',
      badge: '/icon-192.png',
      tag: 'daily-update',
      renotify: true
    });
  }
}
