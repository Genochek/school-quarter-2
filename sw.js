const cacheName = 'quarter-2-v12';
const root = new URL(self.registration.scope);
const index = new URL('index.html',root);

self.addEventListener('install', event=>{
  event.waitUntil((async()=>{
    const cache=await caches.open(cacheName);
    await cache.add(new Request(index,{cache:'reload'}));
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', event=>{
  event.waitUntil((async()=>{
    const keys=await caches.keys();
    await Promise.all(keys.filter(key=>/^quarter-2-v\d+$/.test(key)&&key!==cacheName).map(key=>caches.delete(key)));
    await self.clients.claim();
  })());
});

// Only the bundled document is an offline route. Never answer assets or other Pages sites with HTML.
self.addEventListener('fetch', event=>{
  const request=event.request;
  const url=new URL(request.url);
  if(request.method!=='GET'||request.mode!=='navigate'||url.origin!==root.origin||
     ![root.pathname,index.pathname].includes(url.pathname)) return;
  event.respondWith((async()=>{
    const cache=await caches.open(cacheName);
    let response;
    try {
      response=await fetch(request,{cache:'no-cache'});
    } catch {
      return (await cache.match(index)) || Response.error();
    }
    if(!response.ok) return (await cache.match(index)) || response;
    if(response.headers.get('content-type')?.includes('text/html')&&!response.redirected) {
      await cache.put(index,response.clone()).catch(()=>{});
    }
    return response;
  })());
});
