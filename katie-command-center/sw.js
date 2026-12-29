const C="kcc-v88";
self.addEventListener("install",e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(["/","/manifest.webmanifest","/apple-touch-icon.png"])))});
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
// Network first so updates show at once; fall back to the saved copy after 2.5s or when offline.
self.addEventListener("fetch",e=>{const u=new URL(e.request.url);if(e.request.method!=="GET"||u.origin!==location.origin||u.pathname.startsWith("/kit"))return;
const net=fetch(e.request,{cache:"no-store"}).then(r=>{if(r.ok){const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp))}return r});
const late=new Promise(res=>setTimeout(()=>caches.match(e.request).then(r=>r&&res(r)),2500));
e.respondWith(Promise.race([net,late]).catch(()=>caches.match(e.request).then(r=>r||caches.match("/"))))});
// Phone alerts: show it, and open the right screen when she taps it.
self.addEventListener("push",e=>{let d={};try{d=e.data.json()}catch(x){}e.waitUntil(self.registration.showNotification(d.title||"Katie HQ",{body:d.body||"",icon:"/apple-touch-icon.png",tag:d.tag||undefined,data:{go:d.go||"today"}}))});
self.addEventListener("notificationclick",e=>{e.notification.close();const go=(e.notification.data||{}).go||"today";
e.waitUntil(self.clients.matchAll({type:"window",includeUncontrolled:true}).then(ws=>{if(ws[0]){ws[0].postMessage({go});return ws[0].focus()}return self.clients.openWindow("/?go="+encodeURIComponent(go))}))});
