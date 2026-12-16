const C='nfc-v2'
self.addEventListener('install',e=>e.waitUntil((async()=>{
const c=await caches.open(C),r=await fetch('/',{cache:'reload'}),h=await r.clone().text()
await c.put('/',r)
await c.addAll([...h.matchAll(/(?:src|href)="(\/[^"]+)"/g)].map(m=>m[1]))
self.skipWaiting()})()))
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()))
self.addEventListener('fetch',e=>{const q=e.request
if(q.method!=='GET'||!q.url.startsWith(location.origin))return
e.respondWith((async()=>{const c=await caches.open(C)
try{const r=await fetch(q);if(r.ok)c.put(q,r.clone());return r}
catch{return(await c.match(q,{ignoreVary:true}))||(await c.match('/'))}})())})
