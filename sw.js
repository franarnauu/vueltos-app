const C='vueltos-v65',SHELL=['./','index.html','manifest.json','icon-192.png','icon-512.png','icon-180.png','icon-mask-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(SHELL.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting()));
  // los archivos de la cuenta también quedan guardados, para poder abrir sin internet
  e.waitUntil(caches.open(C).then(c=>Promise.all(['app','auth','firestore'].map(n=>{const u='https://www.gstatic.com/firebasejs/10.12.2/firebase-'+n+'.js';return fetch(u,{mode:'cors'}).then(r=>r.ok&&c.put(u,r)).catch(()=>{})}))))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);
  if(r.method!=='GET'||/script\.google|googleusercontent|criptoya|argentinadatos|googleapis|firebaseapp|identitytoolkit|securetoken/.test(u.host))return;
  const same=u.origin===location.origin;
  // la página y el panel no pasan por la caché de la app: siempre la versión publicada
  if(same&&/\/(web|admin)(\/|$)/.test(u.pathname))return;
  // las páginas (HTML) primero desde la red; la caché solo si no hay internet
  if(same&&(r.mode==='navigate'||r.destination==='document')){
    // abre al toque: si la red tarda más de 0,8 s se muestra la copia guardada y la nueva queda lista para la próxima
    const net=fetch(new Request(r,{cache:'no-cache'})).then(res=>{if(res.ok){const cp=res.clone();caches.open(C).then(c=>c.put(r,cp))}return res});
    const saved=()=>caches.match(r,{ignoreSearch:true}).then(h=>h||caches.match('index.html'));
    e.respondWith(new Promise(ok=>{let done=false;const t=setTimeout(()=>saved().then(h=>{if(h&&!done){done=true;ok(h)}}),800);
      net.then(res=>{if(!done){done=true;clearTimeout(t);ok(res)}}).catch(()=>saved().then(h=>{if(!done){done=true;clearTimeout(t);ok(h||Response.error())}}))}));
    e.waitUntil(net.catch(()=>{}));return}
  e.respondWith(caches.open(C).then(c=>c.match(r,{ignoreSearch:same}).then(hit=>{
    const net=fetch(same?new Request(r,{cache:'no-cache'}):r).then(res=>{if(res&&(res.ok||res.type==='opaque'))c.put(r,res.clone());return res}).catch(()=>hit);
    return hit||net})))});
