/* Nexus / Directional Workspace Experience. One local demo state, no network writes. */
(() => {
  'use strict';
  const $ = s => document.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const entries = {
    job: {
      index:'01 / JOB COLLECTIVES', label:'Job Collectives', heading:'People and delivery.',
      summary:'Manage team work, client requests and the handoffs that move projects forward.', breadcrumb:'JOB / DELIVERY',
      tasks:[['Review project requests','Client onboarding refresh','In progress'],['Prepare weekly client update','Team delivery','To do'],['Confirm project handoff','Account operations','Done']],
      approval:['Weekly delivery report','Submitted by the operations team for sign-off.'],
      sender:'Operations',message:'Could you review the next handoff by Friday?'
    },
    code: {
      index:'02 / CODE COLLECTIVES', label:'Code Collectives', heading:'Tools that keep working.',
      summary:'Plan releases, review builds and keep development work visible across teams.', breadcrumb:'CODE / PRODUCT',
      tasks:[['Review MELO Studio release','Product development','In review'],['Fix export flow','Quality assurance','To do'],['Publish build notes','Engineering','Done']],
      approval:['Product release checklist','Submitted by the engineering team for review.'],
      sender:'Code Team',message:'The latest build is ready for your review.'
    },
    creative: {
      index:'03 / CREATIVE COLLECTIVES', label:'Creative Collectives', heading:'Good work, made visible.',
      summary:'Bring campaigns, design reviews and creative delivery into one clear workflow.', breadcrumb:'CREATIVE / STUDIO',
      tasks:[['Review launch campaign','Creative Studio','In review'],['Export approved designs','Design production','To do'],['Confirm final copy','Brand operations','Done']],
      approval:['Brand campaign artwork','Submitted by the design team for approval.'],
      sender:'Creative Team',message:'The campaign revisions are uploaded for approval.'
    },
    civic: {
      index:'04 / CIVIC COLLECTIVES', label:'Civic Collectives', heading:'Work that serves people.',
      summary:'Coordinate programs, service requests and community-focused projects with clarity.', breadcrumb:'CIVIC / COMMUNITY',
      tasks:[['Review barangay service requests','Community operations','In progress'],['Plan outreach schedule','Program coordination','To do'],['Share accomplishment report','Community reporting','Done']],
      approval:['Community program plan','Submitted by the civic program team for review.'],
      sender:'Civic Team',message:'We have new requests to include in the weekly report.'
    }
  };
  const state = {
    division:'job', view:'tasks', approvals:{job:false,code:false,creative:false,civic:false}, seconds:0, running:false, break:false,
    messages:{job:[],code:[],creative:[],civic:[]},
    tasks:Object.fromEntries(Object.entries(entries).map(([key,d])=>[key,d.tasks.map((t,i)=>({name:t[0],context:t[1],original:t[2],done:t[2]==='Done',id:i}))]))
  };
  const stage=$('#atlasStage'),frame=$('#demoFrame');
  if(!stage||!frame) return;
  let motionSerial=0;
  function motionDisabled(){const at=window.Atmosphere?.getEffective?.();return reduced.matches || document.documentElement.dataset.atStatic==='true'||at?.reduce||at?.motion===0||at?.performance==='eco';}
  function transition(update,kind='page'){
    const html=document.documentElement,serial=++motionSerial;
    if(motionDisabled()){update();return;}
    html.dataset.nxWebsiteTransition=kind;
    if(typeof document.startViewTransition==='function'){
      try{const t=document.startViewTransition(update);t.finished.catch(()=>{}).finally(()=>{if(serial===motionSerial)html.removeAttribute('data-nx-website-transition')});return;}catch(e){/* plain fallback */}
    }
    update();
    const nodes=kind==='collective'?[$('#atlasSelection'),frame]:[$('[data-demo-pane]:not([hidden])')];
    nodes.filter(Boolean).forEach(el=>{el.classList.remove('nx-web-fallback');void el.offsetWidth;el.classList.add('nx-web-fallback');el.addEventListener('animationend',()=>el.classList.remove('nx-web-fallback'),{once:true})});
    html.removeAttribute('data-nx-website-transition');
  }

  function setDivision(key,{scroll=false,focus=false}={}) {
    const d=entries[key];if(!d)return;
    const changed=state.division!==key;
    const apply=()=>{
    state.division=key;
    stage.dataset.activeSector=key;
    $('#atlasSelection').dataset.active=key;
    $('#atlasSelectionIndex').textContent=d.index;
    $('#atlasSelectionHeading').textContent=d.heading;
    $('#atlasSelectionCopy').textContent=d.summary;
    $('#atlasSelectionLink').firstChild.textContent='Preview '+d.label+' ';
    frame.dataset.division=key;
    $('#demoDivisionLabel').textContent=d.label;
    $('#demoBreadcrumb').textContent=d.breadcrumb;
    $$('[data-select-sector]').forEach(n=>n.setAttribute('aria-pressed',String(n.dataset.selectSector===key)));
    $$('[data-demo-division]').forEach(n=>n.setAttribute('aria-pressed',String(n.dataset.demoDivision===key)));
    renderTasks();renderApproval();renderThread();renderOrbit(false);
    };
    if(changed)transition(apply,'collective');else apply();
    if(scroll)$('#demo').scrollIntoView({behavior:reduced.matches?'instant':'smooth',block:'start'});
    if(focus)$('#demo [data-demo-division="'+key+'"]').focus({preventScroll:true});
  }
  $$('[data-select-sector]').forEach(el=>{
    el.addEventListener('click',()=>setDivision(el.dataset.selectSector));
    el.addEventListener('pointerenter',()=>{if(!reduced.matches)stage.dataset.hoverSector=el.dataset.selectSector});
    el.addEventListener('pointerleave',()=>delete stage.dataset.hoverSector);
    el.addEventListener('focus',()=>stage.dataset.hoverSector=el.dataset.selectSector);
    el.addEventListener('blur',()=>delete stage.dataset.hoverSector);
  });
  $$('[data-demo-jump]').forEach(el=>el.addEventListener('click',()=>{setDivision(el.dataset.demoJump);setView('tasks')}));
  $('#atlasSelectionLink').addEventListener('click',()=>setView('tasks'));
  $$('[data-demo-division]').forEach(el=>el.addEventListener('click',()=>setDivision(el.dataset.demoDivision)));

  function setView(key){
    const apply=()=>{
      state.view=key;
      $$('[data-demo-view]').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.demoView===key)));
      $$('[data-demo-pane]').forEach(p=>{p.hidden=p.dataset.demoPane!==key});
    };
    if(key!==state.view)transition(apply,'page');else apply();
  }
  $$('[data-demo-view]').forEach(el=>el.addEventListener('click',()=>setView(el.dataset.demoView)));
  function el(tag,className,txt){const node=document.createElement(tag);if(className)node.className=className;if(txt!==undefined)node.textContent=txt;return node}
  function renderTasks(){
    const items=state.tasks[state.division],wrap=$('#demoTaskList');wrap.replaceChildren();
    items.forEach((task)=>{
      const row=el('div','demo-task-row'+(task.done?' is-done':''));
      const check=el('button','demo-task-check',task.done?'✓':'');
      check.type='button';check.setAttribute('aria-pressed',String(task.done));check.setAttribute('aria-label',(task.done?'Mark incomplete: ':'Mark complete: ')+task.name);
      check.addEventListener('click',()=>{task.done=!task.done;renderTasks();});
      const info=el('div','demo-task-details');info.append(el('strong','',task.name),el('small','',task.context));
      const status=el('span','demo-task-status',task.done?'Done':task.original==='Done'?'To do':task.original);
      row.append(check,info,status);wrap.append(row);
    });
    $('#demoOpenCount').textContent=String(items.filter(t=>!t.done).length).padStart(2,'0');
  }
  function renderApproval(){
    const d=entries[state.division];
    const title=$('.demo-approval strong'),detail=$('.demo-approval p');
    title.textContent=d.approval[0];detail.textContent=d.approval[1];
    const status=$('#demoApprovalStatus');status.textContent=state.approvals[state.division]?'Approved':'Pending';status.classList.toggle('approved',state.approvals[state.division]);
    $('#demoApprove').disabled=state.approvals[state.division];
    $('#demoApprove').textContent=state.approvals[state.division]?'Approved in preview':'Approve sample';
  }
  $('#demoApprove').addEventListener('click',()=>{state.approvals[state.division]=true;renderApproval()});
  $('#demoUndoApproval').addEventListener('click',()=>{state.approvals[state.division]=false;renderApproval()});
  function renderThread(){
    const d=entries[state.division],thread=$('#demoThread');thread.replaceChildren();
    const first=el('div','demo-message');first.append(el('strong','',d.sender),el('p','',d.message),el('small','','Example conversation · 9:42 AM'));thread.append(first);
    state.messages[state.division].forEach(text=>{const m=el('div','demo-message demo-message-own');m.append(el('strong','','You'),el('p','',text),el('small','','Local preview · just now'));thread.append(m)});
  }
  $('#demoChatForm').addEventListener('submit',ev=>{ev.preventDefault();let inp=$('#demoChatInput'),text=inp.value.trim();if(!text)return;state.messages[state.division].push(text);inp.value='';renderThread();$('#demoChatInput').focus();});
  function renderOrbit(activated){
    const pending=state.tasks[state.division].filter(t=>!t.done), d=entries[state.division];
    if(!activated){$('#demoOrbitTitle').textContent='A sample brief';$('#demoOrbitResponse').textContent='Choose a prompt below to see how an assistant could summarize '+d.label+' work.';return}
  }
  $$('[data-demo-prompt]').forEach(el=>el.addEventListener('click',()=>{
    const pending=state.tasks[state.division].filter(t=>!t.done),d=entries[state.division];
    if(el.dataset.demoPrompt==='open'){
      $('#demoOrbitTitle').textContent='Items needing attention';
      $('#demoOrbitResponse').textContent=pending.length?`There are ${pending.length} open items in ${d.label}: ${pending.map(t=>t.name).join('; ')}. Check the task owner and due date before acting.`:`The sample ${d.label} task list is clear. Nothing is currently marked open.`;
    }else{
      $('#demoOrbitTitle').textContent='Sample handoff brief';
      $('#demoOrbitResponse').textContent=`For ${d.label}: confirm the next owner, review the latest task status, and document the approval decision. This is a scripted example, not a generated or sent message.`;
    }
  }));
  // A deliberately local focus timer, never submitted as a timesheet.
  function formatDuration(n){const s=n%60,m=Math.floor(n/60)%60,h=Math.floor(n/3600);return [h,m,s].map(x=>String(x).padStart(2,'0')).join(':')}
  function renderTimer(){
    $('#demoTimer').textContent=formatDuration(state.seconds);
    $('#demoStartShift').textContent=state.running?'End sample shift':'Start sample shift';
    $('#demoBreakShift').disabled=!state.running;
    $('#demoBreakShift').textContent=state.break?'Resume work':'Take a break';
    $('#demoShiftStatus').textContent=!state.running?'Not running':state.break?'On a break':'Counting focus time';
  }
  $('#demoStartShift').addEventListener('click',()=>{state.running=!state.running;if(!state.running)state.break=false;renderTimer()});
  $('#demoBreakShift').addEventListener('click',()=>{if(!state.running)return;state.break=!state.break;renderTimer()});
  $('#demoResetShift').addEventListener('click',()=>{state.running=false;state.seconds=0;state.break=false;renderTimer()});
  setInterval(()=>{if(state.running&&!state.break){state.seconds++;renderTimer()}},1000);

  // A single quiet transformation: the Nexus X becomes the application icon.
  const section=$('#experience'),visual=$('#journeyVisual'),mark=$('#journeyGhost'),target=$('#journeyMarkTarget'),app=$('#journeyApplication');
  function clamp(v,min=0,max=1){return Math.max(min,Math.min(max,v))}
  let raf=0;
  function journeyScroll(){raf=0;if(!section||!mark||!visual||!target)return;
    const rect=section.getBoundingClientRect();const travel=Math.max(1,rect.height-innerHeight);
    const progress=reduced.matches?1:clamp(-rect.top/travel);
    const a=visual.getBoundingClientRect(),b=target.getBoundingClientRect();
    const dx=b.left+b.width/2-(a.left+a.width/2),dy=b.top+b.height/2-(a.top+a.height/2);
    const eased=progress*progress*(3-2*progress),shrink=1-eased*.84;
    mark.style.transform=`translate(calc(-50% + ${dx*eased}px),calc(-50% + ${dy*eased}px)) scale(${shrink})`;
    mark.style.opacity=String(progress>.975?clamp(1-(progress-.975)/.025):1);
    app.style.opacity=String(clamp((progress-.57)/.38));
    app.style.transform=`translateY(${Math.round((1-eased)*15)}px)`;
    section.style.setProperty('--journey-progress',String(progress));
    section.style.setProperty('--journey-icon-opacity',String(clamp((progress-.92)/.08)));
  }
  function requestJourney(){if(!raf)raf=requestAnimationFrame(journeyScroll)}
  addEventListener('scroll',requestJourney,{passive:true});addEventListener('resize',requestJourney,{passive:true});
  reduced.addEventListener?.('change',requestJourney);requestJourney();
  setDivision('job');setView('tasks');renderTimer();
})();
