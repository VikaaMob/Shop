// app install aur tez loading. Apni files hamesha pehle internet se, taaki naya update turant dikhe
const C='vt-v12';
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>clients.claim())));
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);
  const lib=u.origin==='https://www.gstatic.com'&&u.pathname.startsWith('/firebasejs/'); // version wali file, badalti nahi
  if(r.method!=='GET'||(!lib&&u.origin!==location.origin))return; // database ki request ko haath nahi lagana
  const net=()=>fetch(r).then(res=>{if(res.ok||res.type==='opaque'){const copy=res.clone();e.waitUntil(caches.open(C).then(c=>c.put(r,copy)))}return res});
  if(/\.(png|svg|jpg|webp)$/.test(u.pathname)||u.searchParams.has('v')){e.respondWith(caches.match(r).then(hit=>{const n=net();if(hit){e.waitUntil(n.catch(()=>{}));return hit}return n}));return}
  e.respondWith(lib?caches.match(r).then(hit=>hit||net()):net().catch(()=>caches.match(r).then(hit=>hit||Response.error())));
});
