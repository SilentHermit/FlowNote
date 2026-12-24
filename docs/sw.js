const prefix='flownote-'+self.registration.scope+'-', key=prefix+'2'
const assets=['./','style.css','app.js','180.png','192.png','512.png','manifest.webmanifest'].map(p=>new URL(p,self.registration.scope).href)
self.oninstall=e=>e.waitUntil(caches.open(key).then(c=>c.addAll(assets)).then(()=>self.skipWaiting()))
self.onactivate=e=>e.waitUntil(Promise.all([self.clients.claim(),caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(prefix)&&k!==key).map(k=>caches.delete(k))))]))
self.onfetch=e=>{
 const url=e.request.url
 if(!assets.includes(url)||e.request.method!=='GET')return
 e.respondWith(fetch(e.request).then(async r=>{if(r.ok&&!r.redirected){const c=await caches.open(key);await c.put(e.request,r.clone())}return r}).catch(()=>caches.match(e.request)))
}

