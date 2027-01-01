/* =========================================================
   Ortho Lipi — Offline-First PWA Service Worker
   Network-First for Code • Network-Only for Cloud APIs
   ========================================================= */
const CACHE_NAME = 'ortholipi-v362-shell-v1';

const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icon.png',
  './css/style.css',
  './css/v28-pro.css',
  './css/v29-final.css',
  './css/v30-cloud-foundation.css',
  './css/v30-design-system.css',
  './css/v30-smart-finance.css',
  './css/v30-collab-export.css',
  './css/v30-pwa-perf.css',
  './css/v35-flagship-pro.css',
  './js/db.js',
  './js/state.js',
  './js/modules-premium.js',
  './js/ui-core.js',
  './js/modules-finance.js',
  './js/modules-tools.js',
  './js/module-tuition.js',
  './js/module-mess.js',
  './js/module-mess-pro.js',
  './js/app-finish.js',
  './js/firebase-sync.js',
  './js/quotes-welcome.js',
  './js/v28-core-ux.js',
  './js/v28-community-admin.js',
  './js/v28-speed-notif.js',
  './js/v29-smart-finance.js',
  './js/v29-tools-suite.js',
  './js/v29-settings-vault.js',
  './js/v29-security-native.js',
  './js/v30-cloud-foundation.js',
  './js/v30-design-system.js',
  './js/v30-smart-finance.js',
  './js/v30-collab-export.js',
  './js/v30-pwa-perf.js',
  './js/v30-native-android.js',
  './js/v35-flagship-pro.js',
  './js/i18n-engine.js',
  './fonts/HindSiliguri-Regular.ttf',
  './fonts/HindSiliguri-Medium.ttf',
  './fonts/HindSiliguri-SemiBold.ttf',
  './fonts/HindSiliguri-Bold.ttf'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      Promise.allSettled(CORE_ASSETS.map((url) => cache.add(new Request(url, { cache: 'reload' })).catch(() => null)))
    ).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  /* Never cache Firebase, Google APIs, OAuth, or live FX endpoints */
  if (url.origin !== self.location.origin) return;

  const isNav = req.mode === 'navigate';
  const isCode = isNav || /\.(js|css|html|webmanifest)$/.test(url.pathname);
  const scopePath = new URL(self.registration.scope).pathname;
  const isShell = isNav && (url.pathname === scopePath || url.pathname === scopePath + 'index.html');
  const key = isShell ? './index.html' : req;

  const fromNetwork = fetch(req, isNav ? undefined : { cache: 'no-cache' }).then((res) => {
    if (res && res.ok && res.type === 'basic') {
      const copy = res.clone();
      caches.open(CACHE_NAME).then((c) => c.put(key, copy)).catch(() => {});
    }
    return res;
  });
  event.waitUntil(fromNetwork.then(() => null, () => null));

  event.respondWith(
    caches.match(key).then((cached) => {
      /* Fonts and images: cached copy first, refreshed in the background */
      if (!isCode) return cached || fromNetwork.catch(() => Response.error());
      /* HTML/JS/CSS: fresh copy first so one release never mixes with another */
      const slow = new Promise((resolve) => { if (cached) setTimeout(() => resolve(cached), 3500); });
      const fresh = fromNetwork.then((res) => (res.ok || !cached ? res : cached));
      return Promise.race([fresh, slow]).catch(() => cached || Response.error());
    })
  );
});
