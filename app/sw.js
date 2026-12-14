/* Nexus shell service worker: static assets ONLY. Never cache API responses or user data. */
const VERSION='nexus-static-v7-20261214-server-time';
const CACHE='nexus-shell-'+VERSION;
const ASSETS=["./scripts/server-timer.js","./scripts/inquiry-replies.js","./styles/nexus-brand-polish.css","./assets/collectives/parent.svg","./assets/collectives/orbit.svg","./assets/collectives/job.png","./assets/collectives/code.png","./assets/collectives/creative.png","./assets/collectives/civic.webp","./assets/nexus-fivecolor-lockup-dark.png", "./assets/nexus-fivecolor-lockup-light.png", "./assets/nexus-fivecolor-mark.png", "./assets/nexus-icon-32.png", "./assets/nexus-icon-maskable-512.png","./app.js","./assets/apple-touch-icon.png","./assets/code-bot.png","./assets/collectives-emblem-ui.png","./assets/collectives-parent-mark.png","./assets/collectives-official-mark.png","./assets/collectives-source.png","./assets/creative-bot.png","./assets/embedded-3014bef411e1.png","./assets/embedded-3478268661be.png","./assets/embedded-592b1b24c1af.png","./assets/embedded-9e3e66f42aa8.png","./assets/embedded-c10c30920c22.png","./assets/embedded-cc6f95d4671c.png","./assets/job-bot.png","./assets/nexus-icon-192.png","./assets/nexus-icon-512.png","./assets/nexus-official-wordmark.png","./assets/nexus-official-x.png","./assets/nexus-wordmark-ink.png","./assets/nexus-wordmark-source.png","./assets/nexus-wordmark-ui.png","./assets/nexus-x-official-clean.png","./assets/nexus-x-ui.png","./assets/orbit-bot.png","./css-layer-01.css","./css-layer-02.css","./css-layer-03.css","./css-layer-04.css","./css-layer-05.css","./css-layer-06.css","./css-layer-07.css","./css-layer-08.css","./css-layer-09.css","./css-layer-10.css","./css-layer-11.css","./css-layer-12.css","./css-layer-13.css","./css-layer-14.css","./css-layer-15.css","./index.html","./install.html","./install.css","./install.js","./manifest.webmanifest","./nexus-centered-home-navigation.css","./nexus-config.js","./nexus-form-control-fix.css","./nexus-layout-refinement.css","./nexus-messaging-left-menu.css","./nexus-mobile-density.css","./nexus-mobile-polish.css","./nexus-typography.css","./preview.html","./scripts/app-index.js","./scripts/app-preview.js","./scripts/legacy-utility-01-a33e20f4dc.js","./scripts/legacy-utility-02-7d75f7d71b.js","./scripts/legacy-utility-03-a61b243ebb.js","./scripts/legacy-utility-04-6b662a9c46.js","./scripts/legacy-utility-05-d2113ec7ad.js","./scripts/nexus-ux.js","./styles/legacy-index.css","./styles/legacy-preview.css","./styles/nexus-design-system.css","./styles/nexus-civic.css","./styles/nexus-motion.css"];
const allow=new Set(ASSETS.map(path=>new URL(path,self.registration.scope).pathname));
self.addEventListener('install', event => {
  event.waitUntil((async()=>{
    const c=await caches.open(CACHE);
    await Promise.allSettled(ASSETS.map(p=>c.add(new Request(p,{cache:'reload'}))));
    await self.skipWaiting();
  })());
});
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  const names=await caches.keys();
  await Promise.all(names.filter(k=>k.startsWith('nexus-shell-')&&k!==CACHE).map(k=>caches.delete(k)));
  await self.clients.claim();
})()));
self.addEventListener('message',event=>{if(event.data&&event.data.type==='SKIP_WAITING')self.skipWaiting()});
self.addEventListener('fetch',event=>{
 const req=event.request;
 if(req.method!=='GET')return;
 const url=new URL(req.url);
 if(url.origin!==self.location.origin||!allow.has(url.pathname)||url.search)return;
 if(req.mode==='navigate'){
   event.respondWith(fetch(req).then(res=>{if(res.ok){const copy=res.clone();caches.open(CACHE).then(c=>c.put(req,copy)).catch(()=>{})}return res}).catch(()=>caches.match(req)));
   return;
 }
 event.respondWith(caches.match(req).then(hit=>hit||fetch(req).then(res=>{
   if(res.ok){const copy=res.clone();caches.open(CACHE).then(c=>c.put(req,copy)).catch(()=>{})}
   return res;
 })));
});
