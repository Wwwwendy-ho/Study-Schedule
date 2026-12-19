const APP_CACHE = 'kaila-sseuk-v2';
const AUDIO_CACHE = 'sseuk-audio-v1';

const ASSETS = [
  './',
  './index.html',
  './css/sseuk.css?v=30',
  './js/fsrs.js?v=32',
  './js/curriculum.js?v=32',
  './js/math_curriculum.js?v=32',
  './js/languages.js?v=32',
  './js/decks.js?v=32',
  './js/onboarding.js?v=31',
  './js/scenes.js?v=31',
  './js/app.js?v=31',
  './vendor/sql-wasm.js',
  './vendor/sql-wasm.wasm',
  './vendor/fzstd.umd.js',
  './manifest.webmanifest',
  './audio/manifest.json',
  './icons/icon-180.png?v=30',
  './icons/icon-192.png?v=30',
  './icons/icon-512.png?v=30'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(APP_CACHE).then((cache) =>
      Promise.all(
        ASSETS.map((url) =>
          cache.add(new Request(url, { cache: 'reload' })).catch(() => {})
        )
      )
    ).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k !== APP_CACHE && k !== AUDIO_CACHE)
            .map((k) => caches.delete(k))
        )
      )
      .then(() => self.clients.claim())
  );
});

async function serveAudioWithRange(request, cachedRes) {
  const range = request.headers.get('range');
  if (!range) return cachedRes;

  const buf = await cachedRes.arrayBuffer();
  const match = /bytes=(\d+)-(\d*)/.exec(range);
  if (!match) return cachedRes;

  const start = Number(match[1]);
  const end = match[2] ? Math.min(Number(match[2]), buf.byteLength - 1) : buf.byteLength - 1;
  if (start >= buf.byteLength || start > end) {
    return new Response(null, {
      status: 416,
      headers: { 'Content-Range': 'bytes */' + buf.byteLength }
    });
  }

  return new Response(buf.slice(start, end + 1), {
    status: 206,
    statusText: 'Partial Content',
    headers: {
      'Content-Type': 'audio/mpeg',
      'Accept-Ranges': 'bytes',
      'Content-Range': 'bytes ' + start + '-' + end + '/' + buf.byteLength,
      'Content-Length': String(end - start + 1)
    }
  });
}

function fetchWithTimeout(request, ms) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('timeout')), ms);
    fetch(request).then(
      (res) => { clearTimeout(timer); resolve(res); },
      (err) => { clearTimeout(timer); reject(err); }
    );
  });
}

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  // MP3 audio: cache-first in persistent sseuk-audio-v1 + iOS Safari 206 byte-range support
  if (url.pathname.includes('/audio/') && url.pathname.endsWith('.mp3')) {
    event.respondWith(
      caches.open(AUDIO_CACHE).then(async (cache) => {
        const hit = await cache.match(event.request, { ignoreSearch: true });
        if (hit) return serveAudioWithRange(event.request, hit);

        // Fetch clean full 200 OK MP3 (never put 206 partial responses into Cache)
        const fullReq = new Request(url.pathname, { method: 'GET' });
        const netRes = await fetch(fullReq);
        if (netRes && netRes.ok) {
          await cache.put(fullReq, netRes.clone()).catch(() => {});
          return serveAudioWithRange(event.request, netRes);
        }
        return netRes;
      })
    );
    return;
  }

  // App shell & navigations: network with 2.5s timeout -> instant offline cache fallback
  event.respondWith(
    fetchWithTimeout(event.request, 2500)
      .then((res) => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(APP_CACHE).then((cache) => cache.put(event.request, copy)).catch(() => {});
        }
        return res;
      })
      .catch(async () => {
        const cached = await caches.match(event.request, { ignoreSearch: true });
        if (cached) return cached;
        if (event.request.mode === 'navigate') {
          return (
            (await caches.match('./index.html', { ignoreSearch: true })) ||
            (await caches.match('./', { ignoreSearch: true }))
          );
        }
        return Response.error();
      })
  );
});
