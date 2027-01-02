const C='flra-test-v4.10';
const FILES=['./','./index.html','./manifest.webmanifest','./icon-180.png','./icon-192.png','./icon-512.png','./map-clsagd.jpg','./map-synbp.jpg','./ar.html','./part.html','./ar.css','./ar-core.js','./ar-tools.js','./crane-geo.js','./mesh-link.js','./three.min.js'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||/[?&]u=\d/.test(e.request.url))return;
  const same=new URL(e.request.url).origin===self.location.origin;if(!same)return;
  /* the AR files come from the saved copy first, so weak signal can't hang them. A new build brings new ones. */
  if(/\/(ar\.html|part\.html|ar\.css|ar-core\.js|ar-tools\.js|crane-geo\.js|mesh-link\.js|three\.min\.js)$/.test(new URL(e.request.url).pathname)){e.respondWith(caches.open(C).then(c=>c.match(e.request,{ignoreSearch:true})).then(r=>r||fetch(e.request)));return}
  e.respondWith(fetch(same?new Request(e.request.url,{cache:'no-cache',credentials:'same-origin'}):e.request).then(r=>{const cp=r.clone();if(r.ok)caches.open(C).then(c=>c.put(e.request,cp));return r}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||(e.request.mode==='navigate'?caches.match('./index.html'):Response.error()))))});
