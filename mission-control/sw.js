const C="mc-v7";
self.addEventListener("install",e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(["/","/manifest.webmanifest","/apple-touch-icon.png"])))});
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",e=>{const u=new URL(e.request.url);if(e.request.method!=="GET"||u.origin!==location.origin)return;
e.respondWith(fetch(e.request,{cache:"no-store"}).then(r=>{const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp));return r}).catch(()=>caches.match(e.request).then(r=>r||caches.match("/"))))});
// Phone alerts. In quiet hours on this phone's own clock it shows without a sound, and every alert reports the phone's time zone.
self.addEventListener("push",e=>{let d={};try{d=e.data.json()}catch(x){}const h=new Date().getHours(),quiet=!d.now&&(h<7||h>=21);
e.waitUntil(Promise.all([self.registration.showNotification(d.title||"Mission Control",{body:d.body||"",icon:"/icon-192.png",tag:d.tag||undefined,silent:quiet,data:{go:d.go||""}}),
self.registration.pushManager.getSubscription().then(s=>s&&fetch("https://mazzewarqaggymzjbnll.supabase.co/functions/v1/date-alerts/tz",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({endpoint:s.endpoint,tz:Intl.DateTimeFormat().resolvedOptions().timeZone})})).catch(()=>{})]))});
self.addEventListener("notificationclick",e=>{e.notification.close();const go=(e.notification.data||{}).go||"";
e.waitUntil(self.clients.matchAll({type:"window",includeUncontrolled:true}).then(ws=>{if(ws[0]){ws[0].postMessage({go});return ws[0].focus()}return self.clients.openWindow("/")}))});
