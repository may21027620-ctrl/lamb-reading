// Pages and code are kept as one complete, checked set (CORE: name -> hash). A page is asked from the network first;
// if that takes more than 3 seconds, or fails, the saved set opens instead. Old and new files are never mixed.
const V='6f8e89b1cf',N='lamb-'+V,M='media',CORE={"app.js":"9f4c442c5a","art.js":"db8d26ffb1","cloud.js":"2499d7ad4b","data.js":"517207daf8","fb-UMUL4EY5.js":"bc52ca673a","index.html":"04cb5f15d2","kai.woff2":"a0d87d790b","manifest.webmanifest":"95fa39a7fe","plan.js":"665c9adfe2","scenes.js":"384435b2ce","site-config.js":"e0613da076","teacher.html":"6a5f27f5b7","teacher.js":"7f3323d886"},MEDIA={"hymn.mp3":"feb46e82b4","ps119-66.mp3":"8436486375","ps119-76.mp3":"185fd933a6","ps119-81.mp3":"ef92e0db0d","ps119-87.mp3":"128e7b5512","ps119-93.mp3":"6a1f3a1d30","ps119-99.mp3":"5d933a46e9","psalm119.mp3":"94acc12d61","song119-piano.mp3":"4faa6e2967","song119-sing.mp3":"417007b2bf","song230-piano.mp3":"366ee498ed","song230-sing.mp3":"8de5ff7c76","song234-piano.mp3":"8dc9327040","song234-sing.mp3":"01bbfdb49f","song235-piano.mp3":"1e6e0cd04d","song235-sing.mp3":"08cad65cd1","v-again.mp3":"6dee5cdf88","v-bye.mp3":"f1a16bd702","v-five.mp3":"67bf14d41b","v-go.mp3":"6908658b71","v-good.mp3":"4454a828f9","v-hi.mp3":"8647f51df0","v-hmm.mp3":"f42243ded8","v-yes.mp3":"36d60bd053"};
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
