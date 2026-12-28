/* Garde l'appli sur l'appareil. Changer V à chaque mise à jour du code, avec le numéro affiché dans Paramètres. */
const V='partitions-12';
const FILES=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png','lib/pdf.min.js','lib/pdf.worker.min.js','fonts/barlow-latin-400-normal.woff2','fonts/barlow-latin-600-normal.woff2','fonts/barlow-condensed-latin-700-normal.woff2'];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
/* Les versions 1 à 3 ne savaient pas se recharger seules : on recharge leurs pages ici. */
self.addEventListener('activate',e=>e.waitUntil((async()=>{const old=(await caches.keys()).filter(x=>x.startsWith('partitions-')&&x!==V);await Promise.all(old.map(x=>caches.delete(x)));await self.clients.claim();
 if(old.some(x=>/-[123]$/.test(x)))for(const c of await self.clients.matchAll({type:'window'}))c.navigate(c.url).catch(()=>{})})()));
/* La page vient du réseau s'il répond en 3 s, sinon de l'appareil ; le reste vient de l'appareil. */
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
 const local=caches.open(V).then(c=>c.match(e.request,{ignoreSearch:true}));
 if(e.request.mode!=='navigate')return e.respondWith(local.then(r=>r||fetch(e.request)));
 const net=fetch(e.request.url,{cache:'no-cache',signal:AbortSignal.timeout(3000)}).then(r=>r.ok?r:Promise.reject());
 e.respondWith(net.catch(()=>local.then(r=>r||fetch(e.request))))});
