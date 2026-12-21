const cacheName = 'quarter-2-v9';
const assets = ['./', './index.html'];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache => cache.addAll(assets)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith('quarter-2-') && key!==cacheName).map(key=>caches.delete(key)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  const cacheable = assets.some(path => new URL(path,self.registration.scope).href===request.url);
  if (request.method!=='GET' || url.origin!==location.origin || !cacheable && request.mode!=='navigate') return;
  event.respondWith((async()=>{
    const cache=await caches.open(cacheName);
    const stored=await cache.match(cacheable?url.href:'./index.html');
    if(stored) return stored;
    return fetch(request);
  })());
});
