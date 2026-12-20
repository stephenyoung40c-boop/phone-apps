/* Poland Lift: network-first with a short timeout so a weak signal never blocks opening; falls back to the cached copy offline. */
const C="pl-v4",CORE=["/","/manifest.webmanifest","/apple-touch-icon.png","/icon-512.png"];
self.addEventListener("install",e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(CORE)))});
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",e=>{
 const u=new URL(e.request.url);if(e.request.method!=="GET")return;
 if(/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)){ /* fonts: cache-first so the look holds offline */
  e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(n=>{const cp=n.clone();caches.open(C).then(c=>c.put(e.request,cp));return n})));return}
 if(u.origin!==location.origin)return;
 const nav=e.request.mode==="navigate",key=nav?"/":e.request;
 const net=fetch(e.request,{cache:"no-store"}).then(r=>{if(r&&r.ok){const cp=r.clone();caches.open(C).then(c=>c.put(key,cp))}return r});
 const cached=()=>caches.match(key).then(r=>r||caches.match("/"));
 e.respondWith(new Promise(res=>{let done=false;
  const t=setTimeout(()=>cached().then(r=>{if(r&&!done){done=true;res(r)}}),3500);
  net.then(r=>{clearTimeout(t);if(!done){done=true;res(r)}}).catch(()=>{clearTimeout(t);cached().then(r=>{if(!done){done=true;res(r||new Response("Offline",{status:503}))}})});
 }));
 e.waitUntil(net.catch(()=>{}));
});
