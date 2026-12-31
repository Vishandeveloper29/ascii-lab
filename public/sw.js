const C='ascii-v1';
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
// Network first, so new deploys show up; the cache is the offline fallback
self.addEventListener('fetch',e=>{const q=e.request;if(q.method!=='GET'||!q.url.startsWith('http'))return;
 e.respondWith(fetch(q).then(r=>{if(r.ok){const copy=r.clone();caches.open(C).then(c=>c.put(q,copy))}return r})
  .catch(async()=>(await caches.match(q,{ignoreVary:true}))||(q.mode==='navigate'&&await caches.match('/'))||Response.error()))});
