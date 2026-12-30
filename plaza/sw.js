/* ══════════════════════════════════════════════════════════════════════════
   요캠 PWA 서비스워커 (scope: / — v2.10: 루트 요미·요세·요기 탭까지 앱 껍데기 유지)
   · network-first — HTML·JS·CSS·JSON 은 항상 네트워크에서 새로 받고, 실패할 때만 캐시 폴백
   · /api/ 요청 · cross-origin · GET 이외(POST 등)는 절대 가로채지도 캐시하지도 않는다
   · CACHE 이름에 버전을 넣고 activate 에서 옛 yocam-* 캐시 삭제
   ══════════════════════════════════════════════════════════════════════════ */
const CACHE = 'yocam-v2';
const SHELL = [
  '/',
  '/header.css',
  '/plaza',
  '/plaza/plaza.css',
  '/plaza/plaza.js',
  '/plaza/vendor/three.module.min.js',
  '/plaza/manifest.webmanifest',
  '/plaza/icon-192.png',
  '/plaza/icon-512.png',
  '/plaza/apple-touch-icon.png',
  '/fonts.css'
];

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    try {
      const cache = await caches.open(CACHE);
      await Promise.allSettled(SHELL.map(async (url) => {
        const res = await fetch(url, { cache: 'reload' });
        if (res && res.ok) await cache.put(url, res);
      }));
    } catch (e) { /* 프리캐시 실패해도 설치는 계속 */ }
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    try {
      const keys = await caches.keys();
      await Promise.all(
        keys.filter((k) => k.indexOf('yocam-') === 0 && k !== CACHE).map((k) => caches.delete(k))
      );
    } catch (e) { /* ignore */ }
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;                       // POST·PUT·DELETE 등은 그대로 통과
  let url;
  try { url = new URL(req.url); } catch (e) { return; }
  if (url.origin !== self.location.origin) return;         // cross-origin 통과
  if (url.pathname.indexOf('/api/') === 0) return;         // 장부·채팅 등 API 는 손대지 않음
  event.respondWith(networkFirst(req, url));
});

async function networkFirst(req, url) {
  const fresh = req.mode === 'navigate' ||
    url.pathname === '/plaza' ||
    /\.(?:html|js|css|json|webmanifest)$/.test(url.pathname);
  let res;
  try {
    res = await fetch(req, fresh ? { cache: 'no-cache' } : undefined);
  } catch (err) {
    const cache = await caches.open(CACHE);
    const hit = await cache.match(req, { ignoreSearch: true });
    if (hit) return hit;
    if (req.mode === 'navigate') {
      if (url.pathname === '/' || url.pathname === '/index.html') {
        const root = await cache.match('/');
        if (root) return root;
      }
      const shell = await cache.match('/plaza');
      if (shell) return shell;
    }
    return Response.error();
  }
  if (res && res.status === 200 && res.type === 'basic' && !req.headers.has('range')) {
    try {
      const cache = await caches.open(CACHE);
      cache.put(req, res.clone()).catch(() => {});
    } catch (e) { /* ignore */ }
  }
  return res;
}
