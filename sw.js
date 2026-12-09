// 앱 화면 파일만 저장해 두고, 시세 데이터(거래소 서버)는 건드리지 않습니다.
// 항상 인터넷에서 최신 파일을 먼저 받고, 인터넷이 끊겼을 때만 저장본을 씁니다.
const CACHE = 'csb-v3';
const SHELL = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('csb-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== self.location.origin) return;
  // 주식 앱(/stocks/)은 자기 서비스워커가 따로 처리합니다.
  if (u.pathname.startsWith(new URL('./stocks/', self.location).pathname)) return;
  e.respondWith(
    fetch(u.href, { cache: 'no-store' })
      .then(r => { if (r.ok && !u.pathname.endsWith('version.json')) { const cp = r.clone(); caches.open(CACHE).then(c => c.put(e.request, cp)); } return r; })
      .catch(() => caches.match(e.request).then(r => r || caches.match('./index.html')))
  );
});
