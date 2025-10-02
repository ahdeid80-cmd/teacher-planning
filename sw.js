const CACHE_NAME = 'teacher-hours-cache-v1'
const FILES = ['/', '/index.html', '/styles.css', '/app.js', '/manifest.json', '/icon.svg']

self.addEventListener('install', evt=>{
  self.skipWaiting()
  evt.waitUntil(caches.open(CACHE_NAME).then(c=>c.addAll(FILES)))
})
self.addEventListener('activate', evt=>{
  evt.waitUntil(clients.claim())
})
self.addEventListener('fetch', evt=>{
  evt.respondWith(caches.match(evt.request).then(r=> r || fetch(evt.request)))
})
