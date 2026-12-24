const C="out-the-door-v7";
const SHELL=["/","/manifest.webmanifest","/icon-192.png","/icon-512.png","/apple-touch-icon.png"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{const r=e.request;if(r.method!=="GET")return;const u=new URL(r.url);
 if(u.origin===location.origin&&u.pathname.startsWith("/cal/"))return; // calendar files are never the page
 if(r.mode==="navigate"){e.respondWith(fetch(r).then(res=>{const cp=res.clone();caches.open(C).then(c=>c.put("/",cp));return res}).catch(()=>caches.match("/")));return}
 const cdn=/(fonts\.googleapis\.com|fonts\.gstatic\.com|cdnjs\.cloudflare\.com|cdn\.jsdelivr\.net)$/.test(u.hostname);
 if(u.origin!==location.origin&&!cdn)return;
 e.respondWith(caches.match(r).then(hit=>{const net=fetch(r).then(res=>{if(res&&(res.ok||res.type==="opaque")){const cp=res.clone();caches.open(C).then(c=>c.put(r,cp))}return res}).catch(()=>hit);return hit||net}))});
// Phone alerts. In quiet hours on this phone's own clock it shows without a sound, and every alert reports the phone's time zone.
self.addEventListener("push",e=>{let d={};try{d=e.data.json()}catch(x){}const h=new Date().getHours(),quiet=!d.now&&(h<7||h>=21);
e.waitUntil(Promise.all([self.registration.showNotification(d.title||"Out the Door",{body:d.body||"",icon:"/icon-192.png",tag:d.tag||undefined,silent:quiet,data:{go:d.go||""}}),
self.registration.pushManager.getSubscription().then(s=>s&&fetch("https://mazzewarqaggymzjbnll.supabase.co/functions/v1/date-alerts/tz",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({endpoint:s.endpoint,tz:Intl.DateTimeFormat().resolvedOptions().timeZone})})).catch(()=>{})]))});
self.addEventListener("notificationclick",e=>{e.notification.close();const go=(e.notification.data||{}).go||"";
e.waitUntil(self.clients.matchAll({type:"window",includeUncontrolled:true}).then(ws=>{if(ws[0]){ws[0].postMessage({go});return ws[0].focus()}return self.clients.openWindow(go?"/?go="+encodeURIComponent(go):"/")}))});
