var V='att-v1',F=['./','index.html','app.js','pdf.js','pdf-lib.min.js','fontkit.umd.min.js','qrcode.js','modele.pdf','LiberationSerif-Regular.ttf','LiberationSerif-Bold.ttf','manifest.webmanifest','icon-192.png','icon-512.png'];
self.addEventListener('install',function(e){e.waitUntil(caches.open(V).then(function(c){return c.addAll(F);}));self.skipWaiting();});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(k){return Promise.all(k.filter(function(x){return x!==V;}).map(function(x){return caches.delete(x);}));}));});
self.addEventListener('fetch',function(e){e.respondWith(caches.match(e.request).then(function(r){return r||fetch(e.request);}));});
