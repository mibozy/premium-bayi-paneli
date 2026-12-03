// Bayi Paneli — uygulama olarak yüklenebilmesi için servis çalışanı. Made By : İbrahim Boz
// Her açılışta güncel sürüm internetten alınır; internet yoksa son açılan sürüm gösterilir. Veri (Supabase) önbelleğe alınmaz.
const C = 'bayi-paneli-v1';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const r = e.request;
  if(r.method !== 'GET' || r.mode !== 'navigate' || new URL(r.url).origin !== location.origin) return;
  e.respondWith(fetch(r).then(res => { const k = res.clone(); caches.open(C).then(c => c.put('./', k)); return res; })
    .catch(() => caches.open(C).then(c => c.match('./')).then(x => x || Response.error())));
});
