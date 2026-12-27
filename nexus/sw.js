// Jeu hors ligne : réseau d'abord, copie locale en secours. Une nouvelle version remplace toujours l'ancienne.
const CACHE = 'nexus-league', FILES = [
  './',
  './style.css',
  './icon.svg',
  './manifest.webmanifest',
  './src/ai.js',
  './src/anim.js',
  './src/arena.js',
  './src/audio.js',
  './src/board.js',
  './src/career.js',
  './src/data.js',
  './src/engine.js',
  './src/en.js',
  './src/fx.js',
  './src/hub.js',
  './src/i18n.js',
  './src/ladder.js',
  './src/library.js',
  './src/life.js',
  './src/looks.js',
  './src/main.js',
  './src/maps.js',
  './src/models.js', './src/sculpt.js',
  './src/names.js',
  './src/net.js',
  './src/scene.js',
  './src/stock.js',
  './src/story.js',
  './src/units.js',
  './src/voice.js',
  './src/worker.js',
  './models/foule_a.nex', './models/foule_b.nex', './models/foule_c.nex', './models/decor_crane.nex', './models/decor_cranex.nex', './models/decor_oeuf.nex', './models/hugger.nex',
  './vendor/three.core.js',
  './vendor/three.module.js',
  './vendor/addons/postprocessing/Pass.js',
  './vendor/addons/postprocessing/UnrealBloomPass.js',
  './vendor/addons/shaders/CopyShader.js',
  './vendor/addons/shaders/LuminosityHighPassShader.js',
  './vendor/addons/utils/BufferGeometryUtils.js',
  './vendor/addons/geometries/RoundedBoxGeometry.js'
];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); });
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => { if (r.ok && !r.redirected) { const k = r.clone(); caches.open(CACHE).then(c => c.put(e.request, k)); } return r; }).catch(async () => await caches.match(e.request, { ignoreSearch: true }) || (e.request.mode === 'navigate' && await caches.match('./')) || Response.error()));
});
