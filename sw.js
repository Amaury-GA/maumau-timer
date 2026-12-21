// Ouvre l'appli sans connexion : tout est servi depuis le téléphone d'abord.
// Changez VERSION à chaque mise à jour des fichiers.
const VERSION = 'maumau-timer-v2';
const FILES = ['./', './index.html', './manifest.webmanifest', './icon.svg', './icon-192.png', './icon-512.png', './lib/outfit.woff2'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION)
    .then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))
    .then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  // Ne supprime que les anciens caches de cette appli (Maumau cartes partage le même site).
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith('maumau-timer-') && k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(VERSION).then(async c =>
    (await c.match(e.request, { ignoreSearch: true })) ||
    fetch(e.request).catch(err => {
      if (e.request.mode === 'navigate') return c.match('./index.html');
      throw err;
    })));
});
