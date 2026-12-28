/* Offline assets for Scan3D; no user measurement is cached or uploaded. */
const CACHE='deltax-scan3d-v3',ASSETS=['./','./index.html','./style.css','./core.js','./transport.js','./renderer.js?v=2','./app.js?v=2','./help.html'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('deltax-scan3d-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{let u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||!u.pathname.startsWith(new URL('./',self.location).pathname))return;e.respondWith(fetch(e.request).catch(()=>caches.match(e.request).then(r=>r||Response.error()))) });
