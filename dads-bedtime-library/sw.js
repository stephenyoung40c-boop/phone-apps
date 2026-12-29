const C="bedtime-v4";
const SHELL=["/","/stories.js","/manifest.webmanifest","/icon-192.png","/icon-512.png","/apple-touch-icon.png"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{const r=e.request;if(r.method!=="GET")return;const u=new URL(r.url);
 if(u.origin!==location.origin)return;
 const key=r.mode==="navigate"?"/":r;
 /* newest first, but a weak signal gets the saved copy after 2.5 seconds; the new one is kept for next time */
 const net=fetch(r,{cache:"no-store"}).then(res=>{if(res&&res.ok){const cp=res.clone();return caches.open(C).then(c=>c.put(key,cp)).then(()=>res,()=>res)}return res});
 e.waitUntil(net.catch(()=>{}));
 e.respondWith(caches.match(key).then(hit=>hit?Promise.race([net.then(x=>x.ok?x:hit),new Promise(ok=>setTimeout(ok,r.mode==="navigate"?2500:800,hit))]).catch(()=>hit):net))});
