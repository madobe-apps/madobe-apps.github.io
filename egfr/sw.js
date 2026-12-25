// オフライン用。電波があれば新しい版を取り、なければ（4秒待っても来なければ）保存した版を出す
const P='egfr-slope-',C=P+'1',F=['./','manifest.webmanifest','icon-192.png','icon-512.png','icon-180.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
// 同じサイトのほかのページのキャッシュには触らない
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith(P)&&n!==C).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
 const key=r.mode==='navigate'?'./':r;
 const net=fetch(r).then(async a=>{if(a.ok&&!a.redirected){const k=a.clone();await caches.open(C).then(c=>c.put(key,k)).catch(()=>{})}return a});
 e.waitUntil(net.catch(()=>{}));
 e.respondWith((async()=>{const old=await caches.match(key,{cacheName:C});if(!old)return net;return Promise.race([net.then(a=>a.ok?a:old).catch(()=>old),new Promise(s=>setTimeout(()=>s(old),4000))])})())});
