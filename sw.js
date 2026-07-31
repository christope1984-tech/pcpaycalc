// ══════════════════════════════════════════════
//  급여 관리 시스템 - 서비스워커
//  ★ 파일을 수정해서 다시 올릴 때는 반드시
//    아래 VERSION 숫자를 올려주세요 (v1 → v2 → v3 ...)
//    안 올리면 기존 사용자에게 옛날 화면이 계속 보입니다.
// ══════════════════════════════════════════════
const VERSION = 'v1';
const CACHE = 'pms-' + VERSION;

const ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './lib/xlsx.full.min.js',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png'
];

// 설치: 필수 파일 미리 저장
self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE)
      .then(c => c.addAll(ASSETS))
      .catch(err => console.warn('[SW] precache 실패', err))
  );
});

// 활성화: 옛 버전 캐시 삭제
self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        keys.filter(k => k !== CACHE).map(k => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  );
});

// 업데이트 즉시 적용 신호
self.addEventListener('message', e => {
  if (e.data === 'SKIP_WAITING') self.skipWaiting();
});

// 요청 처리: 네트워크 우선 → 실패 시 캐시 (오프라인 대응)
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  if (new URL(req.url).origin !== location.origin) return;

  e.respondWith(
    fetch(req)
      .then(res => {
        if (res && res.status === 200) {
          const copy = res.clone();
          caches.open(CACHE).then(c => c.put(req, copy));
        }
        return res;
      })
      .catch(() =>
        caches.match(req).then(hit => hit || caches.match('./index.html'))
      )
  );
});
