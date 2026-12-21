// OOC 서랍 오프라인 지원: 받아 둔 화면을 바로 보여 주고, 새 버전은 뒤에서 받아 다음에 열 때 보여 줘요.
const CACHE = 'ooc-drawer-v2';
const LIB = 'ooc-lib-v1'; // Firebase 프로그램 파일(주소에 버전이 붙어 있어 안 바뀜)
const FILES = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE && k !== LIB).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== 'GET') return;
  if (url.origin === 'https://www.gstatic.com' && url.pathname.startsWith('/firebasejs/')) { // Firebase 프로그램 파일은 한 번 받으면 보관해 두고 써요
    e.respondWith(caches.open(LIB).then(c => c.match(req).then(hit => hit || fetch(req).then(res => {
      if (res.ok || res.type === 'opaque') c.put(req, res.clone()).catch(() => {});
      return res;
    }))));
    return;
  }
  if (url.origin !== location.origin) return; // 그 밖의 바깥 요청(서버 통신 등)은 건드리지 않아요
  if (url.pathname.includes('/dev/')) return; // 개발판은 늘 인터넷에서 받아요
  const nav = req.mode === 'navigate';
  if (nav && !/\/(index\.html)?$/.test(url.pathname)) return; // 앱 화면이 아닌 주소는 그대로
  const key = nav ? new Request(new URL('./', self.registration.scope)) : req; // 앱 화면은 주소 뒤 ?·# 상관없이 한 벌로 보관
  const update = fetch(nav ? url.href : req.url, { cache: 'no-cache', credentials: 'same-origin' }).then(res => {
    if (res.ok && res.type === 'basic') { const copy = res.clone(); return caches.open(CACHE).then(c => c.put(key, copy)).then(() => res); }
    return res;
  });
  e.waitUntil(update.catch(() => {}));
  e.respondWith(
    caches.match(key).then(hit => {
      if (hit) return hit;
      return update.catch(() => caches.match('./index.html'));
    })
  );
});
