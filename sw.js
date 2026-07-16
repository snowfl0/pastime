// 최소 서비스 워커: 앱 화면(껍데기)만 캐시해서 오프라인에서도 앱이 "열리게"는 해준다.
// 날씨 데이터 자체는 실시간이어야 하므로 캐시하지 않고 항상 네트워크로 새로 받아온다.
const CACHE_NAME = 'realtime-temp-shell-v1';
const SHELL_FILES = [
  './',
  './index.html',
  './manifest.json',
  './icon-192.png',
  './icon-512.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(SHELL_FILES))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);

  // 날씨 API 요청은 캐시하지 않고 항상 네트워크로 직행 (실시간성 유지)
  if (url.hostname.includes('open-meteo.com')) {
    return;
  }

  // 그 외(앱 셸 파일)는 캐시 우선, 없으면 네트워크
  event.respondWith(
    caches.match(event.request).then((cached) => cached || fetch(event.request))
  );
});
