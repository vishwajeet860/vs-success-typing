const CACHE = 'vs-success-app-v6';
const FILES = [
  './', './index.html', './styles.css', './game-icon.ico', './manifest.webmanifest',
  './icon-192.png', './icon-512.png', './maskable-512.png',
  './js/languages.js', './js/motivation-languages.js', './js/story-paths.js',
  './js/profiles.js', './js/rewards.js', './js/diamonds.js', './js/plans.js',
  './js/voice-labels.js', './js/daily-history.js', './js/typing-insights.js',
  './js/learning.js', './js/speed-trainer.js', './js/typing-arcade.js',
  './js/language-quest.js', './js/practice-hub.js', './js/learning-studio.js',
  './js/dictionary.js?v=6', './js/offline-pairs.js?v=1', './DICTIONARY-LICENSE.md',
  './js/app.js', './js/install-app.js', './js/mic-settings.js', './js/voice-translator.js?v=5'
];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys
    .filter(key => key.startsWith('vs-success-app-') && key !== CACHE)
    .map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin || !url.href.startsWith(self.registration.scope)) return;
  event.respondWith(caches.open(CACHE).then(async cache => {
    if (request.mode === 'navigate') {
      try { return await fetch(request); }
      catch { return (await cache.match('./index.html')) || Response.error(); }
    }
    return (await cache.match(request)) || fetch(request);
  }));
});


