// Bayi Paneli — uygulama olarak yüklenebilmesi için servis çalışanı. Made By : İbrahim Boz
// Her açılışta güncel sürüm internetten alınır; internet yoksa son açılan sürüm gösterilir. Veri (Supabase) önbelleğe alınmaz.
// Şablonlar (sablon/, sürüm ?v= ile) önbellekten verilir.
const C = 'bayi-paneli-v1';   // build67: push eklendi · build89: önce kayıtlı sürüm, arkada güncelleme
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
  // build89: kayıtlı sürüm varsa anında aç (hızlı açılış), internetten yenisini arkada al; değiştiyse "Yenile" uyarısı göster
  e.respondWith(caches.open(C).then(async c => {
    const eski = await c.match('./');
    const ag = fetch(r).then(async res => {
      if(res.ok && res.type === 'basic'){
        const yeni = res.clone(), et = s => s && (s.headers.get('etag') || s.headers.get('last-modified'));
        await c.put('./', yeni);
        if(eski && et(eski) && et(res) && et(eski) !== et(res)){ const l = await self.clients.matchAll({type: 'window'}); l.forEach(k => k.postMessage({tip: 'yeni-surum'})); }
      }
      return res;
    });
    if(eski){ e.waitUntil(ag.catch(() => {})); return eski; }
    return ag.catch(() => Response.error());
  }));
});
// build67: bildirimler (Web Push). Panel kapalıyken de gelir; dokununca paneli açar.
self.addEventListener('push', e => {
  let d = {}; try{ d = e.data ? e.data.json() : {}; }catch(_){ d = {title: 'Bayi Paneli', body: e.data ? e.data.text() : ''}; }
  // build117: açık panel varsa rozet sayıları hemen yenilensin
  e.waitUntil(self.clients.matchAll({type: 'window'}).then(l => l.forEach(k => k.postMessage({tip: 'bildirim', tag: d.tag || ''}))).catch(() => {}));
  e.waitUntil(self.registration.showNotification(d.title || 'Bayi Paneli', {body: d.body || '', tag: d.tag || undefined, renotify: true, requireInteraction: true,
    icon: 'icon-192.png', badge: 'icon-192.png', data: {url: d.url || './'}, vibrate: [200, 100, 200]}));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = (e.notification.data && e.notification.data.url) || './';
  e.waitUntil(self.clients.matchAll({type: 'window', includeUncontrolled: true}).then(l => { const w = l.find(c => c.url.startsWith(self.registration.scope)); if(!w) return self.clients.openWindow(url); w.postMessage({tip: 'ac', url}); return w.focus(); }));
});
