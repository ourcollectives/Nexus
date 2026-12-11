/* Nexus public marketing site to PWA routing. Never transfers credentials. */
(()=>{'use strict';
 const base=String(window.NEXUS_PWA_BASE_URL||'').trim();
 if(!base)return;
 try{
  const url=new URL(base,location.href);
  if(!((url.protocol==='https:')||(url.protocol==='http:'&&['localhost','127.0.0.1'].includes(url.hostname))) || url.username || url.password || url.hash || url.search)return;
  const root=url.href.endsWith('/')?url.href:url.href+'/';
  document.querySelectorAll('[data-nexus-app=preview]').forEach(a=>a.href=new URL('preview.html',root).href);
  document.querySelectorAll('[data-nexus-app=install]').forEach(a=>a.href=new URL('install.html',root).href);
  document.querySelectorAll('[data-nexus-login]').forEach(a=>{if(!window.NEXUS_LOGIN_BRIDGE?.configured)a.href=new URL('index.html',root).href});
 }catch(e){console.warn('Nexus PWA routing config is invalid. Keeping local links.')}
})();
