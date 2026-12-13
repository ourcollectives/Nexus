/* Nexus UX behavioral layer v2.0. Non-invasive: existing route, permission,
   persistence and form handlers remain authoritative. */
(() => {
  'use strict';
  const app = document.getElementById('app');
  if (!app) return;
  const mobile = () => matchMedia('(max-width: 850px)').matches;
  let currentRoute = '';
  let currentDialog = null;
  let dialogReturnFocus = null;
  let navigationRequested = false;
  let observerScheduled = false;
  let toastTimer = 0;
  const announcer = document.createElement('div');
  announcer.id = 'nx-route-announcer';
  announcer.className = 'nx-visually-hidden';
  announcer.setAttribute('role','status');
  announcer.setAttribute('aria-live','polite');
  announcer.setAttribute('aria-atomic','true');
  document.body.appendChild(announcer);

  // Preserve keyboard access for route links originally rendered without href.
  document.addEventListener('keydown', event => {
    const link = event.target.closest?.('a[data-go]:not([href])');
    if (link && (event.key === 'Enter' || event.key === ' ')) {
      event.preventDefault();link.click();
    }
  }, true);
  document.addEventListener('click', event => {
    navigationRequested = Boolean(event.target.closest?.('[data-go],.nx-dock-tab,.sidebar .nav-btn'));
    if (event.target.closest?.('.modal-backdrop,[role="dialog"]')) {
      if (!currentDialog) dialogReturnFocus = document.activeElement;
    }
  }, true);

  function afterRender() {
    const content = app.querySelector('#cc-content');
    const route = content?.getAttribute('data-route') || '';
    // Role-scoped navigation discovery: filter only the pages this account can see.
    const sideNav = app.querySelector('.side-nav');
    if (sideNav && !sideNav.querySelector('#nx-nav-find')?.dataset.nxBound) {
      const filter = sideNav.querySelector('.nx-nav-filter') || document.createElement('div');
      filter.className='nx-nav-filter';
      if(!filter.querySelector('input'))filter.innerHTML='<label for="nx-nav-find">Find a page</label><input id="nx-nav-find" type="search" autocomplete="off" placeholder="Search pages…" aria-label="Find a workspace page"><span class="nx-nav-empty" hidden>No matching page</span>';
      if(!filter.isConnected)sideNav.prepend(filter);
      const input=filter.querySelector('input');input.dataset.nxBound='true';
      input.addEventListener('input',()=>{
        const q=input.value.trim().toLocaleLowerCase();
        let shown=0;
        sideNav.querySelectorAll('.nav-btn').forEach(btn=>{
          const matches=btn.textContent.toLocaleLowerCase().includes(q);
          btn.hidden=!matches;
          if(matches)shown++;
        });
        sideNav.querySelectorAll('.cc85-nav-group').forEach(group=>{
          const any=[...group.querySelectorAll('.nav-btn')].some(btn=>!btn.hidden);
          group.hidden=!!q&&!any;
          if(q&&any&&group.tagName==='DETAILS')group.open=true;
        });
        filter.querySelector('.nx-nav-empty').hidden=shown!==0;
      });
    }
    app.querySelectorAll('a[data-go]:not([href])').forEach(link => {
      link.setAttribute('role','button');link.setAttribute('tabindex','0');
    });
    app.querySelectorAll('button:not([aria-label]):not([title])').forEach(button => {
      if (!button.textContent.trim()) {
        const text = button.querySelector('svg title')?.textContent || button.dataset.action || 'Action';
        button.setAttribute('aria-label',text.replace(/[-_]/g,' '));
      }
    });
    const mainHeading=content?.querySelector('.hero h1');
    if (mainHeading && !mainHeading.id) mainHeading.id = 'nx-page-title';
    if (content && mainHeading) content.setAttribute('aria-labelledby',mainHeading.id);
    if (route && route !== currentRoute) {
      currentRoute=route;
      announcer.textContent = `${route} page`;
      if (navigationRequested && mainHeading) {
        mainHeading.setAttribute('tabindex','-1');
        mainHeading.focus({preventScroll:true});
      }
      navigationRequested=false;
    }

    const sidebar = app.querySelector('#cc-mobile-navigation');
    const sidebarOpen=Boolean(sidebar?.classList.contains('open') && mobile());
    if (sidebar) {
      sidebar.setAttribute('aria-modal',sidebarOpen?'true':'false');
      if (sidebarOpen) sidebar.setAttribute('role','dialog');
      else sidebar.removeAttribute('role');
    }
    // Content cannot be keyboard-reached through an open modal navigation drawer.
    if (content) content.inert=sidebarOpen;
    const bottom=app.querySelector('.mobile-bottom');
    if (bottom) bottom.inert=sidebarOpen;

    const dialog = app.querySelector('.modal-backdrop [role="dialog"], .cc84-drawer[role="dialog"]');
    if (dialog !== currentDialog) {
      if (dialog) {
        if (!currentDialog) dialogReturnFocus=document.activeElement;
        dialog.setAttribute('tabindex','-1');
        requestAnimationFrame(()=>{if(dialog.isConnected)dialog.focus({preventScroll:true});});
      } else if (currentDialog && dialogReturnFocus?.isConnected) {
        dialogReturnFocus.focus({preventScroll:true});
        dialogReturnFocus=null;
      }
      currentDialog=dialog;
    }
    document.body.classList.toggle('nx-has-overlay',Boolean(dialog || sidebarOpen));
  }
  const observer = new MutationObserver(() => {
    if(observerScheduled) return;
    observerScheduled=true;
    requestAnimationFrame(()=>{observerScheduled=false;afterRender();});
  });
  observer.observe(app,{childList:true,subtree:true});
  afterRender();
})();
