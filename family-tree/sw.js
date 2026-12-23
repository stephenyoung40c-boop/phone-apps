const C="family-tree-v1";
self.addEventListener("install",e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(["/","/manifest.webmanifest","/apple-touch-icon.png"])))});
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
// Network first so updates show at once; fall back to the saved copy after 2.5s or when offline.
self.addEventListener("fetch",e=>{const u=new URL(e.request.url);if(e.request.method!=="GET"||u.origin!==location.origin)return;
const net=fetch(e.request,{cache:"no-store"}).then(r=>{if(r.ok){const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp))}return r});
const late=new Promise(res=>setTimeout(()=>caches.match(e.request).then(r=>r&&res(r)),2500));
e.respondWith(Promise.race([net,late]).catch(()=>caches.match(e.request).then(r=>r||caches.match("/"))))});
