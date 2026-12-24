var V='att-v3',F=['./','index.html','app.js','pdf.js','devis.js','devis-pdf.js','pdf-lib.min.js','fontkit.umd.min.js','qrcode.js','modele.pdf','LiberationSerif-Regular.ttf','LiberationSerif-Bold.ttf','manifest.webmanifest','icon-192.png','icon-512.png','firebase-app-compat.js','firebase-auth-compat.js','firebase-firestore-compat.js','firebase-config.js'];
self.addEventListener('install',function(e){e.waitUntil(caches.open(V).then(function(c){return c.addAll(F.map(function(u){return new Request(u,{cache:'reload'});}));}));self.skipWaiting();});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(k){return Promise.all(k.filter(function(x){return x.indexOf('att-')===0&&x!==V;}).map(function(x){return caches.delete(x);}));}).then(function(){return self.clients.claim();}));});
// Réseau d'abord, cache en secours
self.addEventListener('fetch',function(e){
  if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
  e.respondWith(fetch(e.request,{cache:'no-cache'}).then(function(r){
    if(r.ok){var copie=r.clone();caches.open(V).then(function(c){c.put(e.request,copie);});}
    return r;
  }).catch(function(){return caches.match(e.request);}));
});
