// Pages and code are kept as one complete, checked set (CORE: name -> hash). A page is asked from the network first;
// if that takes more than 3 seconds, or fails, the saved set opens instead. Old and new files are never mixed.
const V='VERSION',N='lamb-'+V,M='media',CORE=/*CORE*/{},MEDIA=/*MEDIA*/{};
const SELF=self.registration.scope,name=u=>u.href.startsWith(SELF)?u.pathname.slice(new URL(SELF).pathname.length)||'index.html':null;
const hash=async b=>[...new Uint8Array(await crypto.subtle.digest('SHA-1',b))].map(x=>x.toString(16).padStart(2,'0')).join('').slice(0,10);
const mode=new Map(); // open page -> 'saved' (use the saved set) or 'net'
self.addEventListener('install',e=>e.waitUntil((async()=>{const c=await caches.open(N);
 await Promise.all(Object.entries(CORE).map(async([f,h])=>{const r=await fetch(f+'?v='+h,{cache:'reload'});if(!r.ok||await hash(await r.clone().arrayBuffer())!=h)throw Error('not yet: '+f);await c.put(SELF+f,r)}));
 await self.skipWaiting()})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('lamb-')&&k!=N)await caches.delete(k);
 const m=await caches.open(M),ok=new Set(Object.entries(MEDIA).map(([f,h])=>SELF+f+'?v='+h));for(const r of await m.keys())if(!ok.has(r.url))await m.delete(r);await self.clients.claim()})()));
const saved=f=>caches.open(N).then(c=>c.match(SELF+f));
async function page(e,f){const id=e.resultingClientId,old=await saved(f);if(mode.size>20)mode.clear();
 const net=fetch(e.request).then(async r=>{if(!r.ok)throw Error(r.status);return {r,same:(await r.clone().text()).includes(`content="${V}"`)}});net.catch(()=>{});
 let x=null;try{x=await(old?Promise.race([net,new Promise(k=>setTimeout(k,3000))]):net)}catch{}
 mode.set(id,x&&!x.same?'net':'saved');return x?x.r:old||Response.error()}
async function sound(e,f){const c=await caches.open(M),k=SELF+f+'?v='+MEDIA[f],hit=await c.match(k);if(hit)return hit;
 const r=await fetch(k);if(r.status==200){const y=r.clone();e.waitUntil(c.put(k,y).catch(()=>{}))}return r}
self.addEventListener('fetch',e=>{const r=e.request,f=name(new URL(r.url));if(r.method!='GET'||f==null||r.headers.has('range'))return;
 if(MEDIA[f])e.respondWith(sound(e,f));
 else if(CORE[f]){if(r.mode=='navigate')e.respondWith(page(e,f));
  else e.respondWith((async()=>{if(mode.get(e.clientId)=='saved'){const m=await saved(f);if(m)return m}return fetch(r).catch(async()=>await saved(f)||Response.error())})())}});
