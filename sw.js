const CACHE='meriva-copilot-v500-neural-20261224';
const FILES=['./','./index.html','./manifest.json','./icon-192.png','./icon-512.png','./copilot-pro.js?v=500','./hidalgo-plan.js?v=500','./apex.js?v=500','./apex.css?v=500','./neural.css?v=500','./neural-core.js?v=500','./neural.js?v=500'];
const HOME=new URL('./',self.registration.scope).pathname;
const INDEX=new URL('./index.html',self.registration.scope).pathname;
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('meriva-copilot')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url);
 if(e.request.method!=='GET'||u.origin!==self.location.origin)return;
 if(e.request.mode==='navigate'){
  // Solo la aplicación principal puede actualizar su shell offline.
  // No sustituir index.html por otra página servida bajo el mismo origen.
  if(u.pathname!==HOME&&u.pathname!==INDEX)return;
  e.respondWith(fetch(e.request).then(r=>{
   if(r.ok&&r.headers.get('content-type')?.includes('text/html')){
    const copy=r.clone();e.waitUntil(caches.open(CACHE).then(c=>c.put('./index.html',copy)));
   }
   if(!r.ok)return caches.open(CACHE).then(c=>c.match('./index.html')).then(saved=>saved||r);
   return r;
  }).catch(()=>caches.open(CACHE).then(c=>c.match('./index.html'))));
  return;
 }
 e.respondWith(caches.open(CACHE).then(c=>c.match(e.request)).then(r=>r||fetch(e.request)));
});
