// Naikkan nomor versi setiap kali file aplikasi berubah.
const CACHE = 'keuangan-v19';
// Jangan masukkan './' : folder ini tidak punya index.html, hasilnya 404 dan
// cache.addAll() akan menggagalkan seluruh instalasi mode offline.
const FILES = ['./finance-tracker.html', './manifest.json', './icon.png'];

self.addEventListener('install', function(e){
  e.waitUntil(caches.open(CACHE).then(function(c){
    return c.addAll(FILES.map(function(f){ return new Request(f, {cache:'reload'}); }));
  }).then(function(){ return self.skipWaiting(); }));
});

self.addEventListener('activate', function(e){
  e.waitUntil(caches.keys().then(function(keys){
    return Promise.all(keys.filter(function(k){ return k.indexOf('keuangan-')===0 && k !== CACHE; })
      .map(function(k){ return caches.delete(k); }));
  }).then(function(){ return self.clients.claim(); }));
});

// Tampilkan dari cache dulu (cepat, bisa offline), perbarui cache di belakang layar.
self.addEventListener('fetch', function(e){
  const url = new URL(e.request.url);
  if(e.request.method !== 'GET' || url.origin !== self.location.origin) return;
  e.respondWith(caches.open(CACHE).then(function(cache){
    return cache.match(e.request, {ignoreSearch:true}).then(function(hit){
      const net = fetch(e.request).then(function(r){
        if(!r.ok) return r;
        return cache.put(e.request, r.clone()).then(function(){ return r; });
      });
      if(hit){ e.waitUntil(net.catch(function(){})); return hit; }
      return net.catch(function(err){
        if(e.request.mode === 'navigate') return cache.match('./finance-tracker.html');
        throw err;
      });
    });
  }));
});
