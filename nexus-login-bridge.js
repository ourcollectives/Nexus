/* NEXUS_AUTH_BRIDGE_V1: public website links to a single Nexus login; never transfers credentials/tokens. */
(()=>{'use strict';
  const source = (document.documentElement.dataset.nexusSource||'nexus');
  const allowed = new Set(['job','code','creative','nexus','collectives']);
  const src = allowed.has(source)?source:'nexus';
  function url(){
    const raw = String(window.NEXUS_LOGIN_URL||'').trim();
    if(!raw) return null;
    try {
      const u=new URL(raw);
      if(u.protocol!=='https:' && !(u.protocol==='http:'&&['localhost','127.0.0.1'].includes(u.hostname)))return null;
      if(u.username||u.password||u.hash)return null;
      // Only user-facing source id is transmitted. NO access tokens or user-provided return_to.
      u.searchParams.set('from',src);
      return u.href;
    } catch { return null; }
  }
  const target=url();
  document.querySelectorAll('[data-nexus-login]').forEach(a=>{
    if(!target)return; a.href=target;a.removeAttribute('hidden');
  });
  // Preserve the existing marketing-site dialog unless central login is configured.
  if(target)document.querySelectorAll('[data-open-login]').forEach(b=>{b.addEventListener('click',e=>{e.preventDefault();e.stopImmediatePropagation();location.assign(target)},true)});
  // Legacy login page can hand off to Nexus once production cutover is approved.
  if(document.documentElement.dataset.nexusLegacyLogin==='true' && target){location.replace(target)}
  window.NEXUS_LOGIN_BRIDGE={configured:Boolean(target),source:src};
})();
