const C='vueltos-v31',SHELL=['./','index.html','manifest.json','icon-192.png','icon-512.png','icon-180.png','icon-mask-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(SHELL.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);
  if(r.method!=='GET'||/script\.google|googleusercontent|criptoya|argentinadatos|googleapis|firebaseapp|identitytoolkit|securetoken/.test(u.host))return;
  const same=u.origin===location.origin;
  // la página y el panel no pasan por la caché de la app: siempre la versión publicada
  if(same&&/\/(web|admin)(\/|$)/.test(u.pathname))return;
  // las páginas (HTML) primero desde la red; la caché solo si no hay internet
  if(same&&(r.mode==='navigate'||r.destination==='document')){e.respondWith(fetch(new Request(r,{cache:'no-cache'})).then(res=>{if(res.ok){const cp=res.clone();caches.open(C).then(c=>c.put(r,cp))}return res}).catch(()=>caches.match(r,{ignoreSearch:true}).then(h=>h||caches.match('index.html'))));return}
  e.respondWith(caches.open(C).then(c=>c.match(r,{ignoreSearch:same}).then(hit=>{
    const net=fetch(same?new Request(r,{cache:'no-cache'}):r).then(res=>{if(res&&(res.ok||res.type==='opaque'))c.put(r,res.clone());return res}).catch(()=>hit);
    return hit||net})))});
