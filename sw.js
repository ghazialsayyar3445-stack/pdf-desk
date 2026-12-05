/* PDF Desk offline service worker */
const V='pdfdesk-v1';
const CORE=['./','index.html','manifest.webmanifest','lib/pdf-lib.min.js','lib/jszip.min.js','lib/pdf.min.js','lib/pdf.worker.min.js','fonts/DejaVuSans.ttf','fonts/DejaVuSans-Bold.ttf','icons/icon-192.png','icons/icon-512.png','icons/maskable-512.png','icons/apple-touch-icon.png','icons/favicon-32.png'];
const LAZY=['lib/docx.min.js','lib/pdf-lib-secure.min.js','lib/pptxgen.bundle.js'];
self.addEventListener('install',e=>{e.waitUntil((async()=>{const c=await caches.open(V);await c.addAll(CORE);c.addAll(LAZY).catch(()=>{});self.skipWaiting()})())});
self.addEventListener('activate',e=>{e.waitUntil((async()=>{for(const k of await caches.keys())if(k!==V&&k!=='pdfdesk-share')await caches.delete(k);await self.clients.claim()})())});
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);
  if(r.method==='POST'&&u.pathname.endsWith('/share-target')){e.respondWith((async()=>{try{const fd=await r.formData(),f=fd.get('file');if(f){const c=await caches.open('pdfdesk-share');await c.put('shared-file',new Response(f,{headers:{'content-type':f.type||'application/pdf','x-name':encodeURIComponent(f.name||'shared.pdf')}}))}}catch(err){}return Response.redirect('./?shared=1#home',303)})());return}
  if(r.method!=='GET')return;
  if(u.origin===location.origin){
    if(r.mode==='navigate'){e.respondWith(fetch(r).then(res=>{const cp=res.clone();caches.open(V).then(c=>c.put('index.html',cp));return res}).catch(()=>caches.match('index.html')));return}
    e.respondWith(caches.match(r,{ignoreSearch:true}).then(hit=>hit||fetch(r).then(res=>{if(res.ok){const cp=res.clone();caches.open(V).then(c=>c.put(r,cp))}return res})));return}
  if(/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)){e.respondWith(caches.open(V).then(async c=>{const hit=await c.match(r);const net=fetch(r).then(res=>{c.put(r,res.clone());return res}).catch(()=>hit);return hit||net}))}});
