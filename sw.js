// Bayi Paneli — uygulama olarak yüklenebilmesi için servis çalışanı. Made By : İbrahim Boz
// Her açılışta güncel sürüm internetten alınır; internet yoksa son açılan sürüm gösterilir. Veri (Supabase) önbelleğe alınmaz.
// Şablonlar (sablon/, sürüm ?v= ile) önbellekten verilir.
const C = 'bayi-paneli-v1';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  // build54: şablon dosyaları (sablon/) değişmez: önce önbellek, yoksa internet (çevrimdışı da belge hazırlanabilsin)
  if(r.method === 'GET' && u.origin === location.origin && u.pathname.includes('/sablon/')){
    e.respondWith(caches.open(C).then(c => c.match(r).then(x => x || fetch(r).then(res => { if(res.ok) c.put(r, res.clone()); return res; }))));
    return;
  }
  if(r.method !== 'GET' || r.mode !== 'navigate' || u.origin !== location.origin) return;
  e.respondWith(fetch(r).then(res => { const k = res.clone(); caches.open(C).then(c => c.put('./', k)); return res; })
    .catch(() => caches.open(C).then(c => c.match('./')).then(x => x || Response.error())));
});
