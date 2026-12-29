const C="charleston-life-v9";
const SHELL=["/","/manifest.webmanifest","/icon-192.png","/icon-512.png","/apple-touch-icon.png"];
const MAP="https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.js";
self.addEventListener("install",e=>{e.waitUntil(caches.open(C).then(c=>Promise.all([c.addAll(SHELL),fetch(MAP,{mode:"cors"}).then(x=>x.ok&&c.put(MAP,x)).catch(()=>{})])).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{const r=e.request;if(r.method!=="GET")return;const u=new URL(r.url);
 /* newest page first, but a weak signal gets the saved page after 3 seconds; the new one is kept for next time */
 if(r.mode==="navigate"){const net=fetch(r).then(res=>{if(res.ok){const cp=res.clone();return caches.open(C).then(c=>c.put("/",cp)).then(()=>res,()=>res)}return res});
  e.waitUntil(net.catch(()=>{}));e.respondWith(caches.match("/").then(hit=>hit?Promise.race([net.then(x=>x.ok?x:hit),new Promise(ok=>setTimeout(ok,3000,hit))]).catch(()=>hit):net));return}
 const cdn=/(fonts\.googleapis\.com|fonts\.gstatic\.com|cdnjs\.cloudflare\.com|cdn\.jsdelivr\.net|upload\.wikimedia\.org|wsrv\.nl)$/.test(u.hostname);
 if(u.origin!==location.origin&&!cdn)return;
 e.respondWith(caches.match(r).then(hit=>{const net=fetch(r).then(res=>{if(res&&(res.ok||res.type==="opaque")){const cp=res.clone();caches.open(C).then(c=>c.put(r,cp))}return res}).catch(()=>hit);return hit||net}))});
