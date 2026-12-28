/* Poland Lift: network-first with a short timeout so a weak signal never blocks opening; falls back to the cached copy offline.
   Only the app page and icons live here. His sets are in the page's own storage, which this file never touches. */
const C="pl-v6",F="pl-fonts",CORE=["/","/manifest.webmanifest","/apple-touch-icon.png","/icon-512.png"];
const FONT=/^fonts\.(googleapis|gstatic)\.com$/,ANY={ignoreVary:true};
const CSS="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@600;700&family=Inter:wght@400;600;700&display=swap";
/* fonts are nice to have: get them on the first visit, never hold up the install for them */
async function fonts(){
 const c=await caches.open(F);if(await c.match(CSS,ANY))return;
 const r=await fetch(CSS);if(!r.ok)return;const t=await r.clone().text();
 const urls=[...new Set([...t.matchAll(/\/\* latin \*\/[^}]*?url\((https:\/\/fonts\.gstatic\.com\/[^)]+)\)/g)].map(m=>m[1]))];
 await Promise.all(urls.map(async u=>{const f=await fetch(u);if(f.ok)await c.put(u,f)}));await c.put(CSS,r);
}
self.addEventListener("install",e=>{self.skipWaiting();
 e.waitUntil(caches.open(C).then(c=>c.addAll(CORE.map(u=>new Request(u,{cache:"reload"})))));fonts().catch(()=>{})});
self.addEventListener("activate",e=>e.waitUntil((async()=>{
 for(const k of await caches.keys())if(k!==C&&k!==F){
  const old=await caches.open(k),keep=await caches.open(F);
  for(const q of await old.keys())if(FONT.test(new URL(q.url).hostname)){const r=await old.match(q,ANY);if(r)await keep.put(q,r)}
  await caches.delete(k)}
 await self.clients.claim()})()));
self.addEventListener("fetch",e=>{
 const u=new URL(e.request.url);if(e.request.method!=="GET")return;
 if(FONT.test(u.hostname)){ /* fonts: cache-first so the look holds offline */
  e.respondWith(caches.match(e.request,ANY).then(r=>r||fetch(e.request).then(n=>{if(n.ok||n.type==="opaque"){const cp=n.clone();caches.open(F).then(c=>c.put(e.request,cp)).catch(()=>{})}return n})));return}
 if(u.origin!==location.origin)return;
 const nav=e.request.mode==="navigate",page=nav&&(u.pathname==="/"||u.pathname==="/index.html"),key=nav?"/":e.request;
 const net=fetch(e.request,{cache:"no-store"}).then(r=>{if(r&&r.ok&&(page||!nav)){const cp=r.clone();e.waitUntil(caches.open(C).then(c=>c.put(key,cp)).catch(()=>{}))}return r});
 const cached=()=>caches.match(key,ANY);
 e.respondWith(new Promise(res=>{let done=false;const give=r=>{if(r&&!done){done=true;res(r)}};
  const t=setTimeout(()=>cached().then(give),3500);
  net.then(async r=>{clearTimeout(t);if(r.ok||!page)give(r);else{give(await cached());give(r)}}) /* a host error page never replaces the saved app */
   .catch(async()=>{clearTimeout(t);give(await cached().catch(()=>null));give(new Response("Offline",{status:503}))});
 }));
 e.waitUntil(net.catch(()=>{}));
});
