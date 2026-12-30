// Works without a network once opened: pages and code are fetched fresh first, everything else comes from the saved copy.
const N='lamb-b3557bd073';
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('lamb-')&&x!=N).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!='GET'||u.origin!=location.origin||r.headers.has('range'))return;
 const save=x=>{if(x.ok&&x.status==200){const c=x.clone();e.waitUntil(caches.open(N).then(k=>k.put(r,c)))}return x};
 if(/\.(mp3|mp4|woff2|png)$/.test(u.pathname))e.respondWith(caches.match(r).then(m=>m||fetch(r).then(save)));
 else e.respondWith(fetch(r).then(save).catch(()=>caches.match(r,{ignoreSearch:true}).then(m=>m||Response.error())))});
