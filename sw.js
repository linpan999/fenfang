// 联网时优先拿最新版；3 秒内拿不到就先用手机里存的那份。她的记录不在这里，更新网页不会影响记录。
const C="evening-garden-v1",F=["./","index.html","manifest.json","icon-192.png","icon-512.png"];
self.addEventListener("install",e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>self.skipWaiting())));
self.addEventListener("activate",e=>e.waitUntil(self.clients.claim()));
self.addEventListener("fetch",e=>{
  if(e.request.method!=="GET"||new URL(e.request.url).origin!==location.origin)return;
  const key=e.request.mode==="navigate"?"./":e.request;
  const net=fetch(e.request.mode==="navigate"?new Request(e.request.url,{cache:"no-cache"}):e.request).then(async r=>{
    if(r.ok){const c=await caches.open(C);await c.put(key,r.clone())}
    return r;
  });
  e.waitUntil(net.catch(()=>{}));
  e.respondWith((async()=>{
    const hit=await (await caches.open(C)).match(key);
    if(!hit)return net;
    return Promise.race([net.then(r=>r.ok?r:hit).catch(()=>hit),new Promise(ok=>setTimeout(()=>ok(hit),3000))]);
  })());
});
