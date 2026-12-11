(() => {
  'use strict';
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  // Animate only when JavaScript is available; content remains readable without it.
  document.documentElement.classList.add('nx-motion-ready');
  const menu = $('#mobileMenu'), trigger = $('#menuButton');
  function closeMenu(restoreFocus=false){
    menu.classList.remove('open'); menu.inert = true;
    trigger.setAttribute('aria-expanded','false'); trigger.setAttribute('aria-label','Open navigation');
    if(restoreFocus)trigger.focus();
  }
  trigger.addEventListener('click', () => {
    const open = trigger.getAttribute('aria-expanded') !== 'true';
    trigger.setAttribute('aria-expanded', String(open));trigger.setAttribute('aria-label',open?'Close navigation':'Open navigation');
    menu.classList.toggle('open',open); menu.inert=!open;
    if(open) menu.querySelector('a')?.focus({preventScroll:true});
  });
  $$('.mobile-menu a,.mobile-menu button').forEach(a => a.addEventListener('click',()=>closeMenu()));
  document.addEventListener('click',e=>{if(!e.target.closest('.site-header'))closeMenu()});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.classList.contains('open')){e.preventDefault();closeMenu(true)}});

  // The Nexus mark responds to scrolling; no rotating or morphing of official geometry.
  let raf=0;
  function applyScroll(){raf=0;const rect=$('#top').getBoundingClientRect();const vh=Math.max(1,window.innerHeight);const p=Math.max(0,Math.min(1,(-rect.top)/(vh*.85)));const mark=$('#heroX');
    if(!mark)return;
    mark.style.setProperty('--mark-scale',reduced.matches?'1':(1-.13*p).toFixed(3));
  }
  window.addEventListener('scroll',()=>{if(!raf)raf=requestAnimationFrame(applyScroll)},{passive:true});
  window.addEventListener('resize',applyScroll,{passive:true});reduced.addEventListener?.('change',applyScroll);applyScroll();

  const details={
    job:{eyebrow:'01 / PEOPLE',title:'Job Collectives',description:'The people and operations division, connecting capable talent, clients and teams with the work they need to deliver.',features:['Recruitment','Team operations','Client delivery','Talent growth']},
    code:{eyebrow:'02 / TECHNOLOGY',title:'Code Collectives',description:'The technology division building digital products, practical systems and tools that make work simpler.',features:['Product development','Web and app systems','Automation','Connected tools']},
    creative:{eyebrow:'03 / EXPRESSION',title:'Creative Collectives',description:'The creative division designing brands, content and experiences that communicate with purpose.',features:['Brand design','Creative production','Content and campaigns','Digital experience']},
    civic:{eyebrow:'04 / COMMUNITY',title:'Civic Collectives',description:'Technology for the common good. Civic Collectives develops community-focused programs and practical tools that support public service.',features:['Community initiatives','Civic technology','Local partnerships','Public impact']},
    orbit:{eyebrow:'SHARED INTELLIGENCE',title:'Orbit by The Collectives',description:'Orbit is the shared AI capability, supporting the four divisions with context, assistance and human-reviewed processes. It is not another business division.',features:['Assisted workflows','Shared context','Automation','Human oversight']}
  };
  const sectorDialog=$('#sectorDialog'),loginDialog=$('#loginDialog');let previousFocus;
  function openDialog(d,activator){previousFocus=activator||document.activeElement;if(!d.open)d.showModal()}
  $$('[data-open-sector]').forEach(btn=>btn.addEventListener('click',()=>{const d=details[btn.dataset.openSector];if(!d)return;
    $('#dialogEyebrow').textContent=d.eyebrow;$('#dialogTitle').textContent=d.title;$('#dialogDescription').textContent=d.description;
    $('#dialogTags').replaceChildren(...d.features.map(x=>{const el=document.createElement('span');el.textContent=x;return el}));openDialog(sectorDialog,btn)
  }));
  $$('[data-open-login]').forEach(btn=>btn.addEventListener('click',()=>openDialog(loginDialog,btn)));
  $$('[data-close-dialog]').forEach(btn=>btn.addEventListener('click',()=>btn.closest('dialog')?.close()));
  [sectorDialog,loginDialog].forEach(d=>{d.addEventListener('click',e=>{if(e.target===d)d.close()});d.addEventListener('close',()=>previousFocus?.focus?.())});

  if('IntersectionObserver'in window){const io=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in-view');io.unobserve(e.target)}}),{rootMargin:'0px 0px -20px 0px',threshold:.05});$$('[data-reveal]').forEach(e=>io.observe(e))}else $$('[data-reveal]').forEach(e=>e.classList.add('in-view'));
  $('#year').textContent=new Date().getFullYear();
})();
