import {ServerTimerClient,serverTimerView,serverWorkSeconds,serverBreakSeconds} from './server-timer.js';

/* Collective Connect — internal Management preview + secure fixed-role Supabase adapter.
   The standalone preview uses fictional local records; it does not grant real role switching.
   Real security enforcement must be provided by the database schema and verified before deployment. */
import {replyWorkspace,replyMatches,clarificationReply,replyId,privateStagingEnabled,createSessionBoundary} from './inquiry-replies.js';
const CONFIG=window.COLLECTIVE_CONFIG||{};
const nxServerTimeEnabled=CONFIG.serverTimeTracking===true;
const nxPrivateStaging=privateStagingEnabled(window.NEXUS_PRIVATE_STAGING,location.hostname);
const KEY='collective-connect-v8:local-review-records';
const ICONS={
  grid:'<rect x="3" y="3" width="7" height="7" rx="1.6"/><rect x="14" y="3" width="7" height="7" rx="1.6"/><rect x="3" y="14" width="7" height="7" rx="1.6"/><rect x="14" y="14" width="7" height="7" rx="1.6"/>',
  list:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M8 9h9M8 14h9"/>',
  folder:'<path d="M3 7a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  users:'<circle cx="9" cy="8" r="3"/><path d="M3 20v-2a6 6 0 0 1 12 0v2M16 5a3 3 0 0 1 0 6M17 14a5 5 0 0 1 4 5v1"/>',
  briefcase:'<rect x="3" y="7" width="18" height="14" rx="2"/><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M3 12h18"/>',
  message:'<path d="M4 5h16v12H8l-4 4V5Z"/><path d="M8 10h8M8 13h5"/>',
  file:'<path d="M5 3h9l5 5v13H5Z"/><path d="M14 3v6h5M8 14h8M8 18h5"/>',
  chart:'<path d="M3 3v18h18M7 15l4-4 3 2 6-7"/>',
  card:'<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20M6 15h4"/>',
  bolt:'<path d="m13 2-9 11h7l-1 9 10-12h-7l0-8Z"/>',
  shield:'<path d="M12 2 3 6v6c0 5 4 8 9 10 5-2 9-5 9-10V6Z"/><path d="m9 12 2 2 4-4"/>',
  setting:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9 7 7M17 17l2.1 2.1M19.1 4.9 17 7M7 17l-2.1 2.1"/>',
  search:'<circle cx="11" cy="11" r="7"/><path d="m16 16 5 5"/>',
  bell:'<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/>',
  minus:'<path d="M5 12h14"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  arrow:'<path d="M4 12h16m-7-7 7 7-7 7"/>',
  chevron:'<path d="m9 18 6-6-6-6"/>',
  menu:'<path d="M3 6h18M3 12h18M3 18h18"/>',
  close:'<path d="M5 5l14 14M19 5 5 19"/>',
  check:'<path d="m4 12 5 5L20 6"/>',
  alert:'<circle cx="12" cy="12" r="10"/><path d="M12 7v6M12 17v.1"/>',
  calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4M17 3v4M3 10h18"/>',
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l2 2m10 10 2 2M19 5l-2 2M7 17l-2 2"/>',
  moon:'<path d="M20 14a8 8 0 0 1-10-10 8 8 0 1 0 10 10Z"/>',
  download:'<path d="M12 3v12m-4-4 4 4 4-4M4 17v4h16v-4"/>',
  upload:'<path d="M12 17V5m-4 4 4-4 4 4M4 17v4h16v-4"/>',
  refresh:'<path d="M20 11a8 8 0 1 0-2.5 6M20 5v6h-6"/>',
  filter:'<path d="M4 6h16M7 12h10M10 18h4"/>',
  target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  dollar:'<circle cx="12" cy="12" r="9"/><path d="M15 8H10a2 2 0 0 0 0 4h4a2 2 0 0 1 0 4H9M12 5v14"/>',
  activity:'<path d="M2 12h5l3-8 4 16 3-8h5"/>',
  logout:'<path d="M9 3H4v18h5M13 7l5 5-5 5M7 12h11"/>',
  smartphone:'<rect x="6" y="2" width="12" height="20" rx="2"/><path d="M11 18h2"/>',
  inbox:'<path d="M4 4h16l2 10v7H2v-7Z"/><path d="M2 14h6l2 3h4l2-3h6"/>',
  lock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
  coffee:'<path d="M4 8h13v8a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5V8ZM17 10h2a3 3 0 0 1 0 6h-2M7 3v2M12 3v2"/>',
  pause:'<rect x="5" y="4" width="5" height="16" rx="1"/><rect x="14" y="4" width="5" height="16" rx="1"/>',
  play:'<path d="M8 5v14l11-7Z"/>',
  orbit:'<ellipse cx="12" cy="12" rx="10" ry="4.8" transform="rotate(-35 12 12)"/><ellipse cx="12" cy="12" rx="10" ry="4.8" transform="rotate(35 12 12)"/><circle cx="12" cy="12" r="2.3" fill="currentColor" stroke="none"/>',
  sparkle:'<path d="m12 3 2.6 6.4L21 12l-6.4 2.6L12 21l-2.6-6.4L3 12l6.4-2.6Z"/>',
  utensils:'<path d="M4 3v8c0 2 2 3 4 3s4-1 4-3V3M8 3v18M18 3v18M18 3c-4 1-4 9 0 9"/>'
};
const ic=(k)=>`<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[k]||ICONS.grid}</svg>`;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>globalThis.crypto?.randomUUID?.()||'cc-'+Math.random().toString(36).slice(2)+Date.now().toString(36);
const fmtDate=v=>v?new Date(v+'T12:00:00').toLocaleDateString('en-PH',{month:'short',day:'numeric',year:'numeric'}):'—';
const money=n=>'₱'+Math.round(Number(n)||0).toLocaleString('en-PH');
const today=()=>new Date().toLocaleDateString('en-CA');
const clockfmt=s=>`${String(Math.floor(s/3600)).padStart(2,'0')}:${String(Math.floor(s%3600/60)).padStart(2,'0')}:${String(Math.floor(s%60)).padStart(2,'0')}`;
const nav=[['Overview','grid','MY WORK'],['Civic Overview','shield','CIVIC COLLECTIVES'],['Citizen Reports','file','CIVIC COLLECTIVES'],['Service Desk','briefcase','CIVIC COLLECTIVES'],['Emergency Command','alert','CIVIC COLLECTIVES'],['Civic Programs','calendar','CIVIC COLLECTIVES'],['Weekly Accomplishments','chart','CIVIC COLLECTIVES'],['Civic Platforms','folder','CIVIC COLLECTIVES'],['My Work','list','MY WORK'],['My Shift','clock','MY WORK'],['Projects','folder','DELIVERY'],['Time & Attendance','clock','DELIVERY'],['People & HR','users','OPERATIONS'],['People Records','users','PEOPLE & DEVELOPMENT'],['Employee Lifecycle','check','PEOPLE & DEVELOPMENT'],['Performance & Goals','target','PEOPLE & DEVELOPMENT'],['Learning & Development','file','PEOPLE & DEVELOPMENT'],['Scheduling & Leave','calendar','OPERATIONS'],['Talent Matching','target','OPERATIONS'],['Staffing & Capacity','users','OPERATIONS'],['Connected Operations','folder','DELIVERY'],['Job Postings','briefcase','OPERATIONS'],['Clients','briefcase','OPERATIONS'],['Client Success','shield','OPERATIONS'],['Inbox','message','OPERATIONS'],['Files & Approvals','file','OPERATIONS'],['Approval Center','check','OPERATIONS'],['Reports','chart','INSIGHTS'],['Billing','card','INSIGHTS'],['Profitability','chart','INSIGHTS'],['Payroll Preparation','card','INSIGHTS'],['Executive Analytics','chart','INSIGHTS'],['Automations','bolt','SYSTEM'],['Knowledge Hub','file','SYSTEM'],['Collective Assistant','bolt','SYSTEM'],['Security & Settings','shield','SYSTEM'],['Integration Health','shield','SYSTEM'],['Website Integrations','bolt','SYSTEM'],['Organization Access','users','SYSTEM']];
const access={
 management:[...nav.map(n=>n[0]),'Access & People','Dashboard Inspector','VA Oversight','Organization Access'],
 hr:['Overview','My Work','My Shift','Time & Attendance','People & HR','People Records','Employee Lifecycle','Performance & Goals','Learning & Development','Scheduling & Leave','Talent Matching','Staffing & Capacity','Connected Operations','Job Postings','Inbox','Files & Approvals','Approval Center','Knowledge Hub','VA Oversight','Security & Settings','Organization Access'],
 partner:['Overview','My Work','My Shift','Time & Attendance','Scheduling & Leave','Inbox','Performance & Goals','Learning & Development','Knowledge Hub','Security & Settings','Organization Access'],
 client:['Overview','Projects','Client Success','Connected Operations','Inbox','Files & Approvals','Security & Settings']
};
const roleLabels={management:'Management',hr:'Human Resources',partner:'Partner / VA',client:'Client'};
const workspaceForCollective={job:'Job Collective',code:'Code Collective',creative:'Creative Collective',civic:'Civic Collective',all:'All Collectives'};
const isUUID=v=>/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String(v||''));
let directory=[];
let selectedInspector=null;
let selectedVA=null;
let selectedClient=null;
const workspaces=['All Collectives','Job Collective','Code Collective','Creative Collective','Civic Collective'];
const seed=()=>({
  civicReports:[
    {id:'cvr1',title:'Drainage maintenance request',category:'Infrastructure',urgency:'High',barangay:'Pilot Barangay A',status:'Received',verification:'Not verified',summary:'Fictional drainage concern for demonstration.',date:today(),workspace:'Civic Collective'},
    {id:'cvr2',title:'Roadside waste collection concern',category:'Sanitation',urgency:'Normal',barangay:'Pilot Barangay B',status:'In review',verification:'Not verified',summary:'Sample public cleanliness report.',date:today(),workspace:'Civic Collective'}],
  civicServices:[
    {id:'cvs1',title:'Community assistance request',type:'Community assistance',priority:'Normal',barangay:'Pilot Barangay A',status:'Pending',date:today(),workspace:'Civic Collective'},
    {id:'cvs2',title:'Sample barangay certification',type:'Certificate request',priority:'Normal',barangay:'Pilot Barangay B',status:'In review',date:today(),workspace:'Civic Collective'}],
  civicIncidents:[],
  civicPrograms:[{id:'cvp1',title:'Community coastal clean-up',type:'Environment',barangay:'Pilot Barangay A',date:today(),summary:'Fictional sample initiative.',status:'Draft',workspace:'Civic Collective'}],
  civicWeeklies:[],
  projects:[
    {id:'p1',name:'Client onboarding refresh',client:'Brightside Co.',clientId:'c1',workspace:'Job Collective',owner:'Alex Rivera',status:'On track',progress:72,due:'2026-11-05'},
    {id:'p2',name:'MELO Studio release',client:'Internal',clientId:'',workspace:'Code Collective',owner:'Sam Torres',status:'In review',progress:63,due:'2026-11-18'},
    {id:'p3',name:'Creative launch campaign',client:'Northline Studio',clientId:'c2',workspace:'Creative Collective',owner:'Mika Santos',status:'At risk',progress:38,due:'2026-10-31'},
    {id:'p4',name:'Talent placement pipeline',client:'Brightside Co.',clientId:'c1',workspace:'Job Collective',owner:'Alex Rivera',status:'On track',progress:81,due:'2026-11-12'},{id:'p5',name:'BalangayOS pilot operations',client:'Internal',clientId:'',workspace:'Civic Collective',owner:'Civic Team',status:'In review',progress:35,due:'2027-02-15'},{id:'p6',name:'CiudadOS civic service discovery',client:'Internal',clientId:'',workspace:'Civic Collective',owner:'Civic Team',status:'On track',progress:15,due:'2027-03-15'}],
  tasks:[
    {id:'t1',title:'Finalize onboarding checklist',projectId:'p1',assignee:'You',assigneeId:'',workspace:'Job Collective',priority:'High',status:'In progress',due:'2026-10-28'},
    {id:'t2',title:'QA icon export flow',projectId:'p2',assignee:'Sam Torres',assigneeId:'',workspace:'Code Collective',priority:'Medium',status:'In review',due:'2026-10-30'},
    {id:'t3',title:'Review landing-page copy',projectId:'p3',assignee:'You',assigneeId:'',workspace:'Creative Collective',priority:'High',status:'To do',due:'2026-10-29'},
    {id:'t4',title:'Interview shortlist',projectId:'p4',assignee:'Alex Rivera',assigneeId:'',workspace:'Job Collective',priority:'High',status:'Done',due:'2026-10-24'},
    {id:'t5',title:'Prepare weekly client update',projectId:'p1',assignee:'You',assigneeId:'',workspace:'Job Collective',priority:'Medium',status:'To do',due:'2026-10-30'}],
  clients:[
    {id:'c1',name:'Brightside Co.',contact:'Avery Martin',email:'client@example.test',health:'Healthy',monthly:85000,renewal:'2026-12-15',workspace:'Job Collective'},
    {id:'c2',name:'Northline Studio',contact:'Jamie Reyes',email:'hello@example.test',health:'Needs attention',monthly:45000,renewal:'2026-11-30',workspace:'Creative Collective'},
    {id:'c3',name:'Aster Labs',contact:'Taylor Cruz',email:'team@example.test',health:'Healthy',monthly:60000,renewal:'2027-01-20',workspace:'Code Collective'}],
  people:[
    {id:'u1',name:'Alex Rivera',role:'Project Manager',email:'alex@example.test',skills:'project delivery, client management',availableHours:20,timezone:'Asia/Manila',status:'Active',workspace:'Job Collective'},
    {id:'u2',name:'Sam Torres',role:'Developer',email:'sam@example.test',skills:'engineering, QA, React',availableHours:15,timezone:'Asia/Manila',status:'Active',workspace:'Code Collective'},
    {id:'u3',name:'Mika Santos',role:'Designer',email:'mika@example.test',skills:'design, brand campaigns',availableHours:25,timezone:'Asia/Manila',status:'Active',workspace:'Creative Collective'},
    {id:'u4',name:'Jordan Lee',role:'Virtual Assistant',email:'jordan@example.test',skills:'CRM, customer support, inbox',availableHours:40,timezone:'America/Chicago',status:'Onboarding',workspace:'Job Collective'}],
  candidates:[
    {id:'a1',name:'Casey Mendoza',role:'Virtual Assistant',stage:'Screening',email:'casey@example.test',workspace:'Job Collective'},
    {id:'a2',name:'Morgan Cruz',role:'Marketing VA',stage:'Interview',email:'morgan@example.test',workspace:'Job Collective'},
    {id:'a3',name:'Drew Garcia',role:'Executive Assistant',stage:'Offer',email:'drew@example.test',workspace:'Job Collective'}],
  times:[
    {id:'h1',member:'Alex Rivera',projectId:'p1',date:'2026-10-23',hours:7.5,note:'Client onboarding',status:'Approved',workspace:'Job Collective'},
    {id:'h2',member:'You',projectId:'p1',date:'2026-10-24',hours:6,note:'Checklist updates',status:'Submitted',workspace:'Job Collective'},
    {id:'h3',member:'Sam Torres',projectId:'p2',date:'2026-10-24',hours:8,note:'Studio QA',status:'Approved',workspace:'Code Collective'},
    {id:'h4',member:'You',projectId:'p3',date:'2026-10-25',hours:4,note:'Campaign visuals',status:'Draft',workspace:'Creative Collective'}],
  approvals:[
    {id:'ap1',title:'Weekly time · You',type:'Timesheet',ref:'h2',status:'Pending',workspace:'Job Collective',requester:'You',date:'2026-10-24'},
    {id:'ap2',title:'Creative campaign artwork',type:'Deliverable',ref:'p3',status:'Pending',workspace:'Creative Collective',requester:'Mika Santos',date:'2026-10-25'}],
  files:[{id:'f1',name:'Brand guidelines.pdf',type:'Document metadata',owner:'Mika Santos',workspace:'Creative Collective',date:'2026-10-21',status:'Reference only',note:'Sample record — no file bytes stored'}],
  messages:[{id:'m1',threadId:'demo-operations',threadType:'group',groupName:'Operations · Job Collective',participants:['u1','u4'],title:'Weekly delivery review',body:'Please review your assigned tasks and timesheets before the weekly update.',sender:'Operations',workspace:'Job Collective',date:'2026-10-25',unread:true},
    {id:'m2',threadId:'demo-code-team',threadType:'group',groupName:'Code Collective team',participants:['u2'],title:'Product release checklist',body:'Release QA items are ready for team review.',sender:'Code Team',workspace:'Code Collective',date:'2026-10-24',unread:true}],
  invoices:[{id:'in1',clientId:'c1',name:'October services · Brightside Co.',amount:68500,status:'Draft',date:'2026-10-25',workspace:'Job Collective'}],
  automations:[{id:'w1',name:'Timesheet approval reminder',event:'Timesheet submitted',action:'Create an approval notification',active:true,workspace:'Job Collective'},
    {id:'w2',name:'Completion confirmation',event:'Task completed',action:'Create a notification',active:true,workspace:'All Collectives'},
    {id:'w3',name:'Deployment handoff',event:'Talent deployed',action:'Create a notification',active:true,workspace:'Job Collective'},
    {id:'w4',name:'Leave request alert',event:'Leave requested',action:'Create an approval notification',active:true,workspace:'Job Collective'},
    {id:'w5',name:'Client issue intake',event:'Client ticket opened',action:'Create a notification',active:true,workspace:'All Collectives'}],
  notifications:[{id:'n1',title:'2 items are pending review',date:'2026-10-25',seen:false,workspace:'All Collectives'}],
  schedules:[
    {id:'sh1',member:'You',date:today(),start:'09:00',end:'18:00',timezone:'Asia/Manila',workspace:'Job Collective',status:'Assigned'},
    {id:'sh2',member:'Jordan Lee',date:today(),start:'21:00',end:'06:00',timezone:'Asia/Manila',workspace:'Job Collective',status:'Assigned'},
    {id:'sh3',member:'Mika Santos',date:today(),start:'10:00',end:'19:00',timezone:'Asia/Manila',workspace:'Creative Collective',status:'Assigned'}],
  leaveRequests:[{id:'lv1',member:'Jordan Lee',kind:'Vacation',date:'2026-11-06',end:'2026-11-07',reason:'Family commitment',status:'Pending',workspace:'Job Collective'}],
  staffing:[{id:'st1',name:'Customer Success VA',clientId:'c1',skills:'CRM, customer support',hours:40,timezone:'US/Central',status:'Open',workspace:'Job Collective'}],
  deployments:[],
  requiredReadings:[],
  tickets:[{id:'tk1',title:'Approve onboarding outline',clientId:'c1',priority:'Normal',status:'Open',owner:'Alex Rivera',workspace:'Job Collective',created:today()}],
  articles:[
    {id:'kb1',title:'Starting your first shift',category:'Onboarding',body:'Review assigned work, start your timer, use two optional 15-minute coffee breaks and a scheduled lunch. Submit your timesheet after ending your shift.',workspace:'All Collectives',status:'Published'},
    {id:'kb2',title:'Deliverable approval process',category:'Client delivery',body:'Submit work for a manager review. Clients can approve or request revisions. Record decisions and clarify who owns each next action.',workspace:'Job Collective',status:'Published'},
    {id:'kb3',title:'Time-zone handoff checklist',category:'Operations',body:'Record each handoff deadline in the client’s time zone and add the related Philippine time. Avoid timezone abbreviations without a date.',workspace:'Job Collective',status:'Published'}],
  acknowledgements:[],
  costModels:[{id:'cm1',clientId:'c1',usdRevenue:1700,phpPartner:50000,phpOverhead:12000,fx:58,hourlyUsd:10.625,workspace:'Job Collective'},
    {id:'cm2',clientId:'c2',usdRevenue:1000,phpPartner:30000,phpOverhead:8000,fx:58,hourlyUsd:6.25,workspace:'Creative Collective'},
    {id:'cm3',clientId:'c3',usdRevenue:1250,phpPartner:36000,phpOverhead:9000,fx:58,hourlyUsd:7.8125,workspace:'Code Collective'}],
  personProfiles:[
    {id:'pp1',personId:'u1',engagement:'Employee',startDate:'2026-03-02',manager:'Management',lifecycleStatus:'Active',workspace:'Job Collective'},
    {id:'pp2',personId:'u2',engagement:'Independent contractor',startDate:'2026-05-11',manager:'Management',lifecycleStatus:'Active',workspace:'Code Collective'},
    {id:'pp3',personId:'u3',engagement:'Project-based',startDate:'2026-07-02',manager:'Management',lifecycleStatus:'Active',workspace:'Creative Collective'},
    {id:'pp4',personId:'u4',engagement:'Independent contractor',startDate:'2026-10-20',manager:'Alex Rivera',lifecycleStatus:'Onboarding',workspace:'Job Collective'}],
  lifecycleCases:[{id:'lc1',personId:'u4',type:'Onboarding',status:'In progress',created:'2026-10-27',due:'2026-11-02',workspace:'Job Collective',steps:[{label:'Confirm engagement terms',done:true},{label:'Invite workspace account',done:true},{label:'Assign first shift and tasks',done:false},{label:'Complete security and SOP orientation',done:false},{label:'Management signoff',done:false}]}],
  goals:[{id:'g1',personId:'u1',title:'Deliver client onboarding handoff on schedule',due:'2026-11-12',progress:75,status:'On track',workspace:'Job Collective'},{id:'g2',personId:'u2',title:'Complete MELO release QA checklist',due:'2026-11-20',progress:50,status:'On track',workspace:'Code Collective'}],
  performanceReviews:[{id:'rev1',personId:'u4',title:'First-month onboarding check-in',due:'2026-11-20',status:'Scheduled',workspace:'Job Collective'}],
  learningCourses:[{id:'course1',title:'Workday and timesheet essentials',category:'Onboarding',summary:'Timers, breaks, approvals, and accomplishment reporting.',duration:25,required:true,status:'Published',workspace:'Job Collective'},{id:'course2',title:'Client data handling',category:'Security',summary:'Handle private data safely and follow escalation rules.',duration:30,required:true,status:'Published',workspace:'All Collectives'}],
  trainingAssignments:[{id:'ta1',personId:'u4',courseId:'course1',due:'2026-11-03',status:'Assigned',workspace:'Job Collective'}],
  payrollBatches:[],
  activity:[{id:'log1',title:'Workspace initialized',date:'2026-10-25T09:30:00.000Z',actor:'System',workspace:'All Collectives'}]
});
let state=seed();
const welcomeDismissed=(()=>{try{return localStorage.getItem('cc:pwa:welcome-dismissed')==='yes'}catch{return false}})();
let ui={orbitTaskId:null,orbitChiefOpen:false,orbitContextTaskId:null,orbitChiefSummary:'',orbitOpsOpen:false,orbitEmergencyStop:false,route:'Overview',projectView:'list',projectQuery:'',projectStatus:'All',projectSort:'due',projectPeriod:'all',projectDetailId:null,taskQuery:'',taskPriority:'All',taskStatus:'All',workspace:'All Collectives',role:'management',dark:true,modal:null,modalData:null,search:false,filter:'',period:'Monthly',timer:null,selectedProject:'',collapsed:false,sidebar:false,teamMode:false,session:null,member:null,orgId:null,connectionError:'',toast:'',formDraft:{},welcomeDismissed};

// v8.4 Adaptive Workspace: UI preferences only. Never treat these as permissions.
const ADAPTIVE_PREF_KEY='cc:adaptive-workspace:v8.4';
const ADAPTIVE_MODES=['comfortable','compact','dense'];
const ADAPTIVE_DEFAULT_PINS=['My Work','Projects','Inbox'];
let adaptiveViews={projects:null,tasks:null};
let adaptivePref={};
try{adaptivePref=JSON.parse(localStorage.getItem(ADAPTIVE_PREF_KEY)||'{}')||{}}catch{}
ui.density=ADAPTIVE_MODES.includes(adaptivePref.density)?adaptivePref.density:(window.matchMedia('(max-width:850px)').matches?'comfortable':'compact');
ui.focusMode=!!adaptivePref.focusMode;
ui.pinnedPages=Array.isArray(adaptivePref.pinnedPages)?adaptivePref.pinnedPages.filter(x=>typeof x==='string').slice(0,5):ADAPTIVE_DEFAULT_PINS.slice();
ui.taskGroup='All';ui.detailTaskId=null;ui.inboxTab='action';
if(adaptivePref.views&&typeof adaptivePref.views==='object')adaptiveViews=adaptivePref.views;
function saveAdaptivePrefs(){try{localStorage.setItem(ADAPTIVE_PREF_KEY,JSON.stringify({density:ui.density,focusMode:ui.focusMode,pinnedPages:ui.pinnedPages,views:adaptiveViews}))}catch{toast('This browser could not save your display preferences.')}}
const adaptiveNavSections={
 'HOME':['Overview','My Work','My Shift'],
 'DELIVERY':['Projects','Connected Operations','Time & Attendance','Client Success','Files & Approvals','Approval Center'],
 'PEOPLE':['People & HR','Staffing & Capacity','Job Postings','People Records','Employee Lifecycle','Performance & Goals','Learning & Development','Scheduling & Leave','Talent Matching','VA Oversight'],
 'BUSINESS':['Clients','Reports','Billing','Profitability','Payroll Preparation','Executive Analytics','Dashboard Inspector'],
 'COMMUNICATION':['Inbox'],
 'CIVIC COLLECTIVES':['Civic Overview','Citizen Reports','Service Desk','Emergency Command','Civic Programs','Weekly Accomplishments','Civic Platforms'],
 'COLLECTIVE ORBIT':['Collective Assistant','Automations','Knowledge Hub'],
 'ADMINISTRATION':['Access & People','Security & Settings','Integration Health','Website Integrations']
};
// v8.5: Remember navigation groups without changing route permissions or data models.
const NAV_GROUP_STORAGE='cc:v85:nav-groups';
let navGroupPrefs={};
try{const saved=JSON.parse(localStorage.getItem(NAV_GROUP_STORAGE)||'{}');if(saved&&typeof saved==='object'&&!Array.isArray(saved))navGroupPrefs=saved;}catch{}
function nxProfileIdentity(){
 const email=ui.teamMode?ui.session?.user?.email||'':'';
 const profile=ui.member||{},metadata=ui.session?.user?.user_metadata||{};
 const name=[profile.display_name,metadata.full_name,metadata.name].find(value=>typeof value==='string'&&value.trim()&&!value.includes('@'));
 const person=(state.people||[]).find(row=>email&&row.email?.toLowerCase()===email.toLowerCase());
 return {name:name||(email==='justineluisinacay@gmail.com'?'Justine Inacay':ui.teamMode?'Member':'Nexus workspace'),email,position:person?.position||person?.jobTitle||roleLabels[ui.role]||ui.role};
}
function adaptiveNavigation(title){
 const extraIcons={'Access & People':'users','Dashboard Inspector':'grid','VA Oversight':'users'};
 const link=(name)=>{const iconName=nav.find(n=>n[0]===name)?.[1]||extraIcons[name]||'grid';return `<button class="nav-btn ${title===name?'active':''}" data-go="${esc(name)}" ${title===name?'aria-current="page"':''}>${name==='Collective Assistant'?'<img class="nx-orbit-nav-mark" src="assets/collectives/orbit.svg" alt="" aria-hidden="true">':ic(iconName)}<span>${esc(name)}</span>${name==='Files & Approvals'&&scoped('approvals').some(a=>a.status==='Pending')?`<span class="count">${scoped('approvals').filter(a=>a.status==='Pending').length}</span>`:''}</button>`};
 const pins=ui.pinnedPages.filter(can);let html=pins.length?`<div class="section-title">PINNED</div>${pins.map(link).join('')}`:'';
 for(const [group,pages] of Object.entries(adaptiveNavSections)){
  const show=pages.filter(name=>can(name)&&!pins.includes(name));if(!show.length)continue;
  const active=show.includes(title);
  const isOpen=active||navGroupPrefs[group]!==false;
  html+=`<details class="cc85-nav-group" data-nav-group="${esc(group)}" ${isOpen?'open':''}><summary class="section-title cc85-group-heading"><span>${esc(group)}</span><span class="cc85-group-count">${show.length}</span><span class="cc85-caret" aria-hidden="true">⌄</span></summary><div class="cc85-group-links">${show.map(link).join('')}</div></details>`;
 }
 return html;
}
function adaptiveDrawer(){
 const task=ui.detailTaskId&&scoped('tasks').find(t=>t.id===ui.detailTaskId);
 const proj=!task&&ui.projectDetailId&&scoped('projects').find(p=>p.id===ui.projectDetailId);
 if(!task&&!proj)return '';
 const isTask=!!task;const x=task||proj;const project=isTask?scoped('projects').find(p=>p.id===task.projectId):proj;
 const title=isTask?'Task details':'Project details';
 const related=isTask?[]:scoped('tasks').filter(t=>t.projectId===proj.id);
 const actions=isTask?(ui.role==='client'?'':`${btn('Edit task','edit-task',x.id)} ${orbitTaskButton(x)}`):(ui.role==='management'?`${btn('Edit project','edit-project',x.id)} ${orbitProjectButton(x)}`:'');
 const owner=ui.role==='client'?'Project team':(isTask?x.assignee:x.owner)||'Unassigned';
 return `<div class="cc84-drawer-scrim" data-action="cc84-close-detail"></div><aside class="cc84-drawer" role="dialog" aria-modal="true" aria-label="${title}"><header class="cc84-drawer-header"><div><span class="cc84-overline">${esc(title)}</span><h2>${esc(isTask?x.title:x.name)}</h2></div><button type="button" class="circlebtn" data-action="cc84-close-detail" aria-label="Close details">${ic('close')}</button></header><div class="cc84-drawer-scroll"><div class="cc84-drawer-tags">${statusPill(x.status)}${isTask?statusPill(x.priority):workspaceDot(x.workspace)}</div><dl class="cc84-facts"><div><dt>${isTask?'Project':'Client'}</dt><dd>${esc(isTask?projectName(x.projectId):x.client||'Internal')}</dd></div><div><dt>Owner</dt><dd>${esc(owner)}</dd></div><div><dt>Deadline</dt><dd>${esc(dueLabel(x))}</dd></div><div><dt>Collective</dt><dd>${esc(x.workspace||project?.workspace||'')}</dd></div></dl>${!isTask?`<div class="cc84-drawer-progress"><div><strong>Recorded progress</strong><strong>${Math.round(Number(x.progress)||0)}%</strong></div><div class="progress"><span style="width:${Math.min(100,Math.max(0,Number(x.progress)||0))}%"></span></div></div><section class="cc84-drawer-section"><h3>Project work</h3>${ui.role==='client'?'<p>Internal employee tasks are not visible to clients.</p>':related.map(t=>`<button type="button" class="cc84-linked" data-action="cc84-task-detail" data-id="${esc(t.id)}"><span>${esc(t.title)}</span>${statusPill(t.status)}</button>`).join('')||empty('No linked tasks.')}</section>`:`<section class="cc84-drawer-section"><h3>Work context</h3><p>This task belongs to ${esc(project?.name||'an internal project')}. Status and approvals stay on the original Connect record.</p></section>`}<section class="cc84-drawer-section"><h3>Activity</h3>${scoped('activity').filter(a=>String(a.title||'').toLowerCase().includes((isTask?x.title:x.name).toLowerCase())).slice(0,6).map(a=>`<div class="cc84-activity"><b>${esc(a.title)}</b><small>${esc(a.actor||'Member')} · ${esc(new Date(a.date).toLocaleString('en-PH'))}</small></div>`).join('')||'<p>No linked activity recorded for this item.</p>'}</section></div><footer class="cc84-drawer-footer">${actions}<button type="button" class="btn" data-action="cc84-close-detail">Close</button></footer></aside>`;
}
function adaptiveOverview(){
 const projects=scoped('projects'),tasks=scoped('tasks'),approvals=scoped('approvals'),notices=scoped('notifications');
 const pending=approvals.filter(a=>a.status==='Pending'),active=tasks.filter(t=>t.status!=='Done');
 const risks=projects.filter(p=>p.status==='At risk'||deliveryDue(p));
 const needs=[...pending.slice(0,3).map(a=>({label:a.title,sub:`${a.type} · Approval required`,route:'Approval Center',tone:'warning'})),...active.filter(t=>deliveryDue(t)).slice(0,3).map(t=>({label:t.title,sub:`${projectName(t.projectId)} · ${dueLabel(t)}`,route:'My Work',tone:'critical'})),...notices.filter(n=>n.ackRequired&&!n.acknowledgedAt).slice(0,2).map(n=>({label:n.title,sub:'Acknowledgement required',route:'Inbox',tone:'info'}))].slice(0,5);
 const attention=needs.map(it=>`<button type="button" class="cc84-attention-row" data-go="${esc(it.route)}"><span class="cc84-atten-dot is-${it.tone}"></span><span class="cc84-attention-copy"><strong>${esc(it.label)}</strong><small>${esc(it.sub)}</small></span>${ic('chevron')}</button>`).join('')||'<div class="cc84-calm-state">No immediate decisions needed. Review your upcoming work or project health.</div>';
 return `<section class="cc84-summary metrics" aria-label="Management snapshot">${metric('Needs approval',pending.length,'Pending decisions','check')}${metric('Active projects',projects.filter(p=>p.status!=='Completed').length,'Visible projects','folder')}${metric('At-risk projects',risks.length,'Review delivery health','alert')}${metric('Open tasks',active.length,'Across your collectives','list')}</section><div class="cc84-ops-grid"><section class="card cc84-attention">${cardHead('Requires your attention','Decisions, blockers and acknowledgements',`<button class="btn small" data-go="Approval Center">Approval Center ${ic('chevron')}</button>`)}${attention}</section><section class="card cc84-health">${cardHead('Project health','Current delivery and deadlines',`<button class="btn small" data-go="Projects">All projects ${ic('chevron')}</button>`)}${projects.slice(0,5).map(p=>`<button class="cc84-health-row" type="button" data-go="Projects"><span><b>${esc(p.name)}</b><small>${esc(p.client||'Internal')} · ${esc(dueLabel(p))}</small></span>${statusPill(p.status)}<div class="progress"><span style="width:${Math.max(0,Math.min(100,Number(p.progress)||0))}%"></span></div></button>`).join('')||empty('No projects available.')}</section></div><details class="cc84-more-ops"><summary>Operations signals <span>Staffing, coverage, billing and acknowledgements</span>${ic('chevron')}</summary>${handoffMonitor()}</details><section class="card cc84-recent">${cardHead('Recent updates','Open a notification to view its source',`<button class="btn small" data-go="Inbox">Inbox ${ic('chevron')}</button>`)}${notices.slice(0,3).map(n=>`<button class="cc84-attention-row" data-action="open-handoff" data-id="${esc(n.id)}"><span class="cc84-atten-dot is-info"></span><span class="cc84-attention-copy"><strong>${esc(n.title)}</strong><small>${esc(n.workspace||'All Collectives')} · ${esc(n.date||'')}</small></span>${ic('chevron')}</button>`).join('')||empty('No updates.')}</section>`;
}
let supabase=null,toastTimer=null;
const TIMER_KEY='cc:pwa:active-shift:v3';
const LUNCH_KEY='cc:pwa:lunch-duration:v3';
const BREAK_TYPES={coffee1:{name:'Coffee break 1',minutes:15,icon:'coffee'},coffee2:{name:'Coffee break 2',minutes:15,icon:'coffee'},lunch:{name:'Lunch break',minutes:60,icon:'utensils'}};
let lunchMinutes=60;
try{const n=Number(localStorage.getItem(LUNCH_KEY));if([30,45,60].includes(n))lunchMinutes=n;}catch{}
function readTimer(){try{const x=JSON.parse(localStorage.getItem(TIMER_KEY)||'null');if(!x||!Number.isFinite(x.start)||!x.projectId||x.start>Date.now()+60000||Date.now()-x.start>48*3600000)return null;return {start:x.start,projectId:x.projectId,status:x.status==='break'?'break':'working',breakStart:x.status==='break'&&Number.isFinite(x.breakStart)?x.breakStart:null,breakType:x.status==='break'&&BREAK_TYPES[x.breakType]?x.breakType:null,breaks:Array.isArray(x.breaks)?x.breaks.filter(b=>b&&BREAK_TYPES[b.type]&&Number.isFinite(b.seconds)&&b.seconds>=0):[],notifiedBreak:x.notifiedBreak&&typeof x.notifiedBreak==='object'?x.notifiedBreak:{}};}catch{return null}}
ui.timer=readTimer();
try{ui.orbitEmergencyStop=sessionStorage.getItem('cc-orbit:demo-stop')==='1'}catch{}
// The workpad remains visible while a local shift is active, even after refresh.
ui.workpadOpen=!!ui.timer&&window.matchMedia('(min-width: 851px)').matches;ui.workpadMinimized=false;
function persistTimer(){try{if(ui.teamMode){localStorage.removeItem(TIMER_KEY);return;}if(ui.timer)localStorage.setItem(TIMER_KEY,JSON.stringify(ui.timer));else localStorage.removeItem(TIMER_KEY);}catch{if(!previewFile)toast('Timer storage is unavailable in this browser. Keep this tab open.')}}
function breakDuration(type){if(ui.timer?.serverOwned&&ui.timer.breakType===type&&ui.timer.plannedSeconds)return ui.timer.plannedSeconds;return type==='lunch'?lunchMinutes*60:15*60}
function completedBreakSeconds(t){return (t?.breaks||[]).reduce((s,b)=>s+Number(b.seconds||0),0)}
function ongoingBreakSeconds(t,now=Date.now()){if(t?.serverOwned)return serverBreakSeconds(t);return t?.status==='break'&&t.breakStart?Math.max(0,Math.floor((now-t.breakStart)/1000)):0}
function workedSeconds(t,now=Date.now()){if(t?.serverOwned)return serverWorkSeconds(t);return t?Math.max(0,Math.floor((now-t.start)/1000)-completedBreakSeconds(t)-ongoingBreakSeconds(t,now)):0}
function breakTaken(t,type){return !!t?.breaks?.some(b=>b.type===type)||(t?.status==='break'&&t.breakType===type)}
function breakNudge(t){if(!t||t.status==='break')return '';const h=workedSeconds(t)/3600;if(h>=6&&!breakTaken(t,'coffee2'))return 'Your second 15-minute coffee break is available.';if(h>=4&&!breakTaken(t,'lunch'))return 'Consider taking your lunch break.';if(h>=2&&!breakTaken(t,'coffee1'))return 'Your first 15-minute coffee break is available.';return ''}
function endActiveBreak(t){if(!t||t.status!=='break')return;const seconds=ongoingBreakSeconds(t);t.breaks.push({type:t.breakType,seconds,start:t.breakStart,ended:Date.now(),plannedSeconds:breakDuration(t.breakType)});t.status='working';t.breakStart=null;t.breakType=null}

const previewFile=!!document.querySelector('meta[name="cc-preview-mode"]');

// v11.1 branded, invite-only login; preview role picker is never an authentication mechanism.
const cc12State={previewEntered:false,previewRole:'management',mode:'login',recoveryPending:false,email:'',busy:false,feedback:'',feedbackError:false,mfaFactorId:'',mfaFactors:[],mfaBusy:false};
const cc12Glyph=(name)=>{
 const shapes={lock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',arrow:'<path d="M4 12h15M13 6l6 6-6 6"/>',users:'<circle cx="9" cy="8" r="3"/><path d="M3 20v-2a6 6 0 0 1 12 0v2M17 5a3 3 0 0 1 0 6M18 15c2 0 3 2 3 4"/>',briefcase:'<rect x="3" y="7" width="18" height="14" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 13h18"/>',shield:'<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/><path d="m9 12 2 2 4-4"/>',info:'<circle cx="12" cy="12" r="10"/><path d="M12 11v6M12 7v1"/>'};return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${shapes[name]||shapes.info}</svg>`;
};
function cc12AuthPage(){
 const isDemo=previewFile,configured=!!(CONFIG.supabaseUrl&&CONFIG.supabasePublishableKey),mode=cc12State.mode;
 const modeTitle={login:'Welcome back.',recover:'Recover your account.',checkingRecovery:'Checking your recovery link.',password:'Set a new password.',mfa:'Verify your identity.'};
 const modeText={login:'Sign in to your organization workspace. Access is determined by your verified account and assignments.',recover:'Enter your invited work email. We will send a secure recovery link if the account exists.',checkingRecovery:'Nexus is checking whether your account requires an authenticator code.',password:'Choose a new password for your account. You will return to your authorized workspace after it is updated.',mfa:cc12State.recoveryPending?'Enter your authenticator code to continue resetting your password.':'Confirm the code from your authenticator app to finish signing in.'};
 const entryLabels={job:'Job Collectives',code:'Code Collectives',creative:'Creative Collectives',civic:'Civic Collectives',collectives:'The Collectives',nexus:'Nexus'}; const fromKey=new URLSearchParams(location.search).get('from'); const entrySource=Object.prototype.hasOwnProperty.call(entryLabels,fromKey)?entryLabels[fromKey]:null;
 const help=cc12State.feedback?`<div class="cc12-feedback ${cc12State.feedbackError?'error':''}" role="status" aria-live="polite">${esc(cc12State.feedback)}</div>`:'';
 const emailField=`<label class="cc12-field" for="cc12-email">Work email<input id="cc12-email" name="email" type="email" autocomplete="email" inputmode="email" value="${esc(cc12State.email)}" placeholder="name@yourcompany.com" maxlength="254" required></label>`;
 const passwordField=`<label class="cc12-field" for="cc12-password">Password<div class="cc12-pass-wrapper"><input id="cc12-password" name="password" type="password" autocomplete="current-password" placeholder="Enter your password" minlength="8" required><button type="button" data-action="cc12-toggle-password" class="cc12-showpass" aria-label="Show password" aria-pressed="false">Show</button></div></label>`;
 let form='';
 if(mode==='login')form=`<form id="auth-form" class="cc12-form">${emailField}${passwordField}<div class="cc12-inline-row"><span>Invitation-only access</span><button type="button" class="cc12-link" data-action="cc12-recover">Forgot password?</button></div><button class="cc12-primary" type="submit" ${isDemo||!configured?'disabled title="Enable a staging Supabase project to sign in"':''}>${cc12Glyph('lock')} Sign in securely ${cc12Glyph('arrow')}</button></form>`;
 if(mode==='recover')form=`<form id="cc12-recover-form" class="cc12-form">${emailField}<button type="submit" class="cc12-primary" ${!configured?'disabled':''}>Send recovery link ${cc12Glyph('arrow')}</button></form><button type="button" class="cc12-link" data-action="cc12-back-login" style="margin-top:16px">Back to sign in</button>`;
 if(mode==='password')form=`<form id="cc12-password-form" class="cc12-form"><label class="cc12-field">New password<input type="password" name="password" autocomplete="new-password" minlength="12" maxlength="128" placeholder="At least 12 characters" required></label><label class="cc12-field">Confirm new password<input type="password" name="confirm" autocomplete="new-password" minlength="12" maxlength="128" required></label><button class="cc12-primary" type="submit">Update password ${cc12Glyph('arrow')}</button></form>`;
 if(mode==='mfa')form=`<form id="cc12-mfa-form" class="cc12-form"><label class="cc12-field">6-digit authenticator code<input name="code" type="text" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6}" minlength="6" maxlength="6" placeholder="000000" required></label><button type="submit" class="cc12-primary">Verify and continue ${cc12Glyph('arrow')}</button></form><button type="button" data-action="sign-out" class="cc12-link" style="margin-top:14px">Use another account</button>`;
 const noConfig=(!configured&&!isDemo)?`<div class="cc12-banner">${cc12Glyph('info')} <span>Staging sign-in is not configured yet. A dedicated Supabase URL and publishable key must be provided before invited members can log in.</span></div>`:'';
 const demoBox=isDemo?`<div class="cc12-demo-divider">Workspace preview</div><div class="cc12-preview-box"><p>This is a fictional-data UI review. Preview roles do not authenticate or access real client records.</p><div class="cc12-preview-options" role="group" aria-label="Choose a preview experience">${[['management','Management'],['hr','Human Resources'],['client','Client'],['partner','Partner / VA']].map(([id,label])=>`<button type="button" class="cc12-preview-option" data-action="cc12-preview-role" data-id="${id}" aria-pressed="${cc12State.previewRole===id}">${cc12Glyph(id==='management'?'shield':id==='hr'?'users':'briefcase')}${label}</button>`).join('')}</div><button type="button" class="cc12-preview-btn" data-action="cc12-enter-preview">Explore ${esc(({management:'Management',hr:'HR',client:'Client',partner:'Partner / VA'})[cc12State.previewRole])} preview <span class="cc12-button-icon">${cc12Glyph('arrow')}</span></button></div>`:'';
 return `<div class="cc12-login"><section class="cc12-brand-side"><div class="cc12-mark"><img class="nexus-auth-lockup" src="assets/nexus-fivecolor-lockup-dark.png" alt="Nexus by The Collectives"></div><div class="cc12-brand-main"><span class="cc12-overline">NEXUS · THE COLLECTIVES WORKSPACE</span><h1>Different strengths.<br><em>Better together.</em></h1><p>People, projects, products and intelligence—connected through one secure workspace.</p><div class="cc12-collectives"><span class="cc12-collective"><i class="cc12-color-dot" style="background:#5b8fff"></i>Job Collectives</span><span class="cc12-collective"><i class="cc12-color-dot" style="background:#46dfc1"></i>Code Collectives</span><span class="cc12-collective"><i class="cc12-color-dot" style="background:#f5c84c"></i>Creative Collectives</span><span class="cc12-collective"><i class="cc12-color-dot" style="background:#CE1126"></i>Civic Collectives</span></div></div><div class="cc12-brand-footer"><img class="nexus-parent-emblem" src="assets/collectives-parent-mark.png" alt=""> <span>By The Collectives · Private access for Management, HR, Clients, and Partners / VAs</span></div></section><section class="cc12-form-side"><div class="cc12-form-container"><div class="cc12-badge"><span></span>${isDemo?'INTERACTIVE REVIEW · NOT AUTHENTICATED':'SECURE TEAM WORKSPACE'}</div><h2>${modeTitle[mode]||modeTitle.login}</h2><p class="cc12-subtitle">${modeText[mode]||modeText.login}</p>${entrySource?`<p class="nexus-entry-label">Signing in from ${entrySource}. Access is assigned through Nexus.</p>`:''}${help}${form}${noConfig}${demoBox}<p class="cc12-footnote">No public self-registration. Accounts are created by authorized Management invitations. Your role and permissions are verified by the backend.${isDemo?' The demo contains fictional records only.':''}</p></div></section></div>`;
}
function cc12AuthFeedback(message,error=false){cc12State.feedback=message;cc12State.feedbackError=error;render()}
async function cc12SubmitLogin(form){
 if(!supabase)return cc12AuthFeedback('Real sign-in requires a configured staging environment.',true);
 if(cc12State.busy)return;
 const f=new FormData(form),email=String(f.get('email')||'').trim().toLowerCase(),pass=String(f.get('password')||'');
 cc12State.email=email;cc12State.feedback='';cc12State.busy=true;const button=form.querySelector('[type="submit"]');if(button){button.disabled=true;button.textContent='Signing in…'}
 try{nxLoginRequested=true;const {error}=await supabase.auth.signInWithPassword({email,password:pass});if(error){cc12State.feedback='Unable to sign in. Check your work email and password, or use password recovery.';cc12State.feedbackError=true;render()}else{cc12State.feedback='Signed in. Checking your account permissions…';cc12State.feedbackError=false;render()}}
 catch{cc12AuthFeedback('Sign-in is temporarily unavailable. Please try again.',true)}finally{nxLoginRequested=false;cc12State.busy=false}
}
async function cc12SubmitRecovery(form){
 if(!supabase)return cc12AuthFeedback('Recovery requires a configured staging environment.',true);
 if(cc12State.busy)return;const f=new FormData(form),email=String(f.get('email')||'').trim().toLowerCase();cc12State.email=email;cc12State.busy=true;
 const button=form.querySelector('[type="submit"]');if(button){button.disabled=true;button.textContent='Sending…'}
 try{const {error}=await supabase.auth.resetPasswordForEmail(email,{redirectTo:location.origin+location.pathname});cc12AuthFeedback(error?'Unable to process recovery. Contact Management if the issue continues.':'If an invited account exists for this address, a recovery email has been requested.',!!error)}catch{cc12AuthFeedback('Recovery is temporarily unavailable. Please try again.',true)}finally{cc12State.busy=false}
}
async function cc12PrepareRecovery(){
 if(!cc12State.recoveryPending||!ui.session||!supabase)return;
 const recoveryUser=ui.session.user.id;
 try{
  const [level,factors]=await Promise.all([supabase.auth.mfa.getAuthenticatorAssuranceLevel(),supabase.auth.mfa.listFactors()]);
  if(!cc12State.recoveryPending||ui.session?.user.id!==recoveryUser)return;
  if(level.error||factors.error)throw new Error('Could not verify recovery session.');
  const factor=factors.data?.totp?.find(candidate=>candidate.status==='verified');
  if(factor&&level.data?.currentLevel!=='aal2'){
   cc12State.mfaFactorId=factor.id;
   cc12State.mode='mfa';
  }else{
   if(level.data?.nextLevel==='aal2'&&level.data.currentLevel!=='aal2')throw new Error('No supported authenticator found.');
   cc12State.mode='password';
  }
  cc12AuthFeedback('');
 }catch{
  if(!cc12State.recoveryPending||ui.session?.user.id!==recoveryUser)return;
  cc12State.mode='recover';
  cc12AuthFeedback('Nexus could not verify your recovery session. Request a new link. If the issue continues, contact Management.',true);
 }
}
async function cc12SubmitNewPassword(form){
 if(!supabase||!ui.session)return cc12AuthFeedback('Your recovery session has expired. Request a new link.',true);
 const f=new FormData(form),password=String(f.get('password')||''),confirm=String(f.get('confirm')||'');if(password!==confirm||password.length<12)return cc12AuthFeedback('Passwords must match and contain at least 12 characters.',true);
 if(cc12State.busy)return;cc12State.busy=true;const button=form.querySelector('[type="submit"]');if(button){button.disabled=true;button.textContent='Updating…'}
 try{
  const {error}=await supabase.auth.updateUser({password});
  if(error?.code==='insufficient_aal')return await cc12PrepareRecovery();
  if(error?.code==='same_password')return cc12AuthFeedback('Choose a password different from your current password.',true);
  if(error?.code==='weak_password')return cc12AuthFeedback('Choose a stronger password and try again.',true);
  if(error)return cc12AuthFeedback('Password could not be updated. Request a fresh recovery link.',true);
  cc12State.recoveryPending=false;
  cc12State.mode='login';
  cc12State.feedback='Password updated successfully.';
  await loadMembership();
 }catch{cc12AuthFeedback('Password update failed. Try again.',true)}finally{cc12State.busy=false}
}
async function cc12SubmitMfa(form){
 if(!supabase||!ui.session)return cc12AuthFeedback('Sign in again to continue.',true);
 if(cc12State.busy)return;cc12State.busy=true;const code=String(new FormData(form).get('code')||'').trim();
 try{const {data:challenge,error:e1}=await supabase.auth.mfa.challenge({factorId:cc12State.mfaFactorId});if(e1)throw e1;const {error:e2}=await supabase.auth.mfa.verify({factorId:cc12State.mfaFactorId,challengeId:challenge.id,code});if(e2)throw e2;if(cc12State.recoveryPending){cc12State.mode='password';return cc12AuthFeedback('Identity verified. Choose a new password.');}cc12State.mode='login';cc12State.feedback='';await loadMembership()}catch{cc12AuthFeedback('Code not accepted. Check your authenticator and try again.',true)}finally{cc12State.busy=false}
}

const previewPinnedRole=previewFile&&['management','hr','partner','client'].includes(window.COLLECTIVE_PREVIEW_ROLE)?window.COLLECTIVE_PREVIEW_ROLE:null;
const pwa={online:navigator.onLine,installPrompt:null,installed:window.matchMedia('(display-mode:standalone)').matches||window.navigator.standalone===true,updateReady:false};
const brandIcon=(className='')=>`<img class="brand-chain nexus-brand-icon ${className}" src="assets/nexus-fivecolor-mark.png" alt="" width="44" height="44">`;
const platformInstallTips=()=>/iphone|ipad|ipod/i.test(navigator.userAgent)?'On iPhone or iPad: tap Share in your browser, choose Add to Home Screen, and confirm Add.':'In Chrome or Edge, use the Install icon in the address bar or the browser menu. In Safari on Mac, use File → Add to Dock.';

try{const parsed=JSON.parse(localStorage.getItem(KEY)||'null');if(parsed?.version===1&&parsed?.data&&typeof parsed.data==='object'){
  for(const k of Object.keys(state))if(Array.isArray(parsed.data[k]))state[k]=parsed.data[k].slice(0,1000);
  if(parsed.ui){ui.dark=!!parsed.ui.dark;ui.workspace=workspaces.includes(parsed.ui.workspace)?parsed.ui.workspace:'All Collectives';ui.role='management';}
}}catch(e){console.warn('Demo cache could not be read:',e?.message)}
function save(){if(ui.teamMode)return;try{localStorage.setItem(KEY,JSON.stringify({version:1,ui:{dark:ui.dark,workspace:ui.workspace,role:ui.role},data:state}))}catch(e){if(!previewFile)toast('Local storage is unavailable. Export your data if possible.')}}
function toast(msg){ui.toast=msg;let el=document.getElementById('cc-toast');if(el){el.textContent=msg;el.classList.remove('hidden')}clearTimeout(toastTimer);toastTimer=setTimeout(()=>{ui.toast='';document.getElementById('cc-toast')?.classList.add('hidden')},4000)}
const can=(r=ui.route)=>access[ui.role]?.includes(r);
const previewOnly=()=>previewFile&&!ui.teamMode;

const scoped=kind=>{
 let ar=state[kind]||[];if(kind==='notifications')ar=ar.filter(n=>!n.audience||ui.role==='management'||(n.audience==='staff'&&ui.role==='partner'&&n.member==='You')||(n.audience==='staff'&&ui.role==='hr')||(n.audience==='hr'&&ui.role==='hr')||(n.audience==='client'&&ui.role==='client'&&n.clientId==='c1'));if(ui.workspace!=='All Collectives')ar=ar.filter(a=>a.workspace===ui.workspace||a.workspace==='All Collectives');
 if(ui.teamMode)return ar; // server RLS has already scoped these records; client UI is not security
 if(ui.role==='client'){
  const demoClientId='c1';if(kind==='clients')ar=ar.filter(x=>x.id===demoClientId);
  else if(kind==='projects')ar=ar.filter(x=>x.clientId===demoClientId);
  else if(kind==='tasks')ar=ar.filter(x=>state.projects.some(p=>p.id===x.projectId&&p.clientId===demoClientId));
  else if(kind==='approvals')ar=ar.filter(x=>x.type==='Deliverable'&&state.projects.some(p=>p.id===x.ref&&p.clientId===demoClientId));
  else if(kind==='files')ar=[];
  else if(kind==='messages')ar=ar.filter(x=>x.clientId===demoClientId&&x.threadType==='client');
  else if(kind==='tickets'||kind==='deployments')ar=ar.filter(x=>x.clientId===demoClientId);
  else if(kind==='articles')ar=ar.filter(x=>x.status==='Published'&&(x.workspace==='All Collectives'||x.workspace==='Job Collective'));
  else if(kind==='acknowledgements')ar=ar.filter(x=>x.reader==='You');
  else ar=[];
 }
 if(ui.role==='hr' && ['clients','costModels','invoices'].includes(kind))return [];
 if(['hr','partner'].includes(ui.role)&&kind==='messages')ar=ar.filter(m=>m.threadType!=='client');
  if(ui.role==='partner'){
  if(['candidates','clients','people','invoices','costModels','staffing','deployments'].includes(kind))return [];
  if(kind==='times')ar=ar.filter(x=>x.member==='You');
  if(kind==='tasks')ar=ar.filter(x=>x.assignee==='You');
  if(kind==='approvals')ar=[];
  if(kind==='leaveRequests'||kind==='schedules')ar=ar.filter(x=>x.member==='You');
  if(kind==='acknowledgements')ar=ar.filter(x=>x.reader==='You');
  if(kind==='requiredReadings')ar=ar.filter(x=>x.member==='You');
 }
 return ar;
};
const projectName=id=>state.projects.find(x=>x.id===id)?.name||'Unassigned project';
const clientName=id=>state.clients.find(x=>x.id===id)?.name||'Internal';
const statusPill=(s)=>{
 const value=String(s||'').trim();
 // Status color is semantic, not dependent on the collective's brand accent.
 const exact={
  'high':'critical','urgent':'critical','at risk':'critical','needs attention':'critical','blocked':'critical','rejected':'critical','overdue':'critical',
  'medium':'warning','screening':'warning','pending':'warning','awaiting review':'warning','in review':'warning',
  'low':'neutral','to do':'neutral','draft':'neutral','inactive':'neutral','not enabled':'neutral','reference only':'neutral',
  'done':'success','approved':'success','active':'success','healthy':'success','on track':'success','paid':'success','hired':'success','resolved':'success','acknowledged':'success','completed':'success',
  'in progress':'info','submitted':'info','open':'info','available':'info','applied':'info','assigned':'info','ready':'info',
  'interview':'purple','onboarding':'purple','offer':'purple','deployed':'purple'
 };
 const key=value.toLowerCase();
 const tone=exact[key]||(key.includes('attention')||key.includes('risk')?'critical':key.includes('review')?'warning':'neutral');
 return `<span class="pill status-pill status-${tone}" title="${esc(value)}">${esc(value)}</span>`;
};
const initials=s=>String(s).split(/\s+/).slice(0,2).map(a=>a.slice(0,1)).join('').toUpperCase();
const workspaceDot=s=>{let cl=s==='Code Collective'?'code':s==='Creative Collective'?'creative':s==='Civic Collective'?'civic':'job';return `<span class="collection-brand ${cl}"><i></i>${esc(s||'General')}</span>`};
function metric(label,value,subtitle,icon='activity') {return `<div class="metric"><span class="metric-icon">${ic(icon)}</span><label>${esc(label)}</label><strong class="num">${esc(value)}</strong><small>${esc(subtitle)}</small></div>`}
function cardHead(title,subtitle='',action=''){return `<div class="card-head"><div><h2>${esc(title)}</h2>${subtitle?`<p class="card-sub">${esc(subtitle)}</p>`:''}</div>${action}</div>`}
function empty(label){return `<div class="empty">${esc(label)}</div>`}
function listRow(title,sub,iconName='folder',right='',className=''){return `<div class="item-row"><span class="miniicon ${className}">${ic(iconName)}</span><div class="row-info"><b>${esc(title)}</b><small>${esc(sub)}</small></div>${right}</div>`}
function table(headers,rows){return `<div class="mobile-scroll-caption" aria-hidden="true">${ic('arrow')} Swipe horizontally to view all columns</div><div class="table-wrap" role="region" tabindex="0" aria-label="Scrollable ${esc(headers[0]||'records')} table"><table><thead><tr>${headers.map(h=>`<th scope="col">${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows.join('')||`<tr><td colspan="${headers.length}">No records to show.</td></tr>`}</tbody></table></div>`}
const btn=(label,act,id='',variant='small')=>`<button class="btn ${variant}" data-action="${esc(act)}" ${id?`data-id="${esc(id)}"`:''}>${esc(label)}</button>`;
function persistRecord(kind,obj){
 if(ui.teamMode){
  if(!navigator.onLine){toast('Offline. Reconnect to save shared work.');return false}
  if(!supabase||!ui.session){toast('Sign in again before saving.');return false}
  if(!Object.hasOwn(state,kind)){toast('Unsupported record type.');return false}
  const original=state[kind].find(x=>x.id===obj.id);
  if(kind==='times'&&original?.timeSource==='server_timer'){
   const userId=ui.session.user.id,ticket=nxSessionBoundary.ticket();
   void (async()=>{try{
    const current=await supabase.from('cc5_records').select('payload,revision').eq('id',obj.id).eq('kind','times').single();
    if(!nxSessionBoundary.current(ticket)||ui.session?.user.id!==userId)return;
    if(current.error||current.data?.revision!==original.revision)throw Error('Timesheet changed. Refresh before retrying.');
    const saved=await supabase.from('cc5_records').update({status:obj.status,payload:{...current.data.payload,status:obj.status,note:obj.note??current.data.payload.note}}).eq('id',obj.id).eq('revision',original.revision).select('id');
    if(!nxSessionBoundary.current(ticket)||ui.session?.user.id!==userId)return;
    if(saved.error||saved.data?.length!==1)throw saved.error||Error('Timesheet changed.');
    await refreshCloud();toast('Timesheet review saved. Measured time unchanged.');
   }catch(error){if(nxSessionBoundary.current(ticket)){toast(error.message||'Timesheet review failed.');await refreshCloud();}}})();
   return true;
  }
  const subject=(isUUID(obj.assigneeId)?obj.assigneeId:(['times','leaveRequests','acknowledgements'].includes(kind)?ui.session.user.id:null));
  const clientId=isUUID(obj.clientId)?obj.clientId:(ui.role==='client'?ui.member?.client_id:null);
  const row={kind,workspace:obj.workspace&&workspaces.includes(obj.workspace)&&obj.workspace!=='All Collectives'?obj.workspace:(ui.workspace==='All Collectives'?'Job Collective':ui.workspace),status:obj.status||'Draft',payload:{...obj},client_id:clientId,subject_user_id:subject,created_by:ui.session.user.id};
  const query=original?supabase.from('cc5_records').update({status:row.status,payload:row.payload}).eq('id',obj.id).eq('revision',original.revision).select('id'):
    supabase.from('cc5_records').insert({...row,id:isUUID(obj.id)?obj.id:uid()}).select('id');
  void query.single().then(async({error})=>{if(error){toast('Not saved: '+error.message);await refreshCloud();return}await refreshCloud();toast('Saved to the shared workspace.');});
  return true;
 }
 const idx=state[kind].findIndex(x=>x.id===obj.id);
 if(idx>=0)state[kind][idx]=obj;else state[kind].unshift(obj);
 save();return true;
}
function eventLog(title,workspace=ui.workspace){if(ui.teamMode)return;const a={id:uid(),title,date:new Date().toISOString(),actor:ui.teamMode?ui.session?.user?.email||'Member':ui.role+' (local)',workspace};persistRecord('activity',a)}
function notifyWorkflow(title,route,opts={}){
 // Local preview handoff feed only. Real account-to-account delivery requires authorized backend fan-out.
 if(ui.teamMode)return;
 const dest=can(route)?route:'Inbox';
 persistRecord('notifications',{id:uid(),title,route:dest,audience:opts.audience||'management',member:opts.member||'',clientId:opts.clientId||'',context:opts.context||'',sourceId:opts.sourceId||'',ackRequired:!!opts.ackRequired,acknowledgedAt:'',dueAt:opts.dueAt||'',workspace:opts.workspace||'All Collectives',date:today(),createdAt:new Date().toISOString(),seen:false});
}
function checkOverdueHandoffs(){
 if(ui.teamMode||!previewFile)return;
 const now=today();
 for(const n of [...state.notifications]){
  if(n.ackRequired&&!n.acknowledgedAt&&n.dueAt&&n.dueAt<now&&!n.escalatedAt){
   persistRecord('notifications',{...n,escalatedAt:new Date().toISOString()});
   notifyWorkflow(`Overdue acknowledgement: ${n.title}`,'Inbox',{audience:'management',workspace:n.workspace,sourceId:n.id});
  }
 }
 for(const a of state.trainingAssignments||[]){
  if(a.status==='Completed'||!a.due||a.due>=now)continue;
  const context='training-overdue:'+a.id+':'+now;
  if(state.notifications.some(n=>n.context===context))continue;
  const name=v8Person(a.personId)?.name||'Team member';
  notifyWorkflow(`Training overdue: ${name}`,'Learning & Development',{audience:'hr',workspace:a.workspace,sourceId:a.id,context,ackRequired:true});
 }
 for(const r of state.performanceReviews||[]){
  if(r.status==='Completed'||!r.due||r.due>=now)continue;
  const context='review-overdue:'+r.id+':'+now;
  if(state.notifications.some(n=>n.context===context))continue;
  notifyWorkflow(`Review needs rescheduling: ${r.title}`,'Performance & Goals',{audience:'hr',workspace:r.workspace,sourceId:r.id,context,ackRequired:true});
 }
 for(const t of state.tasks){
  if(t.status==='Done'||!t.due||t.due>=now)continue;
  const idempotency='task-overdue:'+t.id+':'+now;
  if(state.notifications.some(n=>n.context===idempotency))continue;
  notifyWorkflow(`Overdue task: ${t.title}`,'My Work',{audience:'staff',member:t.assignee||'You',workspace:t.workspace,sourceId:t.id,context:idempotency,ackRequired:true});
 }
}
function fireRule(eventName,workspace){for(const rule of state.automations.filter(x=>x.active&&x.event===eventName&&(x.workspace==='All Collectives'||x.workspace===workspace))){notifyWorkflow(`${rule.name} · ${eventName}`,'Inbox',{workspace,audience:'management'})}}
let nxNavEpoch=0;let nxActiveTransition=null;let nxNextRouteMotion='';
function nxMotionDisabled(){
 const at=window.Atmosphere?.getEffective?.();
 return matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.dataset.atStatic==='true'
  || Boolean(at?.reduce||at?.motion===0||at?.performance==='eco');
}
function nxPerformMotion(update,kind='page'){
 const html=document.documentElement;
 if(nxActiveTransition){try{nxActiveTransition.skipTransition()}catch(_error){}nxActiveTransition=null;}
 if(nxMotionDisabled()){html.removeAttribute('data-nx-transition');update();return null;}
 html.dataset.nxTransition=kind;
 if(typeof document.startViewTransition==='function'){
  try{
   const transition=document.startViewTransition(update);
   transition.finished.catch(()=>{}).finally(()=>{if(nxActiveTransition===transition){nxActiveTransition=null;html.removeAttribute('data-nx-transition');}});
   nxActiveTransition=transition;
   return transition;
  }catch(_error){/* Browser fallback below */}
 }
 update();
 const panel=document.querySelector('#cc-content');
 if(panel&&typeof panel.animate==='function'){
  const frames=kind==='collective'
   ?[{opacity:0,filter:'blur(5px)',transform:'scale(1.015)'},{opacity:1,filter:'blur(0)',transform:'scale(1)'}]
   :kind==='detail'
    ?[{opacity:0,filter:'blur(3px)',transform:'translateX(9px)'},{opacity:1,filter:'blur(0)',transform:'none'}]
    :[{opacity:0,filter:'blur(5px)',transform:'translateY(7px)'},{opacity:1,filter:'blur(0)',transform:'none'}];
  const anim=panel.animate(frames,{duration:kind==='collective'?340:260,easing:'cubic-bezier(.22,1,.36,1)'});
  anim.finished.catch(()=>{}).finally(()=>{if(html.dataset.nxTransition===kind)html.removeAttribute('data-nx-transition')});
 }else html.removeAttribute('data-nx-transition');
 return null;
}
function routeTo(r, sectionId){
 if(r==='Overview'&&ui.workspace==='Civic Collective'&&can('Civic Overview'))r='Civic Overview';
 const nxThisEpoch=++nxNavEpoch;
 if(nxActiveTransition){try{nxActiveTransition.skipTransition()}catch(e){}}
 nxActiveTransition=null;
 if(!can(r)){toast('This role cannot access that module.');return}
 const changed=r!==ui.route;
 const update=()=>{
  if(nxThisEpoch!==nxNavEpoch)return;
  ui.route=r;ui.modal=null;ui.sidebar=false;ui.projectDetailId=null;ui.detailTaskId=null;
  location.hash=encodeURIComponent(r);
  render();
  const section=sectionId&&document.getElementById(sectionId);
  if(section){section.focus({preventScroll:true});section.scrollIntoView({block:'start'});}
  else{document.getElementById('cc-content')?.scrollTo({top:0,behavior:'instant'});window.scrollTo({top:0,behavior:'instant'});}
 };
 const kind=nxNextRouteMotion || (r==='Collective Assistant'?'detail':sectionId?'detail':'page');
 nxNextRouteMotion='';
 if(changed&&!ui.modal&&!ui.search&&!ui.sidebar)nxPerformMotion(update,kind);
 else update();
}
function clientOperationalHealth(client){const open=state.tickets.filter(t=>t.clientId===client.id&&t.status!=='Resolved');const overdue=state.tasks.filter(t=>clientForTime({projectId:t.projectId})===client.id&&t.status!=='Done'&&t.due<today());return open.some(t=>t.priority==='High')||overdue.length>=2?'At risk':open.length||overdue.length?'Needs attention':client.health;}
const buttonSelect=(kind,placeholder)=>`<select class="select" data-filter="${kind}"><option value="">${placeholder}</option>${[...new Set(scoped(kind).map(x=>x.status))].map(v=>`<option value="${esc(v)}" ${ui.filter===v?'selected':''}>${esc(v)}</option>`).join('')}</select>`;
function handoffMonitor(){
 if(ui.role!=='management'&&ui.role!=='hr')return '';
 const notices=scoped('notifications').filter(n=>n.ackRequired&&!n.acknowledgedAt);
 const shifts=scoped('schedules').filter(x=>x.status==='Needs coverage');
 const leave=scoped('leaveRequests').filter(x=>x.status==='Pending');
 const approvals=scoped('approvals').filter(x=>x.status==='Pending');
 const staffing=state.staffing.filter(x=>x.status==='Open');
 const clientIssues=ui.role==='management'?scoped('tickets').filter(x=>x.status!=='Resolved'):[];
 const billable=ui.role==='management'?scoped('times').filter(t=>t.status==='Approved'&&clientForTime(t)&&!state.invoices.some(i=>(i.timesheetIds||[]).includes(t.id))):[];
 const items=[
  ['Acknowledgements',notices.length,'Inbox','bell',notices.length?'Needs action':'On track'],
  ['Leave decisions',leave.length,'Scheduling & Leave','calendar',leave.length?'Pending':'On track'],
  ['Coverage gaps',shifts.length,'Scheduling & Leave','alert',shifts.length?'At risk':'On track'],
  ['Work approvals',approvals.length,'Approval Center','check',approvals.length?'Pending':'On track'],
  ['Open requisitions',staffing.length,'Talent Matching','users',staffing.length?'Open':'On track'],
  ...(ui.role==='management'?[['Client issues',clientIssues.length,'Client Success','message',clientIssues.length?'Needs attention':'On track'],['Approved hours to bill',billable.length,'Billing','card',billable.length?'Pending':'On track']]:[])
 ];
 return `<section class="card cc6-monitor"><div class="card-head"><div><h2>Connected operations</h2><p class="card-sub">Live preview snapshot of handoffs, owners and next actions</p></div><button class="btn small" data-go="Inbox">Review updates ${ic('arrow')}</button></div><div class="cc6-monitor-grid ${items.length===7?'is-seven':''}">${items.map(([name,count,dest,icon,tone])=>`<button class="cc6-monitor-tile" data-go="${esc(dest)}"><span class="cc6-monitor-icon">${ic(icon)}</span><span class="cc6-monitor-name">${esc(name)}</span><b>${count}</b>${statusPill(tone)}</button>`).join('')}</div><p class="smalltext muted">Counts reflect currently visible preview records. Production alerts require server delivery and acknowledgement receipts.</p></section>`;
}
function ccuRoleOverview(){
 if(ui.role==='client'){
  const projects=scoped('projects'),tickets=scoped('tickets'),deliverables=scoped('approvals').filter(a=>a.type==='Deliverable');
  return `<div class="ccu-role-intro"><span class="eyebrow">YOUR CLIENT WORKSPACE</span><h2>Project delivery at a glance</h2><p>Only company-authorized project progress and deliverable reviews are shown.</p></div><div class="ccu-summary">${metric('Projects',projects.length,'Your company','folder')}${metric('Awaiting review',deliverables.filter(a=>a.status==='Pending').length,'Client deliverables','check')}${metric('Open requests',tickets.filter(t=>t.status!=='Resolved').length,'Support follow-ups','message')}${metric('On track',projects.filter(p=>p.status==='On track').length,'Project-level health','target')}</div><div class="grid2"><div class="card">${cardHead('Your projects','Progress and review milestones',btn('Open projects','ccu-client-projects'))}${projects.map(p=>`<div class="ccu-client-line"><b>${esc(p.name)}</b>${statusPill(p.status)}<small>${Math.round(Number(p.progress)||0)}% complete</small></div>`).join('')||empty('No projects assigned.')}</div><div class="card">${cardHead('Next steps','Stay up to date without internal employee records')}${listRow('Review deliverables','View work requiring your approval','check',btn('Open approvals','ccu-client-approvals'))}${listRow('Support requests','Follow up with your account team','message',btn('Open support','ccu-client-support'))}</div></div>`;
 }
 if(ui.role==='hr'){
  const people=scoped('people'),candidates=scoped('candidates'),leave=scoped('leaveRequests'),times=scoped('times');
  return `<div class="ccu-role-intro"><span class="eyebrow">PEOPLE OPERATIONS</span><h2>Your HR action queue</h2><p>Recruitment, onboarding, leave and Partner/VA support. Client and Management dashboards are not available.</p></div><div class="ccu-summary">${metric('People',people.length,'HR personnel records','users')}${metric('In recruitment',candidates.filter(x=>x.stage!=='Hired').length,'Applicants in process','target')}${metric('Leave pending',leave.filter(x=>x.status==='Pending').length,'Requests to review','calendar')}${metric('Timesheets',times.filter(x=>x.status==='Submitted').length,'Workforce review queue','clock')}</div><div class="grid2"><div class="card">${cardHead('Recruitment pipeline','Upcoming actions',btn('Open HR','ccu-hr-people'))}${candidates.slice(0,5).map(c=>listRow(c.name,c.role,'users',statusPill(c.stage))).join('')||empty('No applicants in your workspace.')}</div><div class="card">${cardHead('People & availability','Review current workforce needs',btn('VA oversight','ccu-hr-vas'))}${people.slice(0,5).map(p=>listRow(p.name,p.role,'users',statusPill(p.status))).join('')||empty('No employee records.')}</div></div>`;
 }
 if(ui.role==='partner'){
  const tasks=scoped('tasks'),schedules=scoped('schedules'),open=tasks.filter(t=>t.status!=='Done');
  return `<div class="ccu-role-intro"><span class="eyebrow">MY WORKDAY</span><h2>Your work, without the noise</h2><p>Keep track of assigned tasks, shifts and your next steps.</p></div><div class="ccu-summary">${metric('Assigned tasks',tasks.length,'Only your records','list')}${metric('Due or overdue',open.filter(t=>t.due&&t.due<=today()).length,'Needs attention','alert')}${metric('Completed',tasks.filter(t=>t.status==='Done').length,'Your progress','check')}${metric('Scheduled shifts',schedules.length,'Your calendar','calendar')}</div><div class="grid2"><div class="card">${cardHead('My priorities','Work assigned to you',btn('Open tasks','ccu-partner-tasks'))}${open.slice(0,5).map(t=>listRow(t.title,`${projectName(t.projectId)} · ${dueLabel(t)}`,'list',statusPill(t.priority))).join('')||empty('Your work is clear.')}</div><div class="card">${cardHead('Shift and messages','Your next actions',btn('My Shift','ccu-partner-shift'))}${listRow('My Shift','Start work, take breaks, save a timesheet','clock')}${listRow('Inbox','Check your authorized messages','message',btn('Open inbox','ccu-inbox'))}</div></div>`;
 }
 return '';
}
function overview(){if(ui.role==='management')return adaptiveOverview();if(ui.role!=='management')return ccuRoleOverview();const projects=scoped('projects'),tasks=scoped('tasks'),clients=scoped('clients'),ap=scoped('approvals'),times=scoped('times');const openTasks=tasks.filter(t=>t.status!=='Done');const waitingAck=scoped('notifications').filter(n=>n.ackRequired&&!n.acknowledgedAt);
 const quickItems=ui.role==='client'?[['View projects','Projects','folder'],['Message team','Inbox','message'],['Deliverables','Files & Approvals','file']]:ui.role==='partner'?[['My tasks','My Work','list'],['Track time','Time & Attendance','clock'],['Messages','Inbox','message']]:[['Create a task','_task','plus'],['Review approvals','Files & Approvals','check'],['People & HR','People & HR','users']];
 return `<div class="metrics">${metric('Active projects',projects.length,'Across visible workspaces','folder')}${metric('Open tasks',openTasks.length,`${tasks.filter(t=>t.priority==='High'&&t.status!=='Done').length} high priority`,'list')}${metric(ui.role==='client'?'Open deliverables':'Pending approvals',ap.filter(x=>x.status==='Pending').length,'Items needing attention','check')}${metric(ui.role==='client'?'Projects on track':'Hours recorded',ui.role==='client'?projects.filter(x=>x.status==='On track').length:times.reduce((n,x)=>n+Number(x.hours||0),0).toFixed(1),ui.role==='client'?'Active delivery status':'Visible time entries','clock')}</div>
 <div class="grid2"><div class="card">${cardHead('Priority work','The work that needs attention first','<a data-go="My Work">View all tasks →</a>')}${openTasks.slice(0,5).map(t=>listRow(t.title,`${projectName(t.projectId)} · Due ${fmtDate(t.due)}`,'list',statusPill(t.priority),t.priority==='High'?'rose':'' )).join('')||empty('No outstanding tasks.')}</div>
 <div class="card quick-actions-card">${cardHead('Quick actions','Go straight to the work that matters')}<div class="quick-action-list">${quickItems.map(([label,to,iconName],i)=>`<button class="quick-action-btn ${i===0?'is-primary':''}" data-go="${to}"><span class="quick-action-icon">${ic(iconName)}</span><span class="quick-action-label">${esc(label)}</span><span class="quick-action-arrow">${ic('chevron')}</span></button>`).join('')}</div><div class="quick-action-summary"><span class="quick-summary-heading">Workspace snapshot</span><div class="quick-summary-stats"><div><b>${openTasks.length}</b><span>Open tasks</span></div><div><b>${ap.filter(x=>x.status==='Pending').length}</b><span>Awaiting approval</span></div><div><b>${waitingAck.length}</b><span>Updates to acknowledge</span></div></div><button class="quick-summary-link" data-go="My Work">Open My Work ${ic('chevron')}</button></div></div></div>
 ${handoffMonitor()}<div class="section-gap"></div><div class="grid2 equal cc14-balanced"><div class="card">${cardHead('Project health','Latest delivery progress','<a data-go="Projects">All projects →</a>')}${projects.slice(0,4).map(p=>`<div class="item-row"><div class="row-info"><b>${esc(p.name)}</b><small>${workspaceDot(p.workspace)} · ${esc(p.client||'Internal')}</small><div class="progress" style="margin-top:10px"><span style="width:${Number(p.progress)||0}%"></span></div></div><div class="righttext">${statusPill(p.status)}<small class="smalltext" style="display:block;margin-top:8px">${p.progress||0}%</small></div></div>`).join('')||empty('No projects yet.')}</div>
 <div class="card">${cardHead('Handoffs & recent activity','Open a notification to see the related work',btn('Open inbox','notifications'))}${scoped('notifications').filter(n=>!n.seen).slice(0,3).map(n=>`<button class="handoff-notice is-new" data-action="open-handoff" data-id="${esc(n.id)}"><span class="miniicon">${ic('bell')}</span><span class="handoff-copy"><b>${esc(n.title)}</b><small>${esc(n.workspace)} · ${esc(n.date)}</small></span>${ic('arrow')}</button>`).join('')}${scoped('activity').slice(0,3).map(a=>listRow(a.title,`${a.actor||'Member'} · ${new Date(a.date).toLocaleDateString('en-PH')}`,'activity','')).join('')||empty('No recent activity.')}</div></div>`}
// v8.3 - Views are projections of the existing Connect records, not a second project/task store.
const deliveryDue = p => !!p.due && p.due < today() && !['Done','Completed'].includes(p.status);
const dueLabel = p => !p.due ? 'No deadline' : deliveryDue(p) ? 'Overdue · '+fmtDate(p.due) : fmtDate(p.due);
function filteredProjects(){
 let list=[...scoped('projects')];const q=ui.projectQuery.trim().toLowerCase();
 if(q)list=list.filter(p=>[p.name,p.client,p.owner,p.workspace,p.status].join(' ').toLowerCase().includes(q));
 if(ui.projectStatus!=='All')list=list.filter(p=>p.status===ui.projectStatus);
 const period=ui.projectPeriod;
 if(ui.projectView==='timeline'&&period!=='all'){
  const now=new Date();const max=new Date(now);max.setDate(now.getDate()+(period==='7'?7:30));
  list=list.filter(p=>p.due&&new Date(p.due+'T12:00:00')<=max);
 }
 list.sort((a,b)=>ui.projectSort==='name'?a.name.localeCompare(b.name):ui.projectSort==='progress'?(Number(b.progress||0)-Number(a.progress||0)):(a.due||'9999').localeCompare(b.due||'9999'));
 return list;
}
function orbitProjectButton(p){return `<button type="button" class="btn small cc87-project-orbit" data-action="orbit-project" data-id="${esc(p.id)}" title="Open Collective Orbit for this project" aria-label="Open Collective Orbit for ${esc(p.name||'project')}">${ic('orbit')}</button>`;}
function projectTools(p){return `<div class="ccu-card-actions"><button type="button" class="btn small" data-action="ccu-project-open" data-id="${esc(p.id)}">Details</button>${ui.role==='management'?btn('Edit','edit-project',p.id)+orbitProjectButton(p):''}</div>`;}
function projectDetail(){
 const p=scoped('projects').find(x=>x.id===ui.projectDetailId);if(!p)return '';
 const tasks=scoped('tasks').filter(t=>t.projectId===p.id);
 return `<section class="ccu-detail card" aria-label="Selected project details">${cardHead('Project detail',p.name,btn('Close','ccu-project-close'))}<div class="ccu-detail-data"><span>${workspaceDot(p.workspace)}</span><span>${statusPill(p.status)}</span><span><b>Owner</b> ${esc(ui.role==='client'?'Project team':p.owner||'Unassigned')}</span><span><b>Due</b> ${esc(dueLabel(p))}</span><span><b>Progress</b> ${Math.min(100,Math.max(0,Number(p.progress)||0))}%</span></div>${ui.role==='client'?`<div class="ccu-inline-note">Updates shown here are project-level information. Internal task records remain private.</div>`:`<h3 class="ccu-subheading">Linked Connect tasks (${tasks.length})</h3>${tasks.map(t=>`<div class="ccu-task-mini"><div><b>${esc(t.title)}</b><small>${esc(t.assignee||'Unassigned')} · ${esc(dueLabel(t))}</small></div>${statusPill(t.status)}${orbitTaskButton(t)}</div>`).join('')||empty('No linked tasks.')}`}</section>`;
}
function projectRow(p){return `<article class="ccu-project-row ${deliveryDue(p)?'ccu-overdue':''}"><button type="button" class="ccu-project-name" data-action="ccu-project-open" data-id="${esc(p.id)}"><b>${esc(p.name)}</b><small>${esc(p.client||'Internal')} · ${esc(p.owner||'Unassigned')}</small></button><div>${workspaceDot(p.workspace)}</div><div>${statusPill(p.status)}${deliveryDue(p)?'<small class="ccu-alert">Overdue</small>':''}</div><div class="ccu-progress"><b>${Math.round(Number(p.progress)||0)}%</b><div class="progress"><span style="width:${Math.max(0,Math.min(100,Number(p.progress)||0))}%"></span></div></div><time datetime="${esc(p.due||'')}">${esc(dueLabel(p))}</time>${projectTools(p)}</article>`;}
function projectBoard(projects){
 const groups=['On track','In review','At risk','Completed', ...[...new Set(projects.map(p=>p.status))].filter(s=>!['On track','In review','At risk','Completed'].includes(s))];
 return `<div class="ccu-board" aria-label="Project board">${groups.map(g=>{const cards=projects.filter(p=>p.status===g);return `<section class="ccu-board-col"><header><b>${esc(g)}</b><span class="ccu-count">${cards.length}</span></header>${cards.map(p=>`<article class="ccu-board-card"><button type="button" class="ccu-project-name" data-action="ccu-project-open" data-id="${esc(p.id)}"><b>${esc(p.name)}</b><small>${esc(p.client||'Internal')}</small></button><div class="ccu-board-meta">${workspaceDot(p.workspace)} ${statusPill(p.status)}</div><div class="ccu-board-meta"><small>${esc(p.owner||'Unassigned')}</small><small class="${deliveryDue(p)?'ccu-alert':''}">${esc(dueLabel(p))}</small></div><div class="progress"><span style="width:${Math.max(0,Math.min(100,Number(p.progress)||0))}%"></span></div>${ui.role==='management'?`<label class="ccu-move">Move to <select aria-label="Change status of ${esc(p.name)}" data-ccu-project-status="${esc(p.id)}">${groups.map(st=>`<option value="${esc(st)}" ${st===p.status?'selected':''}>${esc(st)}</option>`).join('')}</select></label>`:''}${projectTools(p)}</article>`).join('')||`<p class="ccu-empty">No projects in this stage.</p>`}</section>`}).join('')}</div>`;
}
function projectTimeline(projects){
 const dated=projects.filter(p=>!!p.due),unscheduled=projects.filter(p=>!p.due);
 return `<div class="ccu-timeline" aria-label="Project deadline timeline"><div class="ccu-inline-note">Deadline view uses recorded due dates only. Start dates and dependencies are not estimated.</div>${dated.length?dated.map((p,i)=>`<div class="ccu-time-row"><div class="ccu-time-date"><time datetime="${esc(p.due)}">${fmtDate(p.due)}</time><i aria-hidden="true"></i></div><div class="ccu-time-card"><button type="button" data-action="ccu-project-open" data-id="${esc(p.id)}" class="ccu-project-name"><b>${esc(p.name)}</b><small>${esc(p.client||'Internal')}</small></button><div class="ccu-time-end">${statusPill(p.status)}${deliveryDue(p)?'<small class="ccu-alert">Overdue</small>':''}${projectTools(p)}</div></div></div>`).join(''):empty('No scheduled deadlines in this period.')}${unscheduled.length?`<div class="ccu-inline-note">${unscheduled.length} project(s) have no deadline and are omitted from the date timeline.</div>`:''}</div>`;
}
function projectsPage(){
 const all=scoped('projects');const projects=filteredProjects();const overdue=all.filter(deliveryDue);
 const statuses=['All',...[...new Set(all.map(p=>p.status))].sort()];
 return `<section class="ccu-summary" aria-label="Project snapshot">${metric('Visible projects',all.length,'Across authorized workspaces','folder')}${metric('At risk',all.filter(p=>p.status==='At risk').length,'Needs attention','alert')}${metric('Overdue',overdue.length,'Past recorded deadlines','clock')}${metric('Average progress',all.length?Math.round(all.reduce((n,x)=>n+(Number(x.progress)||0),0)/all.length)+'%':'—','Recorded project progress','chart')}</section>
 <section class="card ccu-projects" aria-label="Project portfolio">${cardHead('Project portfolio','One record across List, Board and Timeline',ui.role==='management'?btn('New project','add-project','','primary'):'')}
 <div class="ccu-project-controls"><div role="group" aria-label="Project view" class="ccu-segment">${[['list','List','list'],['board','Board','grid'],['timeline','Timeline','calendar']].map(([v,n,i])=>`<button type="button" data-action="ccu-project-view" data-id="${v}" aria-pressed="${ui.projectView===v}" class="${ui.projectView===v?'active':''}">${ic(i)} ${n}</button>`).join('')}</div><label class="ccu-search">${ic('search')}<span class="sr-only">Search projects</span><input data-ccu-project-search type="search" value="${esc(ui.projectQuery)}" placeholder="Search projects, owners or clients" autocomplete="off"></label><label class="ccu-select">Status <select data-ccu-project-filter>${statuses.map(st=>`<option ${ui.projectStatus===st?'selected':''}>${esc(st)}</option>`).join('')}</select></label><label class="ccu-select">Sort <select data-ccu-project-sort>${[['due','Deadline'],['name','Name'],['progress','Progress']].map(([v,n])=>`<option value="${v}" ${ui.projectSort===v?'selected':''}>${n}</option>`).join('')}</select></label>${ui.projectView==='timeline'?`<label class="ccu-select">Window <select data-ccu-project-period><option value="all" ${ui.projectPeriod==='all'?'selected':''}>All dates</option><option value="7" ${ui.projectPeriod==='7'?'selected':''}>Next 7 days + overdue</option><option value="30" ${ui.projectPeriod==='30'?'selected':''}>Next 30 days + overdue</option></select></label>`:''}</div>
 <div class="cc84-view-actions"><button class="btn small" type="button" data-action="cc84-save-view" data-id="projects">Save view</button>${adaptiveViews.projects?'<button class="btn small" data-action="cc84-restore-view" data-id="projects">Restore saved</button>':''}</div><p class="ccu-result" aria-live="polite">Showing ${projects.length} of ${all.length} authorized projects · ${ui.projectView==='timeline'?'Recorded deadlines':'Current records'}</p>
 ${ui.projectView==='list'?`<div class="ccu-project-list"><div class="ccu-list-head"><span>Project</span><span>Collective</span><span>Status</span><span>Progress</span><span>Deadline</span><span>Actions</span></div>${projects.length?projects.map(projectRow).join(''):empty('No projects match these filters. Try clearing your search.')}</div>`:ui.projectView==='board'?projectBoard(projects):projectTimeline(projects)}
 </section>`;
}

function nxTaskTitle(task){
 return `<button type="button" class="cc84-task-name nx-task-title" data-action="cc84-task-detail" data-id="${esc(task.id)}"><span>${esc(task.title)}</span><span class="nx-task-chevron" aria-hidden="true">${ic('chevron')}</span></button>`;
}
function nxTaskCompactMeta(task){
 const project=projectName(task.projectId);
 const due=task.due?new Date(`${task.due}T12:00:00`).toLocaleDateString('en-US',{month:'short',day:'numeric'}):'No due';
 const late=task.due&&deliveryDue(task);
 const pri=String(task.priority||'Normal');
 const full=`${project} · ${task.assignee||'Unassigned'} · ${task.due?fmtDate(task.due):'No due date'} · ${pri} priority`;
 return `<span class="nx-task-mini" title="${esc(full)}"><span class="nx-task-mini-project">${esc(project)}</span><span class="nx-task-mini-due ${late?'overdue':''}">${late?'Late · ':''}${esc(due)}</span><span class="nx-task-mini-priority ${pri==='High'?'high':''}">· ${esc(pri)}</span></span>`;
}
function nxTaskDate(task){
 if(!task.due)return '';
 const overdue=deliveryDue(task);
 return `<span class="nx-task-date ${overdue?'nx-overdue':''}">${overdue?'Overdue · ':''}<time datetime="${esc(task.due)}">${esc(fmtDate(task.due))}</time></span>`;
}
function myWork(){
 let tasks=scoped('tasks');let mine=ui.teamMode?tasks:(ui.role==='management'?tasks:tasks.filter(t=>t.assignee==='You'||ui.role==='hr'));
 const q=ui.taskQuery.trim().toLowerCase();if(q)mine=mine.filter(t=>[t.title,projectName(t.projectId),t.assignee].join(' ').toLowerCase().includes(q));
 if(ui.taskPriority!=='All')mine=mine.filter(t=>t.priority===ui.taskPriority);
 if(ui.taskStatus!=='All')mine=mine.filter(t=>t.status===ui.taskStatus);
 if(ui.taskGroup==='Today')mine=mine.filter(t=>t.status!=='Done'&&t.due&&t.due<=today());
 if(ui.taskGroup==='Upcoming')mine=mine.filter(t=>t.status!=='Done'&&(!t.due||t.due>today()));
 if(ui.taskGroup==='Blocked')mine=mine.filter(t=>t.status==='Blocked');
 if(ui.taskGroup==='Completed')mine=mine.filter(t=>t.status==='Done');
 const open=mine.filter(t=>t.status!=='Done'),overdue=open.filter(deliveryDue);
 mine.sort((a,b)=>(a.status==='Done')-(b.status==='Done')||(a.due||'9999').localeCompare(b.due||'9999'));
 return `<div class="nx-task-layout"><div class="ccu-summary">${metric('Visible tasks',mine.length,'Matching current filters','list')}${metric('High priority',open.filter(t=>t.priority==='High').length,'Open work','alert')}${metric('Overdue',overdue.length,'Past due dates','clock')}${metric('Completed',mine.filter(t=>t.status==='Done').length,'Verified task status','check')}</div><section class="card ccu-work">${cardHead('Task workspace','Clear ownership, priorities and next actions',ui.role!=='client'?btn('New task','add-task','','primary'):'')}
 <div class="cc84-task-groups" role="group" aria-label="Task focus">${['All','Today','Upcoming','Blocked','Completed'].map(g=>`<button type="button" data-action="cc84-task-group" data-id="${g}" aria-pressed="${ui.taskGroup===g}" class="${ui.taskGroup===g?'active':''}">${g}</button>`).join('')}</div><div class="ccu-task-filters"><label class="ccu-search">${ic('search')}<span class="sr-only">Search tasks</span><input type="search" data-ccu-task-search placeholder="Find a task or project" value="${esc(ui.taskQuery)}"></label><label class="ccu-select">Priority <select data-ccu-task-priority>${['All','High','Medium','Low'].map(v=>`<option ${v===ui.taskPriority?'selected':''}>${v}</option>`).join('')}</select></label><label class="ccu-select">Status <select data-ccu-task-status>${['All','To do','In progress','In review','Done'].map(v=>`<option ${v===ui.taskStatus?'selected':''}>${v}</option>`).join('')}</select></label><button class="btn small cc84-save-view" type="button" data-action="cc84-save-view" data-id="tasks">Save view</button>${adaptiveViews.tasks?'<button class="btn small" type="button" data-action="cc84-restore-view" data-id="tasks">Restore saved</button>':''}</div>
 <div class="ccu-task-list">${mine.length?mine.map(t=>`<article class="ccu-task-item ${t.status==='Done'?'is-done':''}"><label class="ccu-task-check"><input type="checkbox" data-check-task="${esc(t.id)}" aria-label="Mark ${esc(t.title)} complete" ${t.status==='Done'?'checked':''} ${ui.role==='client'?'disabled':''}></label><div class="ccu-task-main">${nxTaskTitle(t)}<small class="nx-task-meta"><span>${esc(projectName(t.projectId))}</span><span>${esc(t.assignee||'Unassigned')}</span></small>${nxTaskDate(t)}${nxTaskCompactMeta(t)}</div><div class="nx-task-controls"><div class="ccu-task-tags">${statusPill(t.status)}<span class="nx-priority nx-priority-${esc(String(t.priority||'Normal').toLowerCase())}" aria-label="Priority: ${esc(t.priority||'Normal')}">${esc(t.priority||'Normal')}</span></div><div class="ccu-card-actions">${ui.role!=='client'?btn('Edit','edit-task',t.id):''}${orbitTaskButton(t)}</div></div></article>`).join(''):empty('No tasks match the current filters.')}</div>${ui.orbitTaskId?orbitTaskPanel(ui.orbitTaskId):''}</section></div>`;
}
function timerLiveHtml(t){
 const elapsed=workedSeconds(t);
 return `<div class="timer-clockline"><div><span class="timer-small-label">${t?.status==='paused'?'WORK PAUSED':t?.status==='break'?'ON BREAK · WORK PAUSED':t?'FOCUSED WORK SESSION':'READY TO START'}</span><h2 id="timer-live" role="timer" aria-live="off">${clockfmt(elapsed)}</h2><span class="timer-secondary">Working time · breaks excluded</span></div><span class="timer-activity ${t?.status==='break'?'is-break':t?'is-active':''}">${ic(t?.status==='paused'?'pause':t?.status==='break'?'coffee':t?'activity':'clock')} ${t?.status==='paused'?'Paused':t?.status==='break'?'On break':t?'Clock running':'Not running'}</span></div>`;
}
function breakButtons(t){return Object.entries(BREAK_TYPES).map(([k,b])=>{
 const active=t?.status==='break'&&t.breakType===k;
 const used=t?.breaks?.some(v=>v.type===k);
 const min=k==='lunch'?lunchMinutes:b.minutes;
 return `<button class="break-option ${active?'is-current':''} ${used?'is-taken':''}" data-action="${active?'end-break':'start-break'}" data-id="${esc(k)}" ${!t||ui.nxTimerBusy||(t.status==='break'&&!active)||t.status==='paused'||used?'disabled':''} aria-label="${active?'End':used?'Taken:':'Start'} ${esc(b.name)}"><span class="break-icon">${ic(b.icon)}</span><span class="break-option-copy"><b>${esc(b.name)}</b><small>${used?'Taken':active?'Tap to return to work':min+' min planned'}</small></span>${active?ic('play'):used?ic('check'):!t?ic('lock'):ic('arrow')}</button>`;
 }).join('')}
function timesPage(){let times=scoped('times'),sum=times.reduce((n,x)=>n+Number(x.hours||0),0),approved=times.filter(x=>x.status==='Approved').reduce((n,x)=>n+Number(x.hours||0),0);let timer=ui.timer;const timerProjects=[...scoped('projects')];if(timer?.serverOwned&&!timerProjects.some(project=>project.id===timer.projectId)){const activeProject=state.projects.find(project=>project.id===timer.projectId);if(activeProject)timerProjects.push(activeProject);}const timerUnavailable=!timer&&(ui.nxTimerBusy||ui.teamMode&&!ui.nxTimerEnabled||!timerProjects.length);const plannedShift=scoped('schedules').find(x=>x.member==='You'&&x.date===today());
 return `${plannedShift?`<div class="shift-context">${ic('calendar')} <div><b>Today’s assigned shift · ${esc(plannedShift.start)}–${esc(plannedShift.end)}</b><small>${esc(plannedShift.timezone)} · This is the planned schedule, not a payroll calculation.</small></div><button class="btn small" data-go="Scheduling & Leave">View schedule</button></div>`:''}<div class="nx-time-layout"><div class="metrics">${metric('Total tracked',sum.toFixed(1)+' h','Recorded work only','clock')}${metric('Approved hours',approved.toFixed(1)+' h','Ready for billing review','check')}${metric('Awaiting review',times.filter(x=>x.status==='Submitted').length,'Submitted timesheets','alert')}${metric('Draft entries',times.filter(x=>x.status==='Draft').length,'Not yet submitted','file')}</div>
 <div class="grid2 equal time-workspace"><section class="timer-card" aria-label="Work and break timer"><div class="timer-header"><div><span class="timer-small-label">TIME & ATTENDANCE</span><h3>My work session</h3></div>${ic('clock')}</div>${timerLiveHtml(timer)}
 <div class="timer-project-row"><label for="timer-project">Tracking project</label><select class="select" id="timer-project" aria-describedby="timer-availability" ${timer||ui.nxTimerBusy||!timerProjects.length?'disabled':''}>${!timerProjects.length?'<option value="">No projects available in this workspace</option>':''}${timerProjects.map(p=>`<option value="${esc(p.id)}" ${timer?.projectId===p.id?'selected':''}>${esc(p.name)}</option>`).join('')}</select></div>
 <div class="timer-primary-actions">${timer?`<button class="btn timer-end" data-action="stop-timer" ${ui.nxTimerBusy?'disabled':''}>${ic('check')} End shift & save work</button>${timer.serverOwned?`<button class="btn" data-action="${timer.status==='paused'?'resume-work':'pause-work'}" ${ui.nxTimerBusy||timer.status==='break'?'disabled':''}>${ic(timer.status==='paused'?'play':'pause')} ${timer.status==='paused'?'Resume work':'Pause work'}</button>`:''}`:`<button class="btn timer-start" data-action="start-timer" aria-describedby="timer-availability" ${timerUnavailable?'disabled':''}>${ic('play')} Start work timer</button>`}</div>
 <p class="timer-footnote" id="timer-availability" role="status">${ui.nxTimerError?esc(ui.nxTimerError):ui.teamMode&&ui.nxTimerEnabled?(timer?'Server session active. Pauses and breaks are excluded; end the shift to save a draft.':'Connected to the staging time pilot. Time is measured by the server.'):ui.teamMode&&!timer?'Shared time tracking is not enabled for this account. No work time is being recorded.':!timerProjects.length&&!timer?'Add an authorized project before starting a work timer.':timer?'Ending the shift saves worked hours as a draft timesheet.':'Work timer tracks billable time separately from breaks.'}</p></section>
 <section class="card break-panel">${cardHead('Take a proper break','Two 15-minute coffee breaks per shift, plus lunch.')}
 <div class="break-summary" aria-live="polite"><span>${ic('pause')} Planned rest</span><b>30 min coffee + ${lunchMinutes} min lunch</b></div>
 <div class="break-list">${breakButtons(timer)}</div><p id="break-nudge" class="break-nudge ${breakNudge(timer)?'is-visible':''}" role="status">${esc(breakNudge(timer))}</p>
 ${timer?.status==='break'?`<div class="break-in-progress" role="status"><div><b>${esc(BREAK_TYPES[timer.breakType]?.name||'Break')} in progress</b><small>Remaining planned time</small></div><strong id="break-remaining">${clockfmt(Math.max(0,breakDuration(timer.breakType)-ongoingBreakSeconds(timer)))}</strong></div>`:''}
 <div class="break-preferences"><label for="lunch-length">Lunch duration</label><select class="select" id="lunch-length" ${timer?.serverOwned&&timer.status==='break'?'disabled':''} aria-label="Choose planned lunch duration"><option value="30" ${lunchMinutes===30?'selected':''}>30 minutes</option><option value="45" ${lunchMinutes===45?'selected':''}>45 minutes</option><option value="60" ${lunchMinutes===60?'selected':''}>60 minutes</option></select></div>
 <div class="break-tool-row"><button class="btn small" data-action="enable-break-alerts">${ic('bell')} ${typeof Notification!=='undefined'&&Notification.permission==='granted'?'Alerts enabled':'Enable break alerts'}</button><button class="btn small" data-action="floating-workpad">${ic('clock')} Floating timer & tasks</button></div>
 <details class="break-guidance"><summary>${ic('shield')} How break tracking works <span class="break-guidance-caret" aria-hidden="true">⌄</span></summary><div class="break-guidance-content"><p class="break-tool-help">Breaks never end automatically. Alerts are best-effort while the app runs; closing the app requires a future push scheduler. The in-app workpad works across pages; the separate always-on-top window needs a compatible desktop browser.</p><p class="break-note">${ic('shield')} Breaks pause work tracking; actual break durations are saved in the timesheet. The timer won't force-end a break.</p></div></details></section></div></div>
 <div class="section-gap"></div><div class="card">${cardHead('Timesheet workflow','Clear steps from draft to approval')}
 <div class="time-flow">${[['Draft','Review your entry before sending','file'],['Submitted','Manager checks your work hours','clock'],['Approved','Ready for billing reconciliation','check'],['Rejected','Adjust and resubmit','alert']].map(([n,d,i])=>`<div class="time-flow-step"><span class="miniicon">${ic(i)}</span><b>${n}</b><small>${d}</small></div>`).join('')}</div></div>
 <div class="section-gap"></div><div class="card" id="nx-timesheet-entries" tabindex="-1">${cardHead('Timesheet entries','Break minutes are excluded from tracked work hours',btn('Manual entry','add-time','','primary'))}${table(['Member','Project','Date','Work hours','Breaks','Notes','Status','Actions'],times.map(t=>`<tr><td><b>${esc(t.member)}</b></td><td>${esc(projectName(t.projectId))}</td><td>${fmtDate(t.date)}</td><td>${t.timeSource==='server_timer'?`<span class="nx-time-exact" title="${Number(t.hours||0).toFixed(4)} hours">${clockfmt(Number(t.workSeconds)||0)}</span>`:Number(t.hours||0).toFixed(2)}</td><td>${t.breaks?.length?esc(Math.round(t.breaks.reduce((n,b)=>n+Number(b.seconds||0),0)/60)+' min · '+t.breaks.length+' breaks'):'—'}</td><td>${esc(t.note)}</td><td>${statusPill(t.status)}</td><td>${t.timeSource==='server_timer'&&ui.teamMode&&t.subjectUserId!==ui.session?.user.id?(['Draft','Returned'].includes(t.status)?'Owner submits':'—'):t.status==='Draft'?btn('Submit','submit-time',t.id):['Rejected','Returned'].includes(t.status)?btn('Resubmit','submit-time',t.id):'—'}</td></tr>`))}</div>`;
}

const candidateStages=['Applied','Screening','Interview','Offer','Hired'];
function nextCandidateStage(stage){
 return candidateStages[Math.min(candidateStages.indexOf(stage)+1,candidateStages.length-1)];
}
function peoplePage(){
 const people=scoped('people'),candidates=scoped('candidates');
 const filters=['All',...candidateStages];
 const selected=ui.candidateStage||'All';
 const shown=selected==='All'?candidates:candidates.filter(c=>c.stage===selected);
 const stageAction=c=>{if(c.stage==='Hired')return '';const next=nextCandidateStage(c.stage);const label=next==='Hired'?'Mark hired':'Move to '+next;return `<button type="button" class="btn small" data-action="next-candidate" data-id="${esc(c.id)}" aria-label="${esc(label+' — '+c.name)}"><span class="nx-candidate-action-full">${esc(label)}</span><span class="nx-candidate-action-short" aria-hidden="true">→ ${esc(next)}</span></button>`;};
 const directory=cardHead('Team directory','Members in this workspace',btn('Add member','add-person','','primary'));
 const pipeline=cardHead('Recruitment pipeline','Filter by stage to find a candidate.',btn('Add candidate','add-candidate','','primary'));
 return `<div class="metrics nx-route-metrics">${metric('Team members',people.length,'Active and onboarding','users')}${metric('Applicants',candidates.length,'Candidate pipeline','briefcase')}${metric('Interviews',candidates.filter(x=>x.stage==='Interview').length,'Next hiring step','calendar')}${metric('Offers',candidates.filter(x=>x.stage==='Offer').length,'Awaiting resolution','file')}</div>
 <div class="grid2 equal cc14-balanced nx-people-layout"><section class="card nx-people-directory">${directory}${people.map(p=>`<div class="item-row nx-directory-row"><div class="avatar">${esc(initials(p.name))}</div><div class="row-info"><b>${esc(p.name)}</b><small>${esc(p.role)} · ${esc(p.email)}</small></div>${statusPill(p.status)}</div>`).join('')||empty('No team members.')}</section>
 <section class="card nx-recruitment">${pipeline}<div class="nx-stage-filters" role="group" aria-label="Filter candidates by stage">${filters.map(stage=>`<button type="button" class="btn" data-action="nx-candidate-stage" data-id="${esc(stage)}" aria-pressed="${stage===selected}">${esc(stage)} <b>${stage==='All'?candidates.length:candidates.filter(c=>c.stage===stage).length}</b></button>`).join('')}</div>
 <div class="nx-candidates">${shown.map(c=>`<article class="nx-candidate"><div><b>${esc(c.name)}</b><small>${esc(c.role)}</small><small>${esc(c.email)}</small></div><div class="nx-candidate-actions">${statusPill(c.stage)}${stageAction(c)}</div></article>`).join('')||empty(selected==='All'?'No candidates yet.':'No candidates at this stage.')}</div></section></div>
 <details class="card nx-candidate-board"><summary>Candidate board</summary><div class="kanban">${candidateStages.map(stage=>`<div class="kanban-col"><div class="kanban-col-head">${esc(stage)}<span class="pill">${candidates.filter(c=>c.stage===stage).length}</span></div>${candidates.filter(c=>c.stage===stage).map(c=>`<div class="kanban-card"><b>${esc(c.name)}</b><p>${esc(c.role)}</p>${stageAction(c)}</div>`).join('')||'<small class="muted">No candidates</small>'}</div>`).join('')}</div></details>`;
}
function clientsPage(){const clients=scoped('clients');return `<div class="metrics">${metric('Client accounts',clients.length,'Visible accounts','briefcase')}${metric('Healthy',clients.filter(x=>x.health==='Healthy').length,'Stable relationships','check')}${metric('Needs attention',clients.filter(x=>clientOperationalHealth(x)!=='Healthy').length,'Review accounts','alert')}${metric('Monthly value',money(clients.reduce((n,x)=>n+Number(x.monthly||0),0)),'Sample contract values','dollar')}</div><div class="card">${cardHead('Client relationships','Account owners, contracts, renewals and health',btn('New client','add-client','','primary'))}${table(['Client','Primary contact','Collective','Health','Monthly value','Renewal',''],clients.map(c=>`<tr><td><b>${esc(c.name)}</b><small class="smalltext" style="display:block">${esc(c.email)}</small></td><td>${esc(c.contact)}</td><td>${workspaceDot(c.workspace)}</td><td>${statusPill(clientOperationalHealth(c))}</td><td>${money(c.monthly)}</td><td>${fmtDate(c.renewal)}</td><td>${btn('Edit','edit-client',c.id)}</td></tr>`))}</div><div class="section-gap"></div><div class="feature-tiles"><div class="feature-tile"><b>Client portal</b><p>Use client-scoped sign-ins, project status, deliverable reviews, and messages. Server-side access is essential.</p></div><div class="feature-tile"><b>Renewal tracking</b><p>Monitor contracts and account health; trigger reminders when a renewal is approaching.</p></div><div class="feature-tile"><b>Service level oversight</b><p>Pair account metrics with tickets, deliverables, and response-time targets.</p></div></div>`}
// v9.1: Connected-feeling conversations, deliberately limited to local preview records.
// Live messaging requires separate membership validation, RLS policies, realtime fanout and private storage.
let cc91Messenger={thread:null,filter:'',view:'all',draft:'',attachment:null,read:new Set(),pinned:new Set()};
try {cc91Messenger.read=new Set(JSON.parse(localStorage.getItem('cc91:read-threads')||'[]'));cc91Messenger.pinned=new Set(JSON.parse(localStorage.getItem('cc91:pinned-threads')||'[]'))}catch{}
const cc91SavePrefs=()=>{try{localStorage.setItem('cc91:read-threads',JSON.stringify([...cc91Messenger.read]));localStorage.setItem('cc91:pinned-threads',JSON.stringify([...cc91Messenger.pinned]))}catch{}};
const cc91Time=m=>m.createdAt||`${m.date||today()}T12:00:00`;
function cc91Threads(){
 const threads=new Map();
 for(const m of scoped('messages')){
  const id=String(m.threadId||('legacy-'+m.id));
  if(!threads.has(id))threads.set(id,{id,type:m.threadType||'group',name:m.groupName||m.title||m.sender||'Conversation',workspace:m.workspace||'Job Collective',participants:m.participants||[],messages:[]});
  threads.get(id).messages.push(m);
 }
 return [...threads.values()].map(t=>{t.messages.sort((a,b)=>cc91Time(a).localeCompare(cc91Time(b)));t.latest=t.messages.at(-1);t.unread=!cc91Messenger.read.has(t.id)&&t.messages.some(m=>m.unread&&m.sender!=='You');return t;}).sort((a,b)=>Number(cc91Messenger.pinned.has(b.id))-Number(cc91Messenger.pinned.has(a.id))||cc91Time(b.latest).localeCompare(cc91Time(a.latest)));
}
function cc91Recipients(){
 if(ui.role==='client')return [{id:'operations',name:'Operations support',role:'Account support',workspace:'Job Collective'}];
 const people=state.people.filter(p=>ui.workspace==='All Collectives'||p.workspace===ui.workspace);
 return [{id:'operations',name:'Operations',role:'Internal coordination',workspace:'Job Collective'},...people.filter(p=>ui.role!=='partner'||p.workspace===ui.workspace).map(p=>({id:p.id,name:p.name,role:p.role,workspace:p.workspace})),...(ui.role==='management'?state.clients.filter(c=>ui.workspace==='All Collectives'||ui.workspace===c.workspace).map(c=>({id:'client-'+c.id,name:c.contact+' · '+c.name,role:'Client contact',workspace:c.workspace,clientId:c.id})):[])];
}
function cc91Avatar(name,type='direct'){
 const letters=String(name||'Team').split(/[\s·]+/).filter(Boolean).slice(0,2).map(s=>s[0].toUpperCase()).join('');
 return `<span class="cc91-avatar ${type==='group'?'is-group':''}" aria-hidden="true">${type==='group'?ic('users'):esc(letters||'C')}</span>`;
}
function cc91Image(m){const a=m.attachment;
 if(!a||!/^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(a.dataUrl||'')||a.dataUrl.length>950000)return '';
 return `<div class="cc91-image-wrap"><img src="${esc(a.dataUrl)}" alt="Attached image: ${esc(a.name||'image')}" loading="lazy"/><small>${esc(a.name||'Image attachment')}</small></div>`;
}
function cc91Stamp(date){const d=new Date(date);return Number.isFinite(d.getTime())?d.toLocaleTimeString('en-PH',{hour:'numeric',minute:'2-digit'}):'';}

/* Local-only richer messaging. Live transport and notifications need server authorization. */
function cc14MentionCandidates(t){if(!t)return [];return cc91Recipients().filter(p=>p.workspace===t.workspace && (t.type==='group'||t.type==='direct'?t.participants?.includes(p.id):false));}
function cc14UpdateMentionMenu(textarea){const menu=document.getElementById('cc14-mention-menu');if(!menu)return;const t=cc91Threads().find(t=>t.id===cc91Messenger.thread);const text=textarea.value.slice(0,textarea.selectionStart||0);const match=text.match(/(?:^|\s)@([\w\- ]{0,26})$/);if(!match){menu.hidden=true;return;}const q=match[1].trim().toLowerCase();const people=cc14MentionCandidates(t).filter(p=>p.name.toLowerCase().includes(q)).slice(0,6);menu.innerHTML=people.map(p=>`<button type="button" class="cc14-mention-option" data-action="cc14-insert-mention" data-id="${esc(p.id)}"><span class="cc91-avatar">${esc(initials(p.name))}</span><span><strong>${esc(p.name)}</strong><small>${esc(p.role)} · ${esc(p.workspace)}</small></span></button>`).join('')||'<span class="cc14-help">No eligible teammate in this conversation.</span>';menu.hidden=false;}
function cc14SelectMention(id){const t=cc91Threads().find(t=>t.id===cc91Messenger.thread),p=cc14MentionCandidates(t).find(p=>p.id===id);if(!p)return toast('This teammate is not in your conversation.');const el=document.getElementById('cc91-compose-text');if(!el)return;const at=el.selectionStart||0,pre=el.value.slice(0,at),post=el.value.slice(at);const match=pre.match(/@([\w\- ]{0,26})$/);if(!match)return;const start=pre.length-match[0].length;el.value=pre.slice(0,start)+'@'+p.name+' '+post;cc91Messenger.draft=el.value;document.getElementById('cc14-mention-menu').hidden=true;el.focus();el.setSelectionRange(start+p.name.length+2,start+p.name.length+2);}
function cc14RenderBody(m){let raw=esc(String(m.body||''));raw=raw.replace(/https:\/\/[^\s<]+/gi,text=>{const url=text.replace(/&amp;/g,'&');try{const u=new URL(url);if(u.protocol!=='https:')return text;return `<a class="cc14-message-link" target="_blank" rel="noopener noreferrer nofollow" href="${esc(u.href)}">${text}</a>`}catch{return text}});for(const p of (m.mentions||[])){const name=esc(p.name),safe=name.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');raw=raw.replace(new RegExp('@'+safe+'(?![\\w])','g'),`<span class="cc14-mention">@${name}</span>`)}return raw.replace(/\n/g,'<br>')}
function cc14ChatExtras(m){let v='';const a=m.attachment;if(a&&a.kind==='file')v+=`<div class="cc14-message-doc">${ic('file')}<span><strong>${esc(a.name)}</strong><small>${(Number(a.size)/1024).toFixed(1)} KB · Preview metadata only · no upload</small></span></div>`;if(m.location){const loc=m.location;v+=`<div class="cc14-message-geo">${ic('map-pin')} <b>${esc(loc.label)}</b>${loc.link?` · <a href="${esc(loc.link)}" target="_blank" rel="noopener noreferrer">View map link</a>`:''}<small>Shared location · preview only</small></div>`}if(m.mentions?.length)v+=`<div class="cc14-help">Mentioned: ${m.mentions.map(x=>esc(x.name)).join(', ')} · notification preview only</div>`;return v;}
async function cc14PickChatFile(input){const file=input.files?.[0];if(!file||ui.teamMode)return;const isImage=input.id==='cc14-image-input';const allowed=isImage?['image/png','image/jpeg','image/webp']:['application/pdf','application/vnd.openxmlformats-officedocument.wordprocessingml.document','text/plain'];const limit=isImage?600000:5*1024*1024;if(!allowed.includes(file.type)||file.size>limit){input.value='';return toast(isImage?'PNG/JPG/WebP under 600 KB only.':'PDF, DOCX, or TXT under 5 MB only.')}const draft=document.getElementById('cc91-compose-text')?.value||'';if(isImage){const reader=new FileReader();reader.onload=()=>{cc91Messenger.attachment={name:file.name.slice(0,90),type:file.type,kind:'image',size:file.size,dataUrl:String(reader.result||'')};cc91Messenger.draft=draft;render()};reader.onerror=()=>toast('Unable to read image');reader.readAsDataURL(file)}else{cc91Messenger.attachment={name:file.name.slice(0,90),type:file.type,kind:'file',size:file.size,previewOnly:true};cc91Messenger.draft=draft;render();toast('File name staged in preview; the file itself was not uploaded.')}}
function cc14LocationModal(){return `<div class="modal-backdrop" data-action="close-backdrop"><section class="modal cc14-geo-modal" role="dialog" aria-modal="true" aria-label="Share a location"><header><div><h2>Share a location</h2><p>Paste a map link or describe the location. Location is never collected automatically.</p></div><button class="circlebtn" data-action="close-modal" aria-label="Close">${ic('close')}</button></header><form id="cc14-location-form"><label>Location name or address<input name="label" placeholder="e.g. Ayala Avenue, Makati" maxlength="180" required/></label><label>Map link (optional, HTTPS only)<input type="url" name="link" placeholder="https://maps.google.com/..." maxlength="700"/></label><div class="cc14-apply-note">Only share a location you intend to disclose to members of this conversation. No GPS permission is requested.</div><footer><button class="btn" type="button" data-action="close-modal">Cancel</button><button class="btn primary" type="submit">Add location to message</button></footer></form></section></div>`}
function cc14SubmitLocation(form){const data=new FormData(form),link=String(data.get('link')||'').trim(),label=String(data.get('label')||'').trim();if(link){try{if(new URL(link).protocol!=='https:')throw 0}catch{return toast('Use a valid HTTPS link.')}}if(!label)return toast('Enter a location.');cc91Messenger.location={label:label.slice(0,180),link:link.slice(0,700)};ui.modal=null;render();toast('Location added to your draft; no GPS tracking.');}

function cc91InboxView(){
 const all=cc91Threads();
 const matches=all.filter(t=>[t.name,t.latest?.body,t.workspace].join(' ').toLowerCase().includes(cc91Messenger.filter.toLowerCase())&&(cc91Messenger.view==='all'||(cc91Messenger.view==='unread'&&t.unread)||(cc91Messenger.view==='groups'&&t.type==='group')));
 if(!cc91Messenger.thread&&all.length&&window.innerWidth>700)cc91Messenger.thread=all[0].id;
 const active=all.find(t=>t.id===cc91Messenger.thread);
 const items=matches.map(t=>`<button type="button" class="cc91-thread ${active?.id===t.id?'is-active':''}" data-action="cc91-select-thread" data-id="${esc(t.id)}" aria-pressed="${active?.id===t.id}">
  ${cc91Avatar(t.name,t.type)}<span class="cc91-thread-copy"><strong>${esc(t.name)}</strong><small>${esc(t.latest?.body?.trim()?.slice(0,76)|| (t.latest?.attachment?'Photo':'Start a conversation'))}</small></span><span class="cc91-thread-trail"><span>${esc(cc91Stamp(cc91Time(t.latest)))}</span>${t.unread?'<i class="cc91-unread-dot" aria-label="Unread"></i>':''}${cc91Messenger.pinned.has(t.id)?'<span class="cc91-pin-mark" aria-label="Pinned">●</span>':''}</span></button>`).join('')||'<div class="cc91-inbox-empty">No conversations match this filter.</div>';
 const bubbles=active?.messages.map(m=>{const mine=m.sender==='You'||(ui.teamMode&&m.sender===ui.session?.user?.email);
  return `<div class="cc91-msg ${mine?'is-mine':'is-theirs'}"><div class="cc91-bubble"><span class="cc91-sender">${esc(m.sender||'Team member')}</span>${m.title&&m.id.startsWith('m')?`<strong class="cc91-subject">${esc(m.title)}</strong>`:''}${m.body?`<p>${cc14RenderBody(m)}</p>`:''}${cc91Image(m)}${cc14ChatExtras(m)}<small class="cc91-timestamp">${esc(cc91Stamp(cc91Time(m)))} · ${ui.teamMode?'Server preview':'Local preview'}</small></div></div>`;
 }).join('');
 return `<div class="cc91-wrap ${active?'has-thread':''}" aria-label="Messages workspace">
  <section class="cc91-conversations card"><header class="cc91-conv-header"><div><div class="cc91-kicker">NEXUS / MESSAGES</div><h2>Messages</h2><p>Direct messages & team conversations</p></div><button class="cc91-icon-btn" type="button" data-action="cc91-new-conversation" aria-label="New conversation" title="New conversation">${ic('plus')}</button></header>
   <label class="cc91-search">${ic('search')}<input id="cc91-message-search" type="search" placeholder="Search people and conversations" aria-label="Search conversations" value="${esc(cc91Messenger.filter)}" autocomplete="off"/></label>
   <div class="cc91-filters" role="group" aria-label="Conversation filters">${[['all','All'],['unread','Unread'],['groups','Groups']].map(([key,label])=>`<button type="button" data-action="cc91-filter" data-id="${key}" class="${cc91Messenger.view===key?'is-active':''}" aria-pressed="${cc91Messenger.view===key}">${label}</button>`).join('')}</div>
   <div class="cc91-conv-list">${items}</div><button class="cc91-start-btn" type="button" data-action="cc91-new-conversation">${ic('plus')} New message or group</button>
  </section>
  <section class="cc91-chat card ${active?'':'is-empty'}" aria-label="Conversation">
   ${active?`<header class="cc91-chat-header"><button class="cc91-back cc91-icon-btn" type="button" data-action="cc91-back" aria-label="Back to conversations">${ic('chevron')}</button>${cc91Avatar(active.name,active.type)}<div class="cc91-chat-title"><h2>${esc(active.name)}</h2><small>${active.type==='group'?'Group · ':'Direct message · '}${esc(active.workspace)} · ${active.messages.length} message${active.messages.length===1?'':'s'}${active.messages[0]?.context?' · '+esc(active.messages[0].context):''}</small></div><button class="cc91-icon-btn" type="button" data-action="cc91-pin" data-id="${esc(active.id)}" title="${cc91Messenger.pinned.has(active.id)?'Unpin':'Pin'} conversation" aria-label="${cc91Messenger.pinned.has(active.id)?'Unpin':'Pin'} conversation">${ic('target')}</button></header>
    ${!ui.teamMode?`<div class="cc91-simbar"><span>Sample conversation · preview mode</span><button type="button" data-action="cc91-simulate-reply">${ic('message')} Try sample reply</button></div>`:''}
    <div class="cc91-bubbles" id="cc91-chat-scroll"><div class="cc91-privacy-note">Preview only · messages and files are not delivered.</div>${bubbles}</div>
    <div class="cc91-composer"><form id="cc91-send-form"><label class="cc91-compose-label" for="cc91-compose-text">Message ${esc(active.name)}</label><textarea id="cc91-compose-text" name="message" maxlength="4000" rows="2" placeholder="Write a message, paste a link, or type @ to mention a teammate…" ${ui.teamMode?'disabled':''}>${esc(cc91Messenger.draft)}</textarea><div class="cc14-mention-menu" id="cc14-mention-menu" role="listbox" hidden></div><div class="cc14-attachchips">${cc91Messenger.attachment?`<span class="cc14-attachchip">${ic('paperclip')} ${esc(cc91Messenger.attachment.name)}<button type="button" data-action="cc14-remove-attachment" aria-label="Remove attachment">×</button></span>`:''}${cc91Messenger.location?`<span class="cc14-attachchip">${ic('map-pin')} ${esc(cc91Messenger.location.label)}<button type="button" data-action="cc14-remove-location" aria-label="Remove location">×</button></span>`:''}</div><div class="cc91-compose-actions"><div class="cc14-message-toolbar"><button type="button" class="cc14-tool" data-action="cc14-attach-photo" ${ui.teamMode?'disabled':''} title="Attach photo" aria-label="Attach photo">${ic('image')}<span class="cc14-tool-text">Photo</span></button><button type="button" class="cc14-tool" data-action="cc14-attach-file" ${ui.teamMode?'disabled':''} title="Attach file" aria-label="Attach file">${ic('paperclip')}<span class="cc14-tool-text">File</span></button><button type="button" class="cc14-tool" data-action="cc14-open-location" ${ui.teamMode?'disabled':''} title="Attach location" aria-label="Attach location">${ic('map-pin')}<span class="cc14-tool-text">Location</span></button><button type="button" class="cc14-tool" data-action="cc14-show-mentions" ${ui.teamMode?'disabled':''} title="Mention teammate" aria-label="Mention teammate"><span class="cc14-at-mark" aria-hidden="true">@</span><span class="cc14-tool-text">Mention</span></button><input id="cc14-image-input" class="cc14-hidden-file" type="file" accept="image/png,image/jpeg,image/webp" ${ui.teamMode?'disabled':''}/><input id="cc14-file-input" class="cc14-hidden-file" type="file" accept=".pdf,.docx,.txt,application/pdf,text/plain,application/vnd.openxmlformats-officedocument.wordprocessingml.document" ${ui.teamMode?'disabled':''}/></div><button class="btn primary" type="submit" ${ui.teamMode?'disabled':''}>${ic('arrow')} Send</button></div><div class="cc14-help">${ui.teamMode?'Live messaging awaits secure backend and notification fan-out':'Preview only · @mentions are recorded in this browser · no messages or files are delivered'}</div></form></div>`:
    `<div class="cc91-blank"><span class="cc91-blank-icon">${ic('message')}</span><h3>Your conversations, together.</h3><p>Select a conversation or start a direct or group message. Everything stays inside Connect.</p><button class="btn primary" data-action="cc91-new-conversation">Start a conversation</button></div>`}
  </section></div>`;
}
function cc91NewConversationModal(){
 const contacts=cc91Recipients();
 return `<div class="modal-backdrop" data-action="close-backdrop"><section class="modal cc91-new-modal" role="dialog" aria-modal="true" aria-labelledby="cc91-new-title"><header><div><span class="cc91-kicker">COLLECTIVE CONNECT</span><h2 id="cc91-new-title">New conversation</h2><p>Start a direct message or create a group for your team.</p></div><button class="circlebtn" type="button" data-action="close-modal" aria-label="Close new conversation">${ic('close')}</button></header><form id="cc91-new-thread-form"><label class="field">Conversation type<select id="cc91-chat-kind" name="type"><option value="direct">Direct message</option><option value="group" ${ui.role==='client'?'disabled':''}>Group chat</option></select></label>
 <div class="cc91-direct-select"><label class="field">Send to<select name="recipient"><option value="">Select a teammate or team…</option>${contacts.map(p=>`<option value="${esc(p.id)}">${esc(p.name)} · ${esc(p.role)}</option>`).join('')}</select></label></div>
 <div class="cc91-group-fields hidden"><label class="field">Group name<input name="groupName" maxlength="70" placeholder="e.g. Job Collectives · Delivery team"/></label><fieldset class="cc91-member-picker"><legend>Add members <span>(select two or more)</span></legend>${contacts.map(p=>`<label class="cc91-member"><input type="checkbox" name="members" value="${esc(p.id)}"/><span class="cc91-member-avatar">${esc(p.name.split(/\s/).map(t=>t[0]).slice(0,2).join(''))}</span><span><b>${esc(p.name)}</b><small>${esc(p.role)} · ${esc(p.workspace)}</small></span></label>`).join('')}</fieldset></div>
 <label class="field">Topic or related project <span class="cc91-optional">(optional)</span><input name="topic" maxlength="90" placeholder="e.g. Client onboarding or release approvals"/></label><label class="field">First message<textarea name="firstMessage" rows="4" maxlength="4000" placeholder="Hi team, here's what we'll be working on…" required></textarea></label>
 <div class="cc91-form-info">${ic('shield')} This preview saves messages locally. It cannot send them to another user's device.</div><footer><button type="button" class="btn" data-action="close-modal">Cancel</button><button class="btn primary" type="submit" ${ui.teamMode?'disabled title="Real-time messaging backend is not configured"':''}>${ic('message')} Create conversation</button></footer></form></section></div>`;
}
function cc91CreateConversation(form){
 if(ui.teamMode)return toast('Live group and direct messaging require a secured backend. Nothing was sent.');
 const d=new FormData(form),type=d.get('type');let members=type==='group'?d.getAll('members'):[d.get('recipient')];
 if(!['direct','group'].includes(type))return toast('Choose a conversation type.');
 if(type==='direct'&&(!members[0]||!cc91Recipients().some(p=>p.id===members[0])))return toast('Choose a valid recipient.');
 if(type==='group'&&members.length<2)return toast('Choose at least two group members.');
 const groupName=String(d.get('groupName')||'').trim();if(type==='group'&&groupName.length<3)return toast('Enter a group name of at least three characters.');
 const body=String(d.get('firstMessage')||'').trim();if(!body)return toast('Write a first message.');
 const recipient=cc91Recipients().find(p=>p.id===members[0]);const name=type==='group'?groupName:recipient.name;
 const workspace=ui.workspace==='All Collectives'?(recipient?.workspace||'Job Collective'):ui.workspace;
 const tId='cc-thread-'+uid();const clientId=ui.role==='client'?'c1':(type==='direct'?recipient?.clientId||null:null);const rec={id:uid(),threadId:tId,threadType:clientId?'client':type,groupName:name,participants:members,title:name,context:String(d.get('topic')||'').trim().slice(0,90),body:body.slice(0,4000),sender:'You',workspace,clientId,createdAt:new Date().toISOString(),date:today(),unread:false};
 persistRecord('messages',rec);cc91Messenger.thread=tId;cc91Messenger.filter='';cc91Messenger.view='all';ui.modal=null;render();toast('Conversation created in this local preview.');
}
function cc91Send(form){
 if(ui.teamMode)return toast('Live chat transport is not configured. Nothing was sent.');
 const thread=cc91Threads().find(t=>t.id===cc91Messenger.thread);if(!thread)return toast('Select a conversation.');
 const body=String(new FormData(form).get('message')||'').trim();if(!body&&!cc91Messenger.attachment&&!cc91Messenger.location)return toast('Write a message or attach something.');const mentions=cc14MentionCandidates(thread).filter(p=>body.includes('@'+p.name)).map(p=>({id:p.id,name:p.name}));
 const rec={id:uid(),threadId:thread.id,threadType:thread.type,groupName:thread.name,participants:thread.participants,context:thread.messages[0]?.context||'',body:body.slice(0,4000),sender:'You',workspace:thread.workspace,clientId:thread.messages[0]?.clientId||null,createdAt:new Date().toISOString(),date:today(),attachment:cc91Messenger.attachment||undefined,location:cc91Messenger.location||undefined,mentions,unread:false};
 persistRecord('messages',rec);cc91Messenger.draft='';cc91Messenger.attachment=null;cc91Messenger.location=null;render();requestAnimationFrame(()=>{const el=document.getElementById('cc91-chat-scroll');if(el)el.scrollTop=el.scrollHeight});toast('Saved locally. Not delivered to other accounts.');
}
function inboxPage(){
 const msgs=scoped('messages');
 const noticeAll=scoped('notifications').slice(0,30);
 // Collapse exact duplicate informational events visually; acknowledgement-required events are always individual.
 const seenKeys=new Set();
 const notices=noticeAll.filter(n=>{if(n.ackRequired)return true;const key=[n.title,n.date,n.route,n.workspace].join('|');if(seenKeys.has(key))return false;seenKeys.add(key);return true});
 const pending=notices.filter(n=>n.ackRequired&&!n.acknowledgedAt).length;
 const visibleNotices=ui.inboxTab==='action'?notices.filter(n=>n.ackRequired&&!n.acknowledgedAt):notices;
 const messages=msgs.map(m=>`<article class="cc7-message"><span class="miniicon">${ic('message')}</span><div class="row-info"><b>${esc(m.title)}</b><small>${esc(m.sender)} · ${fmtDate(m.date)}${m.context?' · '+esc(m.context):''}</small><p>${esc(m.body)}</p></div></article>`).join('')||empty('No messages.');
 const updates=visibleNotices.map(n=>`<article class="cc7-update ${n.seen?'is-seen':'is-new'}"><button class="handoff-notice" data-action="open-handoff" data-id="${esc(n.id)}"><span class="miniicon">${ic('bell')}</span><span class="handoff-copy"><b>${esc(n.title)}</b><small>${esc(n.workspace||'The Collectives')} · ${esc(n.date)}</small></span><span class="handoff-open">${ic('arrow')}</span></button>${n.ackRequired&&!n.acknowledgedAt?`<div class="cc7-update-footer"><span>Confirmation requested</span><button class="btn small cc6-ack" data-action="acknowledge-handoff" data-id="${esc(n.id)}">${ic('check')} Acknowledge</button></div>`:n.acknowledgedAt?`<div class="cc7-update-footer"><span>${ic('check')} Acknowledged ${esc(new Date(n.acknowledgedAt).toLocaleString('en-PH'))}</span></div>`:''}</article>`).join('')||empty('No notifications yet.');
 return `<div class="cc91-inbox-root">${cc91InboxView()}<section class="card cc7-inbox-panel cc91-notifications">${cardHead('Activity & notifications',pending?`${pending} update${pending===1?'':'s'} awaiting acknowledgement`:'Updates from connected workspace activity')}<div class="cc84-notice-tabs" role="group" aria-label="Notification filter"><button data-action="cc84-inbox-tab" data-id="action" aria-pressed="${ui.inboxTab==='action'}">Action required <span>${pending}</span></button><button data-action="cc84-inbox-tab" data-id="all" aria-pressed="${ui.inboxTab==='all'}">All updates <span>${notices.length}</span></button></div><div class="cc7-notification-list">${updates}</div></section></div>`;
}
function filesPage(){let aps=scoped('approvals'),files=scoped('files');let canApprove=['management','hr'].includes(ui.role);return `<div class="metrics">${metric('Pending approvals',aps.filter(a=>a.status==='Pending').length,'Items awaiting review','check')}${metric('Approved',aps.filter(a=>a.status==='Approved').length,'Completed decisions','target')}${metric('File references',files.length,'Metadata references','file')}${metric('Decisions recorded',aps.filter(a=>a.status!=='Pending').length,'Audited in workspace','activity')}</div><div class="card">${cardHead('Approval inbox','Track decisions and reasons')}${table(['Request','Type','Requested by','Date','Status','Decision'],aps.map(a=>`<tr><td><b>${esc(a.title)}</b></td><td>${esc(a.type)}</td><td>${esc(a.requester)}</td><td>${fmtDate(a.date)}</td><td>${statusPill(a.status)}</td><td>${a.status==='Pending'&&canApprove?(a.type==='Orbit Draft'?`${btn('Review & approve','orbit-approve',a.ref)} ${btn('Request changes','orbit-revise',a.ref)}`:`${btn('Approve','approve',a.id)} ${btn('Reject','reject',a.id)}`):ui.role==='client'&&a.type==='Deliverable'&&a.status==='Pending'?btn('Request changes','request-revision',a.id):'—'}</td></tr>`))}</div><div class="section-gap"></div><div class="card">${cardHead('Document registry','File references',btn('Add reference','add-file','','primary'))}<div class="alert-inline">Private file uploads need verified per-object Storage policies, malware scanning, and download permissions. The current local workspace stores descriptive metadata only.</div>${table(['Document','Owner','Collective','Date','Status'],files.map(f=>`<tr><td><b>${esc(f.name)}</b><small style="display:block" class="muted">${esc(f.note||f.type)}</small></td><td>${esc(f.owner)}</td><td>${workspaceDot(f.workspace)}</td><td>${fmtDate(f.date)}</td><td>${statusPill(f.status)}</td></tr>`))}</div>`}
function reportPage(){
 const p=scoped('projects'),t=scoped('tasks'),allTimes=scoped('times'),cand=scoped('candidates'),client=scoped('clients');
 const periods=['Weekly','Monthly','Quarterly','Semiannual','Annual'];
 const now=new Date(),year=now.getFullYear(),month=now.getMonth();
 let start, buckets=[];
 if(ui.period==='Weekly'){
   start=new Date(year,month,now.getDate()-((now.getDay()+6)%7));
   buckets=Array.from({length:7},(_,i)=>{let d=new Date(start);d.setDate(start.getDate()+i);return {label:d.toLocaleDateString('en-PH',{weekday:'short'}),min:d,max:new Date(d.getFullYear(),d.getMonth(),d.getDate()+1)}});
}else if(ui.period==='Monthly'){
   start=new Date(year,month,1);
   buckets=Array.from({length:5},(_,i)=>({label:`W${i+1}`,min:new Date(year,month,1+i*7),max:new Date(year,month,Math.min(1+(i+1)*7,new Date(year,month+1,0).getDate()+1))}));
 }else{
   const months=ui.period==='Quarterly'?3:ui.period==='Semiannual'?6:12;
   const beginning=ui.period==='Quarterly'?Math.floor(month/3)*3:ui.period==='Semiannual'?Math.floor(month/6)*6:0;
   start=new Date(year,beginning,1);
   buckets=Array.from({length:months},(_,i)=>{const d=new Date(year,beginning+i,1);return {label:d.toLocaleDateString('en-PH',{month:'short'}),min:d,max:new Date(year,beginning+i+1,1)}});
 }
 const tm=allTimes.filter(x=>x.date&&new Date(x.date+'T12:00:00')>=start&&new Date(x.date+'T12:00:00')<=now);
 const vals=buckets.map(b=>tm.filter(x=>{let d=new Date(x.date+'T12:00:00');return d>=b.min&&d<b.max}).reduce((n,x)=>n+Number(x.hours||0),0));
 const vmax=Math.max(1,...vals);
 const rangeTitle=`${start.toLocaleDateString('en-PH',{month:'short',day:'numeric'})} – ${now.toLocaleDateString('en-PH',{month:'short',day:'numeric',year:'numeric'})}`;
 return `<div class="filter-row"><label class="smalltext" for="period">Report window</label><select id="period" class="select" data-report-period>${periods.map(k=>`<option ${ui.period===k?'selected':''}>${k}</option>`).join('')}</select><span class="smalltext">${esc(rangeTitle)}</span>${btn('Export CSV','export-report','','small')}</div>
 <div class="metrics">${metric('Approved hours',tm.filter(x=>x.status==='Approved').reduce((n,x)=>n+Number(x.hours||0),0).toFixed(1),'Within selected period','clock')}${metric('Delivery completion',t.length?Math.round(t.filter(x=>x.status==='Done').length/t.length*100)+'%':'0%','Current task snapshot','check')}${metric('Recruitment pipeline',cand.length,'Current candidates in scope','users')}${metric('Active client value',money(client.reduce((n,x)=>n+Number(x.monthly||0),0)),'Current monthly contract value','dollar')}</div>
 <div class="grid2"><div class="card">${cardHead('Tracked hours over time',`Recorded local time entries · ${rangeTitle}`)}<div class="chart">${buckets.map((b,i)=>`<div class="chart-col" title="${esc(b.label)}: ${vals[i].toFixed(2)} hours"><div class="chart-bar ${i===vals.indexOf(Math.max(...vals))?'blue':''}" style="height:${Math.max(3,Math.round(vals[i]/vmax*100))}%"></div><span>${esc(b.label)}</span></div>`).join('')}</div><p class="card-sub">Bars reflect recorded timesheet entries in the selected period, not forecast values. Time records must be reviewed before financial use.</p></div>
 <div class="card">${cardHead('Portfolio breakdown','Current workspace snapshot')}${listRow('Active projects',String(p.length),'folder')}${listRow('At-risk projects',String(p.filter(x=>x.status==='At risk').length),'alert')}${listRow('Open tasks',String(t.filter(x=>x.status!=='Done').length),'list')}${listRow('Submitted time entries',String(tm.filter(x=>x.status==='Submitted').length),'clock')}</div></div>`}

function billingPage(){const invoices=scoped('invoices'),approved=scoped('times').filter(t=>t.status==='Approved');
 const unbilled=approved.filter(t=>clientForTime(t)&&!state.invoices.some(i=>(i.timesheetIds||[]).includes(t.id)));
 const linked=invoices.filter(i=>i.source==='approved-times');
 return `<div class="metrics">${metric('Billing drafts',invoices.filter(i=>i.status==='Draft').length,'Require management review','card')}${metric('USD linked drafts',opsCurr(linked.reduce((a,i)=>a+Number(i.usdAmount||0),0),'USD'),'From approved timesheets','dollar')}${metric('Unbilled approved hours',unbilled.reduce((a,t)=>a+Number(t.hours||0),0).toFixed(2),'Not yet linked to an invoice','clock')}${metric('Ready drafts',invoices.filter(i=>i.status==='Ready').length,'Nothing sent to clients','check')}</div>
 <div class="card">${cardHead('Generate billing from approved hours','Avoid duplicate billing by linking each approved timesheet to at most one draft')}
 <div class="alert-inline">Preview-only reconciliation. Hourly USD rates must be set explicitly in Profitability. No invoice is sent or paid, and billing is not synchronized with any accounting service.</div>
 ${state.clients.map(c=>{const pending=unbilledApproved(c.id),hrs=pending.reduce((a,t)=>a+Number(t.hours||0),0),rate=state.costModels.find(m=>m.clientId===c.id)?.hourlyUsd;return `<div class="item-row nx-billing-row"><span class="miniicon">${ic('card')}</span><div class="row-info"><b>${esc(c.name)}</b><small>${hrs.toFixed(2)} unbilled approved hours · ${rate?opsCurr(rate,'USD')+'/h':'Rate not configured'}</small></div>${btn('Prepare draft','generate-billing',c.id)}</div>`}).join('')}</div>
 <div class="card ops-gap">${cardHead('Billing register','Drafts and source timesheets',btn('Manual draft','add-invoice','','small'))}${table(['Description','Client','Source','Amount','Status','Action'],invoices.map(i=>`<tr><td><b>${esc(i.name)}</b></td><td>${esc(clientName(i.clientId))}</td><td>${i.source==='approved-times'?`${(i.timesheetIds||[]).length} approved entries · ${Number(i.hours||0).toFixed(2)}h`:'Manual draft'}</td><td>${opsCurr(i.usdAmount??i.amount,i.currency||'PHP')}</td><td>${statusPill(i.status)}</td><td>${i.status==='Draft'?btn('Mark ready','ready-invoice',i.id):'—'}</td></tr>`))}</div>`}
function automationPage(){const a=scoped('automations');return `<div class="metrics">${metric('Total rules',a.length,'Configured workflows','bolt')}${metric('Enabled',a.filter(x=>x.active).length,'Local event driven','check')}${metric('Paused',a.filter(x=>!x.active).length,'Will not run','alert')}${metric('Triggers available','5','Including leave, tickets and deployments','target')}</div><div class="card">${cardHead('Workflow automations','Rules run on supported in-app actions, not on a background server',btn('New rule','add-automation','','primary'))}<div class="alert-inline">Local rules are illustrative. For dependable recurring work, reminders, email delivery, and cross-app automations, use authenticated server-side jobs or Edge Functions with durable queues.</div>${table(['Rule','When','Then','Collective','Status',''],a.map(r=>`<tr><td><b>${esc(r.name)}</b></td><td>${esc(r.event)}</td><td>${esc(r.action)}</td><td>${workspaceDot(r.workspace)}</td><td>${statusPill(r.active?'Enabled':'Paused')}</td><td>${btn(r.active?'Pause':'Enable','toggle-rule',r.id)}</td></tr>`))}</div>`}
function securityPage(){
 const accountRows=listRow('Signed-in role',roleLabels[ui.role]||'Management','shield')+listRow('Account',ui.teamMode?ui.session?.user?.email||'Signed in':'Sample Management preview','users')+listRow('Connection',ui.teamMode?'Authorized Supabase session':'Local preview data only','lock')+listRow('Collective',ui.workspace,'folder');
 const pref=(iconName,title,subtitle,action,label)=>`<div class="cc7-preference"><span class="miniicon">${ic(iconName)}</span><div class="cc7-pref-copy"><b>${esc(title)}</b><small>${esc(subtitle)}</small></div><button class="btn small" data-action="${action}">${esc(label)}</button></div>`;
 return `<div class="grid2 cc7-settings-layout"><section class="card cc7-settings-card">${cardHead('Account & security','One verified role per person')}<div class="cc7-account-list">${accountRows}</div><div class="cc7-security-note">${ic('shield')} ${ui.teamMode?'Your access is assigned by Management and checked against the connected workspace.':'This standalone preview uses local sample information. Production records require verified login and database permissions.'}</div><div class="cc12-password-actions">${btn(ui.teamMode?'Log out':'Exit preview','sign-out','','primary')}${!ui.teamMode?'':btn('Change password','cc12-goto-password','','small')}</div></section><section class="card cc7-settings-card">${cardHead('Appearance & installation','Adjust how your workspace looks and works')}<div class="cc7-preference-list">${pref(ui.dark?'sun':'moon','Appearance','Switch between light and dark surfaces','toggle-theme',ui.dark?'Light mode':'Dark mode')}<div class="cc84-setting-group"><strong>Information density</strong><p>Adjust spacing without reducing text legibility or touch targets.</p><div class="cc84-density-control" role="group" aria-label="Interface density">${ADAPTIVE_MODES.map(mode=>`<button type="button" data-action="cc84-density" data-id="${mode}" aria-pressed="${ui.density===mode}">${mode==='dense'?'Tight':mode==='compact'?'Compact':'Breathable'}</button>`).join('')}</div></div>${pref('target','Focus mode','Hide nonessential visual distractions without hiding work or approvals','cc84-focus',ui.focusMode?'Exit focus':'Enter focus')}${pref('download','Install application' ,'Add Collective Connect to your device when supported','install-app','Install PWA')}${pref('bell','Break reminders','Enable browser alerts for scheduled break endings','enable-break-alerts','Enable alerts')}${pref('clock','Floating workpad','Show your shift timer and next tasks above the page','floating-workpad','Show timer')}</div></section></div>`;
}
/* Account support shows security event metadata ONLY; passwords are not recoverable or visible. */
ui.cc12SecurityEvents=[];
function cc12AccountScopePerson(person){
 if(ui.role==='management')return true;
 if(ui.role!=='hr')return false;
 return person.role==='partner'&&person.collective===(ui.member?.collective||'job');
}
function cc12CredentialSupportPanel(){
 if(!['management','hr'].includes(ui.role))return '';
 const isPreview=previewFile&&!ui.teamMode;
 const available=(directory.length?directory:[
  {user_id:'sample-mgmt',display_name:'Operations Management',role:'management',collective:'all'},
  {user_id:'sample-hr',display_name:'HR Coordinator',role:'hr',collective:'job'},
  {user_id:'sample-va',display_name:'Jordan Lee',role:'partner',collective:'job'},
  {user_id:'sample-client',display_name:'Brightside Co. contact',role:'client',collective:'job'}
 ]).filter(cc12AccountScopePerson);
 const events=ui.cc12SecurityEvents||[];
 const rows=available.map(person=>{
  const changed=events.find(ev=>ev.target_user_id===person.user_id&&ev.action==='password_changed');
  const reset=events.find(ev=>ev.target_user_id===person.user_id&&ev.action==='reset_requested');
  const status=isPreview?'UI preview':changed?'Updated '+new Date(changed.created_at).toLocaleDateString():reset?'Reset requested':'No recorded event';
  const role=roleLabels[person.role]||person.role;
  return `<tr><td><b>${esc(person.display_name||'Team member')}</b><small style="display:block;color:var(--muted);margin-top:3px">${esc(role)}</small></td><td>${esc(status)}</td><td>${!ui.teamMode?'<span class="smalltext muted">Requires staging</span>':`<button class="btn small" type="button" data-action="cc12-admin-reset" data-id="${esc(person.user_id)}">Send reset email</button>`}</td></tr>`;
 });
 return `<section class="card cc12-security-panel" aria-label="Credential assistance"><div class="cc12-security-top"><div><h2>Account credential support</h2><p class="card-sub">${ui.role==='management'?'Manage password-reset assistance for authorized accounts.':'Assist assigned Partners / VAs within your HR scope.'}</p></div><span class="cc11-connection">${isPreview?'Local preview':'Restricted access'}</span></div><div class="cc12-security-table-wrap"><table class="cc12-credential-table"><thead><tr><th>Account</th><th>Last recorded security event</th><th>Support action</th></tr></thead><tbody>${rows.join('')||'<tr><td colspan="3">No accounts in your permitted scope.</td></tr>'}</tbody></table></div><p class="cc12-security-footnote">Passwords are never displayed, stored in Connect, or shared with Management or HR. Only recorded change dates and reset-request events are shown. Reset emails go directly to the account owner. An update made outside the configured audit trigger may not appear here.</p></section>`;
}
async function cc12RequestAdminReset(targetId){
 if(!ui.teamMode||!supabase)return toast('Account resets need a configured, verified staging account.');
 if(!['management','hr'].includes(ui.role))return toast('Only authorized account administrators may request a reset.');
 if(!/^[0-9a-f]{8}-[0-9a-f-]{27,}$/i.test(String(targetId)))return toast('Select a valid account.');
 if(!confirm('Send a password reset email to this account owner? You will not see their password.'))return;
 try{
  const {data,error}=await supabase.functions.invoke('cc-account-recovery',{body:{target_user_id:targetId}});
  if(error||!data?.ok)return toast('Reset could not be requested. Check permissions and function deployment.');
  toast('If the account is eligible, a reset email was requested for its owner.');
  await cc12LoadSecurityEvents();render();
 }catch{toast('Password-reset service is unavailable. Try again later.');}
}
async function cc12LoadSecurityEvents(){
 ui.cc12SecurityEvents=[];
 if(!ui.teamMode||!supabase||!['management','hr'].includes(ui.role))return;
 const userId=ui.session?.user.id,ticket=nxSessionBoundary.ticket();
 const {data,error}=await supabase.from('cc_account_security_events').select('target_user_id,action,created_at').order('created_at',{ascending:false}).limit(200);
 if(nxSessionBoundary.current(ticket)&&ui.session?.user.id===userId&&!error)ui.cc12SecurityEvents=data||[];
}
function accessPeoplePage(){
 if(ui.role!=='management')return empty('Access restricted.');
 const people=directory.length?directory:[
  {user_id:'sample-mgmt',display_name:'Operations Management',role:'management',collective:'all',active:true},
  {user_id:'sample-hr',display_name:'HR Coordinator',role:'hr',collective:'job',active:true},
  {user_id:'sample-va',display_name:'Jordan Lee',role:'partner',collective:'job',active:true},
  {user_id:'sample-client',display_name:'Brightside Co. contact',role:'client',collective:'job',active:true}
 ];
 return `<div class="metrics">${metric('Management',people.filter(x=>x.role==='management').length,'Full business oversight','shield')}${metric('HR',people.filter(x=>x.role==='hr').length,'VA oversight only','users')}${metric('Partners / VAs',people.filter(x=>x.role==='partner').length,'Own workspaces','clock')}${metric('Clients',people.filter(x=>x.role==='client').length,'Own company only','briefcase')}</div><div class="grid2"><section class="card">${cardHead('Invited accounts','Every user has exactly one fixed role')}${table(['Person','Role','Collective','Status'],people.map(x=>`<tr><td><b>${esc(x.display_name)}</b></td><td>${statusPill(roleLabels[x.role]||x.role)}</td><td>${esc(workspaceForCollective[x.collective]||'All Collectives')}</td><td>${statusPill(x.active?'Active':'Inactive')}</td></tr>`))}</section><section class="card">${cardHead('Invite a user','Management provisions accounts; there is no public signup')}<form id="invite-user" class="cc5-invite"><label class="field">Full name<input name="name" required minlength="2" maxlength="160" placeholder="Full name"></label><label class="field">Work email<input name="email" required type="email" placeholder="name@company.com"></label><label class="field">Fixed account role<select name="role" required><option value="hr">HR</option><option value="partner">Partner / VA</option><option value="client">Client</option><option value="management">Management</option></select></label><label class="field">Collective<select name="collective"><option value="job">Job Collective</option><option value="code">Code Collective</option><option value="creative">Creative Collective</option><option value="all">All Collectives (Management only)</option></select></label><label class="field">Client company (required for Client accounts)<select name="client_id"><option value="">Not a client account</option>${state.clients.map(x=>`<option value="${esc(x.id)}">${esc(x.name)}</option>`).join('')}</select></label><button class="btn primary" type="submit">${ic('plus')} Send secure invitation</button><p class="smalltext">Invitations require the protected Edge Function and do not work from standalone preview.</p></form><hr style="border:0;border-top:1px solid var(--line);margin:24px 0"><form id="create-client"><label class="field">Register a client company<input name="name" required minlength="2" maxlength="160" placeholder="Company name"></label><label class="field">Collective<select name="collective"><option value="job">Job Collective</option><option value="code">Code Collective</option><option value="creative">Creative Collective</option></select></label><button class="btn" type="submit">Add client company</button></form></section></div>`;
}
function summaryTile(title,value,desc){return `<article class="cc5-summary-tile"><strong>${esc(value)}</strong><b>${esc(title)}</b><small>${esc(desc)}</small></article>`}
function inspectorPage(){if(ui.role!=='management')return empty('Access restricted.');
 const labels=[['Management','Entire organization','management'],['HR','Recruitment and workforce','hr'],['Partner / VA','Individual work and attendance','partner'],['Client','Company-specific delivery','client']];
 return `<section class="card">${cardHead('Dashboard inspector','Management oversight without changing your account role')}<div class="cc5-inspect-tabs">${labels.map(([title,sub,role])=>`<button type="button" data-action="inspect-role" data-id="${role}" class="cc5-inspect-option ${selectedInspector===role?'active':''}">${ic(role==='hr'?'users':role==='partner'?'clock':role==='client'?'briefcase':'shield')}<b>${title}</b><small>${sub}</small></button>`).join('')}</div><div class="cc5-inspect-detail">${inspectorDetail()}</div></section>`}
function inspectorDetail(){const mode=selectedInspector||'management';let arr=mode==='hr'?state.candidates:mode==='partner'?state.times:mode==='client'?state.projects:state.approvals;const label=mode==='hr'?'Recruitment records':mode==='partner'?'Tracked timesheets':mode==='client'?'Client-linked projects':'Pending approvals';return `<div class="cc5-inspect-detail-head"><span>${statusPill(roleLabels[mode])}</span><h3>${esc(label)}</h3><p>${mode==='client'?'Only projects scoped to their client company would be visible to that specific client.':mode==='partner'?'Individual VAs see only their own assignments. HR can supervise VA work without client or Management access.':mode==='hr'?'HR cannot open Client or Management dashboards.':'Management has read access across authorized organizational records.'}</p></div><div class="cc5-inspect-stats">${summaryTile(label,arr.length,'Current permitted workspace')}${summaryTile('Client accounts',mode==='management'?state.clients.length:'—','Management only')}${summaryTile('Team accounts',directory.length||4,'Role-assigned users')}</div>${mode==='client'?`<div class="cc5-inspect-tabs">${state.clients.map(c=>`<button type="button" class="cc5-inspect-option ${selectedClient===c.id?'active':''}" data-action="inspect-client" data-id="${esc(c.id)}"><b>${esc(c.name)}</b><small>${esc(c.workspace)}</small></button>`).join('')}</div>${state.projects.filter(x=>!selectedClient||x.clientId===selectedClient).map(x=>listRow(x.name,`${x.status} · ${x.progress}% complete`,'folder')).join('')}`:''}${mode==='client'?'':arr.slice(0,5).map(x=>listRow(x.title||x.name||x.member||'Record',x.status||x.stage||x.workspace,'file')).join('')}`}
function vaOversightPage(){if(!['management','hr'].includes(ui.role))return empty('Access restricted.');let vas=directory.filter(x=>x.role==='partner');if(!vas.length&&!ui.teamMode)vas=[{user_id:'sample-va',display_name:'Jordan Lee',collective:'job',active:true}];return `<div class="card">${cardHead('Partner / VA oversight','Inspect authorized staff work without impersonation.')}${vas.map(x=>{let t=state.times.filter(a=>a.subjectUserId===x.user_id);let tasks=state.tasks.filter(a=>a.subjectUserId===x.user_id);let leave=state.leaveRequests.filter(a=>a.subjectUserId===x.user_id);return `<button type="button" class="cc5-va-row cc5-va-button ${selectedVA===x.user_id?'is-selected':''}" data-action="inspect-va" data-id="${esc(x.user_id)}"><span class="avatar">${esc(initials(x.display_name))}</span><span class="cc5-va-name"><b>${esc(x.display_name)}</b><small>${esc(workspaceForCollective[x.collective]||'Job Collective')} · ${x.active?'Active':'Inactive'}</small></span><span class="cc5-va-metrics">${statusPill(tasks.length+' tasks')} ${statusPill(t.length+' timesheets')} ${statusPill(leave.length+' leave')}</span></button>`}).join('')||empty('No authorized VAs yet.')}<p class="smalltext">HR can inspect VA records only. Client accounts, Management dashboards, and financial records remain inaccessible.</p></div>${selectedVA?`<div class="section-gap"></div><section class="card">${cardHead((vas.find(x=>x.user_id===selectedVA)?.display_name||'VA')+' · Work overview','Assignment, time and leave records available to your role')}${state.tasks.filter(x=>x.subjectUserId===selectedVA).map(x=>listRow(x.title,x.status,'list')).join('')||empty('No assigned tasks.')}${state.times.filter(x=>x.subjectUserId===selectedVA).map(x=>listRow('Timesheet · '+fmtDate(x.date),x.status+' · '+(Number(x.hours)||0)+' hours','clock')).join('')}${state.leaveRequests.filter(x=>x.subjectUserId===selectedVA).map(x=>listRow('Leave · '+fmtDate(x.date),x.status,'calendar')).join('')}</section>`:''}`}
const opsRoleCan=(roles)=>roles.includes(ui.role);
const opsMutable=()=>{if(ui.teamMode){toast('New Operations modules are read-only in connected staging until v4 authorization testing passes.');return false}return true};
const opsAllowedWrite=(roles)=>{if(!opsMutable())return false;if(!opsRoleCan(roles)){toast('This action requires an authorized role.');return false}return true};
const opsPanel=(heading,sub,body,action='',extraClass='')=>`<section class="card ops-card ${esc(extraClass)}"><div class="card-head"><div><h2>${esc(heading)}</h2><p class="card-sub">${esc(sub)}</p></div>${action}</div>${body}</section>`;
const opsForm=(name,fields,buttonLabel)=>`<form data-ops-form="${esc(name)}" class="ops-form"><div class="ops-form-fields">${fields}</div><button class="btn primary" type="submit">${ic('plus')} ${esc(buttonLabel)}</button></form>`;
const opField=(label,key,type='text',value='',options=null)=>`<label class="ops-field">${esc(label)}${options?`<select name="${esc(key)}" required>${options.map(([v,l])=>`<option value="${esc(v)}" ${v===value?'selected':''}>${esc(l)}</option>`).join('')}</select>`:`<input name="${esc(key)}" type="${esc(type)}" value="${esc(value)}" ${type==='number'?'min="0" step="any"':''} required maxlength="180">`}</label>`;
const opsOptions=(rows,label='name')=>rows.map(x=>[x.id,x[label]]);
const opsHeader=(text)=>`<p class="ops-intro">${esc(text)}</p>${ui.teamMode?`<div class="ops-readonly">${ic('shield')} Staging read-only for new v4 features until access policy tests pass.</div>`:''}`;
const opsActions=(items)=>`<div class="ops-actions">${items.join('')}</div>`;
const opsSafeDate=(iso)=>{try{return new Intl.DateTimeFormat('en-PH',{timeZone:'Asia/Manila',month:'short',day:'numeric',year:'numeric'}).format(new Date(iso+'T12:00:00+08:00'))}catch{return esc(iso)}};
const opsCurr=(value,code)=>new Intl.NumberFormat('en-PH',{style:'currency',currency:code,maximumFractionDigits:code==='USD'?2:0}).format(Number(value)||0);
function myShiftPage(){
 const mine=scoped('tasks').filter(t=>t.assignee==='You'||t.assignee==='Alex Rivera');
 const saved=scoped('times').filter(t=>t.member==='You');
 const nextTasks=mine.filter(t=>t.status!=='Done').slice(0,5);
 const worked=ui.timer?workedSeconds(ui.timer):0;
 const activeBreak=ui.timer?.status==='break';
 const shift=state.schedules.find(x=>x.member==='You'&&x.date===today());
 const breakCards=Object.entries(BREAK_TYPES).map(([type,b])=>{
  const used=breakTaken(ui.timer,type),active=activeBreak&&ui.timer?.breakType===type;
  const duration=type==='lunch'?lunchMinutes:b.minutes;
  const canStart=ui.timer&&!used&&!activeBreak;
  const control=active||canStart?`<button class="btn small nx-break-action" type="button" data-action="${active?'end-break':'start-break'}" data-id="${type}" aria-label="${active?'Resume work after':'Start'} ${esc(b.name)}">${active?'Resume work':'Start break'}</button>`:used?statusPill('Taken'):'';
  return `<div class="ops-break"><span class="miniicon">${ic(type==='lunch'?'utensils':'coffee')}</span><span><b>${esc(b.name)}</b><small>${duration} min${active?' · Work paused':''}</small></span>${control}</div>`;
 }).join('');
 return `<div class="ops-hero"><div><span class="eyebrow">YOUR WORKDAY</span><h2>Your day, in focus.</h2><p>Keep tasks, hours, and breaks in one place.</p><button class="btn primary" data-go="Time & Attendance">${ic('clock')} <span class='nx-shift-button-long'>${ui.timer?'Open live timer':'Start or plan a shift'}</span><span class='nx-shift-button-short'>${ui.timer?'Timer':'Start shift'}</span></button> <button class="btn" data-action="floating-workpad">${ic('clock')} <span class='nx-shift-button-long'>Show floating timer</span><span class='nx-shift-button-short'>Workpad</span></button></div><div class="ops-shiftclock">${ic(activeBreak?'coffee':'clock')}<b data-workpad-time>${ui.timer?clockfmt(worked):'00:00:00'}</b><span>${activeBreak?'Break in progress':'Active working time'}</span></div></div>
 <div class="metrics nx-route-metrics">${metric('My open tasks',mine.filter(t=>t.status!=='Done').length,'Visible assignments','list')}${metric('Recorded hours',saved.reduce((v,x)=>v+Number(x.hours||0),0).toFixed(1)+' h','Personal timesheets','clock')}${metric('Available breaks',ui.timer?3-Object.keys(BREAK_TYPES).filter(x=>breakTaken(ui.timer,x)).length:3,'Two coffees and lunch','coffee')}${metric('Next shift',shift?shift.start:'Not set',shift?`${shift.timezone} · ${shift.end}`:'Check schedule','calendar')}</div>
 <div class="grid2 ops-gap cc90-myshift-main">${opsPanel('Breaks',ui.timer?'Breaks pause the work timer.':'Start a shift to log breaks.',breakCards,btn('View timer','ops-open-timer'))}${opsPanel('Next tasks','',nextTasks.map(t=>`<div class="item-row nx-shift-task"><span class="miniicon">${ic('list')}</span><div class="row-info">${nxTaskTitle(t)}<small>${esc(projectName(t.projectId))}</small>${nxTaskDate(t)}${nxTaskCompactMeta(t)}</div>${statusPill(t.status)}</div>`).join('')||empty('No open tasks.'))}</div>
 <div class="grid2 ops-gap cc90-myshift-bottom">${opsPanel('Schedule & leave','',listRow(shift?`${shift.start}–${shift.end}`:'No assigned shift',shift?shift.timezone:'Request your schedule','calendar')+listRow('Leave requests',String(scoped('leaveRequests').filter(x=>x.member==='You').length)+' on file','file'),btn('Open schedule','ops-open-schedule'))}${opsPanel('My timesheets','',saved.slice(0,4).map(x=>listRow(`${Number(x.hours||0).toFixed(1)} work hours`,`${fmtDate(x.date)} · ${projectName(x.projectId)}`,'clock',statusPill(x.status))).join('')||empty('No personal timesheets saved.'),btn('View timesheets','ops-open-timesheets'))}</div>`;
}
function worldTime(tz){return new Intl.DateTimeFormat('en-US',{timeZone:tz,hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false}).format(new Date());}
function worldDate(tz){return new Intl.DateTimeFormat('en-US',{timeZone:tz,weekday:'short',month:'short',day:'numeric'}).format(new Date());}
function refreshWorldClocks(){for(const el of document.querySelectorAll('[data-world-clock]')){const tz=el.getAttribute('data-world-clock');if(tz)el.textContent=worldTime(tz)}for(const el of document.querySelectorAll('[data-clock-date]')){const tz=el.getAttribute('data-clock-date');if(tz)el.textContent=worldDate(tz)}}
function schedulePage(){
 const schedules=scoped('schedules'),leaves=scoped('leaveRequests');
 const mgr=opsRoleCan(['management','hr']);
 const clockZones=[['Asia/Manila','Manila','PH'],['Australia/Sydney','Sydney','AU'],['America/Chicago','Chicago','US']];
 const tzNow=`<div class="world-clock-grid" aria-label="Live world clocks">${clockZones.map(([tz,city,tag])=>`<div class="world-clock-tile"><div class="clock-tile-top"><span>${esc(city)}</span><span class="clock-country">${tag}</span></div><strong class="world-clock-digits" data-world-clock="${esc(tz)}">${esc(worldTime(tz))}</strong><small class="world-clock-date" data-clock-date="${esc(tz)}">${esc(worldDate(tz))}</small><span class="world-clock-zone">${esc(tz)}</span></div>`).join('')}</div>`;
 const f=opsForm('leave',opField('Leave type','kind','text','Vacation')+opField('Start date','date','date',today())+opField('End date','end','date',today())+opField('Reason','reason','text','Personal leave'),'Request leave');
 const add=mgr?opsForm('schedule',opField('Team member','member','select','You',[['You','You (my shift)'],...state.people.map(p=>[p.name,p.name])])+opField('Date','date','date',today())+opField('Start','start','time','09:00')+opField('End','end','time','18:00')+opField('Time zone','timezone','text','Asia/Manila'),'Add shift'):'<p class="card-sub">Only HR and team leads can create shifts.</p>';
 return `${opsHeader('Shifts and leave requests are recorded by collective. Times are displayed with their IANA time zones; international schedules can cross midnight.')}
 <div class="metrics">${metric('Scheduled shifts',schedules.length,'Visible upcoming entries','calendar')}${metric('Leave requests',leaves.filter(x=>x.status==='Pending').length,'Pending reviewer decision','file')}${metric('Team zones','3','PH · AU · US Central','clock')}${metric('This week',schedules.filter(x=>x.date>=today()).length,'Upcoming shifts','target')}</div>
 <div class="grid2 ops-gap">${opsPanel('Live world clock','Second-by-second time in your team’s locations',tzNow)}${opsPanel('Request time off','An approval request is created, not an automatic leave entitlement',f)}</div>
 <div class="grid2 ops-gap schedule-lower-layout cc90-schedule-review"><section class="card shift-calendar-panel"><div class="shift-calendar-header">${cardHead('Shift calendar','Upcoming assignments with local time zones')}<button class="btn small" data-go="My Shift">${ic('clock')} My Shift</button></div><div class="shift-calendar-layout"><div class="shift-calendar-list"><h3>Assigned shifts</h3>${schedules.map(s=>`<div class="shift-calendar-row"><span class="miniicon">${ic('calendar')}</span><div class="row-info"><b>${esc(s.member)} <span class="shift-time">${esc(s.start)}–${esc(s.end)}</span></b><small>${opsSafeDate(s.date)} · ${esc(s.timezone)}</small><div class="nx-shift-workspace">${workspaceDot(s.workspace)}</div></div><div class="shift-row-tags">${statusPill(s.status||'Assigned')}</div></div>`).join('')||empty('No shifts assigned.')}</div>${mgr?`<div class="shift-calendar-editor"><h3>Create an assignment</h3><p class="card-sub">Add the person, local time and IANA time zone.</p>${add}</div>`:''}</div></section>${opsPanel('Leave review','Approve or reject with a recorded decision',leaves.map(x=>`<div class="item-row nx-action-row"><span class="miniicon">${ic('file')}</span><div class="row-info"><b>${esc(x.member)} · ${esc(x.kind)}</b><small>${opsSafeDate(x.date)}–${opsSafeDate(x.end)} · ${esc(x.reason)}</small></div>${statusPill(x.status)}${x.status==='Pending'&&mgr?opsActions([btn('Approve','ops-leave-approve',x.id),btn('Reject','ops-leave-reject',x.id)]):''}</div>`).join('')||empty('No leave requests.'))}</div>`;
}
// v6 connected-operations rules. Local preview only: authoritative production rules belong in trusted RPCs.
function dateSpan(start,end=start){return {start:String(start||''),end:String(end||start||'')}}
function spansOverlap(a,b){return a.start<=b.end&&b.start<=a.end}
function shiftInterval(shift){const base=Date.parse(String(shift.date)+'T00:00:00Z');if(!Number.isFinite(base))return null;const minutes=x=>{const [h,m]=String(x||'').split(':').map(Number);return Number.isFinite(h)&&Number.isFinite(m)?h*60+m:NaN};let a=minutes(shift.start),b=minutes(shift.end);if(!Number.isFinite(a)||!Number.isFinite(b)||a===b)return null;return {start:base+a*60000,end:base+(b<=a?1440+b:b)*60000,timezone:shift.timezone};}
function shiftOverlaps(a,b){const x=shiftInterval(a),y=shiftInterval(b);if(!x||!y)return true; // fail closed on malformed shift
 if(x.timezone!==y.timezone)return true; // manual review required: never silently assume different IANA zones do not overlap
 return x.start<y.end&&y.start<x.end;
}
function leaveCovers(member,date){return state.leaveRequests.some(x=>x.member===member&&x.status==='Approved'&&x.date<=date&&date<=x.end)}
function shiftIssues(entry){if(leaveCovers(entry.member,entry.date))return 'Approved leave overlaps this shift.';
 const others=state.schedules.filter(x=>x.id!==entry.id&&x.member===entry.member&&x.status!=='Cancelled'&&x.status!=='Needs coverage');
 if(others.some(x=>shiftOverlaps(x,entry)))return 'This member already has a conflicting shift (or a different time zone requiring review).';return '';
}
function weeklyAllocation(person){return state.deployments.filter(x=>x.personId===person.id&&x.status!=='Cancelled').reduce((n,d)=>n+Number(state.staffing.find(r=>r.id===d.staffingId)?.hours||0),0)}
function remainingCapacity(person){return Math.max(0,Number(person.availableHours||0)-weeklyAllocation(person))}
function projectForTime(x){return state.projects.find(p=>p.id===x.projectId)}
function clientForTime(x){return projectForTime(x)?.clientId||null}
function unbilledApproved(clientId){const used=new Set(state.invoices.flatMap(i=>i.timesheetIds||[]));return state.times.filter(t=>t.status==='Approved'&&clientForTime(t)===clientId&&!used.has(t.id))}
function projectProgressFromTasks(projectId){const tasks=state.tasks.filter(t=>t.projectId===projectId);return tasks.length?Math.round(tasks.filter(t=>t.status==='Done').length/tasks.length*100):null}
function syncProjectProgress(projectId){const p=state.projects.find(x=>x.id===projectId),pct=projectProgressFromTasks(projectId);if(!p||pct===null)return;const next={...p,progress:pct};if(pct===100)next.status='Completed';else if(p.status==='Completed')next.status='In review';persistRecord('projects',next)}
function auditHandoff(title,route,opts={}){notifyWorkflow(title,route,{...opts,ackRequired:!!opts.ackRequired,dueAt:opts.dueAt||''})}
function buildBillingDraft(clientId){if(ui.teamMode)return {error:'Use a server-authoritative billing transaction after account permissions are verified.'};const client=state.clients.find(c=>c.id===clientId);if(!client)return {error:'Choose a valid client.'};const model=state.costModels.find(c=>c.clientId===clientId);if(!model||!(Number(model.hourlyUsd)>0))return {error:'Set an explicit hourly USD billing rate in Profitability first.'};const times=unbilledApproved(clientId);if(!times.length)return {error:'No unbilled, approved timesheets are available for this client.'};const hrs=times.reduce((sum,t)=>sum+Number(t.hours||0),0);const usd=Number((hrs*Number(model.hourlyUsd)).toFixed(2));return {invoice:{id:uid(),clientId,name:`Approved hours · ${client.name} · ${today()}`,currency:'USD',amount:usd,usdAmount:usd,phpEstimate:Number((usd*Number(model.fx||0)).toFixed(2)),rateUsd:Number(model.hourlyUsd),hours:Number(hrs.toFixed(4)),timesheetIds:times.map(t=>t.id),date:today(),status:'Draft',workspace:client.workspace,source:'approved-times',reviewRequired:true},times};}
function previewEvent(event,entities=[],meta={}){
 if(ui.teamMode)return; // no cross-account write simulation in connected mode
 const workspace=meta.workspace||'All Collectives';
 const activity={id:uid(),title:event,date:new Date().toISOString(),workspace,actor:'Management (preview)',entityIds:entities.map(x=>x.id),correlationId:uid()};
 persistRecord('activity',activity);return activity.correlationId;
}
function provisionOnboarding(candidate){
 if(ui.teamMode)return;
 let person=state.people.find(p=>p.email.toLowerCase()===String(candidate.email).toLowerCase());
 if(!person){person={id:uid(),name:candidate.name,email:candidate.email,role:candidate.role,skills:'',availableHours:0,timezone:'Asia/Manila',status:'Onboarding',workspace:candidate.workspace};persistRecord('people',person)}
 if(!state.personProfiles.some(x=>x.personId===person.id)){persistRecord('personProfiles',{id:uid(),personId:person.id,engagement:'Independent contractor',startDate:today(),manager:'HR',lifecycleStatus:'Onboarding',workspace:person.workspace});}
 if(!state.lifecycleCases.some(x=>x.personId===person.id&&x.type==='Onboarding'&&x.status!=='Complete')){persistRecord('lifecycleCases',{id:uid(),personId:person.id,type:'Onboarding',status:'In progress',created:today(),due:today(),workspace:person.workspace,steps:['Confirm engagement agreement','Assign workspace access','Assign first shift and tasks','Complete onboarding learning','Management signoff'].map(label=>({label,done:false}))});}
 for(const c of state.learningCourses.filter(x=>x.required&&(x.workspace==='All Collectives'||x.workspace===person.workspace))){if(!state.trainingAssignments.some(a=>a.courseId===c.id&&a.personId===person.id))persistRecord('trainingAssignments',{id:uid(),personId:person.id,courseId:c.id,due:today(),status:'Assigned',workspace:person.workspace});}
 const project=state.projects.find(p=>p.workspace===candidate.workspace)||state.projects[0];
 if(!state.tasks.some(t=>t.onboardingFor===person.id))persistRecord('tasks',{id:uid(),title:`Complete onboarding checklist: ${person.name}`,projectId:project.id,assignee:person.name,onboardingFor:person.id,priority:'High',status:'To do',due:today(),workspace:candidate.workspace});
 for(const a of state.articles.filter(a=>a.status==='Published'&&a.category==='Onboarding'))if(!state.requiredReadings.some(r=>r.member===person.name&&r.articleId===a.id))persistRecord('requiredReadings',{id:uid(),articleId:a.id,member:person.name,status:'Required',due:today(),workspace:candidate.workspace});
 auditHandoff(`Onboarding needed: ${candidate.name} · create a verified invitation`, 'People & HR',{audience:'hr',workspace:candidate.workspace,sourceId:candidate.id,ackRequired:true});
}

const opsEligible=(person,req)=>remainingCapacity(person)>=Number(req.hours||0)&&String(req.skills||'').split(',').map(x=>x.trim().toLowerCase()).filter(Boolean).every(x=>String(person.skills||'').toLowerCase().split(',').map(s=>s.trim()).includes(x));
function matchingPage(){
 const requests=scoped('staffing'),talents=scoped('people').filter(x=>x.status==='Active'||x.status==='Onboarding'),deployed=scoped('deployments');
 const canAssign=opsRoleCan(['management','hr']);
 const add=canAssign?opsForm('staffing',opField('Role needed','name','text','Customer Success VA')+opField('Client','clientId','select','',opsOptions(scoped('clients')))+opField('Must-have skills','skills','text','CRM, customer support')+opField('Hours per week','hours','number','40')+opField('Client time zone','timezone','text','America/Chicago'),'Create staffing request'):'<p class="card-sub">Ask HR to prepare a staffing request.</p>';
 const rows=requests.map(r=>`<div class="ops-request"><div><b>${esc(r.name)}</b><small>${clientName(r.clientId)} · ${esc(r.skills)} · ${r.hours}h/week · ${esc(r.timezone)}</small></div>${statusPill(r.status)}${canAssign&&r.status==='Open'?`<div class="ops-assign"><label>Choose talent<select id="assign-${esc(r.id)}" aria-label="Talent for ${esc(r.name)}">${talents.filter(p=>opsEligible(p,r)).map(p=>`<option value="${esc(p.id)}">${esc(p.name)} · ${remainingCapacity(p)}h available · ${esc(p.skills)}</option>`).join('')}</select></label>${talents.some(p=>opsEligible(p,r))?btn('Deploy talent','ops-deploy',r.id,'primary'):'<p class="ops-no-match">No ready match meets every required skill and weekly hours. Update availability or review the requisition.</p>'}</div>`:''}</div>`).join('');
 return `${opsHeader('Turn a client staffing request into a documented talent assignment and onboarding checklist. Matching suggestions require human review before deployment.')}
 <div class="metrics">${metric('Open requests',requests.filter(x=>x.status==='Open').length,'Awaiting selection','target')}${metric('Active talent',talents.length,'Visible team members','users')}${metric('Assignments',deployed.length,'Placement records','briefcase')}${metric('Candidates',scoped('candidates').length,'Potential pipeline','file')}</div>
 <div class="grid2 ops-gap">${opsPanel('Staffing requests','Review qualifications and availability before assigning',(rows||empty('No staffing requests.'))+`<div class="ops-staffing-guide"><span><b>1</b>Confirm the client brief</span><span><b>2</b>Check skill and hour fit</span><span><b>3</b>Deploy with an onboarding task</span></div>`)}${opsPanel('New requisition','A staffing request can be linked to a client',add)}</div>
 <div class="card ops-gap">${cardHead('Deployments','Assignment creates an onboarding task and notifies operations')}${deployed.map(d=>listRow(`${d.talentName} → ${d.role}`,`${clientName(d.clientId)} · ${d.date}`,'check',statusPill(d.status))).join('')||empty('No deployments yet.')}</div>`;
}
function clientSuccessPage(){
 const tickets=scoped('tickets'),clients=scoped('clients'),assignments=scoped('deployments');
 const isClient=ui.role==='client',canManage=opsRoleCan(['management']);
 const clientsVisible=isClient?clients.filter(x=>x.id==='c1'):clients;
 const create=opsForm('ticket',opField('Subject','title','text','Question about deliverable')+opField('Client','clientId','select',isClient?'c1':'',opsOptions(clientsVisible))+opField('Priority','priority','select','Normal',[['Normal','Normal'],['High','High']]),'Create support ticket');
 const ticketList=tickets.map(t=>`<article class="cc7-ticket"><div class="cc7-ticket-head"><span class="miniicon">${ic('message')}</span><div class="row-info"><b>${esc(t.title)}</b><small>${clientName(t.clientId)} · Owner: ${esc(t.owner||'Unassigned')}</small></div><div class="cc7-ticket-state">${statusPill(t.status)}${canManage&&t.status==='Open'?btn('Resolve','ops-ticket-resolve',t.id):''}${isClient&&t.status==='Resolved'?btn('Reopen','ops-ticket-reopen',t.id):''}</div></div><div class="cc7-ticket-thread"><div class="cc7-thread-meta">${ic('activity')} ${(t.comments||[]).length} update${(t.comments||[]).length===1?'':'s'} · Last activity ${esc(t.updated||t.created||'Unknown')}</div>${(t.comments||[]).slice(-3).map(m=>`<div class="cc7-ticket-comment"><b>${esc(m.author)}</b><p>${esc(m.body)}</p></div>`).join('')}<form data-ops-form="ticketReply" class="cc7-reply"><input type="hidden" name="ticketId" value="${esc(t.id)}"><input name="body" required maxlength="1200" placeholder="Add a response or update..." aria-label="Respond to ${esc(t.title)}"><button class="btn small" type="submit">Reply</button></form></div></article>`).join('')||empty('No service requests.');
 return `${opsHeader('Clients can see authorized deliverables, ask for support and track service requests without access to internal employee or finance information.')}
 <div class="metrics">${metric('Client accounts',clientsVisible.length,'Visible relationships','briefcase')}${metric('Open tickets',tickets.filter(x=>x.status==='Open').length,'Need attention','message')}${metric('Healthy accounts',clientsVisible.filter(x=>clientOperationalHealth(x)==='Healthy').length,'Current health','check')}${metric('Assigned talent',assignments.length,'Linked placement records','users')}</div>
 <div class="grid2 ops-gap cc7-client-layout">${opsPanel('Support requests','A single conversation for each client issue',`<div class="cc7-ticket-list">${ticketList}</div>`,'','cc7-support-panel')}${opsPanel('New support request','Track a question or issue from start to resolution',`${create}<div class="cc7-form-hint">${ic('info')} Every response stays attached to its original request for review.</div>`,'','cc7-support-create')}</div>
 <div class="card ops-gap">${cardHead('Client health','Review the status of your authorized relationships')}${clientsVisible.map(c=>listRow(c.name,`Primary: ${c.contact} · Renewal: ${c.renewal}`,'briefcase',statusPill(clientOperationalHealth(c)))).join('')||empty('No visible accounts.')}</div>`;
}
function approvalCenterPage(){
 const aps=scoped('approvals'),lvs=scoped('leaveRequests');const canApprove=opsRoleCan(['management','hr']);
 const awaiting=aps.filter(x=>x.status==='Pending').length+lvs.filter(x=>x.status==='Pending').length;
 return `${opsHeader('One review queue for approved working time, leave requests, and client deliverables. Each decision records an activity event and a resulting state.')}
 <div class="metrics">${metric('Awaiting review',awaiting,'Timesheets, deliverables and leave','alert')}${metric('Approvals',aps.filter(a=>a.status==='Approved').length+lvs.filter(a=>a.status==='Approved').length,'Current review history','check')}${metric('Timesheets',aps.filter(a=>a.type==='Timesheet').length,'Total requests','clock')}${metric('Leave requests',lvs.length,'Current records','calendar')}</div>
 <div class="grid2 ops-gap">${opsPanel('Work approvals','Timesheets and client deliverables',aps.map(a=>`<div class="item-row nx-action-row"><span class="miniicon">${ic('check')}</span><div class="row-info"><b>${esc(a.title)}</b><small>${esc(a.type)} · Requested by ${esc(a.requester)} · ${esc(a.date)}</small></div>${statusPill(a.status)}${canApprove&&a.status==='Pending'?opsActions(a.type==='Orbit Draft'?[btn('Review & approve','orbit-approve',a.ref),btn('Request changes','orbit-revise',a.ref)]:[btn('Approve','approve',a.id),btn('Reject','reject',a.id)]):''}</div>`).join('')||empty('No requests.'))}${opsPanel('Leave requests','Approve or reject with an audit note',lvs.map(x=>`<div class="item-row nx-action-row"><span class="miniicon">${ic('calendar')}</span><div class="row-info"><b>${esc(x.member)} · ${esc(x.kind)}</b><small>${x.date} – ${x.end}</small></div>${statusPill(x.status)}${canApprove&&x.status==='Pending'?opsActions([btn('Approve','ops-leave-approve',x.id),btn('Reject','ops-leave-reject',x.id)]):''}</div>`).join('')||empty('No leave requests.'))}</div>`;
}
function profitPage(){
 if(!opsRoleCan(['management']))return `<div class="card">${cardHead('Financial access restricted','Management or Finance authorization is required')}</div>`;
 const models=scoped('costModels');
 const rows=models.map(m=>{let income=m.usdRevenue*m.fx,expense=m.phpPartner+m.phpOverhead,profit=income-expense,margin=income?profit/income*100:0;return {m,income,expense,profit,margin}});
 const total=rows.reduce((a,x)=>({income:a.income+x.income,expense:a.expense+x.expense,profit:a.profit+x.profit}),{income:0,expense:0,profit:0});
 return `${opsHeader('Illustrative financial planning only. Revenue, talent costs, overhead, and FX rates are fictional inputs—not actual invoices or payroll.')}
 <div class="metrics">${metric('Projected monthly revenue',opsCurr(total.income,'PHP'),'Converted from USD samples','chart')}${metric('Estimated delivery costs',opsCurr(total.expense,'PHP'),'Partner compensation + overhead','card')}${metric('Estimated gross contribution',opsCurr(total.profit,'PHP'),'Before taxes and other expenses','target')}${metric('Contribution margin',total.income?(100*total.profit/total.income).toFixed(1)+'%':'0%','Scenario estimate','chart')}</div>
 <div class="grid2 ops-gap ops-editor-layout">${opsPanel('Per-client economics','Edit scenarios; a review step is required for actual billing',table(['Client','Revenue USD','PHP equivalent','Costs PHP','Margin'],rows.map(x=>`<tr><td><b>${esc(clientName(x.m.clientId))}</b></td><td>${opsCurr(x.m.usdRevenue,'USD')}</td><td>${opsCurr(x.income,'PHP')}</td><td>${opsCurr(x.expense,'PHP')}</td><td>${x.margin.toFixed(1)}%</td></tr>`)))}${opsPanel('Cost and FX scenario','Adjust inputs and review the PHP estimate',opsForm('cost',opField('Client','clientId','select','',opsOptions(scoped('clients')))+opField('Client fee (USD)','usdRevenue','number','1700')+opField('Talent compensation (PHP)','phpPartner','number','50000')+opField('Overhead (PHP)','phpOverhead','number','12000')+opField('PHP per USD','fx','number','58')+opField('Billable hourly rate (USD)','hourlyUsd','number','10.625'),'Save local scenario')+`<div class="cost-preview" aria-live="polite"><div class="cost-preview-head"><div><span class="cost-overline">LIVE CALCULATION</span><h3>Estimated contribution</h3></div><strong data-cost-result>₱36,600</strong></div><div class="cost-meter" aria-hidden="true"><span data-cost-bar style="width:37.1%"></span></div><div class="cost-preview-foot"><span><b data-cost-margin>37.1%</b> margin</span><span><b data-cost-revenue>₱98,600</b> revenue</span><span><b data-cost-expense>₱62,000</b> costs</span></div><p>Planning estimate only. Nothing is billed or paid from this screen.</p></div>`,'','ops-editor-card')}</div>
 <div class="ops-note">${ic('shield')} Finance rates must be stored separately from general project records in production. No salary or FX data is sent from this preview.</div>`;
}
function knowledgePage(){
 const articles=scoped('articles').filter(x=>x.status==='Published'),acks=scoped('acknowledgements'),required=scoped('requiredReadings');
 const canEdit=opsRoleCan(['management','hr']);
 const editor=canEdit?opsForm('article',opField('Title','title','text','New onboarding guide')+opField('Category','category','text','Operations')+`<label class="ops-field ops-wide">Article text<textarea name="body" required maxlength="5000" placeholder="Start with the purpose, then list the steps, owner and key references."></textarea><span class="guide-character-count" data-guide-count>0 / 5,000 characters</span></label>`,'Publish guide')+`<div class="guide-authoring-tip">${ic('check')} <div><b>Make it easy to follow</b><span>Include the objective, responsible person, key steps, and when to revisit this guide.</span></div></div>`:'<p class="card-sub">Published policies are managed by HR and authorized leads.</p>';
 const library=articles.map(a=>`<article class="ops-article cc7-guide"><div class="cc7-guide-copy"><span class="cc7-guide-category">${esc(a.category)}</span><h3>${esc(a.title)}</h3><p>${esc(a.body)}</p></div><div class="cc7-guide-action">${acks.some(x=>x.articleId===a.id&&x.reader==='You')?statusPill('Acknowledged'):btn('Mark as read','ops-ack',a.id)}</div></article>`).join('')||empty('No knowledge articles.');
 return `${opsHeader('A practical internal library for SOPs, training, and onboarding. Reading acknowledgements create a record, not a legal signature.')}
 <div class="metrics">${metric('Published guides',articles.length,'Available to this role','file')}${metric('Acknowledged',acks.filter(x=>x.reader==='You').length,'Your completed reading','check')}${metric('Categories',new Set(articles.map(x=>x.category)).size,'Knowledge topics','folder')}${metric('Required reading',required.filter(r=>!acks.some(a=>a.articleId===r.articleId&&a.reader===r.member)).length,'Outstanding acknowledgement','users')}</div>
 <div class="grid2 ops-gap ops-editor-layout cc7-knowledge-layout">${opsPanel('Browse knowledge',`${articles.length} published resource${articles.length===1?'':'s'} · Select Mark as read when reviewed`,library,'','cc7-library')}${opsPanel('Create a guide','Write a clear, practical internal resource',editor,'','ops-editor-card cc7-guide-editor')}</div><div class="card ops-gap">${cardHead('Assigned reading','Who still needs to acknowledge onboarding material')}${required.map(r=>listRow(state.articles.find(a=>a.id===r.articleId)?.title||'Guide',r.member+' · Due '+r.due,'file',statusPill(acks.some(a=>a.articleId===r.articleId&&a.reader===r.member)?'Acknowledged':'Pending'))).join('')||empty('No required reading assignments.')}</div>`;
}
function assistantText(){
 const tasks=scoped('tasks'),projects=scoped('projects'),times=scoped('times');
 const overdue=tasks.filter(x=>x.status!=='Done'&&x.due<today()),pending=scoped('approvals').filter(a=>a.status==='Pending');
 const first=ui.role==='client'?'Client briefing':ui.role==='partner'?'My work summary':'Operational briefing';
 return `${first} · ${today()}\n${ui.workspace}\n\nProjects visible: ${projects.length}\nOpen tasks: ${tasks.filter(x=>x.status!=='Done').length}\nOverdue tasks: ${overdue.length}\nTimesheets needing review: ${pending.length}\nRecorded work hours: ${times.reduce((s,x)=>s+Number(x.hours||0),0).toFixed(1)}\n\nNext actions:\n${(overdue.length?overdue:tasks.filter(x=>x.status!=='Done')).slice(0,3).map((x,i)=>`${i+1}. ${x.title} (${x.status})`).join('\n')||'No current actions.'}\n\nGenerated locally using rule-based templates from the records this role can see. Check facts before sharing.`;
}
function assistantPage(){
 const r=assistantText();
 const tasks=scoped('tasks'),todo=tasks.filter(t=>t.status!=='Done'),approvals=scoped('approvals').filter(a=>a.status==='Pending');
 const top=todo.slice(0,3);
 const focus=top.length?top.map((t,i)=>`<div class="cc7-focus-item"><span>${i+1}</span><div><b>${esc(t.title)}</b><small>${esc(t.status||'To do')}${t.due?' · Due '+esc(t.due):''}</small></div></div>`).join(''):'<p class="card-sub">No open tasks in your current view.</p>';
 return `${opsHeader('Draft reporting assistance uses only records visible to your role. A human must review every draft before sharing.')}
 <div class="grid2 ops-gap cc7-assistant-layout">${opsPanel('Operations assistant','A quick operational briefing for your workspace',`<div class="cc7-assistant-hero"><span class="cc7-feature-icon">${ic('bolt')}</span><div><h3>What needs attention?</h3><p>Refresh the summary to reflect visible projects, tasks and timesheets.</p></div>${btn('Refresh summary','ops-assistant-refresh','','primary')}</div><div class="cc7-assistant-kpis"><div><span>Open tasks</span><strong>${todo.length}</strong></div><div><span>Approvals to review</span><strong>${approvals.length}</strong></div></div><div class="cc7-focus"><div class="cc7-focus-head"><h3>Next actionable work</h3>${btn('View tasks','ops-open-my-work')}</div>${focus}</div>`,'','cc7-assistant-panel')}${opsPanel('Your generated draft','Editable and never sent automatically',`<div class="cc7-draft-info">${ic('file')} Review details before copying or sharing</div><textarea id="ops-assistant-result" aria-label="Editable generated draft" rows="11">${esc(ui.opsDraft||r)}</textarea>${opsActions([btn('Copy draft','ops-assistant-copy'),btn('Open tasks','ops-open-my-work')])}`,'','cc7-assistant-draft')}</div>
 <div class="ops-note">${ic('shield')} This is rules-based drafting, not an external AI model. Any future AI integration needs explicit access-safe controls and human oversight.</div>`;
}
function opsAct(action,id,button){
 switch(action){
  case 'ops-open-timer':return routeTo('Time & Attendance');
  case 'ops-open-timesheets':return routeTo('Time & Attendance','nx-timesheet-entries');case 'ops-open-schedule':return routeTo('Scheduling & Leave');case 'ops-open-my-work':return routeTo('My Work');
  case 'ops-assistant-refresh':ui.opsDraft=assistantText();render();return toast('Draft refreshed from currently visible records.');
  case 'ops-assistant-copy':{const area=document.getElementById('ops-assistant-result');if(!area)return;navigator.clipboard?.writeText(area.value).then(()=>toast('Draft copied. Review before sharing.')).catch(()=>{area.focus();area.select();toast('Select and copy the draft.');});return}
  case 'ops-ack':{if(!opsAllowedWrite(['management','hr','partner','client']))return;
   if(state.acknowledgements.some(x=>x.articleId===id&&x.reader==='You'))return toast('Already acknowledged.');
   const art=state.articles.find(x=>x.id===id);if(!art)return;persistRecord('acknowledgements',{id:uid(),articleId:id,reader:'You',date:today(),workspace:art.workspace});eventLog('Knowledge guide acknowledged: '+art.title,art.workspace);render();return toast('Reading acknowledged.');}
  case 'ops-leave-approve':case 'ops-leave-reject':{if(!opsAllowedWrite(['management','hr']))return;
   const x=state.leaveRequests.find(x=>x.id===id);if(!x||x.status!=='Pending')return;const status=action==='ops-leave-approve'?'Approved':'Rejected';persistRecord('leaveRequests',{...x,status,reviewed:today(),reviewer:ui.role});if(status==='Approved'){for(const sh of state.schedules.filter(sh=>sh.member===x.member&&sh.date>=x.date&&sh.date<=x.end&&sh.status==='Assigned')){persistRecord('schedules',{...sh,status:'Needs coverage'});auditHandoff(`Coverage needed: ${x.member} · ${sh.date}`,'Scheduling & Leave',{audience:'hr',workspace:sh.workspace,sourceId:sh.id,ackRequired:true})}}eventLog(`${status} leave request for ${x.member}`,x.workspace);notifyWorkflow(`Your leave request was ${status.toLowerCase()}`,'Scheduling & Leave',{audience:'staff',member:x.member,workspace:x.workspace,sourceId:x.id});fireRule('Leave reviewed',x.workspace);render();return toast(`Leave ${status.toLowerCase()}.`)}
  case 'ops-deploy':{if(!opsAllowedWrite(['management','hr']))return;const req=state.staffing.find(x=>x.id===id);const person=state.people.find(x=>x.id===document.getElementById('assign-'+id)?.value);if(!req||!person||req.status!=='Open')return toast('Select an available request and talent.');if(!opsEligible(person,req))return toast('Talent availability or skills do not meet the request.');
   persistRecord('staffing',{...req,status:'Assigned',talentId:person.id});persistRecord('deployments',{id:uid(),staffingId:req.id,clientId:req.clientId,role:req.name,talentName:person.name,personId:person.id,status:'Onboarding',date:today(),workspace:req.workspace});persistRecord('tasks',{id:uid(),title:`Onboard ${person.name} for ${clientName(req.clientId)}`,projectId:state.projects.find(x=>x.clientId===req.clientId)?.id||state.projects[0].id,assignee:person.name,onboardingFor:person.id,priority:'High',status:'To do',workspace:req.workspace,due:today()});eventLog(`Talent deployed: ${person.name} to ${clientName(req.clientId)}`,req.workspace);notifyWorkflow(`${person.name} assigned to ${clientName(req.clientId)} · onboarding created`,'Talent Matching',{audience:'hr',workspace:req.workspace,sourceId:req.id,ackRequired:true});notifyWorkflow(`New assigned team member: ${person.name}`,'Client Success',{audience:'client',clientId:req.clientId,workspace:req.workspace,sourceId:req.id});fireRule('Talent deployed',req.workspace);render();return toast('Placement created. An onboarding task was added.')}
  case 'ops-ticket-reopen':{if(!opsAllowedWrite(['management','client']))return;const t=state.tickets.find(x=>x.id===id);if(!t||t.status!=='Resolved')return;persistRecord('tickets',{...t,status:'Open',updated:today()});auditHandoff(`Client ticket reopened: ${t.title}`,'Client Success',{audience:'management',workspace:t.workspace,sourceId:t.id,ackRequired:true});render();return toast('Ticket reopened and owner notified.');}
  case 'ops-ticket-resolve':{if(!opsAllowedWrite(['management','hr']))return;const t=state.tickets.find(x=>x.id===id);if(!t)return;persistRecord('tickets',{...t,status:'Resolved',resolved:today()});eventLog('Client issue resolved: '+t.title,t.workspace);notifyWorkflow(`Support request resolved: ${t.title}`,'Client Success',{audience:'client',clientId:t.clientId,workspace:t.workspace,sourceId:t.id});render();return toast('Ticket resolved and logged.');}
 }
}
function updateCostPreview(form){
 const panel=form.closest('.ops-card');if(!panel)return;
 const val=k=>Number(form.elements.namedItem(k)?.value)||0;
 const revenue=Math.max(0,val('usdRevenue')*val('fx'));
 const costs=Math.max(0,val('phpPartner')+val('phpOverhead'));
 const contribution=revenue-costs, margin=revenue?contribution/revenue*100:0;
 const set=(name,value)=>{const node=panel.querySelector('['+name+']');if(node)node.textContent=value};
 set('data-cost-result',opsCurr(contribution,'PHP'));
 set('data-cost-margin',margin.toFixed(1)+'%');
 set('data-cost-revenue',opsCurr(revenue,'PHP'));
 set('data-cost-expense',opsCurr(costs,'PHP'));
 const bar=panel.querySelector('[data-cost-bar]');if(bar){bar.style.width=Math.max(0,Math.min(100,margin))+'%';bar.classList.toggle('negative',margin<0)}
}
function opsSubmit(form){
 if(!opsMutable())return;
 const kind=form.dataset.opsForm,raw=Object.fromEntries(new FormData(form)),base={id:uid(),workspace:ui.workspace==='All Collectives'?'Job Collective':ui.workspace};
 let rec;
 if(kind==='leave'){
  if(!opsRoleCan(['management','hr','partner']))return toast('Access denied.');
  if(raw.end<raw.date)return toast('End date must not be earlier than the start date.');
  rec={...base,member:'You',kind:raw.kind,date:raw.date,end:raw.end,reason:raw.reason,status:'Pending'};
  persistRecord('leaveRequests',rec);eventLog('Leave request submitted',rec.workspace);notifyWorkflow(`${rec.member} requested ${rec.kind.toLowerCase()} leave`,'Approval Center',{audience:'hr',workspace:rec.workspace,sourceId:rec.id});fireRule('Leave requested',rec.workspace);
 }else if(kind==='schedule'){
  if(!opsRoleCan(['management','hr']))return toast('Only HR and team leads can schedule shifts.');
  try{new Intl.DateTimeFormat('en-US',{timeZone:raw.timezone}).format(new Date())}catch{return toast('Enter a valid time zone such as Asia/Manila.');}
  rec={...base,member:raw.member,date:raw.date,start:raw.start,end:raw.end,timezone:raw.timezone,status:'Assigned'};const conflict=shiftIssues(rec);if(conflict)return toast(conflict);persistRecord('schedules',rec);eventLog('Shift scheduled for '+raw.member,rec.workspace);notifyWorkflow(`Shift assigned to ${rec.member}: ${rec.date} · ${rec.start}–${rec.end} (${rec.timezone})`,'Scheduling & Leave',{audience:'staff',member:rec.member,workspace:rec.workspace,sourceId:rec.id,ackRequired:true,dueAt:rec.date});
 }else if(kind==='staffing'){
  if(!opsRoleCan(['management','hr']))return toast('Management or HR is required.');
  if(Number(raw.hours)<1||Number(raw.hours)>80)return toast('Weekly hours must be from 1 to 80.');try{new Intl.DateTimeFormat('en-US',{timeZone:raw.timezone}).format(new Date())}catch{return toast('Enter an IANA time zone such as Asia/Manila or America/Chicago.');}
  rec={...base,...raw,hours:Number(raw.hours),workspace:'Job Collective',status:'Open'};persistRecord('staffing',rec);eventLog('Staffing request opened: '+raw.name,rec.workspace);
 }else if(kind==='ticket'){
  if(!opsRoleCan(['management','client']))return toast('Access denied.');
  if(ui.role==='client'&&raw.clientId!=='c1')return toast('Client scope unavailable.');
  let c=state.clients.find(x=>x.id===raw.clientId);if(!c)return toast('Choose a valid client.');
  rec={...base,title:raw.title,clientId:c.id,priority:raw.priority,owner:'Operations',status:'Open',created:today(),workspace:c.workspace};persistRecord('tickets',rec);eventLog('Support ticket opened: '+raw.title,rec.workspace);notifyWorkflow(`Client issue opened: ${raw.title}`,'Client Success',{audience:'management',workspace:rec.workspace,sourceId:rec.id,ackRequired:true});fireRule('Client ticket opened',rec.workspace);
 }else if(kind==='ticketReply'){
  if(!opsRoleCan(['management','client']))return toast('Access denied.');
  const t=state.tickets.find(x=>x.id===raw.ticketId);if(!t)return toast('Ticket missing.');
  if(ui.role==='client'&&t.clientId!=='c1')return toast('Client scope unavailable.');
  if(!String(raw.body||'').trim())return toast('Enter a response first.');
  const note={id:uid(),body:raw.body.trim().slice(0,1200),at:new Date().toISOString(),author:ui.role==='client'?'Client':'Operations'};
  persistRecord('tickets',{...t,comments:[...(t.comments||[]),note],updated:today()});
  auditHandoff(`New response on ticket: ${t.title}`,'Client Success',{audience:ui.role==='client'?'management':'client',clientId:t.clientId,workspace:t.workspace,sourceId:t.id,ackRequired:true});
 }else if(kind==='article'){
  if(!opsRoleCan(['management','hr']))return toast('HR or management permission required.');
  rec={...base,title:raw.title,category:raw.category,body:raw.body.slice(0,5000),status:'Published'};persistRecord('articles',rec);eventLog('Knowledge guide published: '+raw.title,rec.workspace);notifyWorkflow(`New knowledge guide: ${rec.title}`,'Knowledge Hub',{audience:'staff',member:'You',workspace:rec.workspace,sourceId:rec.id});
 }else if(kind==='cost'){
  if(!opsRoleCan(['management']))return toast('Finance permission required.');
  const c=state.clients.find(x=>x.id===raw.clientId);if(!c)return toast('Choose a client.');
  const values=['usdRevenue','phpPartner','phpOverhead','fx','hourlyUsd'].map(x=>Number(raw[x]));if(values.some(x=>!Number.isFinite(x)||x<0)||values[3]<=0)return toast('Enter valid nonnegative costs and a positive FX rate.');
  const existing=state.costModels.find(x=>x.clientId===c.id);
  rec={...base,id:existing?.id||base.id,clientId:c.id,usdRevenue:values[0],phpPartner:values[1],phpOverhead:values[2],fx:values[3],hourlyUsd:values[4],workspace:c.workspace};persistRecord('costModels',rec);eventLog('Financial scenario adjusted for '+c.name,rec.workspace);
 }else return;
 render();toast('Saved locally. This does not modify production data.');
}

/* === Collective Connect v8 / Connected People & Operating System === */
const v8RoleWrite=(roles)=>{if(ui.teamMode){toast('This module is read-only in hosted staging until its cc8 tables, transactions and RLS are verified.');return false}if(!roles.includes(ui.role)){toast('This action is not available to your account.');return false}return true};
const v8Person=(id)=>state.people.find(p=>p.id===id);
const v8Profile=(id)=>state.personProfiles.find(p=>p.personId===id);
const v8Workspace=(id)=>v8Person(id)?.workspace||'Job Collective';
const v8WorkFor=(id)=>{let p=v8Person(id);return state.tasks.filter(t=>t.assigneeId===id||t.assignee===p?.name).filter(t=>t.status!=='Done')};
const v8Metric=(title,value,sub,icoName)=>metric(title,value,sub,icoName);
const v8Subhead=(s)=>`<h3 class="v8-subhead">${esc(s)}</h3>`;
const v8List=(items,blank)=>items.length?(typeof items==='string'?items:items.join('')):`<div class="v8-empty">${esc(blank)}</div>`;
const v8Flag=(text,kind='info')=>`<span class="v8-flag v8-${esc(kind)}">${esc(text)}</span>`;
function v8SelectPerson(id){ui.v8PersonId=id;render()}
function v8PersonCard(p){const prof=v8Profile(p.id)||{};const active=ui.v8PersonId===p.id;const tasks=v8WorkFor(p.id);return `<button class="v8-person-card ${active?'is-selected':''}" data-action="v8-person" data-id="${esc(p.id)}" aria-pressed="${active}"><span class="v8-avatar">${esc(initials(p.name))}</span><span class="v8-person-info"><b>${esc(p.name)}</b><small>${esc(p.role)} · ${esc(p.workspace)}</small></span><span class="v8-person-meta">${statusPill(prof.lifecycleStatus||p.status)}<small>${tasks.length} open tasks</small></span>${ic('chevron')}</button>`}
function v8PeoplePage(){const people=scoped('people'),active=ui.v8PersonId&&people.some(x=>x.id===ui.v8PersonId)?ui.v8PersonId:people[0]?.id,p=v8Person(active),prof=v8Profile(active)||{},goals=state.goals.filter(g=>g.personId===active),readings=state.trainingAssignments.filter(t=>t.personId===active),cases=state.lifecycleCases.filter(c=>c.personId===active);ui.v8PersonId=active;
 const select=people.map(v8PersonCard).join('');const detail=p?`<div class="v8-profile-header"><span class="v8-avatar large">${esc(initials(p.name))}</span><div><h3>${esc(p.name)}</h3><p>${esc(p.role)} · ${esc(p.workspace)}</p></div>${statusPill(prof.lifecycleStatus||p.status)}</div><div class="v8-profile-fields">${[['Engagement',prof.engagement||'Not set'],['Start date',prof.startDate||'Not set'],['Manager',prof.manager||'Not set'],['Work timezone',p.timezone||'Not set'],['Weekly capacity',`${Number(p.availableHours||0)} hours`],['Email',p.email||'Not set']].map(([k,v])=>`<div><small>${esc(k)}</small><b>${esc(v)}</b></div>`).join('')}</div><div class="v8-profile-skill">${v8Subhead('Skills & capabilities')}<p>${esc(p.skills||'No skills recorded')}</p></div><div class="v8-inline-metrics"><div><b>${goals.filter(g=>g.status!=='Completed').length}</b><small>Active goals</small></div><div><b>${readings.filter(r=>r.status!=='Completed').length}</b><small>Learning due</small></div><div><b>${cases.filter(c=>c.status!=='Complete').length}</b><small>Lifecycle steps</small></div></div>`:empty('Choose a person to see their profile.');
 return `<div class="metrics">${v8Metric('People records',people.length,'Central directory','users')}${v8Metric('Active',people.filter(p=>(v8Profile(p.id)?.lifecycleStatus||p.status)==='Active').length,'Current workforce','check')}${v8Metric('Onboarding',people.filter(p=>(v8Profile(p.id)?.lifecycleStatus||p.status)==='Onboarding').length,'In progress','calendar')}${v8Metric('Open learning',state.trainingAssignments.filter(a=>a.status!=='Completed').length,'Across the team','file')}</div><div class="v8-two-col cc14-balanced"><section class="card">${cardHead('People directory','Authoritative people records for the three collectives')}${select||empty('No people records.')}</section><section class="card v8-detail-card">${cardHead('Person profile','Linked tasks, engagement, training and development')}${detail}</section></div><section class="card v8-gap">${cardHead('Update person record','These entries are connected to the same person identity across modules')}<form data-v8-form="person" class="v8-form-grid"><label>Team member<select name="personId" required>${people.map(x=>`<option value="${esc(x.id)}" ${x.id===active?'selected':''}>${esc(x.name)}</option>`).join('')}</select></label><label>Work arrangement<select name="engagement"><option value="Independent contractor" ${prof.engagement==='Independent contractor'?'selected':''}>Independent contractor</option><option value="Employee" ${prof.engagement==='Employee'?'selected':''}>Employee</option><option value="Project-based" ${prof.engagement==='Project-based'?'selected':''}>Project-based</option></select></label><label>Start date<input type="date" name="startDate" value="${esc(prof.startDate||today())}" required></label><label>Reports to<input name="manager" maxlength="90" value="${esc(prof.manager||'Management')}" required></label><label>Lifecycle status<select name="lifecycleStatus">${['Active','Onboarding','On leave','Offboarding','Inactive'].map(x=>`<option ${x===(prof.lifecycleStatus||p?.status)?'selected':''}>${esc(x)}</option>`).join('')}</select></label><label>Skills (comma-separated)<input name="skills" maxlength="240" value="${esc(p?.skills||'')}"></label><button class="btn primary" type="submit">${ic('check')} Save person record</button></form><p class="v8-hint">Private compensation and identity documents are intentionally excluded from general profiles. Changes here remain local to the preview.</p></section>`}
function v8LifecyclePage(){const rows=state.lifecycleCases;return `<div class="metrics">${v8Metric('Lifecycle cases',rows.length,'Onboarding & offboarding','users')}${v8Metric('Open cases',rows.filter(x=>x.status!=='Complete').length,'Awaiting actions','clock')}${v8Metric('Completed',rows.filter(x=>x.status==='Complete').length,'Recorded outcomes','check')}${v8Metric('Training assigned',state.trainingAssignments.length,'Linked to people','file')}</div><div class="v8-two-col cc14-balanced"><section class="card">${cardHead('Lifecycle workboard','Every case references a person and checklist')}${v8List(rows.map(c=>{const p=v8Person(c.personId),done=c.steps.filter(x=>x.done).length;return `<div class="v8-case"><div class="v8-case-top"><div><b>${esc(p?.name||'Former colleague')}</b><small>${esc(c.type)} · Opened ${esc(c.created)}</small></div>${statusPill(c.status)}</div><div class="v8-progress"><span style="width:${c.steps.length?done/c.steps.length*100:0}%"></span></div><small>${done} of ${c.steps.length} steps complete</small>${c.steps.map((s,i)=>`<label class="v8-check"><input type="checkbox" data-v8-check="${esc(c.id)}" data-step="${i}" ${s.done?'checked':''} ${ui.teamMode?'disabled':''}><span>${esc(s.label)}</span></label>`).join('')}</div>`}).join(''),'No lifecycle cases')}</section><section class="card">${cardHead('Begin a lifecycle case','The linked handoff creates an accountable task and notification')}<form data-v8-form="lifecycle" class="v8-form-grid one"><label>Team member<select name="personId" required>${scoped('people').map(p=>`<option value="${esc(p.id)}">${esc(p.name)}</option>`).join('')}</select></label><label>Lifecycle event<select name="type"><option>Onboarding</option><option>Offboarding</option></select></label><label>Due date<input type="date" name="due" value="${today()}" required></label><button class="btn primary" type="submit">${ic('plus')} Start checklist</button></form><div class="v8-help">${ic('shield')} <span>Completing a local offboarding checklist does not revoke a real account. Production deactivation must be executed and audited by a protected server action.</span></div></section></div>`}
function v8PerformancePage(){const person=state.people.find(p=>ui.teamMode&&p.email?.toLowerCase()===ui.session?.user?.email?.toLowerCase());const goals=ui.role==='partner'?state.goals.filter(g=>g.personId===person?.id):state.goals,reviews=ui.role==='partner'?[]:state.performanceReviews;return `<div class="metrics">${v8Metric('Goals',goals.length,'Across visible teams','target')}${v8Metric('On track',goals.filter(g=>g.status==='On track').length,'Active priorities','check')}${v8Metric('Reviews due',reviews.filter(r=>r.status==='Scheduled').length,'Review conversations','calendar')}${v8Metric('Completed goals',goals.filter(g=>g.status==='Completed').length,'Delivered outcomes','activity')}</div><div class="v8-two-col cc14-balanced"><section class="card">${cardHead('Goals & outcomes','Track achievable goals rather than surveillance metrics')}${v8List(goals.map(g=>{const p=v8Person(g.personId);return `<article class="v8-goal"><div class="v8-case-top"><div><b>${esc(g.title)}</b><small>${esc(p?.name||'Unknown')} · Due ${fmtDate(g.due)}</small></div>${statusPill(g.status)}</div><div class="v8-progress"><span style="width:${Number(g.progress)||0}%"></span></div><div class="v8-goal-end"><small>${g.progress}% complete</small>${ui.role!=='partner'?btn('Advance 25%','v8-goal-progress',g.id):''}</div></article>`}).join(''),'No goals yet.')}</section><section class="card">${cardHead('Review conversations','Document useful coaching and development notes')}${v8List(reviews.map(r=>listRow(r.title,`${v8Person(r.personId)?.name||'Team member'} · ${fmtDate(r.due)}`,'file',`<span class="nx-review-controls">${statusPill(r.status)}${r.status==='Scheduled'?btn('Complete','v8-review-done',r.id):''}</span>`)),'No review conversations.')}<p class="cc91-card-footnote">Keep coaching conversations linked to each person's development record. New reviews appear here when scheduled.</p></section></div>${ui.role!=='partner'?`<div class="v8-two-col v8-gap"><section class="card">${cardHead('New performance goal','Goals stay linked to one person')}<form data-v8-form="goal" class="v8-form-grid one"><label>Team member<select name="personId">${scoped('people').map(p=>`<option value="${p.id}">${esc(p.name)}</option>`).join('')}</select></label><label>Goal statement<input name="title" placeholder="e.g. Complete client onboarding independently" required maxlength="150"></label><label>Due date<input name="due" type="date" value="${today()}" required></label><button class="btn primary">${ic('plus')} Create goal</button></form></section><section class="card">${cardHead('Schedule a review','Use reviews for clear feedback and development support')}<form data-v8-form="review" class="v8-form-grid one"><label>Team member<select name="personId">${scoped('people').map(p=>`<option value="${p.id}">${esc(p.name)}</option>`).join('')}</select></label><label>Review topic<input name="title" placeholder="e.g. Quarterly development check-in" required maxlength="150"></label><label>Review date<input type="date" name="due" value="${today()}" required></label><button class="btn">${ic('calendar')} Schedule review</button></form></section></div>`:''}`}
function v8LearningPage(){const person=state.people.find(p=>ui.teamMode&&p.email?.toLowerCase()===ui.session?.user?.email?.toLowerCase());const assign=ui.role==='partner'?state.trainingAssignments.filter(a=>a.personId===person?.id):state.trainingAssignments,courses=ui.role==='partner'?state.learningCourses.filter(c=>assign.some(a=>a.courseId===c.id)):state.learningCourses;return `<div class="metrics">${v8Metric('Published courses',courses.length,'Learning library','file')}${v8Metric('Assignments',assign.length,'Required and optional','users')}${v8Metric('Completed',assign.filter(a=>a.status==='Completed').length,'Recorded completion','check')}${v8Metric('Overdue',assign.filter(a=>a.status!=='Completed'&&a.due<today()).length,'Needs follow-up','alert')}</div><div class="v8-two-col cc90-learning-overview"><section class="card">${cardHead('Training catalogue','Courses can link back to Knowledge Hub guidance')}<div class="cc90-courses">${v8List(courses.map(c=>`<article class="v8-course"><div class="v8-course-icon">${ic('file')}</div><div><span class="v8-kicker">${esc(c.category)}</span><h3>${esc(c.title)}</h3><p>${esc(c.summary)}</p><small>${c.duration} min · ${c.required?'Required':'Optional'}</small></div></article>`).join(''),'No courses available')}</div></section><section class="card">${cardHead('Assigned learning','Completion updates the same person record')}${v8List(assign.map(a=>{const course=courses.find(c=>c.id===a.courseId);return `<div class="v8-learning-row"><div><b>${esc(course?.title||'Course')}</b><small>${esc(v8Person(a.personId)?.name||'Team member')} · Due ${fmtDate(a.due)}</small></div>${statusPill(a.status)}${a.status!=='Completed'&&ui.role!=='partner'?btn('Complete','v8-training-complete',a.id):''}</div>`}).join(''),'No assignments yet')}${assign.length?`<div class="cc90-learning-progress"><div><strong>Learning progress</strong><span>${assign.filter(a=>a.status==='Completed').length} of ${assign.length} completed</span></div><div class="cc90-track" role="progressbar" aria-label="Learning completion" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(assign.filter(a=>a.status==='Completed').length/assign.length*100)}"><span style="width:${Math.round(assign.filter(a=>a.status==='Completed').length/assign.length*100)}%"></span></div></div>`:''}</section></div>${ui.role!=='partner'?`<div class="v8-two-col v8-gap"><section class="card">${cardHead('Publish a learning item','Reference an SOP or internal training resource')}<form data-v8-form="course" class="v8-form-grid one"><label>Course title<input name="title" required maxlength="150"></label><label>Category<select name="category"><option>Onboarding</option><option>Client delivery</option><option>Security</option><option>Development</option></select></label><label>Summary<input name="summary" required maxlength="240"></label><label>Estimated duration (min)<input name="duration" type="number" min="5" max="480" value="30" required></label><button class="btn primary">${ic('plus')} Publish training</button></form></section><section class="card">${cardHead('Assign learning','Choose a person and a course')}<form data-v8-form="training" class="v8-form-grid one"><label>Team member<select name="personId">${scoped('people').map(p=>`<option value="${p.id}">${esc(p.name)}</option>`).join('')}</select></label><label>Course<select name="courseId">${courses.map(c=>`<option value="${esc(c.id)}">${esc(c.title)}</option>`).join('')}</select></label><label>Due date<input type="date" name="due" value="${today()}" required></label><button class="btn">${ic('plus')} Assign training</button></form></section></div>`:''}`}
function v8PayInputs(){const used=new Set(state.payrollBatches.flatMap(b=>b.timesheetIds||[])),approved=state.times.filter(t=>t.status==='Approved'&&!used.has(t.id));return approved.filter(t=>state.people.some(p=>p.name===t.member))}
function v8PayrollPage(){const approved=v8PayInputs(),batches=state.payrollBatches;return `<div class="metrics">${v8Metric('Approved time ready',approved.length,'Unprepared time entries','clock')}${v8Metric('Hours ready',approved.reduce((s,x)=>s+Number(x.hours||0),0).toFixed(1),'For reconciliation','check')}${v8Metric('Prep batches',batches.length,'Internal worksheet only','file')}${v8Metric('Awaiting signoff',batches.filter(b=>b.status==='Draft').length,'Management review','alert')}</div><div class="v8-two-col cc14-balanced"><section class="card">${cardHead('Approved hours ledger','Only approved, unprepared work hours can enter a new batch')}${v8List(approved.map(t=>listRow(t.member,`${projectName(t.projectId)} · ${fmtDate(t.date)}`,'clock',`${Number(t.hours).toFixed(2)} h`)),'No eligible hours. All approved hours have been prepared, or none are available.')}<div class="v8-help">${ic('shield')} <span>Compensation rates and payroll exports are management-only. This is preparation, not payroll processing or a claim of statutory compliance.</span></div></section><section class="card">${cardHead('Prepare payout worksheet','Set a verified period and rate policy before creating a draft')}<form data-v8-form="payroll" class="v8-form-grid one"><label>Period label<input name="period" maxlength="60" value="${today().slice(0,7)}" required></label><label>Calculation basis<select name="basis"><option value="hours-only">Hours-only reconciliation</option></select></label><button class="btn primary" type="submit" ${approved.length?'':'disabled'}>${ic('file')} Create internal worksheet</button></form><div class="v8-help">${ic('alert')} <span>Employee/contractor classification, approved rates, FX, holiday treatment and paid-break rules must be validated independently before disbursement.</span></div></section></div><section class="card v8-gap">${cardHead('Worksheet history','No money is transferred and no payslip is issued')}${v8List(batches.map(b=>`<div class="v8-batch"><div><b>${esc(b.period)} · ${b.timesheetIds.length} entries</b><small>${Number(b.hours).toFixed(2)} approved hours · Created ${esc(b.created)}</small></div>${statusPill(b.status)}${b.status==='Draft'?btn('Mark reviewed','v8-payroll-reviewed',b.id):''}</div>`),'No prepared worksheets yet.')}</section>`}
function v8CapacityForecast(){
 const people=scoped('people').filter(p=>p.status==='Active'||p.status==='Onboarding');
 const available=people.reduce((sum,p)=>sum+remainingCapacity(p),0);
 const requested=scoped('staffing').filter(s=>s.status==='Open').reduce((sum,s)=>sum+Number(s.hours||0),0);
 const gap=available-requested;
 const risks=scoped('projects').filter(p=>p.due>=today()&&p.due<=new Date(Date.now()+30*86400000).toLocaleDateString('en-CA')&&p.status!=='Completed').length;
 return `<section class="card v8-gap">${cardHead('30-day capacity planning','Directional scenario based on current weekly availability and open staffing requests')}<div class="v8-analytics-kpis"><div class="v8-analytics-kpi"><small>Available per week</small><strong>${available}h</strong><p>Capacity after existing deployments</p></div><div class="v8-analytics-kpi"><small>Open request demand</small><strong>${requested}h</strong><p>Unfilled staffing demand per week</p></div><div class="v8-analytics-kpi"><small>Potential weekly headroom</small><strong>${gap>=0?'+':''}${gap}h</strong><p>${gap>=0?'Capacity potentially available':'Coverage gap; review talent matching'}</p></div></div><p class="v8-hint">${risks} project(s) currently due within 30 days. This is a static what-if snapshot, not a predictive forecast, payroll estimate or commitment of availability. Dates and capacity must be reconfirmed before staffing decisions.</p></section>`;
}
function v8AnalyticsPage(){const people=scoped('people'),tasks=scoped('tasks'),projects=scoped('projects'),hrs=scoped('times'),goals=state.goals,deploy=state.deployments,req=state.staffing;const done=tasks.filter(t=>t.status==='Done').length,completion=tasks.length?Math.round(done/tasks.length*100):0,pending=state.approvals.filter(x=>x.status==='Pending').length,assigned=state.trainingAssignments.length,learning=assigned?Math.round(state.trainingAssignments.filter(a=>a.status==='Completed').length/assigned*100):0;
 const kpis=[['Task completion',completion+'%','Completed / assigned tasks'],['Learning completion',learning+'%','Course assignments finished'],['Approval backlog',pending,'Pending workflow decisions'],['Placement rate',req.length?Math.round(deploy.length/req.length*100)+'%':'0%','Recorded deployments / requests'],['Time submitted',hrs.filter(t=>t.status==='Submitted').length,'Awaiting review'],['Client issues',scoped('tickets').filter(t=>t.status!=='Resolved').length,'Open tickets']];return `<div class="v8-analytics-head"><div><span class="v8-kicker">OPERATIONS INTELLIGENCE</span><h2>Know what needs attention.</h2><p>Live calculations from records visible in this workspace; no fabricated trends.</p></div>${btn('Export operations CSV','v8-export-analytics','','primary')}</div><div class="v8-analytics-kpis">${kpis.map(([name,val,sub])=>`<div class="v8-analytics-kpi"><small>${esc(name)}</small><strong>${esc(val)}</strong><p>${esc(sub)}</p></div>`).join('')}</div><div class="v8-two-col v8-gap"><section class="card">${cardHead('Collective workload','Open tasks compared by division')}${['Job Collective','Code Collective','Creative Collective'].map((w,i)=>{let count=tasks.filter(t=>t.workspace===w&&t.status!=='Done').length,max=Math.max(1,...['Job Collective','Code Collective','Creative Collective'].map(x=>tasks.filter(t=>t.workspace===x&&t.status!=='Done').length));return `<div class="v8-bar-row"><span>${esc(w)}</span><div><i class="v8-bar-tone-${i}" style="width:${Math.max(count/max*100,0)}%"></i></div><b>${count}</b></div>`}).join('')}</section><section class="card">${cardHead('Decision queue','Operational signals linked to the source modules')}${v8List([['Pending approvals',pending,'Approval Center'],['Open requisitions',req.filter(x=>x.status==='Open').length,'Talent Matching'],['Overdue learning',state.trainingAssignments.filter(a=>a.status!=='Completed'&&a.due<today()).length,'Learning & Development'],['Upcoming review',state.performanceReviews.filter(r=>r.status==='Scheduled').length,'Performance & Goals']].map(([t,v,r])=>`<button class="v8-signal" data-go="${esc(r)}"><span>${esc(t)}</span><b>${v}</b>${ic('chevron')}</button>`),'No signals')}</section></div>${v8CapacityForecast()}<p class="v8-hint">Historical trend charts require dated, validated snapshots and real shared records. Do not treat this planning scenario as an automated prediction.</p>`}
function v8HealthPage(){const checks=[['Login and roles','Staging setup','Fixed-role UI + SQL proposal; no live account tests'],['People master record','Local linked','Person data linked to skills, learning, cases and goals'],['Recruitment to onboarding','Local linked','Hiring creates person record and onboarding'],['Schedules and attendance','Local linked','Local shift/leave/time workflow; server authority pending'],['Timesheets to billing','Local linked','Approved hours in local draft ledger'],['Notification fan-out','Backend required','Cross-account delivery and acknowledgements not active'],['Payroll compliance','Not implemented','Worksheet only; statutory payroll outside current scope'],['Data backup and recovery','Backend required','Dedicated staging backup/restore drill pending'],['Production RLS tests','Not verified','Must test 4 separate signed-in accounts and client isolation'],['Automation & forecasting','Partial','In-app events and current metrics only; no server scheduler']];return `<section class="card">${cardHead('Integration readiness','Do not confuse an interactive prototype with a verified production system')}<div class="v8-health-grid">${checks.map(([name,status,why])=>`<div class="v8-health-item"><span class="v8-health-led ${status==='Local linked'?'ready':status==='Partial'?'warn':'pending'}"></span><div><b>${esc(name)}</b><small>${esc(why)}</small></div>${v8Flag(status,status==='Local linked'?'success':status==='Partial'?'warning':'info')}</div>`).join('')}</div></section><div class="v8-two-col v8-gap"><section class="card">${cardHead('Security model','Four roles, no role switching')}<p class="v8-note">Management sees organization-wide records. HR can view HR and VA records, not Management or Client dashboards. VAs see their own records; Clients see only their own company’s authorized records. Server RLS must enforce this.</p></section><section class="card">${cardHead('Go-live requirements','Required before handling confidential information')}<div class="v8-note">Apply migrations to a dedicated staging project, provision four separate accounts, run signed-in access tests, verify idempotent approvals and payment preparation, configure private storage, recovery, and delivery monitoring.</div></section></div>`}
function v8FormSubmit(form){if(!v8RoleWrite(['management','hr']))return;const type=form.dataset.v8Form,raw=Object.fromEntries(new FormData(form)),p=v8Person(raw.personId),workspace=p?.workspace||'Job Collective';if(!p&&['person','goal','review','lifecycle','training'].includes(type))return toast('Choose a valid team member.');if(type==='person'){
 const old=v8Profile(p.id)||{id:uid(),personId:p.id};persistRecord('personProfiles',{...old,personId:p.id,engagement:raw.engagement,startDate:raw.startDate,manager:raw.manager,lifecycleStatus:raw.lifecycleStatus,workspace});persistRecord('people',{...p,status:raw.lifecycleStatus,skills:String(raw.skills||'').slice(0,240)});eventLog(`People record updated: ${p.name}`,workspace);
 }else if(type==='lifecycle'){
 const steps=(raw.type==='Onboarding'?['Confirm agreement and identity checks','Assign workspace and role','Assign first shift and work','Review safety and security SOP','Confirm onboarding completion']:['Transfer outstanding tasks','Return or revoke access credentials','Review open timesheets and approvals','Securely archive permitted records','Confirm account deactivation with Management']).map(label=>({label,done:false}));persistRecord('lifecycleCases',{id:uid(),personId:p.id,type:raw.type,due:raw.due,created:today(),status:'In progress',steps,workspace});notifyWorkflow(`${raw.type} checklist opened for ${p.name}`,'Employee Lifecycle',{audience:'hr',workspace,ackRequired:true});eventLog(`${raw.type} opened: ${p.name}`,workspace);
 }else if(type==='goal'){
 persistRecord('goals',{id:uid(),personId:p.id,title:String(raw.title).trim(),due:raw.due,status:'On track',progress:0,workspace});notifyWorkflow(`New goal assigned: ${raw.title}`,'Performance & Goals',{audience:'staff',member:p.name,workspace});
 }else if(type==='review'){
 persistRecord('performanceReviews',{id:uid(),personId:p.id,title:String(raw.title).trim(),due:raw.due,status:'Scheduled',workspace});notifyWorkflow(`Review scheduled: ${raw.title}`,'Performance & Goals',{audience:'staff',member:p.name,workspace});
 }else if(type==='course'){
 persistRecord('learningCourses',{id:uid(),title:String(raw.title).trim(),category:raw.category,summary:String(raw.summary||'').slice(0,240),duration:Number(raw.duration),required:false,status:'Published',workspace:ui.workspace==='All Collectives'?'Job Collective':ui.workspace});
 }else if(type==='training'){
 if(!state.learningCourses.some(c=>c.id===raw.courseId))return toast('Choose a valid course.');if(state.trainingAssignments.some(a=>a.personId===p.id&&a.courseId===raw.courseId&&a.status!=='Completed'))return toast('This course is already assigned.');persistRecord('trainingAssignments',{id:uid(),personId:p.id,courseId:raw.courseId,due:raw.due,status:'Assigned',workspace});notifyWorkflow(`Training assigned to ${p.name}`,'Learning & Development',{audience:'staff',member:p.name,workspace,ackRequired:true});
 }else if(type==='payroll'){
 if(ui.role!=='management')return toast('Only Management can prepare compensation worksheets.');const eligible=v8PayInputs();if(!eligible.length)return toast('No eligible approved work hours.');persistRecord('payrollBatches',{id:uid(),period:raw.period,basis:'hours-only',created:today(),status:'Draft',hours:eligible.reduce((s,x)=>s+Number(x.hours||0),0),timesheetIds:eligible.map(x=>x.id),workspace:'All Collectives'});eventLog(`Internal payroll worksheet prepared for ${raw.period}`,'All Collectives');
 }else return;render();toast('Saved to connected local records. Live account synchronization remains pending.');}
function v8Action(action,id,button){if(!v8RoleWrite(['management','hr']))return;switch(action){case 'v8-person':return v8SelectPerson(id);
 case 'v8-goal-progress':{const g=state.goals.find(x=>x.id===id);if(!g)return;let progress=Math.min(100,(Number(g.progress)||0)+25);persistRecord('goals',{...g,progress,status:progress===100?'Completed':'On track'});eventLog(`Goal progressed: ${g.title}`,g.workspace);render();return toast('Goal updated.');}
 case 'v8-review-done':{const r=state.performanceReviews.find(x=>x.id===id);if(!r)return;persistRecord('performanceReviews',{...r,status:'Completed',completed:today()});eventLog('Performance review completed: '+r.title,r.workspace);render();return toast('Review recorded.');}
 case 'v8-training-complete':{const a=state.trainingAssignments.find(x=>x.id===id);if(!a)return;persistRecord('trainingAssignments',{...a,status:'Completed',completed:today()});const p=v8Person(a.personId);notifyWorkflow(`Training completed: ${state.learningCourses.find(c=>c.id===a.courseId)?.title||'Course'}`,'Learning & Development',{audience:'hr',workspace:a.workspace,sourceId:a.id});render();return toast(`Training completion recorded for ${p?.name||'team member'}.`);}
 case 'v8-payroll-reviewed':{if(ui.role!=='management')return toast('Management permission required.');const b=state.payrollBatches.find(x=>x.id===id);if(!b)return;persistRecord('payrollBatches',{...b,status:'Reviewed',reviewed:today()});render();return toast('Worksheet marked reviewed. No funds transferred.');}
 case 'v8-export-analytics':{const headers=['Workspace','Open tasks','Completed tasks','Projects','Approved work hours'];const workspaces=['Job Collective','Code Collective','Creative Collective'];csvDownload('collective-connect-operations.csv',headers,workspaces.map(w=>[w,state.tasks.filter(t=>t.workspace===w&&t.status!=='Done').length,state.tasks.filter(t=>t.workspace===w&&t.status==='Done').length,state.projects.filter(p=>p.workspace===w).length,state.times.filter(t=>t.workspace===w&&t.status==='Approved').reduce((s,t)=>s+Number(t.hours||0),0)]));return toast('Current operations exported to CSV.');}
 }}
function v8LifecycleToggle(input){if(!v8RoleWrite(['management','hr']))return;const c=state.lifecycleCases.find(x=>x.id===input.dataset.v8Check),n=Number(input.dataset.step);if(!c||!Number.isInteger(n)||!c.steps[n])return;const steps=c.steps.map((s,i)=>({...s,done:i===n?input.checked:s.done}));const allDone=steps.every(x=>x.done),status=allDone?'Complete':'In progress';persistRecord('lifecycleCases',{...c,steps,status});if(allDone&&c.status!=='Complete'){
 const p=v8Person(c.personId),prof=v8Profile(c.personId);
 if(p){persistRecord('people',{...p,status:c.type==='Offboarding'?'Inactive':'Active'});if(prof)persistRecord('personProfiles',{...prof,lifecycleStatus:c.type==='Offboarding'?'Inactive':'Active'});}
 notifyWorkflow(`${c.type} checklist completed for ${p?.name||'team member'}`,'People Records',{audience:'management',workspace:c.workspace,ackRequired:true});eventLog(`Lifecycle ${c.type.toLowerCase()} completed for ${p?.name||'team member'}`,c.workspace);
 }
 render();toast(allDone?'Checklist completed. Live account access is NOT changed.':'Step updated.');}
/* === End v8 additions === */


/* Collective Orbit - extends canonical Connect tasks and approval records.
   All simulation actions are preview-only, never shared or sent to an AI provider. */
const ORBIT=window.ConnectOrbit;
const orbitActor=()=>ui.teamMode?(ui.session?.user?.email||'Member'):roleLabels[ui.role]+' (demo reviewer)';
const orbitNow=()=>new Date().toISOString();
const orbitTask=id=>scoped('tasks').find(t=>t.id===id);
function orbitTaskButton(t){
 if(ui.role==='client'||!['management','partner'].includes(ui.role))return '';
 if(ui.teamMode)return `<span class="orbit-inline"><span class="orbit-tag">Orbit: disconnected</span></span>`;
 return `<button type="button" class="btn small cc90-orbit-task" data-action="orbit-open" data-id="${esc(t.id)}" aria-expanded="${ui.orbitTaskId===t.id}" aria-label="${t.orbit?'View Collective Orbit work':'Ask Collective Orbit'} for ${esc(t.title||'task')}" title="${t.orbit?'View Orbit work':'Ask Collective Orbit'}">${ic('orbit')}<span class="cc90-sr-only">${t.orbit?'View Orbit work':'Ask Collective Orbit'}</span></button>`;
}
function orbitTaskPanel(id){
 const task=orbitTask(id);if(!task)return '';
 const project=state.projects.find(p=>p.id===task.projectId);
 if(!project)return '';
 const permitted=ORBIT.permitted({role:ui.role,task,project,workspace:ui.workspace});
 const run=task.orbit;
 const safe=run&&run.context?.taskId===task.id&&run.context?.projectId===project.id&&run.context?.workspace===project.workspace&&run.context?.clientId===(project.clientId||null);
 const approval=state.approvals.find(a=>a.type==='Orbit Draft'&&a.ref===task.id&&a.version===run?.version);
 const labels={queued:'Queued for demo',running:'Demo in progress',awaiting_review:'Needs human review',approved:'Human approved (sample)',paused:'Paused',failed:'Failed (simulated)',cancelled:'Cancelled'};
 const steps=ORBIT.CAMPAIGN.map((id,i)=>{const a=ORBIT.AGENTS.find(x=>x.id===id);return `<div class="orbit-step ${run&&i<run.step?'is-done':''} ${run?.state==='running'&&i===run.step?'is-active':''}"><strong>${esc(a.name)}</strong><small>${esc(a.specialty)}</small><small>${run?i<run.step?'Sample output prepared':i===run.step?'Next step':'Not started':'Not started'}</small></div>`}).join('');
 let actions='';
 if(!run){actions=permitted?btn('Assign to Orbit · demo','orbit-assign',id,'primary'):`<div class="orbit-disconnected">${ui.role==='partner'?'You can ask for a local task summary; delegation requires Management approval.':'This Creative campaign demo is available to Management only. Job and Code agent workflows are planned for P1.'}</div>`;}
 else if(!safe)actions='<div class="orbit-disconnected">Task scope changed. Orbit is locked until an authorized reviewer checks the context.</div>';
 else if(permitted&&run.state==='queued'||permitted&&run.state==='running')actions=btn('Generate next sample step','orbit-next',id,'primary')+' '+btn('Pause','orbit-pause',id)+' '+btn('Cancel','orbit-cancel',id)+' '+btn('Simulate failure','orbit-fail',id);
 else if(permitted&&run.state==='paused')actions=btn('Resume','orbit-resume',id,'primary')+' '+btn('Cancel','orbit-cancel',id);
 else if(permitted&&run.state==='failed')actions=btn('Retry demo','orbit-retry',id,'primary')+' '+btn('Cancel','orbit-cancel',id);
 else if(permitted&&run.state==='awaiting_review')actions=btn('Review & approve','orbit-approve',id,'primary')+' '+btn('Request changes','orbit-revise',id)+btn('Open Approval Center','orbit-review-page',id);
 else if(permitted&&run.state==='cancelled')actions=btn('Restart demo','orbit-restart',id,'primary');
 const drafts=run?.drafts?.map(d=>`<article class="orbit-draft"><div class="orbit-draft-title"><strong>${esc(d.title)}</strong><span class="orbit-demo">DEMO · sample only</span></div><pre>${esc(d.body)}</pre></article>`).join('')||'';
 return `<section class="orbit-panel cc86-orbit-response" role="region" tabindex="-1" id="orbit-task-${esc(task.id)}" aria-label="Orbit inside task"><div class="orbit-panel-head"><div><div class="orbit-eyebrow">Collective Connect / Task / Orbit</div><h3>${ic('sparkle')} ${esc(task.title)}</h3><p>${esc(project.name)} · ${workspaceDot(project.workspace)} · ${esc(project.client||'Internal')} · <b>Canonical Connect task ${esc(task.id)}</b></p></div><span class="orbit-demo">LOCAL DEMO · NO LIVE AI</span></div>
 <p>Every agent. One direction. Drafts and approvals stay attached to this task. No publishing, client-sharing or external action occurs.</p>
 ${run?`<div class="orbit-inline"><b>${esc(labels[run.state]||run.state)}</b>${statusPill(approval?.status||'Draft')}<small>Version ${run.version}</small></div><div class="orbit-steps">${steps}</div>${drafts}`:`<div class="orbit-steps">${steps}</div>`}
 <div class="orbit-actions">${ui.orbitEmergencyStop?'<span class="orbit-demo">Orbit paused by Management</span>':actions}${btn('Close','orbit-close',id)}</div>
 ${run?`<details class="orbit-audit"><summary>Activity and agent audit · ${run.audit.length} event(s)</summary>${run.audit.map(a=>`<div class="orbit-audit-item"><b>${esc(a.action)}</b> · ${esc(a.actor)} · ${esc(a.at)}<br>${esc(a.detail)}</div>`).join('')}</details>`:''}</section>`;
}
function orbitChief(){
 if(ui.role==='client')return ''; // no autonomous access to client-only data in this prototype
 if(!ui.orbitChiefOpen)return `<div class="orbit-float"><button class="orbit-fab" data-action="orbit-chief-toggle" aria-label="Open Orbit Chief of Staff">${ic('orbit')} Ask Orbit</button></div>`;
 const project=ui.orbitContextTaskId?state.projects.find(p=>p.id===orbitTask(ui.orbitContextTaskId)?.projectId):null;
 const task=ui.orbitContextTaskId?orbitTask(ui.orbitContextTaskId):null;
 const accessibleTasks=task?[task]:scoped('tasks');
 const summary=ORBIT.summarise({tasks:accessibleTasks,projects:project?[project]:scoped('projects'),approvals:scoped('approvals'),scope:task?task.title:ui.workspace});
 return `<div class="orbit-float"><section class="orbit-chief" aria-label="Orbit Central contextual assistant"><header><div><div class="orbit-eyebrow">INSIDE NEXUS</div><h3>${ic('orbit')} Orbit Central</h3></div><button type="button" class="btn small" data-action="orbit-chief-toggle" aria-label="Close Orbit assistant">Close</button></header><p class="smalltext">Every agent. One direction.</p><span class="orbit-demo">LOCAL RULE-BASED ASSISTANCE · NOT LIVE AI</span><div class="orbit-chief-body"><p><b>Context:</b> ${esc(task?.title||ui.route)} · ${esc(ui.workspace)}</p><p>${esc(summary.summary)}</p>${summary.next.length?`<p><b>Next actions</b></p><ol>${summary.next.map(n=>`<li>${esc(n)}</li>`).join('')}</ol>`:''}</div><div class="orbit-actions">${task?btn('View original task','orbit-open',task.id):btn('Open tasks','orbit-chief-tasks')}${btn('Clear context','orbit-chief-clear')}</div><div class="orbit-disconnected">No AI endpoint configured. This is a deterministic on-device summary. AI tools and background execution are disabled.</div></section><button class="orbit-fab" data-action="orbit-chief-toggle">${ic('orbit')} Close Orbit</button></div>`;
}
function orbitSettings(){const agents=ORBIT.AGENTS;const pending=state.tasks.filter(t=>t.orbit&&['queued','running','awaiting_review','paused','failed'].includes(t.orbit.state));return `<section class="card orbit-settings">${cardHead('Collective Orbit · Agent operations','Governed intelligence inside Collective Connect. No separate workspace.',btn(ui.orbitOpsOpen?'Hide details':'Manage agents','orbit-ops-toggle'))}<div class="orbit-inline"><span class="orbit-demo">AI BACKEND NOT CONNECTED</span>${statusPill(ui.orbitEmergencyStop?'Paused':'Demo only')}<span class="smalltext">No token or cost data exists. No external tools are active.</span></div>${ui.orbitOpsOpen?`<div class="orbit-actions" style="margin-top:12px">${btn(ui.orbitEmergencyStop?'Resume local simulation':'Pause Orbit simulation','orbit-emergency', '',ui.orbitEmergencyStop?'small':'primary')}${btn('Open task review','orbit-ops-tasks')}</div><p class="smalltext">Pausing Orbit does not pause Collective Connect. ${pending.length} local task(s) have Orbit state.</p><div>${agents.map(a=>`<div class="orbit-config-row"><div><b>${esc(a.name)}</b><small>${esc(a.specialty)} · ${esc(a.division)} · ${esc(a.tools.join(', '))}</small><small>Tool allowlist enforced in the proposed server design · Approval: ${esc(a.approval)}</small></div>${statusPill(a.enabled?'Ready':'Not enabled')}</div>`).join('')}</div><p class="orbit-disconnected">Per-agent spending limit is set to zero because the AI provider is disconnected. Live token usage, reliability and cost metrics will display only after server-side measurement is active.</p>`:''}</section>`;}
function orbitAct(action,id){
 if(action==='orbit-chief-toggle'){ui.orbitChiefOpen=!ui.orbitChiefOpen;if(ui.orbitChiefOpen&&ui.workpadOpen)ui.workpadMinimized=true;render();return;}
 if(action==='orbit-chief-clear'){ui.orbitContextTaskId=null;render();return;}
 if(action==='orbit-chief-tasks'||action==='orbit-ops-tasks'||action==='orbit-review-page'){routeTo(action==='orbit-review-page'?'Approval Center':'My Work');return;}
 if(action==='orbit-ops-toggle'){if(ui.role!=='management')return;ui.orbitOpsOpen=!ui.orbitOpsOpen;render();return;}
 if(action==='orbit-emergency'){if(ui.role!=='management'||ui.teamMode)return toast('Management preview only. Production stop controls require the server.');ui.orbitEmergencyStop=!ui.orbitEmergencyStop;try{sessionStorage.setItem('cc-orbit:demo-stop',ui.orbitEmergencyStop?'1':'0')}catch{}eventLog('Orbit simulation '+(ui.orbitEmergencyStop?'paused':'resumed'),'All Collectives');render();return toast(ui.orbitEmergencyStop?'Orbit demo paused. Connect remains available.':'Local Orbit demo resumed.');}
 if(action==='orbit-close'){ui.orbitTaskId=null;render();return;}
 if(action==='orbit-project'){const p=scoped('projects').find(x=>x.id===id);if(!p)return toast('Project unavailable in this workspace.');ui.orbitChiefOpen=true;if(ui.workpadOpen)ui.workpadMinimized=true;ui.orbitContextTaskId=null;routeTo('Projects');return toast('Orbit Central is open. Only authorized project totals are summarized.');}
 if(action==='orbit-open'){const task=orbitTask(id);if(!task)return toast('Task is outside your authorized workspace.');ui.projectDetailId=null;ui.detailTaskId=null;ui.orbitTaskId=id;ui.orbitChiefOpen=false;if(ui.route!=='My Work')routeTo('My Work');else render();return;}
 const task=orbitTask(id),project=task&&state.projects.find(x=>x.id===task.projectId);
 if(!task||!project)return toast('Task context unavailable.');
 if(ui.teamMode)return toast('Orbit is not connected to a secure server. No live task data was sent or changed.');
 if(!ORBIT.permitted({role:ui.role,task,project,workspace:ui.workspace}))return toast('This workflow requires a Management account and a Creative Collective task in scope.');
 if(ui.orbitEmergencyStop)return toast('Orbit simulation is paused. Connect tasks still work normally.');
 const run=task.orbit,now=orbitNow(),actor=orbitActor();
 let next=null;
 if(['orbit-assign','orbit-restart'].includes(action))next=ORBIT.makeRun(task,project,actor,now);
 else if(!run||run.context?.taskId!==task.id||run.context?.projectId!==project.id||run.context?.workspace!==project.workspace||run.context?.clientId!==(project.clientId||null))return toast('Orbit run is missing or its task scope changed.');
 else if(action==='orbit-next')next=ORBIT.advance(run,actor,now);
 else if(action==='orbit-pause'&&['queued','running'].includes(run.state))next=ORBIT.append({...run,state:'paused'},actor,'paused','Stopped future sample steps',now);
 else if(action==='orbit-resume'&&run.state==='paused')next=ORBIT.append({...run,state:run.step?'running':'queued'},actor,'resumed','Manual resume',now);
 else if(action==='orbit-cancel'&&!['approved','cancelled'].includes(run.state))next=ORBIT.append({...run,state:'cancelled'},actor,'cancelled','No further simulated output will run',now);
 else if(action==='orbit-fail'&&['queued','running'].includes(run.state))next=ORBIT.append({...run,state:'failed'},actor,'failed','Simulated failure to verify retry handling',now);
 else if(action==='orbit-retry'&&run.state==='failed')next=ORBIT.append({...run,state:run.step?'running':'queued'},actor,'retried','Manual retry; same canonical Connect task',now);
 else if(action==='orbit-revise'&&run.state==='awaiting_review'){
  const reason=window.prompt('What must be revised? This will be recorded in the task.');if(!reason?.trim())return;next=ORBIT.revise(run,actor,reason.trim().slice(0,280),now);
  const prev=state.approvals.find(a=>a.type==='Orbit Draft'&&a.ref===task.id&&a.version===run.version);if(prev)persistRecord('approvals',{...prev,status:'Revision requested',reviewedAt:now});
 }
 else if(action==='orbit-approve'&&run.state==='awaiting_review'){
  if(!window.confirm('I personally reviewed all three SAMPLE outputs. Approve this local draft? This does not publish or share anything.'))return;
  next=ORBIT.approve(run,actor,now);
  const prev=state.approvals.find(a=>a.type==='Orbit Draft'&&a.ref===task.id&&a.version===run.version);if(prev)persistRecord('approvals',{...prev,status:'Approved',reviewedAt:now,reviewer:actor});
 }
 if(!next)return toast('This action is not available in the current Orbit state.');
 // Canonical task is updated in place. Do not create a second task collection.
 persistRecord('tasks',{...task,orbit:next});
 if(next.state==='awaiting_review'&&run?.state!=='awaiting_review'){
  persistRecord('approvals',{id:uid(),title:'Orbit sample draft review · '+task.title,type:'Orbit Draft',ref:task.id,status:'Pending',requester:actor,date:today(),workspace:task.workspace,version:next.version});
  notifyWorkflow('Orbit draft requires human review: '+task.title,'Approval Center',{audience:'management',sourceId:task.id,workspace:task.workspace,ackRequired:true});
 }
 if(next.state==='approved')notifyWorkflow('Orbit draft approved by a human: '+task.title,'My Work',{audience:'management',workspace:task.workspace,sourceId:task.id});
 eventLog('Orbit '+next.audit.at(-1).action+': '+task.title,task.workspace);render();return toast(next.state==='awaiting_review'?'Draft attached to original task; human review required.':next.state==='approved'?'Sample approved and retained on original task. Nothing published.':'Orbit local demo: '+next.state);
}
/* End embedded Orbit capability */


/* Collective Connect 10.0: connected operations preview. All writes local, server transport unconfigured. */
const cc10Date=()=>new Date().toISOString();
function cc10Init(){
 for(const k of ['clientRequests','deliverables','activityHistory','jobPosts','capacityAllocations'])if(!Array.isArray(state[k]))state[k]=[];
}
cc10Init();
const cc10Id=()=>uid();
function cc10Log(kind,subject,details,projectId='',clientId=''){
 cc10Init();state.activityHistory.unshift({id:cc10Id(),kind,subject,details,date:cc10Date(),actor:ui.role==='client'?'Client preview':ui.role==='hr'?'HR preview':'Management preview',projectId,clientId,workspace:ui.workspace});
 state.activityHistory=state.activityHistory.slice(0,200);save();
}
function cc10ProjectOptions(clientOnly=false){return scoped('projects').filter(p=>!clientOnly||p.clientId===(ui.teamMode?ui.member?.client_id:'c1')).map(p=>`<option value="${esc(p.id)}">${esc(p.name)}</option>`).join('')}
function cc10MsgOptions(){return scoped('messages').slice().reverse().slice(0,40).map(m=>`<option value="${esc(m.id)}">${esc((m.sender||'Message')+' · '+(m.body||m.message||m.title||'Conversation').slice(0,64))}</option>`).join('')}
function cc10Status(v){return `<span class="cc10-status ${/approved|published|complete|available/i.test(v)?'green':/rejected|blocked/i.test(v)?'red':'blue'}">${esc(v)}</span>`}
function cc10Panel(title,desc,body,view=''){return `<section class="card cc10-panel" ${view}>${cardHead(title,desc)}${body}</section>`}
function cc10Field(title,name,type='text',placeholder='',extra=''){return `<label class="cc10-field"><span>${esc(title)}</span><input name="${esc(name)}" type="${type}" placeholder="${esc(placeholder)}" ${extra}></label>`}
function cc10Select(title,name,opts){return `<label class="cc10-field"><span>${esc(title)}</span><select name="${esc(name)}" required>${opts}</select></label>`}
function cc10Button(label){return `<button class="btn primary" type="submit">${ic('plus')}${esc(label)}</button>`}

const nxViews={operations:'requests',jobs:'postings'};
function nxViewControls(view,options){
 return `<div class="nx-view-controls" role="group" aria-label="${view==='jobs'?'Job posting views':'Connected Operations views'}">${options.map(([key,label])=>`<button type="button" class="btn" data-nx-view-target="${key}" aria-pressed="${key===nxViews[view]}">${label}</button>`).join('')}</div>`;
}
function nxViewPanel(view,key){
 return `data-nx-view-panel="${key}" data-active="${nxViews[view]===key}"`;
}
function nxSelectView(button){
 const root=button.closest('[data-nx-view]');
 const selected=button.dataset.nxViewTarget;
 nxViews[root.dataset.nxView]=selected;
 for(const control of root.querySelectorAll('[data-nx-view-target]')){
  control.setAttribute('aria-pressed',String(control===button));
 }
 for(const panel of root.querySelectorAll('[data-nx-view-panel]')){
  panel.dataset.active=String(panel.dataset.nxViewPanel===selected);
 }
 const main=root.closest('main');
 if(main.scrollTop>root.offsetTop-main.offsetTop)root.scrollIntoView({block:'start'});
}
function nxViewScrollTop(view){
 if(window.matchMedia('(max-width: 850px)').matches){
  document.querySelector(`[data-nx-view="${view}"]`)?.scrollIntoView({block:'start'});
 }
}
function cc10Operations(){
 cc10Init();const client=ui.role==='client';
 if(client&&nxViews.operations==='linked')nxViews.operations='requests';
 const options=[['requests','Requests'],...(!client?[['linked','Message to task']]:[]),['deliveries','Deliverables'],['activity','Activity']];
 const requests=state.clientRequests.filter(r=>!client||r.clientId===(ui.teamMode?ui.member?.client_id:'c1')).filter(r=>ui.workspace==='All Collectives'||r.workspace===ui.workspace);
 const deliveries=state.deliverables.filter(d=>!client||d.clientId===(ui.teamMode?ui.member?.client_id:'c1')).filter(d=>ui.workspace==='All Collectives'||d.workspace===ui.workspace);
 const history=state.activityHistory.filter(a=>!client||a.clientId===(ui.teamMode?ui.member?.client_id:'c1')).filter(a=>ui.workspace==='All Collectives'||a.workspace===ui.workspace);
 return `<div class="nx-view" data-nx-view="operations">
 ${nxViewControls('operations',options)}
 <div class="metrics nx-route-metrics">${metric('Client requests',requests.length,'Linked to projects','briefcase')}${metric('Awaiting review',deliveries.filter(d=>d.status==='Submitted').length,'Deliverables to check','check')}${metric('Task links',scoped('tasks').filter(t=>t.sourceMessageId).length,'Created from messages','list')}${metric('History events',history.length,'Recorded changes','clock')}</div>
 <div class="grid2 cc10-grid cc14-balanced nx-ops-masonry">
  <div class="nx-ops-column nx-ops-primary">
   ${cc10Panel('New request','',`<form data-cc10="request" class="cc10-form"><div class="cc10-formgrid">${cc10Select('Project','projectId',cc10ProjectOptions(client))}${cc10Field('Request title','title','text','e.g. Monthly campaign assets','required maxlength="140"')}</div><label class="cc10-field"><span>Requirements</span><textarea name="description" placeholder="What should be delivered?" required maxlength="2000"></textarea></label><div class="cc10-formfoot">${cc10Button('Create request')}</div></form>`,nxViewPanel('operations','requests')) }
   ${cc10Panel('Activity history','',history.length?`<div class="cc10-history">${history.slice(0,40).map(a=>`<div class="cc10-historyrow"><span class="cc10-historydot"></span><div><b>${esc(a.subject)}</b><p>${esc(a.details)}</p><small>${esc(a.actor)} · ${new Date(a.date).toLocaleString()}</small></div></div>`).join('')}</div>`:`<div class="empty">Recorded actions will appear here.</div>`,nxViewPanel('operations','activity')) }
  </div>
  <div class="nx-ops-column nx-ops-secondary">
   ${client?'':cc10Panel('Create a task from a message','',`<form data-cc10="message-task" class="cc10-form">${cc10Select('Source message','messageId','<option value="">Choose a message</option>'+cc10MsgOptions())}<p class="nx-source-preview" data-nx-message-preview hidden></p>${cc10Select('Destination project','projectId',cc10ProjectOptions())}${cc10Field('Task title','title','text','e.g. Review creative assets','required maxlength="140"')}<div class="cc10-formfoot">${cc10Button('Create linked task')}</div></form>`,nxViewPanel('operations','linked')) }
   ${cc10Panel('Request queue','',requests.length?`<div class="cc10-items">${requests.map(r=>{const p=state.projects.find(p=>p.id===r.projectId);return `<div class="cc10-item"><div><b>${esc(r.title)}</b><small>${esc(p?.name||'Project unavailable')} · ${esc(r.description)}</small></div>${cc10Status(r.status)}${!client&&r.status==='New'?`<button class="btn small" data-cc10-action="ack-request" data-id="${esc(r.id)}">Accept</button>`:''}</div>`}).join('')}</div>`:`<div class="empty">No requests yet.</div>`,nxViewPanel('operations','requests')) }
  </div>
  ${cc10Panel('Deliverables','Submit a project deliverable for review.',`<form data-cc10="delivery" class="cc10-form">${cc10Select('Project','projectId',cc10ProjectOptions(client))}${cc10Field('Deliverable title','title','text','e.g. Brand campaign v2','required maxlength="140"')}${cc10Field('File / review URL','url','url','https://... (optional)')}<div class="cc10-formfoot">${cc10Button('Submit for approval')}</div></form><div class="cc10-items">${deliveries.map(d=>`<div class="cc10-item"><div><b>${esc(d.title)}</b><small>${esc(state.projects.find(p=>p.id===d.projectId)?.name||'Project')} · ${esc(d.url||'No file link')}</small></div>${cc10Status(d.status)}${d.status==='Submitted'?`<div class="cc10-buttons"><button class="btn small" data-cc10-action="approve" data-id="${esc(d.id)}">Approve</button><button class="btn small" data-cc10-action="changes" data-id="${esc(d.id)}">Request changes</button></div>`:''}</div>`) .join('')}</div>`,nxViewPanel('operations','deliveries')) }
 </div>
 <p class="cc10-disclaimer">Preview only: client isolation and approval authority must be enforced server-side before live usage. A client-visible action here is not proof of authenticated delivery.</p></div>`;
}
function cc10Capacity(person){
 const weekly=Number(person.weeklyCapacity||person.capacity||40);const allocations=state.capacityAllocations.filter(a=>a.personId===person.id).reduce((sum,a)=>sum+Number(a.hours||0),0);
 const tasks=state.tasks.filter(t=>t.status!=='Done'&&(t.assignee===person.name||t.assigneeId===person.id)).length;
 return {weekly,allocations,remaining:Math.max(0,weekly-allocations),tasks};
}
function cc10Score(person,request){
 const cap=cc10Capacity(person),skills=(person.skills||person.capabilities||'').toString().toLowerCase();const terms=String(request.skills||'').toLowerCase().split(',').map(x=>x.trim()).filter(Boolean);
 const matches=terms.filter(t=>skills.includes(t)).length;const skillFit=terms.length?matches/terms.length:1;const capacityFit=Math.min(1,cap.remaining/Math.max(1,Number(request.hours||40)));const tzFit=person.timezone===request.timezone?1:0;
 return {score:Math.round(skillFit*60+capacityFit*30+tzFit*10),skillFit,matches,cap};
}
function cc10Staffing(){
 cc10Init();if(!['management','hr'].includes(ui.role))return '<div class="empty">HR access required.</div>';
 const people=scoped('people').filter(p=>['Active','Onboarding'].includes(p.status));const requests=scoped('staffing');
 return `<div class="cc10-heading"><span class="eyebrow">WORKFORCE PLANNING · LOCAL PREVIEW</span><h2>Staffing & capacity</h2><p>Capacity is based on explicitly recorded assignments, not inferred from task counts. Matching scores are advisory only.</p></div><div class="metrics">${metric('Available people',people.length,'Active and onboarding','users')}${metric('Open staffing requests',requests.filter(r=>r.status!=='Deployed').length,'Awaiting allocation','briefcase')}${metric('Allocated hours',state.capacityAllocations.reduce((s,a)=>s+Number(a.hours||0),0),'Per-week reservations','clock')}${metric('Over capacity',people.filter(p=>cc10Capacity(p).allocations>cc10Capacity(p).weekly).length,'Needs manager review','alert')}</div>
 ${cc10Panel('Talent capacity','Weekly capacity, reserved hours, and remaining availability.',`<div class="cc10-capgrid">${people.map(p=>{const c=cc10Capacity(p),pct=c.weekly?Math.min(100,c.allocations/c.weekly*100):100;return `<div class="cc10-capcard"><b>${esc(p.name)}</b><small>${esc(p.role||p.title||'Team member')} · ${esc(p.timezone||'Time zone not set')}</small><div class="cc10-progress"><i style="width:${pct}%"></i></div><div class="cc10-capnums"><span>${c.allocations} of ${c.weekly} h allocated</span><strong>${c.remaining} h left</strong></div><small>${c.tasks} open task(s)</small></div>`}).join('')}</div>`) }
 ${cc10Panel('Request matching','Skill match 60% · capacity fit 30% · time-zone match 10%. Verify qualifications before assigning.',requests.length?`<div class="cc10-items">${requests.map(r=>{const best=people.map(p=>({p,...cc10Score(p,r)})).sort((a,b)=>b.score-a.score).slice(0,3);return `<div class="cc10-match"><div class="cc10-matchhead"><b>${esc(r.name||r.title||'Staffing request')}</b>${cc10Status(r.status||'Open')}<small>${esc(r.hours||40)} h/week · ${esc(r.timezone||'Unspecified')}</small></div>${best.map(x=>`<div class="cc10-matchrow"><div><strong>${esc(x.p.name)}</strong><small>${x.matches} skill matches · ${x.cap.remaining}h available</small></div><div class="cc10-score">${x.score}/100</div><form data-cc10="allocation" class="cc10-inline"><input type="hidden" name="personId" value="${esc(x.p.id)}"><input type="hidden" name="requestId" value="${esc(r.id)}"><label class="cc10-field"><span>Hours/wk</span><input type="number" name="hours" min="1" max="80" value="${esc(String(r.hours||20))}" required></label><button class="btn small" type="submit" ${x.cap.remaining<1?'disabled':''}>Reserve</button></form></div>`).join('')}</div>`}).join('')}</div>`:'<div class="empty">Create staffing requests in Talent Matching to receive candidate recommendations.</div>') }
 ${cc10Panel('Reserved allocations','Allocation history and ability to release reserved capacity.',state.capacityAllocations.length?`<div class="cc10-items">${state.capacityAllocations.map(a=>`<div class="cc10-item"><div><b>${esc(people.find(p=>p.id===a.personId)?.name||'Team member')}</b><small>${esc(state.staffing.find(r=>r.id===a.requestId)?.name||'Staffing request')} · ${a.hours} hours/week</small></div><button class="btn small" data-cc10-action="release" data-id="${esc(a.id)}">Release</button></div>`).join('')}</div>`:'<div class="empty">No capacity reserved yet.</div>') }
 <p class="cc10-disclaimer">Allocation is a local reservation, not a deployed employment contract. Production scheduling and payroll require separate authorization.</p>`;
}

/* v11.4 Applicant form and question builder: preview data is fictional and not uploaded. */
const cc14 = { questions:[], draft:{}, applications:[], applicantJob:null, location:null, stagedApps:[] };
const cc14Key = ()=> 'q-'+uid();
const cc14Types={short:'Short answer',long:'Paragraph',yesno:'Yes / No',select:'Multiple choice'};
function cc14EscapeAttr(s){return esc(String(s||''))}
function cc14QuestionUI(){return `<div class="cc14-builder-head"><div><small>Add up to 10 questions for applicants.</small></div><button type="button" class="btn small" data-action="cc14-add-question">${ic('plus')} Add question</button></div><div class="cc14-question-list" id="cc14-question-list">${cc14.questions.map((q,i)=>`<div class="cc14-question-row"><div class="cc14-question-top"><strong>Question ${i+1}</strong><button type="button" class="btn small" data-action="cc14-remove-question" data-id="${esc(q.id)}" aria-label="Remove question ${i+1}">${ic('close')} Remove</button></div><label>Question text<input data-cc14-question="${esc(q.id)}" data-cc14-field="label" value="${esc(q.label||'')}" maxlength="180" placeholder="e.g. Can you work in the client's time zone?"/></label><div class="cc14-question-grid"><label>Answer type<select data-cc14-question="${esc(q.id)}" data-cc14-field="type">${Object.entries(cc14Types).map(([k,v])=>`<option value="${k}" ${q.type===k?'selected':''}>${v}</option>`).join('')}</select></label><label class="cc14-inline-check"><input type="checkbox" data-cc14-question="${esc(q.id)}" data-cc14-field="required" ${q.required?'checked':''}/> Required</label></div>${q.type==='select'?`<label>Options (one per line)<textarea data-cc14-question="${esc(q.id)}" data-cc14-field="options" rows="2" placeholder="Option A&#10;Option B">${esc(q.options||'')}</textarea></label>`:''}</div>`).join('')||'<div class="cc14-empty">No custom screening questions yet. Applicants will see the standard application fields.</div>'}</div><p class="cc14-help">Avoid requesting IDs, banking details, or other sensitive information at this stage.</p>`}
function cc14CaptureJobDraft(){const f=document.querySelector('form[data-cc10="job"]');if(f)cc14.draft=Object.fromEntries(new FormData(f));}
function cc14RestoreJobDraft(){const f=document.querySelector('form[data-cc10="job"]');if(!f)return;for(const [k,v] of Object.entries(cc14.draft)){const e=f.elements.namedItem(k);if(e&&'value'in e)e.value=v}}
function cc14AddQuestion(){if(cc14.questions.length>=10)return toast('Maximum ten screening questions per vacancy.');cc14CaptureJobDraft();cc14.questions.push({id:cc14Key(),label:'',type:'short',required:true,options:''});render();cc14RestoreJobDraft();}
function cc14NormalizeQuestions(items){const valid=[];for(const q of items){const label=String(q.label||'').trim();if(!label)throw Error('Give every screening question a label.');const type=cc14Types[q.type]?q.type:'short';const choices=type==='select'?String(q.options||'').split(/\r?\n/).map(s=>s.trim()).filter(Boolean).slice(0,12):[];if(type==='select'&&choices.length<2)throw Error('Multiple-choice questions need at least two options.');valid.push({id:q.id||cc14Key(),label:label.slice(0,180),type,required:!!q.required,choices});}return valid.slice(0,10);}
function cc14DemoJob(){return {id:'demo-apply-1',title:'Customer Success VA',workspace:'Job Collective',location:'Remote · Philippines',employment:'Full-time',currency:'PHP',salaryMin:30000,salaryMax:45000,description:'Support clients through structured onboarding and CRM coordination.',requirements:'CRM familiarity, strong writing and customer communication.',benefits:'Paid training where available',questions:[{id:'demo-q1',label:'What CRM platforms have you used?',type:'long',required:true,choices:[]},{id:'demo-q2',label:'Are you available for a client time zone?',type:'yesno',required:true,choices:[]}]}}
function cc14JobById(id){if(ui.teamMode){return (ui.cc11Jobs||[]).find(j=>j.id===id)}return state.jobPosts.find(j=>j.id===id)||cc14DemoJob()}
function cc14AnswerField(q,i){const key='answer_'+q.id;const label=`<span>${esc(q.label)} ${q.required?'<span aria-hidden="true">*</span>':''}</span>`;let input='';if(q.type==='long')input=`<textarea name="${esc(key)}" maxlength="2500" rows="3" placeholder="Write your answer…" ${q.required?'required':''}></textarea>`;else if(q.type==='yesno')input=`<select name="${esc(key)}" ${q.required?'required':''}><option value="">Select an answer</option><option value="Yes">Yes</option><option value="No">No</option></select>`;else if(q.type==='select')input=`<select name="${esc(key)}" ${q.required?'required':''}><option value="">Choose one</option>${(q.choices||[]).map(o=>`<option value="${esc(o)}">${esc(o)}</option>`).join('')}</select>`;else input=`<input name="${esc(key)}" maxlength="700" ${q.required?'required':''} placeholder="Your answer"/>`;return `<label class="cc14-answer">${label}${input}</label>`}
function cc14ApplicantModal(){const j=cc14JobById(ui.modalData?.id),q=j?.questions||j?.screening_questions||[];return `<div class="modal-backdrop" data-action="close-backdrop"><section class="modal cc14-applicant-modal" role="dialog" aria-modal="true" aria-label="Preview job application form"><header><div><span class="cc91-kicker">JOB COLLECTIVES · APPLICATION EXPERIENCE</span><h2>Apply for ${esc(j?.title||'this position')}</h2><p>Applicant-side preview · Do not enter real personal information</p></div><button class="circlebtn" type="button" data-action="close-modal" aria-label="Close application">${ic('close')}</button></header><form id="cc14-application-form" class="cc14-apply-form"><div class="cc14-apply-intro"><h3>${esc(j?.title||'Position')}</h3>${esc(j?.location||'Remote')} · ${esc(j?.currency||'PHP')} ${Number(j?.salaryMin??j?.salary_min??0).toLocaleString()}–${Number(j?.salaryMax??j?.salary_max??0).toLocaleString()}<p>Complete the form below. Résumé files stay private, and portfolios are links only.</p></div><div class="cc14-apply-grid"><label>Full name *<input name="name" required maxlength="120" autocomplete="name" placeholder="Your full name"/></label><label>Email address *<input name="email" type="email" required maxlength="254" autocomplete="email" placeholder="you@example.com"/></label><label>Mobile number <input name="phone" type="tel" maxlength="35" autocomplete="tel" placeholder="+63 9XX XXX XXXX"/></label><label>Location <input name="location" maxlength="100" placeholder="City / country"/></label></div><fieldset><legend>Résumé or CV *</legend><label>Upload PDF or DOCX (maximum 5 MB)<input type="file" id="cc14-resume" name="resume" accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document" required/></label><small class="cc14-help">Applicant documents require private storage and scanning in production.</small></fieldset><fieldset><legend>Cover letter (optional)</legend><div class="cc14-cover-options"><label><input type="radio" name="coverMode" value="text" checked/> Write a cover letter</label><label><input type="radio" name="coverMode" value="file"/> Upload PDF / DOCX</label><label><input type="radio" name="coverMode" value="none"/> Skip</label></div><div id="cc14-cover-text"><label>Tell us why you're interested<textarea name="coverLetter" maxlength="6000" placeholder="Introduce yourself, share your relevant experience, and explain why this role interests you."></textarea></label></div><div id="cc14-cover-file" hidden><label>Upload cover letter (5 MB max)<input type="file" name="coverFile" accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"/></label></div></fieldset><fieldset><legend>Portfolio (links only)</legend><div class="cc14-portfolio-fields">${[1,2,3].map(i=>`<label>Portfolio link ${i}${i===1?' (optional)':''}<input type="url" name="portfolio${i}" placeholder="https://www.behance.net/yourwork" maxlength="600"/></label>`).join('')}</div><small class="cc14-help">Behance, GitHub, Dribbble, a personal website, or other public HTTPS portfolio link. File uploads are not accepted here.</small></fieldset>${q.length?`<fieldset><legend>Employer questions</legend>${q.map(cc14AnswerField).join('')}</fieldset>`:''}<label class="cc14-inline-check"><input name="consent" type="checkbox" required/> I understand my application information will be reviewed by the authorized recruiting team.</label><div class="cc14-apply-note">This is a fictional applicant preview. No résumé or cover letter is transmitted or stored. The live website needs CAPTCHA verification, private file storage, malware scanning, and protected HR access before accepting real applications.</div><footer><button class="btn" type="button" data-action="close-modal">Cancel</button><button class="btn primary" type="submit">${ic('check')} Submit sample application</button></footer></form></section></div>`}
function cc14SubmitApplication(form){if(ui.teamMode)return toast('Use the secured public website form after it has been deployed.');const j=cc14JobById(ui.modalData?.id);const values=new FormData(form);const resume=values.get('resume'),cover=values.get('coverFile');if(!(resume instanceof File)||!resume.name)return toast('Attach a résumé.');const valid=f=>!f||!f.name||(f.size<=5*1024*1024&&/\.(pdf|docx)$/i.test(f.name));if(!valid(resume)||!valid(cover))return toast('Use a PDF or DOCX under 5 MB.');const links=[1,2,3].map(i=>String(values.get('portfolio'+i)||'').trim()).filter(Boolean);if(links.some(u=>{try{return new URL(u).protocol!=='https:'}catch{return true}}))return toast('Portfolio links must start with https://');const q=j.questions||j.screening_questions||[];const answers=q.map(x=>({question:x.label,answer:String(values.get('answer_'+x.id)||'')}));const sample={jobId:j.id,jobTitle:j.title,applicant:'Sample applicant',answered:answers.length,portfolioCount:links.length,resumeName:resume.name,coverMode:values.get('coverMode'),receivedAt:new Date().toISOString()};cc14.applications.unshift(sample);ui.modal=null;render();toast('Sample application received in this browser session. Files were NOT uploaded.');}

function cc10Jobs(){
 cc10Init();if(!['management','hr'].includes(ui.role))return '<div class="empty">HR access required.</div>';
 if(ui.teamMode)return cc11LiveJobs();
 const rows=state.jobPosts||[];
 const pipeline=rows.map(j=>`<div class="cc14-pipeline-item"><div><strong>${esc(j.title)}</strong><small>${esc(j.workspace)} · ${esc(j.currency)} ${Number(j.salaryMin).toLocaleString()}–${Number(j.salaryMax).toLocaleString()} · ${esc(j.status)}</small></div><div class="cc14-job-actions"><button type="button" class="btn small" data-action="cc14-open-apply" data-id="${esc(j.id)}">${ic('external-link')} Preview form</button>${j.status==='Draft'?`<button class="btn small" data-cc10-action="review-job" data-id="${esc(j.id)}">Review</button>`:''}${j.status==='In review'&&ui.role==='management'?`<button class="btn small" data-cc10-action="approve-job" data-id="${esc(j.id)}">Approve</button>`:''}${j.status==='Approved'?`<button class="btn small" data-cc10-action="publish-job" data-id="${esc(j.id)}">Publish-ready</button>`:''}</div></div>`).join('')||`<div class="cc14-empty">No vacancies yet. Add a job or preview the sample applicant experience below.</div>`;
 return `<div class="nx-view" data-nx-view="jobs">
 ${nxViewControls('jobs',[['postings','Vacancies'],['create','New vacancy']])}
 <div class="cc14-balanced nx-job-layout"><section class="card cc14-span" ${nxViewPanel('jobs','create')}>${cardHead('Create a vacancy','Required fields are marked *.') }<form data-cc10="job" class="cc10-form nx-vacancy-form"><fieldset><legend>Role details</legend><div class="cc10-formgrid">${cc10Field('Job title *','title','text','e.g. Customer Success VA','required maxlength="140"')}${cc10Select('Collective','workspace','<option>Job Collective</option><option>Code Collective</option><option>Creative Collective</option>')}${cc10Field('Location / arrangement *','location','text','Remote · Philippines','required')}${cc10Select('Employment type','employment','<option>Full-time</option><option>Part-time</option><option>Contract</option><option>Project-based</option>')}</div></fieldset><fieldset><legend>Compensation</legend><div class="cc10-formgrid nx-pay-grid">${cc10Field('Minimum salary *','salaryMin','number','30000','min="0" required')}${cc10Field('Maximum salary *','salaryMax','number','45000','min="0" required')}${cc10Select('Currency','currency','<option>PHP</option><option>USD</option>')}${cc10Select('Pay interval','interval','<option>Monthly</option><option>Hourly</option><option>Annual</option>')}</div></fieldset><fieldset><legend>Posting details</legend><div class="cc10-formgrid">${cc10Field('External application URL','applyUrl','url','https://example.com/apply','')}${cc10Field('Closing date','closes','date','','')}</div><div class="cc14-apply-grid"><label class="cc10-field"><span>Job description *</span><textarea name="description" placeholder="Position, responsibilities, team, and expected outcomes" required maxlength="5000"></textarea></label><label class="cc10-field"><span>Requirements *</span><textarea name="requirements" placeholder="Skills, experience, tools, work hours" required maxlength="3500"></textarea></label></div><label class="cc10-field"><span>Benefits</span><textarea name="benefits" placeholder="Specify only benefits your company actually offers" maxlength="2500"></textarea></label></fieldset><fieldset class="nx-vacancy-questions"><legend>Screening questions</legend><div id="cc14-questions-editor">${cc14QuestionUI()}</div></fieldset>
 <div class="cc10-formfoot">${cc10Button('Save vacancy draft')}</div></form></section>
 <section class="card cc14-span" ${nxViewPanel('jobs','postings')}>${cardHead('Vacancies','Send drafts to Management for approval or preview the applicant form.')}<div class="cc14-pipeline">${pipeline}</div><div class="cc14-applicant-stat"><span>Sample applications in this browser session</span><strong>${cc14.applications.length}</strong></div><div class="cc14-pipeline">${cc14.applications.slice(0,8).map(a=>`<div class="cc14-pipeline-item"><div><strong>${esc(a.applicant)}</strong><small>${esc(a.jobTitle)} · ${a.answered} answers · Résumé: ${esc(a.resumeName)} (not uploaded)</small></div><span class="badge">Preview</span></div>`).join('')}</div><div class="cc10-feedactions"><button type="button" class="btn" data-action="cc14-open-apply" data-id="demo-apply-1">${ic('external-link')} Preview application</button><button type="button" class="btn" data-cc10-action="export-jobs">${ic('download')} Download job feed</button></div></section></div></div>`;
}

function cc10Form(form){
 if(ui.teamMode){if(form.dataset.cc10==='job')return void cc11SubmitJob(form);if(form.dataset.cc10==='request')return void cc11SubmitRequest(form);return toast('This workflow needs its staging backend adapter before it can save shared data.');}
 cc10Init();const f=Object.fromEntries(new FormData(form)),kind=form.dataset.cc10;
 if(kind==='request'){const p=scoped('projects').find(p=>p.id===f.projectId);if(!p)return toast('Choose an authorized project.');const r={id:cc10Id(),title:f.title.trim(),description:f.description.trim(),projectId:p.id,clientId:p.clientId||'',workspace:p.workspace,status:'New',date:cc10Date()};state.clientRequests.unshift(r);cc10Log('request','Client request created',r.title,p.id,p.clientId);}
 if(kind==='message-task'){const m=scoped('messages').find(m=>m.id===f.messageId),p=scoped('projects').find(p=>p.id===f.projectId);if(!m||!p)return toast('Choose a valid message and project.');const task={id:cc10Id(),title:f.title.trim(),projectId:p.id,workspace:p.workspace,assignee:'You',priority:'Medium',status:'To do',due:today(),sourceMessageId:m.id,sourceThreadId:m.threadId||'',clientId:p.clientId||''};state.tasks.unshift(task);cc10Log('task','Message converted to task',task.title,p.id,p.clientId);}
 if(kind==='delivery'){const p=scoped('projects').find(p=>p.id===f.projectId);if(!p)return toast('Choose a valid project.');const d={id:cc10Id(),title:f.title.trim(),url:f.url?.trim()||'',projectId:p.id,clientId:p.clientId||'',workspace:p.workspace,status:'Submitted',date:cc10Date()};state.deliverables.unshift(d);cc10Log('deliverable','Deliverable submitted',d.title,p.id,p.clientId);}
 if(kind==='allocation'){const p=scoped('people').find(p=>p.id===f.personId),r=scoped('staffing').find(r=>r.id===f.requestId),hours=Number(f.hours);if(!p||!r||!Number.isFinite(hours)||hours<=0)return toast('Invalid assignment.');if(hours>cc10Capacity(p).remaining)return toast('Not enough remaining capacity for this allocation.');state.capacityAllocations.push({id:cc10Id(),personId:p.id,requestId:r.id,hours,date:cc10Date()});cc10Log('capacity','Capacity reserved',`${p.name} · ${hours} hours per week`);}
 if(kind==='job'){const min=Number(f.salaryMin),max=Number(f.salaryMax);if(min<0||max<min||!Number.isFinite(max))return toast('Salary maximum must be at least the minimum.');if(f.applyUrl&&!/^https:\/\//i.test(f.applyUrl))return toast('Use an HTTPS application URL when provided.');let qs;try{qs=cc14NormalizeQuestions(cc14.questions)}catch(e){return toast(e.message)}const j={...f,id:cc10Id(),salaryMin:min,salaryMax:max,questions:qs,status:'Draft',date:cc10Date()};state.jobPosts.unshift(j);cc14.questions=[];cc14.draft={};nxViews.jobs='postings';cc10Log('recruitment','Job posting drafted',j.title);}
 save();render();if(kind==='job')nxViewScrollTop('jobs');toast('Saved in this local preview.');
}
function cc10Act(button){
 cc10Init();if(ui.teamMode)return void cc11JobAction(button);
 const action=button.dataset.cc10Action,id=button.dataset.id;let item;
 if(action==='ack-request'){item=state.clientRequests.find(x=>x.id===id);if(item){item.status='Accepted';cc10Log('request','Client request accepted',item.title,item.projectId,item.clientId)}}
 if(action==='approve'||action==='changes'){item=state.deliverables.find(x=>x.id===id);if(item){item.status=action==='approve'?'Approved':'Changes requested';cc10Log('approval',`Deliverable ${item.status.toLowerCase()}`,item.title,item.projectId,item.clientId)}}
 if(action==='release'){item=state.capacityAllocations.find(x=>x.id===id);if(item){state.capacityAllocations=state.capacityAllocations.filter(x=>x.id!==id);cc10Log('capacity','Capacity released',`${item.hours} hours per week`)}}
 if(['review-job','approve-job','publish-job'].includes(action)){item=state.jobPosts.find(x=>x.id===id);if(item){if(action==='approve-job'&&ui.role!=='management')return toast('Management approval required.');item.status=action==='review-job'?'In review':action==='approve-job'?'Approved':'Publish-ready';cc10Log('recruitment','Job posting '+item.status.toLowerCase(),item.title)}}
 if(['copy-jobs','export-jobs'].includes(action)){const list=state.jobPosts.filter(j=>j.status==='Publish-ready').map(j=>({id:j.id,title:j.title,collective:j.workspace,location:j.location,employmentType:j.employment,currency:j.currency,salaryMin:j.salaryMin,salaryMax:j.salaryMax,payInterval:j.interval,description:j.description,requirements:j.requirements,benefits:j.benefits,applyUrl:j.applyUrl,screeningQuestions:j.questions||[],closingDate:j.closes,publishedAt:j.date}));const data=JSON.stringify({version:1,generatedAt:cc10Date(),jobs:list},null,2);if(action==='copy-jobs'){navigator.clipboard?.writeText(data).then(()=>toast('Copied public jobs JSON.')).catch(()=>toast('Clipboard unavailable. Use download instead.'));return;}const blob=new Blob([data],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='collectives-public-jobs.json';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),5000);toast('Downloaded public feed. Upload it to your jobs website.');return;}
 save();render();
}


/* v11.3 Organizational isolation. Preview data stays fictional and does NOT grant access. */
const cc13 = { selected:'all', requests:[],members:[],directory:[],units:[],grants:[],scopes:[],events:[],loading:false,error:'',saving:false };
const cc13UnitsDemo = [
 {id:'demo-hq',slug:'hq',name:'Collectives HQ',subtitle:'Corporate and shared services',count:2},
 {id:'demo-job',slug:'job',name:'Job Collectives',subtitle:'Staffing and client operations',count:4},
 {id:'demo-code',slug:'code',name:'Code Collectives',subtitle:'Engineering and software products',count:3},
 {id:'demo-creative',slug:'creative',name:'Creative Collectives',subtitle:'Design, campaigns and production',count:3}
];
const cc13DirectoryDemo=[
 {unit_id:'demo-hq',user_id:'mock-hq',display_name:'Head Office Coordinator',title:'Operations · HQ',role:'employee'},
 {unit_id:'demo-hq',user_id:'mock-ceo',display_name:'Corporate Management',title:'Management · HQ',role:'management'},
 {unit_id:'demo-job',user_id:'mock-hr',display_name:'HR Coordinator',title:'Human Resources',role:'hr'},
 {unit_id:'demo-job',user_id:'mock-va',display_name:'Jordan Lee',title:'Virtual Assistant',role:'employee'},
 {unit_id:'demo-code',user_id:'mock-dev',display_name:'Sam Torres',title:'Developer',role:'employee'},
 {unit_id:'demo-creative',user_id:'mock-designer',display_name:'Mika Santos',title:'Designer',role:'employee'}
];
function cc13UnitText(slug){return cc13UnitsDemo.find(u=>u.slug===slug)?.name||slug}
function cc13IsPreview(){return previewFile&&!ui.teamMode}
async function cc13Refresh(){
 if(!ui.teamMode||!supabase||!ui.session)return;
 const userId=ui.session.user.id,ticket=nxSessionBoundary.ticket();
 cc13.loading=true;cc13.error='';
 const [u,m,d,g,r,e]=await Promise.all([
  supabase.from('cc_org_units').select('id,slug,name,parent_unit_id,active').eq('active',true),
  supabase.from('cc_org_memberships').select('unit_id,user_id,role,status,ends_at'),
  supabase.from('cc_org_directory').select('unit_id,user_id,display_name,title,avatar_path'),
  supabase.from('cc_org_project_grants').select('id,project_id,user_id,scope,expires_at,revoked_at'),
  supabase.from('cc_org_access_requests').select('id,project_id,requester_id,reason,status,requested_until,requested_at').order('requested_at',{ascending:false}).limit(60),
  supabase.from('cc_org_access_events').select('id,unit_id,actor_id,target_user_id,action,at').order('at',{ascending:false}).limit(35)
 ]);
 if(!nxSessionBoundary.current(ticket)||ui.session?.user.id!==userId)return;
 cc13.units=u.data||[];cc13.members=m.data||[];cc13.directory=d.data||[];
 cc13.grants=g.data||[];cc13.requests=r.data||[];cc13.events=e.data||[];
 cc13.error=[u,m,d,g,r].find(x=>x.error)?.error?.message||'';cc13.loading=false;
}
function cc13OrgPage(){
 if(!['management','hr','partner'].includes(ui.role))return empty('This account cannot access organizational administration.');
 const demo=cc13IsPreview();const units=demo?cc13UnitsDemo:cc13.units;
 const allowed=new Set(demo?(ui.role==='management'?['hq','job','code','creative']:ui.role==='hr'?['job']:['code']):(ui.orgMemberships||[]).map(m=>m.slug));
 const canReview=ui.role==='management';const canInvite=['management','hr'].includes(ui.role);
 const listUnits=units.filter(x=>demo?(ui.role==='management'||allowed.has(x.slug)):(ui.role==='management'||allowed.has(x.slug)));
 const chosen=cc13.selected==='all'?null:units.find(x=>x.slug===cc13.selected);
 const people=demo?cc13DirectoryDemo:cc13.directory;
 const scoped=people.filter(x=>!chosen||x.unit_id===chosen.id).filter(x=>demo?allowed.has(units.find(u=>u.id===x.unit_id)?.slug)||canReview:true);
 const requests=cc13.requests.length?cc13.requests:(demo?[{id:'demo-request',project_id:'demo-creative-project',requester_id:'mock-dev',status:'pending',reason:'Temporary release review support for a shared creative project.',requested_until:'2026-12-15T00:00:00Z'}]:[]);
 const tag=x=>`<span class="cc13-tag">${esc(x)}</span>`;
 const emptyRows='<div class="cc13-empty">No accessible records. Records from other Collectives are intentionally hidden.</div>';
 const cards=listUnits.map(u=>`<button type="button" class="cc13-org ${cc13.selected===u.slug?'selected':''}" data-action="cc13-select" data-id="${esc(u.slug)}"><span class="cc13-org-dot cc13-${esc(u.slug)}"></span><span class="cc13-org-main"><strong>${esc(u.name)}</strong><small>${esc(demo?(u.subtitle):'Isolated member directory and project records')}</small></span><span class="cc13-org-count">${demo?u.count:(cc13.members||[]).filter(m=>m.unit_id===u.id).length}</span></button>`).join('');
 const directoryRows=scoped.length?scoped.map(person=>`<div class="cc13-person"><span class="cc13-avatar">${esc((person.display_name||'?').split(' ').map(x=>x[0]).slice(0,2).join('').toUpperCase())}</span><div class="cc13-person-text"><strong>${esc(person.display_name||'Authorized teammate')}</strong><small>${esc(person.title||'Team member')} · ${esc(units.find(u=>u.id===person.unit_id)?.name||'Member')}</small></div><span class="cc13-private">${ic('lock')} Private contact</span></div>`).join(''):emptyRows;
 const requestRows=requests.filter(x=>canReview||x.requester_id===(ui.session?.user?.id)||demo&&ui.role==='partner').map(x=>`<div class="cc13-request"><div class="cc13-request-top"><b>${esc(x.reason||'Access to assigned project')}</b>${tag(x.status)}</div><small>Project ${esc((x.project_id||'').slice(0,14))} · Expires ${esc(String(x.requested_until||'').slice(0,10))}</small>${canReview&&x.status==='pending'?`<div class="cc13-actions"><button type="button" class="btn primary" data-action="cc13-approve" data-id="${esc(x.id)}">Approve scoped access</button><button type="button" class="btn" data-action="cc13-reject" data-id="${esc(x.id)}">Reject</button></div>`:''}</div>`).join('')||emptyRows;
 return `<div class="cc13-page"><section class="cc13-hero"><div><span class="eyebrow">ACCESS CONTROL · ORGANIZATION BOUNDARIES</span><h2>Organization Access</h2><p>One account, clearly separated Collectives. Internal emails, usernames, contact records, conversations and project files follow explicit membership and project grants, never unrestricted directory search.</p></div><span class="cc13-security-chip">${ic('shield')} ${demo?'Preview only':'Staging scope'}</span></section>
 <div class="cc13-kpis"><div>${ic('building')}<b>4</b><small>Initial organizational units</small></div><div>${ic('users')}<b>${demo?'6':cc13.members.length}</b><small>${demo?'Fictional team scenario':'Visible membership records'}</small></div><div>${ic('lock')}<b>Private</b><small>Login identifiers and work email</small></div><div>${ic('clock')}<b>${requests.filter(x=>x.status==='pending').length}</b><small>Access requests awaiting review</small></div></div>
 ${cc13.error?`<div class="cc13-error">${esc(cc13.error)}. Staging schema or privileges may not be configured.</div>`:''}
 <div class="cc13-cols"><section class="card cc13-panel"><div class="cc13-panel-head"><div><h3>Organizational boundaries</h3><p>Membership is not inherited between divisions.</p></div><button type="button" data-action="cc13-refresh" class="btn">${ic('refresh-cw')} Refresh</button></div><div class="cc13-unit-list"><button type="button" class="cc13-org ${cc13.selected==='all'?'selected':''}" data-action="cc13-select" data-id="all"><span class="cc13-org-dot cc13-all"></span><span class="cc13-org-main"><strong>${canReview?'Authorized overview':'My available units'}</strong><small>Shows only records your account may access</small></span></button>${cards}</div><div class="cc13-note">${ic('shield')} A shared project grant does not grant access to another unit's personnel directory or employee emails.</div></section>
 <section class="card cc13-panel"><div class="cc13-panel-head"><div><h3>Team directory</h3><p>Safe display identity without credentials.</p></div>${tag(chosen?chosen.name:'Authorized scope')}</div><div class="cc13-directory">${directoryRows}</div><div class="cc13-note">${ic('lock')} Work email, usernames, password events and phone numbers are in separate restricted records. They are not included in this directory.</div></section></div>
 <div class="cc13-cols"><section class="card cc13-panel"><div class="cc13-panel-head"><div><h3>Cross-Collective access</h3><p>Requested per project. Approved by an authorized unit manager and automatically expires.</p></div></div><div class="cc13-request-list">${requestRows}</div><form id="cc13-request-form" class="cc13-form"><h4>Request temporary project access</h4><label>Target project ID<input name="projectId" required minlength="36" maxlength="36" placeholder="Paste the shared project UUID"></label><label>Business justification<textarea name="reason" required minlength="12" maxlength="1000" placeholder="Explain why this project needs cross-team assistance"></textarea></label><label>Duration<select name="days"><option value="7">7 days</option><option value="14">14 days</option><option value="30">30 days</option><option value="60">60 days</option></select></label><button type="submit" class="btn primary" ${ui.role==='client'?'disabled':''}>${ic('plus')} Submit access request</button><small>Access requests do not grant permission automatically.</small></form></section>
 <section class="card cc13-panel"><div class="cc13-panel-head"><div><h3>Invitations and account scope</h3><p>Only Management or authorized divisional HR can invite staff.</p></div></div>${canInvite?`<form id="cc13-invite-form" class="cc13-form"><label>Organizational unit<select name="slug">${listUnits.filter(x=>x.slug!=='all').map(u=>`<option value="${esc(u.slug)}">${esc(u.name)}</option>`).join('')}</select></label><label>Employee's work email<input name="email" type="email" autocomplete="off" required placeholder="teammate@company.com"></label><label>Full name<input name="name" required minlength="2" maxlength="160" placeholder="Employee full name"></label><label>Account role<select name="role"><option value="partner">Employee / Partner / VA</option><option value="hr">Human Resources</option>${ui.role==='management'?'<option value="management">Corporate Management (HQ only)</option>':''}</select></label><button type="submit" class="btn primary">${ic('user-plus')} Send protected invitation</button><small>Invitation uses a verified administrator and sends setup instructions directly to the account owner.</small></form>`:`<div class="cc13-empty">Invite controls are unavailable to this role.</div>`}<div class="cc13-controls"><h4>Boundaries enforced by the staging schema</h4><div>${ic('check')} User memberships and unit-scoped HR permissions</div><div>${ic('check')} Private credential and contact directory</div><div>${ic('check')} Project grants with expiry and revocation</div><div>${ic('check')} Management action history and MFA for approvals</div></div></section></div>
 <section class="card cc13-panel"><div class="cc13-panel-head"><div><h3>Activity history</h3><p>Invitation, project-access and revocation events (metadata only).</p></div>${tag(demo?'Illustrative events':'Read-only audit')}</div><div class="cc13-events">${demo?['HQ management invited an operations employee','A Code developer requested a Creative project assignment','Cross-Collective project access awaits approval'].map(t=>`<div>${ic('check-circle')} ${esc(t)}</div>`).join(''):(cc13.events||[]).map(t=>`<div>${ic('check-circle')} ${esc(t.action.replace(/_/g,' '))} · ${esc(String(t.at).slice(0,16).replace('T',' '))}</div>`).join('')||emptyRows}</div></section>
 </div>`;
}
async function cc13SubmitRequest(form){
 const data=Object.fromEntries(new FormData(form));const id=String(data.projectId||'').trim();const reason=String(data.reason||'').trim();
 if(reason.length<12)return toast('Describe the business justification in at least 12 characters.');
 if(!/^[0-9a-f]{8}-[0-9a-f-]{27,}$/i.test(id)&&!cc13IsPreview())return toast('A valid project ID is required.');
 if(cc13IsPreview()){
  cc13.requests.unshift({id:'demo-'+Date.now(),project_id:id,requester_id:'mock-dev',reason,status:'pending',requested_until:new Date(Date.now()+Number(data.days)*86400000).toISOString()});toast('Preview request added. No access was granted.');render();return;
 }
 const days=Math.min(60,Math.max(7,Number(data.days)||14));
 const {error}=await supabase.from('cc_org_access_requests').insert({project_id:id,requester_id:ui.session.user.id,reason,status:'pending',requested_until:new Date(Date.now()+days*86400000).toISOString()});
 if(error)return toast('Access request not submitted: '+error.message);
 toast('Project access requested. A unit manager must approve it.');await cc13Refresh();render();
}
async function cc13Invite(form){
 if(!['hr','management'].includes(ui.role))return toast('Only authorized administrators can invite staff.');
 const f=Object.fromEntries(new FormData(form));
 if(!String(f.email||'').includes('@')||String(f.name||'').trim().length<2)return toast('Provide a valid work email and name.');
 if(cc13IsPreview())return toast('Preview only. No real invitation email was sent.');
 const role=String(f.role||'partner'),slug=String(f.slug||'job');
 if(role==='management'&&slug!=='hq')return toast('Corporate Management invitations belong to HQ.');
 const {data,error}=await supabase.functions.invoke('cc5-provision',{body:{action:'invite',email:String(f.email).trim().toLowerCase(),display_name:String(f.name).trim(),collective:role==='management'?'all':slug,role}});
 if(error||!data?.ok)return toast('Invitation unavailable. Verify scope, MFA and function deployment.');
 toast('Invitation requested for the authorized organizational unit.');await cc13Refresh();render();
}
async function cc13Review(id,action){
 if(ui.role!=='management')return toast('Only an authorized manager can review cross-team access.');
 if(cc13IsPreview()){const r=cc13.requests.find(x=>x.id===id);if(!r)return toast('Preview example is read-only.');r.status=action==='approve'?'approved':'rejected';render();return toast('Preview decision only. No backend access changed.');}
 if(!confirm((action==='approve'?'Approve':'Reject')+' this time-limited, project-only access request?'))return;
 const {data,error}=await supabase.functions.invoke('cc-org-access',{body:{action,request_id:id}});
 if(error||!data?.ok)return toast('Request was not updated. Check manager scope, MFA and function deployment.');
 toast('Decision recorded in the staging access history.');await cc13Refresh();render();
}

/* Nexus Civic Collectives — local demonstration workspace.
   No live submissions, emergency dispatch, identity verification or public publication.
   Server-side role authorization and private storage are required for production. */
const CIVIC_PAGES=['Civic Overview','Citizen Reports','Service Desk','Emergency Command','Civic Programs','Weekly Accomplishments','Civic Platforms'];
const CIVIC_WORKSPACE='Civic Collective';
const civicUI={reportFilter:'All',serviceFilter:'All',programFilter:'All'};
const CIVIC_SUBTITLES={'Civic Overview':'Technology for the common good.','Citizen Reports':'Track concerns from intake to resolution.','Service Desk':'Coordinate resident service requests.','Emergency Command':'Incident coordination training environment.','Civic Programs':'Organize community programs and announcements.','Weekly Accomplishments':'Make delivery visible, one week at a time.','Civic Platforms':'BalangayOS and CiudadOS, connected through Nexus.'};
const civicLabels={received:'Received',review:'In review',progress:'In progress',resolved:'Resolved',draft:'Draft',published:'Published',pending:'Pending',acknowledged:'Acknowledged',closed:'Closed'};
const civicDate=()=>new Date().toISOString().slice(0,10);
const civicMeta=()=>`<span class="civic-demo-flag">${ui.teamMode?'Backend not connected':'LOCAL DEMONSTRATION'}</span>`;
const civicReadOnly=()=>ui.teamMode||ui.role!=='management';
function civicNotice(){return ui.teamMode?`<aside class="civic-alert" role="note">${ic('shield')}<div><strong>Civic backend integration is pending</strong><p>Civic records, verification, emergency dispatch, publishing, and citizen information require a dedicated, audited service and role-based access rules. This page does not write to the production database.</p></div></aside>`:`<aside class="civic-alert" role="note">${ic('shield')}<details class="civic-disclosure"><summary>Sample records only · No public submissions</summary><p>All changes are fictional and stored in this browser. No report is sent to a barangay, no emergency response is dispatched, no identity is verified, and no announcement is publicly published.</p></details></aside>`;}
function civicBadge(status){const cl=String(status||'').toLowerCase().replace(/[^a-z]+/g,'-');return `<span class="civic-state civic-state-${esc(cl)}">${esc(status)}</span>`;}
function civicHead(heading,description,action=''){return `<div class="civic-section-head"><div><h2>${esc(heading)}</h2><p>${esc(description)}</p></div>${action}</div>`;}
function civicStat(label,value,detail,icon){return `<article class="civic-stat"><span class="civic-stat-icon">${ic(icon)}</span><span class="civic-stat-label">${esc(label)}</span><strong>${esc(value)}</strong><small>${esc(detail)}</small></article>`;}
function civicRow(x,meta,status,actions='',detail=''){return `<article class="civic-list-row"><div class="civic-list-main"><strong>${esc(x.title||x.name)}</strong><small>${esc(meta)}</small>${detail?`<p>${esc(detail)}</p>`:''}</div><div class="civic-list-actions">${civicBadge(status)}${actions}</div></article>`;}
function civicLink(title,description,page,icon){return `<button type="button" class="civic-feature" data-go="${esc(page)}"><span class="civic-feature-icon">${ic(icon)}</span><span><strong>${esc(title)}</strong><small>${esc(description)}</small></span>${ic('chevron')}</button>`;}
const civicSubmitButton=(label)=>`<button class="btn primary civic-submit" type="submit" ${civicReadOnly()?'disabled':''}>${ic('plus')} ${esc(label)}</button>`;
function civicPage(){
 if(!CIVIC_PAGES.includes(ui.route))return '';
 const reports=state.civicReports||[],services=state.civicServices||[],incidents=state.civicIncidents||[],programs=state.civicPrograms||[],weeklies=state.civicWeeklies||[];
 const pendingReports=reports.filter(x=>x.status!=='Resolved');const openServices=services.filter(x=>x.status!=='Completed');const openIncidents=incidents.filter(x=>x.status!=='Closed');
 const pageTop=`<div class="civic-page"><div class="civic-utility-line">${civicMeta()}<span>BalangayOS + CiudadOS pilots</span></div>${civicNotice()}`;
 if(ui.route==='Civic Overview')return `${pageTop}<div class="civic-metrics">${civicStat('Open citizen reports',pendingReports.length,'Awaiting resolution','file')}${civicStat('Service requests',openServices.length,'In progress or pending','briefcase')}${civicStat('Incidents in simulation',openIncidents.length,'No real dispatch','alert')}${civicStat('Programs',programs.length,'Community initiatives','calendar')}</div><div class="civic-main-grid"><section class="card civic-panel">${civicHead('Operations at a glance','Work needing review across the Civic pilots.')}${civicRow({title:pendingReports[0]?.title||'No pending reports'},pendingReports[0]?`${pendingReports[0].barangay} · ${fmtDate(pendingReports[0].date)}`:'All report cases are resolved',pendingReports[0]?.status||'Resolved',`<button type="button" class="btn small" data-go="Citizen Reports">View reports</button>`)}${civicRow({title:openServices[0]?.title||'Service queue clear'},openServices[0]?`${openServices[0].barangay} · ${openServices[0].type}`:'No outstanding service requests',openServices[0]?.status||'Completed',`<button type="button" class="btn small" data-go="Service Desk">Service desk</button>`)}</section><section class="card civic-panel">${civicHead('Launch a workflow','Move into a dedicated Civic module.')}${civicLink('Citizen reports','Triage and track resident reports','Citizen Reports','file')}${civicLink('Services & documents','Coordinate barangay service requests','Service Desk','briefcase')}${civicLink('Weekly accomplishments','Create a transparent progress summary','Weekly Accomplishments','chart')}</section></div><section class="card civic-panel civic-bottom-panel">${civicHead('Civic products','Two planned operating systems, connected through Nexus.',`<button type="button" class="btn small" data-go="Civic Platforms">View platforms ${ic('chevron')}</button>`)}<div class="civic-product-grid"><div class="civic-product"><span>01 / BARANGAY</span><strong>BalangayOS</strong><p>Mas Maayos na Barangay.</p></div><div class="civic-product"><span>02 / CITY</span><strong>CiudadOS</strong><p>City-level civic service coordination.</p></div></div></section></div>`;
 if(ui.route==='Citizen Reports')return `${pageTop}<div class="civic-main-grid civic-forms-grid"><section class="card civic-panel">${civicHead('New citizen report','Create a fictional report for triage. No personal IDs or contact data.') }<form data-civic-form="report" class="civic-form"><label>Report title<input name="title" required maxlength="100" placeholder="e.g. Blocked drainage on Street 4" ${civicReadOnly()?'disabled':''}></label><div class="civic-field-pair"><label>Category<select name="category"><option>Infrastructure</option><option>Sanitation</option><option>Public safety</option><option>Environmental</option><option>Other</option></select></label><label>Urgency<select name="urgency"><option>Normal</option><option>High</option><option>Critical</option></select></label></div><label>Barangay / area<input name="barangay" maxlength="80" required placeholder="e.g. Pilot Barangay A" ${civicReadOnly()?'disabled':''}></label><label>Summary<textarea name="summary" maxlength="360" rows="3" placeholder="What happened and what needs attention?" ${civicReadOnly()?'disabled':''}></textarea></label><div class="civic-form-actions">${civicSubmitButton('Add sample report')}</div></form><p class="civic-footnote">Identity verification is not implemented. Do not collect Philippine national-ID numbers in this demo.</p></section><section class="card civic-panel">${civicHead('Report queue','Triage cases and record progress locally.')}<div class="civic-filter" role="group" aria-label="Report status filter">${['All','Received','In review','In progress','Resolved'].map(s=>`<button type="button" class="${civicUI.reportFilter===s?'is-active':''}" data-civic-filter="report" data-value="${esc(s)}" aria-pressed="${civicUI.reportFilter===s}">${esc(s)}</button>`).join('')}</div><div class="civic-queue">${reports.filter(x=>civicUI.reportFilter==='All'||x.status===civicUI.reportFilter).map(x=>civicRow(x,`${x.category} · ${x.barangay} · ${fmtDate(x.date)}`,x.status,`<button type="button" class="btn small" data-civic-action="advance-report" data-id="${esc(x.id)}" ${civicReadOnly()||x.status==='Resolved'?'disabled':''}>${x.status==='Resolved'?'Completed':'Next status'}</button>`,x.summary)).join('')||'<p class="civic-empty">No reports match this status.</p>'}</div></section></div></div>`;
 if(ui.route==='Service Desk')return `${pageTop}<div class="civic-main-grid civic-forms-grid"><section class="card civic-panel">${civicHead('New service request','Register a sample barangay service item.')}<form data-civic-form="service" class="civic-form"><label>Service type<select name="type"><option>Barangay clearance</option><option>Certificate request</option><option>Community assistance</option><option>Complaint follow-up</option><option>Other request</option></select></label><label>Request title<input name="title" maxlength="100" required placeholder="e.g. Assistance desk request" ${civicReadOnly()?'disabled':''}></label><div class="civic-field-pair"><label>Area<input name="barangay" required maxlength="80" placeholder="Pilot Barangay A" ${civicReadOnly()?'disabled':''}></label><label>Priority<select name="priority"><option>Normal</option><option>High</option></select></label></div><div class="civic-form-actions">${civicSubmitButton('Add sample request')}</div></form><p class="civic-footnote">No real documents, fees, or personal identification are processed here.</p></section><section class="card civic-panel">${civicHead('Service queue','Move sample requests through their review stages.')}<div class="civic-filter" role="group" aria-label="Service status filter">${['All','Pending','In review','Processing','Completed'].map(s=>`<button type="button" class="${civicUI.serviceFilter===s?'is-active':''}" data-civic-filter="service" data-value="${esc(s)}" aria-pressed="${civicUI.serviceFilter===s}">${esc(s)}</button>`).join('')}</div><div class="civic-queue">${services.filter(x=>civicUI.serviceFilter==='All'||x.status===civicUI.serviceFilter).map(x=>civicRow(x,`${x.type} · ${x.barangay} · ${fmtDate(x.date)}`,x.status,`<button type="button" class="btn small" data-civic-action="advance-service" data-id="${esc(x.id)}" ${civicReadOnly()||x.status==='Completed'?'disabled':''}>${x.status==='Completed'?'Completed':'Advance'}</button>`)).join('')||'<p class="civic-empty">No service requests match this filter.</p>'}</div></section></div></div>`;
 if(ui.route==='Emergency Command')return `${pageTop}<section class="civic-danger-note" role="alert">${ic('alert')} <div><strong>Training simulator only — not an emergency response system.</strong><p>Nothing is dispatched, escalated to authorities, or monitored in real time. In an actual emergency, contact your local emergency services immediately.</p></div></section><div class="civic-main-grid civic-forms-grid"><section class="card civic-panel">${civicHead('Simulated incident','Practice intake and acknowledgment without live dispatch.')}<form data-civic-form="incident" class="civic-form"><label>Incident title<input name="title" required maxlength="100" placeholder="e.g. Simulated flooding" ${civicReadOnly()?'disabled':''}></label><div class="civic-field-pair"><label>Type<select name="type"><option>Flooding</option><option>Fire</option><option>Medical</option><option>Road obstruction</option><option>Other</option></select></label><label>Severity<select name="severity"><option>Watch</option><option>High</option><option>Critical</option></select></label></div><label>Training area<input name="barangay" maxlength="80" required placeholder="Simulation Zone A" ${civicReadOnly()?'disabled':''}></label><div class="civic-form-actions">${civicSubmitButton('Log simulation')}</div></form></section><section class="card civic-panel">${civicHead('Incident simulation board','Acknowledge or close training scenarios.')}<div class="civic-queue">${incidents.map(x=>civicRow(x,`${x.type} · ${x.severity} severity · ${x.barangay}`,x.status,`<button type="button" class="btn small" data-civic-action="advance-incident" data-id="${esc(x.id)}" ${civicReadOnly()||x.status==='Closed'?'disabled':''}>${x.status==='Pending'?'Acknowledge':x.status==='Acknowledged'?'Close scenario':'Closed'}</button>`)).join('')||'<p class="civic-empty">No simulation scenarios logged.</p>'}</div></section></div></div>`;
 if(ui.route==='Civic Programs')return `${pageTop}<div class="civic-main-grid civic-forms-grid"><section class="card civic-panel">${civicHead('Plan a program','Create a local sample announcement or event.')}<form data-civic-form="program" class="civic-form"><label>Program name<input name="title" required maxlength="100" placeholder="e.g. Community clean-up drive" ${civicReadOnly()?'disabled':''}></label><div class="civic-field-pair"><label>Program type<select name="type"><option>Community event</option><option>Announcement</option><option>Health & welfare</option><option>Environment</option><option>Training</option></select></label><label>Event date<input name="date" type="date" value="${civicDate()}" required ${civicReadOnly()?'disabled':''}></label></div><label>Area<input name="barangay" required maxlength="80" placeholder="Pilot Barangay A" ${civicReadOnly()?'disabled':''}></label><label>Details<textarea name="summary" maxlength="360" rows="3" placeholder="Objectives and participants" ${civicReadOnly()?'disabled':''}></textarea></label><div class="civic-form-actions">${civicSubmitButton('Save draft program')}</div></form></section><section class="card civic-panel">${civicHead('Programs and announcements','Publishing below changes only the local demo state.')}<div class="civic-queue">${programs.map(x=>civicRow(x,`${x.type} · ${x.barangay} · ${fmtDate(x.date)}`,x.status,`<button type="button" class="btn small" data-civic-action="toggle-program" data-id="${esc(x.id)}" ${civicReadOnly()?'disabled':''}>${x.status==='Draft'?'Mark ready':'Return to draft'}</button>`,x.summary)).join('')||'<p class="civic-empty">No programs created yet.</p>'}</div></section></div></div>`;
 if(ui.route==='Weekly Accomplishments')return `${pageTop}<div class="civic-metrics">${civicStat('Resolved reports',reports.filter(x=>x.status==='Resolved').length,'Demo cases marked resolved','check')}${civicStat('Completed services',services.filter(x=>x.status==='Completed').length,'Demo requests completed','briefcase')}${civicStat('Programs ready',programs.filter(x=>x.status==='Ready').length,'Prepared announcements','calendar')}${civicStat('Training cases closed',incidents.filter(x=>x.status==='Closed').length,'No real emergencies','shield')}</div><div class="civic-main-grid civic-forms-grid"><section class="card civic-panel">${civicHead('Weekly accomplishment draft','Create an internal summary for review.') }<form data-civic-form="weekly" class="civic-form"><label>Reporting week<input name="week" type="week" required value="${(()=>{let d=new Date(),jan=new Date(d.getFullYear(),0,1),w=Math.ceil((((d-jan)/86400000)+jan.getDay()+1)/7);return `${d.getFullYear()}-W${String(Math.max(1,Math.min(53,w))).padStart(2,'0')}`} )()}" ${civicReadOnly()?'disabled':''}></label><label>Accomplishments and notes<textarea name="summary" rows="4" required maxlength="900" placeholder="Record verified activities and next steps. Do not include resident personal data." ${civicReadOnly()?'disabled':''}></textarea></label><div class="civic-form-actions">${civicSubmitButton('Save weekly draft')}</div></form></section><section class="card civic-panel">${civicHead('Report history','Internal drafts only; no external publication.')}${weeklies.map(x=>civicRow({title:`Week ${x.week}`},`Created ${fmtDate(x.date)} · ${x.metrics?.resolved||0} resolved reports · ${x.metrics?.services||0} completed services`,x.status,`<button type="button" class="btn small" data-civic-action="export-weekly" data-id="${esc(x.id)}">${ic('download')} Export</button>`,x.summary)).join('')||'<p class="civic-empty">No weekly reports drafted yet.</p>'}</section></div></div>`;
 if(ui.route==='Civic Platforms')return `${pageTop}<div class="civic-platform-grid"><article class="card civic-platform-card"><div class="civic-platform-eyebrow">BARANGAY OPERATING SYSTEM</div><h2>BalangayOS</h2><p class="civic-platform-tagline">Mas Maayos na Barangay.</p><p>Citizen reports, resident services, announcements, emergency coordination and public weekly accomplishments.</p><div class="civic-platform-tags"><span>Citizen Portal</span><span>Barangay Admin</span><span>Service Desk</span><span>Transparency</span></div><button class="btn" data-go="Citizen Reports">Explore report workflow ${ic('arrow')}</button></article><article class="card civic-platform-card"><div class="civic-platform-eyebrow">CITY OPERATING SYSTEM</div><h2>CiudadOS</h2><p class="civic-platform-tagline">City-level service coordination.</p><p>A proposed city-wide layer for aggregated requests, programs, service visibility and authorized city departments.</p><div class="civic-platform-tags"><span>City Programs</span><span>Service Coordination</span><span>Reporting</span><span>Partnerships</span></div><button class="btn" data-go="Weekly Accomplishments">View reporting workflow ${ic('arrow')}</button></article></div><section class="card civic-panel civic-bottom-panel">${civicHead('From pilot to production','Key integrations required before real barangay or city use.')}<div class="civic-requirements"><span>${ic('shield')} Privacy review and authenticated access</span><span>${ic('users')} Verified identity through an approved provider</span><span>${ic('alert')} Real emergency routing and escalation</span><span>${ic('file')} Audit records, retention, and public approval workflows</span></div></section></div>`;
 return `${pageTop}</div>`;
}
function civicUpdate(action,id){if(civicReadOnly())return toast('The Civic module is a read-only demonstration until its backend and permissions are verified.');
 const updates={
  'advance-report':['civicReports',['Received','In review','In progress','Resolved']],
  'advance-service':['civicServices',['Pending','In review','Processing','Completed']],
  'advance-incident':['civicIncidents',['Pending','Acknowledged','Closed']]
 };
 if(updates[action]){const [kind,sequence]=updates[action],item=state[kind]?.find(x=>x.id===id);if(!item)return;const idx=sequence.indexOf(item.status);if(idx>=0&&idx<sequence.length-1)item.status=sequence[idx+1];else return;save();render();toast('Sample status updated.');return;}
 if(action==='toggle-program'){const p=state.civicPrograms.find(x=>x.id===id);if(!p)return;p.status=p.status==='Draft'?'Ready':'Draft';save();render();toast('Local program status updated.');return;}
}
function civicCreate(form){if(civicReadOnly())return toast('Civic demo entry is not available for live accounts.');
 const kind=form.dataset.civicForm,raw=Object.fromEntries(new FormData(form)),title=String(raw.title||'').trim(),area=String(raw.barangay||'').trim(),note=String(raw.summary||'').trim();
 if(kind!=='weekly'&&(!title||title.length>100||!area||area.length>80))return toast('Enter a short title and pilot area.');
 if(kind==='weekly'&&(!String(raw.week||'').match(/^\d{4}-W\d{2}$/)||!note))return toast('Select a week and add a summary.');
 const base={id:uid(),workspace:CIVIC_WORKSPACE,date:kind==='program'?raw.date||civicDate():civicDate(),title,barangay:area,summary:note};
 if(kind==='report')state.civicReports.unshift({...base,category:raw.category,urgency:raw.urgency,status:'Received',verification:'Not verified'});
 else if(kind==='service')state.civicServices.unshift({...base,type:raw.type,priority:raw.priority,status:'Pending'});
 else if(kind==='incident')state.civicIncidents.unshift({...base,type:raw.type,severity:raw.severity,status:'Pending',title:'Simulation: '+title});
 else if(kind==='program')state.civicPrograms.unshift({...base,type:raw.type,status:'Draft'});
 else if(kind==='weekly')state.civicWeeklies.unshift({id:uid(),workspace:CIVIC_WORKSPACE,week:raw.week,date:civicDate(),summary:note,status:'Draft',metrics:{resolved:state.civicReports.filter(x=>x.status==='Resolved').length,services:state.civicServices.filter(x=>x.status==='Completed').length}});
 else return;
 save();render();toast('Saved to this browser demo only.');
}
function civicExport(id){const item=state.civicWeeklies.find(x=>x.id===id);if(!item)return;const q=s=>'"'+String(s??'').replace(/"/g,'""')+'"';const csv=[['Week','Date','Resolved sample reports','Completed sample services','Summary'],[item.week,item.date,item.metrics?.resolved||0,item.metrics?.services||0,item.summary]].map(row=>row.map(q).join(',')).join('\r\n');downloadFile(`nexus-civic-weekly-${item.week}.csv`,new Blob([csv],{type:'text/csv;charset=utf-8'}));toast('Local CSV exported. Not an official public report.');}
document.addEventListener('click',e=>{const filter=e.target.closest('[data-civic-filter]');if(filter){const field=filter.dataset.civicFilter==='report'?'reportFilter':'serviceFilter';civicUI[field]=filter.dataset.value;render();return;}
 const b=e.target.closest('[data-civic-action]');if(!b)return;e.preventDefault();if(b.dataset.civicAction==='export-weekly')civicExport(b.dataset.id);else civicUpdate(b.dataset.civicAction,b.dataset.id);});
document.addEventListener('submit',e=>{const form=e.target.closest('form[data-civic-form]');if(!form)return;e.preventDefault();civicCreate(form);});

function page(){if(CIVIC_PAGES.includes(ui.route))return civicPage();switch(ui.route){case 'Overview':return overview();case 'My Work':return myWork();case 'My Shift':return myShiftPage();case 'Projects':return projectsPage();case 'Time & Attendance':return timesPage();case 'People & HR':return peoplePage();case 'People Records':return v8PeoplePage();case 'Employee Lifecycle':return v8LifecyclePage();case 'Performance & Goals':return v8PerformancePage();case 'Learning & Development':return v8LearningPage();case 'Scheduling & Leave':return schedulePage();case 'Talent Matching':return matchingPage();case 'Staffing & Capacity':return ui.teamMode?cc11LiveStaffing():cc10Staffing();case 'Connected Operations':return cc10Operations();case 'Job Postings':return cc10Jobs();case 'Clients':return clientsPage();case 'Client Success':return clientSuccessPage();case 'Inbox':return inboxPage();case 'Files & Approvals':return filesPage();case 'Approval Center':return approvalCenterPage();case 'Reports':return reportPage();case 'Billing':return billingPage();case 'Profitability':return profitPage();case 'Payroll Preparation':return v8PayrollPage();case 'Executive Analytics':return v8AnalyticsPage();case 'Integration Health':return v8HealthPage();case 'Website Integrations':return cc11Integrations();case 'Organization Access':return cc13OrgPage();case 'Automations':return automationPage();case 'Knowledge Hub':return knowledgePage();case 'Collective Assistant':return assistantPage();case 'Security & Settings':return securityPage()+cc11MfaPanel()+cc12CredentialSupportPanel()+(ui.role==='management'?orbitSettings(): '');case 'Access & People':return accessPeoplePage();case 'Dashboard Inspector':return inspectorPage();case 'VA Oversight':return vaOversightPage();default:return overview()}}
function modalFields(kind,data){let f=(name,label,type='text',value=data[name]??'',options=null)=>`<label class="field ${type==='textarea'?'full':''}">${esc(label)}${options?`<select name="${esc(name)}">${options.map(o=>`<option value="${esc(o[0])}" ${String(value)===String(o[0])?'selected':''}>${esc(o[1])}</option>`).join('')}</select>`:type==='textarea'?`<textarea name="${esc(name)}" maxlength="1800">${esc(value)}</textarea>`:`<input name="${esc(name)}" type="${esc(type)}" value="${esc(value)}" maxlength="160" ${['name','title'].includes(name)?'required':''}>`}</label>`;
 const ws=f('workspace','Collective','select',data.workspace|| (ui.workspace==='All Collectives'?'Job Collective':ui.workspace),workspaces.slice(1).map(x=>[x,x]));
 const proOpts=state.projects.map(x=>[x.id,x.name]),clientOpts=[['','Internal / no client'],...state.clients.map(x=>[x.id,x.name])];
 switch(kind){
  case 'task':return f('title','Task title')+f('projectId','Project','select',data.projectId||proOpts[0]?.[0],proOpts)+f('assignee','Assigned to','text',data.assignee||'You')+f('priority','Priority','select',data.priority||'Medium',['Low','Medium','High'].map(x=>[x,x]))+f('due','Due date','date',data.due||today())+f('status','Status','select',data.status||'To do',['To do','In progress','In review','Done'].map(x=>[x,x]));
  case 'project':return f('name','Project name')+f('clientId','Client','select',data.clientId||'',clientOpts)+ws+f('management','Project owner','text',data.owner||'You')+f('due','Due date','date',data.due||today())+f('progress','Progress %','number',data.progress||0)+f('status','Status','select',data.status||'On track',['On track','In review','At risk','Completed'].map(x=>[x,x]));
  case 'time':return f('projectId','Project','select',data.projectId||proOpts[0]?.[0],proOpts)+f('member','Member','text',data.member||'You')+f('date','Date','date',data.date||today())+f('hours','Hours','number',data.hours||1)+f('note','Work summary','textarea',data.note||'');
  case 'candidate':return f('name','Candidate name')+f('role','Applying for')+f('email','Email','email')+f('stage','Stage','select',data.stage||'Applied',['Applied','Screening','Interview','Offer','Hired'].map(x=>[x,x]));
  case 'person':return f('name','Team member')+f('role','Job title')+f('email','Email','email')+ws+f('status','Status','select',data.status||'Onboarding',['Onboarding','Active','Inactive'].map(x=>[x,x]));
  case 'client':return f('name','Client company')+f('contact','Primary contact')+f('email','Contact email','email')+ws+f('health','Account health','select',data.health||'Healthy',['Healthy','Needs attention','At risk'].map(x=>[x,x]))+f('monthly','Monthly contract value (PHP)','number',data.monthly||0)+f('renewal','Contract renewal','date',data.renewal||today());
  case 'message':return f('title','Subject')+f('body','Message','textarea')+f('context','Related project / topic (optional)','text',data.context||'')+ws;
  case 'file':return f('name','File reference name')+f('management','Record owner','text',data.owner||'You')+ws+f('note','Notes (no bytes uploaded)','textarea');
  case 'invoice':return f('name','Billing description')+f('clientId','Client','select','',clientOpts.slice(1))+f('amount','Amount (PHP)','number')+ws;
  case 'automation':return f('name','Rule name')+f('event','Trigger','select','Task completed',[['Task completed','Task completed'],['Timesheet submitted','Timesheet submitted'],['Talent deployed','Talent deployed'],['Leave requested','Leave requested'],['Client ticket opened','Client ticket opened']])+f('action','Action','select','Create a notification',[['Create a notification','Create a notification'],['Create an approval notification','Create an approval notification']])+f('workspace','Collective','select',data.workspace||'All Collectives',workspaces.map(x=>[x,x]));
  default:return '';
 }
}
const titles={task:'Task',project:'Project',time:'Manual time entry',candidate:'Candidate',person:'Team member',client:'Client',message:'Message',file:'Document reference',invoice:'Billing draft',automation:'Automation rule'};
function showModal(kind,data=null){ui.projectDetailId=null;ui.detailTaskId=null;ui.modal=kind;ui.modalData=data;render()}
function modalHtml(){if(!ui.modal)return '';if(ui.modal==='conversation')return cc91NewConversationModal();if(ui.modal==='cc14-apply')return cc14ApplicantModal();if(ui.modal==='cc14-location')return cc14LocationModal();
 if(ui.modal==='install-help')return `<div class="modal-backdrop" data-action="close-backdrop"><section class="modal pwa-dialog" role="dialog" aria-modal="true" aria-labelledby="pwa-title"><header><div class="dialog-brand">${brandIcon()}<div><h2 id="pwa-title">Nexus, on your home screen.</h2><p>One workspace across desktop and mobile.</p></div></div><button class="circlebtn" data-action="close-modal" aria-label="Close install instructions">${ic('close')}</button></header><div class="install-benefits"><div>${ic('smartphone')}<b>App-style launch</b><small>Open directly from your dock or home screen.</small></div><div>${ic('bolt')}<b>Fast repeat visits</b><small>Essential screens are cached when hosted.</small></div><div>${ic('shield')}<b>Private by design</b><small>Authenticated records are not stored in the app shell cache.</small></div></div><p class="install-instruction">${esc(platformInstallTips())}</p><div class="noticebar">${ic('alert')}<span>For installation, open the hosted HTTPS version. A downloaded HTML preview can be viewed locally but cannot install as a PWA.</span></div><footer><button class="btn primary" type="button" data-action="close-modal">Got it</button></footer></section></div>`;
 const kind=ui.modal,d=ui.modalData||{},editing=!!d.id;return `<div class="modal-backdrop" data-action="close-backdrop"><div class="modal" role="dialog" aria-modal="true" aria-label="${esc(titles[kind]||kind)} editor"><header><div><h2>${editing?'Edit':'New'} ${esc(titles[kind]||kind)}</h2><p>${kind==='file'?'Metadata only; no real file upload.':'Changes are saved to the current workspace.'}</p></div><button class="circlebtn" data-action="close-modal" aria-label="Close">${ic('close')}</button></header><form id="record-form" data-form-kind="${esc(kind)}"><div class="form-grid">${modalFields(kind,d)}</div><footer><button class="btn" type="button" data-action="close-modal">Cancel</button><button class="btn primary" type="submit">${editing?'Save changes':'Create record'}</button></footer></form></div></div>`}
function searchHtml(){if(!ui.search)return '';let txt=ui.filter.toLowerCase();let kinds=['projects','tasks','clients','people','candidates','messages','files','invoices','articles','staffing','tickets'];let results=kinds.flatMap(k=>scoped(k).map(o=>({k,o,label:o.title||o.name||'Record'}))).filter(r=>(r.label+' '+(r.o.client||'')+' '+(r.o.body||'')).toLowerCase().includes(txt)).slice(0,18);return `<div class="search-overlay" data-action="close-search"><div class="search-panel"><div class="flex">${ic('search')}<input id="global-search" placeholder="Search permitted records…" aria-label="Search workspace records" value="${esc(ui.filter)}" autocomplete="off"/><button class="circlebtn" data-action="close-search">${ic('close')}</button></div><hr style="border:0;border-top:1px solid var(--line)">${results.map(r=>`<button class="search-result" data-action="open-search-result" data-kind="${esc(r.k)}"><span>${esc(r.label)}</span><small>${esc(r.k)}</small></button>`).join('')||empty('No matching records.')}</div></div>`}
function availableWorkspaces(){
 if(ui.teamMode&&ui.role!=='management')return [ui.workspace];
 if(ui.role!=='management')return workspaces.filter(w=>w!=='Civic Collective');
 return workspaces;
}
function switchWorkspace(workspace){
 if(!availableWorkspaces().includes(workspace))return toast('Workspace assignment required.');
 if(ui.workspace===workspace)return;
 ui.workspace=workspace;
 save();
 nxNextRouteMotion='collective';
 if(workspace==='Civic Collective'&&ui.route==='Overview'&&can('Civic Overview'))return routeTo('Civic Overview');
 if(workspace!=='Civic Collective'&&CIVIC_PAGES.includes(ui.route))return routeTo('Overview');
 nxNextRouteMotion='';
 nxPerformMotion(render,'collective');
}
function mobileWorkspace(){
 const options=availableWorkspaces();
 if(options.length===1)return `<div class="nx-mobile-workspace"><span>Workspace</span><b class="nx-workspace-value">${esc(ui.workspace)}</b></div>`;
 return `<label class="nx-mobile-workspace"><span>Workspace</span><select id="nx-workspace-picker" aria-label="Workspace">${options.map(w=>`<option value="${esc(w)}" ${ui.workspace===w?'selected':''}>${esc(w)}</option>`).join('')}</select></label>`;
}
function mobileNav(){
 const mobileShortcuts={
  management:[['My Work','list','Tasks'],['My Shift','clock','Shift'],['Overview','grid','Home'],['Inbox','message','Inbox']],
  hr:[['My Work','list','Tasks'],['My Shift','clock','Shift'],['Overview','grid','Home'],['Inbox','message','Inbox']],
  partner:[['My Work','list','Tasks'],['My Shift','clock','Shift'],['Overview','grid','Home'],['Inbox','message','Inbox']],
  client:[['Projects','folder','Projects'],['Client Success','shield','Support'],['Overview','grid','Home'],['Inbox','message','Inbox']]
 };
 return [...(mobileShortcuts[ui.role]||mobileShortcuts.management).filter(([r])=>can(r)),['_more','menu','More']];
}
let floatingPad=null;
function floatingTaskList(){
 // Show personal to-dos only. Management/HR oversight does not expose the entire team in a personal workpad.
 const memberId=ui.session?.user?.id;
 return scoped('tasks').filter(t=>t.status!=='Done' && (ui.teamMode ? Boolean(memberId&&t.assigneeId===memberId) : t.assignee==='You')).slice(0,3);
}
function workpadHtml(){
 if(!can('My Shift'))return '';
 const visible=ui.workpadOpen;
 if(!visible && !ui.timer && !['My Shift','Time & Attendance'].includes(ui.route))return '';
 const t=ui.timer,activeBreak=t?.status==='break',mode=t?(activeBreak?`${BREAK_TYPES[t.breakType]?.name||'Break'} · paused`:'Working · '+projectName(t.projectId)):'No shift active';
 const seconds=t?workedSeconds(t):0;
 if(!visible)return `<button class="workpad-launch" type="button" data-action="show-workpad" aria-label="Show floating timer and tasks">${ic('clock')} <span data-workpad-time>${clockfmt(seconds)}</span><span class="workpad-launch-label">Show workpad</span>${ic('chevron')}</button>`;
 if(ui.workpadMinimized)return `<div class="workpad-collapsed" role="region" aria-label="Floating shift timer"><button type="button" class="workpad-expand" data-action="restore-workpad" aria-label="Expand floating timer">${ic(activeBreak?'coffee':'clock')} <b data-workpad-time>${clockfmt(seconds)}</b><span>${activeBreak?'On break':'My Shift'}</span>${ic('chevron')}</button><button type="button" class="workpad-icon-btn" data-action="close-workpad" aria-label="Hide floating timer">${ic('close')}</button></div>`;
 const tasks=floatingTaskList();
 const pip=window.isSecureContext&&'documentPictureInPicture' in window;
 return `<section class="workpad-panel" role="region" aria-label="Floating timer and my tasks"><div class="workpad-head"><span class="workpad-brand">${ic('clock')} MY SHIFT · WORKPAD</span><div class="workpad-head-actions"><button class="workpad-icon-btn" type="button" data-action="minimize-workpad" aria-label="Minimize floating timer" title="Minimize">${ic('minus')}</button><button class="workpad-icon-btn" type="button" data-action="close-workpad" aria-label="Hide floating timer" title="Hide">${ic('close')}</button></div></div>
 <div class="workpad-time" data-workpad-time aria-live="off">${clockfmt(seconds)}</div>
 <div class="workpad-state"><i class="workpad-indicator ${activeBreak?'is-break':t?'is-working':''}"></i><span data-workpad-mode>${esc(mode)}</span></div>
 ${activeBreak?`<div class="workpad-break">${ic('coffee')} Break remaining <strong data-workpad-break>${clockfmt(Math.max(0,breakDuration(t.breakType)-ongoingBreakSeconds(t)))}</strong></div>`:''}
 <div class="workpad-section-label">YOUR NEXT TASKS <span>${tasks.length}</span></div><div class="workpad-tasks">${tasks.map(x=>`<button class="workpad-task" type="button" data-go="My Work"><span>${esc(x.title)}</span><small>${esc(x.status)}</small></button>`).join('')||'<p class="workpad-empty">No unfinished tasks assigned to you.</p>'}</div>
 <div class="workpad-actions"><button type="button" class="workpad-main-btn" data-go="Time & Attendance">${ic('clock')} ${t?'Manage shift':'Start a shift'}</button>${pip?`<button type="button" class="workpad-secondary-btn" data-action="popout-workpad" title="Always-on-top timer and tasks on compatible desktop browsers">${ic('upload')} Pop out</button>`:''}</div>
 ${!pip?'<p class="workpad-note">Always-on-top window not supported here. This panel remains visible while navigating the app.</p>':'<p class="workpad-note">Pop out for an always-on-top window, even when the main browser is minimized.</p>'}
 </section>`;
}
function syncWorkpad(){
 const t=ui.timer,live=t?clockfmt(workedSeconds(t)):'00:00:00';
 document.querySelectorAll('[data-workpad-time]').forEach(el=>{if(el.textContent!==live)el.textContent=live});
 const mode=document.querySelector('[data-workpad-mode]');if(mode){const label=t?(t.status==='paused'?'Paused · '+projectName(t.projectId):t.status==='break'?`${BREAK_TYPES[t.breakType]?.name||'Break'} · paused`:'Working · '+projectName(t.projectId)):'No shift active';if(mode.textContent!==label)mode.textContent=label;}
 const countdown=document.querySelector('[data-workpad-break]');if(countdown&&t?.status==='break'){const remaining=breakDuration(t.breakType)-ongoingBreakSeconds(t);countdown.textContent=remaining<0?'Over by '+clockfmt(-remaining):clockfmt(remaining);countdown.classList.toggle('is-overdue',remaining<0)}
}

function syncFloatingPad(){
 if(!floatingPad||floatingPad.closed){floatingPad=null;return}
 try{
  const doc=floatingPad.document,active=doc.getElementById('float-time');if(!active)return;
  active.textContent=ui.timer?clockfmt(workedSeconds(ui.timer)):'00:00:00';
  const label=doc.getElementById('float-mode');if(label)label.textContent=ui.timer?(ui.timer.status==='paused'?'Paused · '+projectName(ui.timer.projectId):ui.timer.status==='break'?`${BREAK_TYPES[ui.timer.breakType]?.name||'Break'} · ${clockfmt(ongoingBreakSeconds(ui.timer))}`:'Working · '+projectName(ui.timer.projectId)):'No shift in progress';
  const list=doc.getElementById('float-tasks');if(list){list.replaceChildren();const tasks=floatingTaskList();tasks.forEach(t=>{const row=doc.createElement('div');row.className='float-task';const b=doc.createElement('b');b.textContent=t.title;const small=doc.createElement('small');small.textContent=t.status+' · '+projectName(t.projectId);row.append(b,small);list.append(row)});if(!tasks.length)list.textContent='All caught up.'}
 }catch(e){console.warn('Floating workpad refresh failed',e)}
}
async function openFloatingPad(){
 if(floatingPad&&!floatingPad.closed){floatingPad.focus();return}
 if(window.top!==window||!window.isSecureContext||!('documentPictureInPicture' in window)){ui.orbitChiefOpen=false;ui.workpadOpen=true;ui.workpadMinimized=false;render();toast('Separate always-on-top windows are unavailable in this preview. Your in-app floating workpad is open instead.');return}
 try{floatingPad=await window.documentPictureInPicture.requestWindow({width:360,height:465});
 const d=floatingPad.document;d.title='Nexus · Workpad';const style=d.createElement('style');style.textContent=`*{box-sizing:border-box}body{margin:0;padding:18px;background:#f5f7fd;color:#132447;font:13px Inter,system-ui,sans-serif}.badge{font-size:10px;font-weight:800;letter-spacing:.14em;color:#3069d5}h1{margin:6px 0 13px;font-size:18px;letter-spacing:-.035em}#float-time{font-size:42px;font-weight:800;letter-spacing:-.055em;color:#2563eb;font-variant-numeric:tabular-nums}#float-mode{margin:2px 0 20px;color:#546885}h2{font-size:13px}#float-tasks{display:grid;gap:9px}.float-task{padding:12px;background:#fff;border:1px solid #dce5f4;border-radius:13px}.float-task b,.float-task small{display:block;line-height:1.5}.float-task small{color:#657794;font-size:11px}button{border:0;border-radius:10px;background:#2563eb;color:#fff;padding:10px 14px;font:600 12px Inter,system-ui;cursor:pointer;margin-top:12px}`;
 d.head.append(style);const root=d.createElement('main');root.innerHTML='<span class="badge">NEXUS BY THE COLLECTIVES</span><h1>Floating workpad</h1><div id="float-time">00:00:00</div><p id="float-mode">Work session</p><h2>Next tasks</h2><div id="float-tasks"></div><button id="float-back">Open workspace</button>';d.body.append(root);d.getElementById('float-back').addEventListener('click',()=>{window.focus();routeTo('My Shift')});floatingPad.addEventListener('pagehide',()=>{floatingPad=null});syncFloatingPad();toast('Floating workpad opened. It closes with the original tab.');
 }catch(err){floatingPad=null;ui.orbitChiefOpen=false;ui.workpadOpen=true;ui.workpadMinimized=false;render();toast('Your in-app workpad remains available. Separate windows are restricted in this browser.');}
}
function checkBreakAlerts(){
 const t=ui.timer;if(!t||t.status!=='break'||!t.breakType||!t.breakStart)return;
 const key=t.breakType,used=ongoingBreakSeconds(t),planned=breakDuration(key);
 if(used<planned||t.notifiedBreak?.[key])return;
 t.notifiedBreak={...(t.notifiedBreak||{}),[key]:true};persistTimer();
 const label=BREAK_TYPES[key]?.name||'Break';toast(`${label} planned time is up. Return to work when ready.`);
 if('Notification' in window&&Notification.permission==='granted'){
  const title='Collective Connect · Break time is up';const opts={body:`${label} planned time ended. Return to the timer when ready.`,tag:'cc-break-'+key,icon:'assets/embedded-cc6f95d4671c.png'};
  if(navigator.serviceWorker?.getRegistration){navigator.serviceWorker.getRegistration().then(reg=>{if(reg?.showNotification)return reg.showNotification(title,opts);if(!/iphone|ipad|android/i.test(navigator.userAgent))try{new Notification(title,opts)}catch{}}).catch(()=>{});}else if(!/iphone|ipad|android/i.test(navigator.userAgent)){try{new Notification(title,opts)}catch{}}
 }
}
function mobileFocusPanel(){
 if(ui.route!=='Overview')return '';
 const role=ui.role;
 let eyebrow='TODAY AT A GLANCE',headline='',detail='',route='',button='Open workspace',icon='arrow';
 if(role==='management'){
  const pending=scoped('approvals').filter(a=>a.status==='Pending').length;
  headline=pending?`${pending} approval${pending===1?'':'s'} to review`:'Approvals are up to date';
  detail=pending?'Review pending work and unblock the next handoff.':'Check delivery and client operations across all three collectives.';
  route=pending?'Approval Center':'Dashboard Inspector';button=pending?'Review approvals':'Inspect dashboards';icon='check';
 }else if(role==='hr'){
  const pipeline=scoped('candidates').filter(c=>!['Hired','Rejected'].includes(c.stage)).length;
  headline=pipeline?`${pipeline} candidate${pipeline===1?'':'s'} in the pipeline`:'Recruitment queue is clear';
  detail='Check next steps, onboarding and partner coverage.';
  route='People & HR';button='Open recruitment';icon='users';
 }else if(role==='partner'){
  const tasks=scoped('tasks').filter(t=>t.status!=='Done').length;
  headline=ui.timer?'Your work session is active':`${tasks} task${tasks===1?'':'s'} on your list`;
  detail=ui.timer?'Keep your timer and next assignments in view.':'Start your shift or review assigned work for today.';
  route=ui.timer?'My Shift':'My Work';button=ui.timer?'View shift':'View my tasks';icon='clock';
 }else if(role==='client'){
  const projects=scoped('projects').length;
  headline=`${projects} active project${projects===1?'':'s'} in your workspace`;
  detail='Review progress, approvals and requests for your company.';
  route='Projects';button='View projects';icon='briefcase';
 }else return '';
 if(!can(route))return '';
 const shortAction=role==='management'?'Review':role==='hr'?'Recruit':role==='partner'?'Open':role==='client'?'Projects':'Open';
 return `<section class="ccm-focus" aria-label="Today's priority"><div class="ccm-focus-kicker">${ic(icon)} ${eyebrow}</div><div class="ccm-focus-body"><div class="ccm-focus-copy"><strong>${esc(headline)}</strong><p>${esc(detail)}</p></div><button type="button" class="btn primary ccm-focus-action" data-go="${esc(route)}" aria-label="${esc(button)}"><span class="nx-focus-long">${esc(button)}</span><span class="nx-focus-short">${esc(shortAction)}</span> ${ic('chevron')}</button></div></section>`;
}
function render(){const root=document.getElementById('app');if(!root)return;
 // Retain the user's position inside the independently scrolling navigation.
 // Every route and modal redraws the app root, so without this the menu jumps to its top.
 const previousNav=root.querySelector('.side-nav');
 const previousMain=root.querySelector('#cc-content');
 const scrollTop=previousMain?.dataset.route===ui.route?previousMain.scrollTop:0;
 if(previousNav&&(window.innerWidth>850||previousNav.closest('.sidebar')?.classList.contains('open')))ui.navScrollTop=previousNav.scrollTop;
 if((previewFile&&!cc12State.previewEntered)||(!previewFile&&(cc12State.mode==='password'||cc12State.mode==='mfa'||!ui.teamMode))){
  if(!previewFile&&!CONFIG.supabaseUrl)cc12State.mode='login';
  root.innerHTML=(!previewFile&&ui.session&&cc12State.mode==='login'&&!ui.teamMode)?`<div class="auth-page"><section class="auth-panel">${brandIcon()}<h1>Verifying your access</h1><p>${esc(ui.connectionError||'Your workspace access is being checked securely.')}</p><button class="btn" data-action="sign-out">Sign out</button></section></div>`:cc12AuthPage();
  return;
 }

 const title=ui.route,subtitles={'Overview':'Your teams, projects and priorities — all in one place.','Job Postings':'Prepare vacancies for review and preview the application form.','Connected Operations':'Manage client requests, deliverables, and linked tasks.','My Work':'Everything assigned to you, without the clutter.','My Shift':'Your schedule, focus time, breaks and accomplishments in one place.','Projects':'Delivery visibility across each collective.','Time & Attendance':'Accurate time capture and transparent approvals.','People & HR':'Recruitment, onboarding, and people operations.','Scheduling & Leave':'Plan shifts across time zones and review leave requests.','Talent Matching':'From staffing request to candidate deployment.','Clients':'Manage relationships, service quality, and renewals.','Client Success':'Client service issues, assigned talent and delivery progress.','Inbox':'Team communications in context.','Files & Approvals':'Review, approve, and track work safely.','Approval Center':'Decisions, request history and clear handoffs.','Reports':'Operational intelligence with usable context.','Billing':'Prepare reviewed billing drafts, without moving money.','Profitability':'Financial simulations in USD and PHP for permitted management roles.','Automations':'Connect repetitive steps and reduce manual follow-up.','Knowledge Hub':'Practical SOPs, training and required reading.','Collective Assistant':'Permission-aware, rules-based operational summaries.','Security & Settings':'Access, audit history, appearance and recovery.','Access & People':'Invite accounts and inspect fixed access roles.','Dashboard Inspector':'View permitted team and client workspaces without impersonation.','VA Oversight':'Review partner assignments, time records and leave without opening client dashboards.','People Records':'A single connected people record for onboarding, work, skills and development.','Employee Lifecycle':'Follow onboarding and offboarding with accountable checklists.','Performance & Goals':'Track goals, coaching and development conversations.','Learning & Development':'Assign courses and track capability development.','Payroll Preparation':'Prepare approved hours for review without transferring funds.','Executive Analytics':'Operational signals across people, clients, projects and collectives.','Integration Health':'A transparent inventory of what is connected, simulated, and pending.'};
 const shortcuts=mobileNav();
 const sections=adaptiveNavigation(title),unread=scoped('notifications').some(n=>!n.seen);
 document.documentElement?.classList?.toggle?.('cc-mobile-menu-open',!!ui.sidebar);
 root.innerHTML=`<a class="skip" href="#cc-content">Skip to main content</a><div class="app ${ui.dark?'dark':''} cc84-density-${ui.density} ${ui.focusMode?'cc84-focus':''}" data-workspace-theme="${ui.workspace==='Job Collective'?'job':ui.workspace==='Code Collective'?'code':ui.workspace==='Creative Collective'?'creative':ui.workspace==='Civic Collective'?'civic':'all'}">${ui.sidebar?`<button class="mobile-nav-scrim" type="button" data-action="sidebar-close" aria-label="Close navigation"></button>`:''}<aside id="cc-mobile-navigation" class="sidebar ${ui.sidebar?'open':''}" aria-label="Full workspace menu"><div class="brand"><img class="nexus-sidebar-lockup nexus-logo-on-dark" src="assets/nexus-fivecolor-lockup-dark.png" alt="Nexus by The Collectives"><img class="nexus-sidebar-lockup nexus-logo-on-light" src="assets/nexus-fivecolor-lockup-light.png" alt="" aria-hidden="true"><button class="circlebtn sidebar-close" data-action="sidebar-close" aria-label="Close navigation">${ic('close')}</button></div><nav class="side-nav" aria-label="Main navigation"><div class="nx-nav-filter"><label for="nx-nav-find">Find a page</label><input id="nx-nav-find" type="search" autocomplete="off" placeholder="Search pages…" aria-label="Find a workspace page"><span class="nx-nav-empty" hidden>No matching page</span></div>${sections}</nav><div class="side-bottom"><button class="side-user" data-go="Security & Settings"><span class="avatar">${esc(initials(nxProfileIdentity().name))}</span><span class="nx-profile-details"><b>${esc(nxProfileIdentity().name)}</b>${nxProfileIdentity().email?`<small class="nx-profile-email">${esc(nxProfileIdentity().email)}</small>`:''}<small class="nx-profile-position">${esc(nxProfileIdentity().position)}</small></span>${ic('chevron')}</button><button class="btn nx-mobile-signout" type="button" data-action="sign-out">${ic('logout')} ${previewFile?'Exit preview':'Sign out'}</button></div></aside>
 <main class="main" id="cc-content" data-route="${esc(title)}" tabindex="-1"><div class="topbar"><button class="circlebtn menu-toggle" data-action="sidebar-open" aria-label="Open navigation" aria-expanded="${ui.sidebar?'true':'false'}" aria-controls="cc-mobile-navigation">${ic('menu')}</button><span class="mobile-top-logo">${brandIcon()}</span><div class="crumb">${esc(ui.workspace)} <span style="margin:0 7px">/</span> <b>${esc(title)}</b></div><span class="mobile-current" title="${esc(title)}">${esc(title)}</span><div class="top-spacer"></div><button class="searchbtn" data-action="search">${ic('search')} Search all records <span class="keycap">⌘K</span></button><button class="circlebtn" data-action="search" title="Search" aria-label="Search">${ic('search')}</button><button class="circlebtn" data-action="toggle-theme" title="Toggle appearance" aria-label="Toggle appearance">${ic(ui.dark?'sun':'moon')}</button><button class="circlebtn cc84-density-toggle" data-action="cc84-cycle-density" aria-label="Interface density: ${esc(ui.density)}. Change density" title="Density: ${esc(ui.density)}">${ic('filter')}</button><button class="circlebtn cc84-focus-toggle" data-action="cc84-focus" aria-label="${ui.focusMode?'Exit focus mode':'Enter focus mode'}" aria-pressed="${ui.focusMode}" title="${ui.focusMode?'Exit focus':'Focus mode'}">${ic('target')}</button><button class="circlebtn notification-trigger" data-action="notifications" aria-label="Notifications">${ic('bell')}${scoped('notifications').filter(n=>!n.seen).length?`<span class="notification-dot" aria-label="Unread notifications"></span>`:''}</button>${ui.role!=='client'?`<button class="circlebtn nx-mobile-orbit" type="button" data-action="orbit-chief-toggle" title="Ask Orbit" aria-label="${ui.orbitChiefOpen?'Close Ask Orbit':'Ask Orbit'}" aria-pressed="${ui.orbitChiefOpen}">${ic('orbit')}</button>`:''}<button class="cc12-logout-top" data-action="sign-out" aria-label="Log out" title="Log out">${ic('logout')}</button></div>
 
 ${mobileWorkspace()}
 ${ui.connectionError?`<div class="alert-inline" role="alert">${esc(ui.connectionError)}</div>`:''}<div class="pwa-status-row" role="status" aria-live="polite"><span class="connection-pill ${pwa.online?'online':'offline'}"><i></i>${pwa.online?(ui.teamMode?'Online · Shared staging':'Local workspace · Not synced'):(ui.teamMode?'Offline · Shared editing unavailable':'Offline · Local workspace')}</span>${pwa.updateReady?`<button class="update-chip" data-action="apply-update">${ic('refresh')} Update ready</button>`:''}</div>
 ${title==='Overview'&&!ui.welcomeDismissed?`<section class="welcome-card" aria-label="Getting started"><div class="welcome-graphic" role="img" aria-label="Nexus four-color X"><img src="assets/nexus-fivecolor-mark.png" alt="" width="68" height="68"></div><div class="welcome-copy"><span class="eyebrow">YOUR CONNECTED WORKSPACE</span><h2>Work flows better together.</h2><p>Start with a task, log your hours, or explore the client and HR workflows. Explore how your work moves across teams.</p><div class="welcome-actions"><button class="btn primary" data-action="add-task">${ic('plus')} Create a task</button><button class="btn" data-go="Time & Attendance">${ic('clock')} Track time</button><button class="btn" data-action="install-app">${ic('download')} Install app</button></div></div><button class="circlebtn welcome-dismiss" data-action="dismiss-welcome" aria-label="Dismiss getting started">${ic('close')}</button></section>`:''}
 <div class="hero"><div><div class="eyebrow">${title==='Overview'?'YOUR COMMAND CENTER':CIVIC_PAGES.includes(title)?'CIVIC COLLECTIVES / OPERATIONS':'THE COLLECTIVES / WORKSPACE'}</div><h1>${title==='Overview'?'<span class="nx-greeting-desktop">Good morning. Make things happen.</span><span class="nx-greeting-mobile">Good morning.</span>':esc(title)}</h1><p>${esc(CIVIC_SUBTITLES[title]||subtitles[title]||'Work together, better.')}</p></div><div class="actions"><button type="button" class="btn small cc84-pin-page" data-action="cc84-pin" data-id="${esc(title)}" aria-pressed="${ui.pinnedPages.includes(title)}" title="${ui.pinnedPages.includes(title)?'Unpin page':'Pin page'}">${ic(ui.pinnedPages.includes(title)?'check':'plus')} ${ui.pinnedPages.includes(title)?'Pinned':'Pin page'}</button>${title==='Time & Attendance'&&can('My Shift')?`<button class="btn nx-mobile-workpad" type="button" data-action="${ui.workpadOpen&&!ui.workpadMinimized?'close-workpad':'show-workpad'}">${ic('clock')} ${ui.workpadOpen&&!ui.workpadMinimized?'Close workpad':'Workpad'}</button>`:''}${title==='Overview'?`<button class="btn" data-go="Reports" aria-label="Insights" title="Insights">${ic('chart')} Insights</button><button class="btn primary" data-action="quick-create" aria-label="Quick create">${ic('plus')} <span class="nx-quick-desktop">Quick create</span><span class="nx-quick-mobile">New</span></button>`:title==='My Work'?`<button class="btn primary" data-action="add-task">${ic('plus')} Add task</button>`:''}</div></div>
 ${mobileFocusPanel()}
 <div class="workspace-tabs" aria-label="Collective workspaces">${availableWorkspaces().map(w=>`<button class="workspace-option ${w==='Job Collective'?'is-job':w==='Code Collective'?'is-code':w==='Creative Collective'?'is-creative':w==='Civic Collective'?'is-civic':'is-all'} ${ui.workspace===w?'active':''}" data-workspace="${esc(w)}" aria-pressed="${ui.workspace===w}">${esc(w)}</button>`).join('')}</div>${page()}</main>${adaptiveDrawer()}
 ${workpadHtml()} ${orbitChief()}
 <nav class="mobile-bottom nx-center-dock" aria-label="Mobile navigation" style="--nx-shortcuts:${shortcuts.length}">${shortcuts.map(([n,i,label])=>{
  const isHome=n==='Overview';
  const active=(title===n||(n==='Overview'&&title==='Civic Overview'))||(n==='_more'&&(ui.sidebar||(title!=='Civic Overview'&&!shortcuts.slice(0,-1).some(([v])=>v===title))));
  return `<button type="button" ${n==='_more'?'data-action="sidebar-open"':`data-go="${esc(n)}"`} class="nx-dock-tab ${isHome?'nx-home-tab':''} ${active?'active':''}" aria-label="${label}${n==='Inbox'&&unread?' (unread notifications)':''}" ${active?'aria-current="page"':''}>${isHome?`<span class="nx-home-emblem" aria-hidden="true">${brandIcon('nx-home-logo')}</span><span class="nx-home-label">Home</span>`:`${ic(i)}${n==='Inbox'&&unread?'<span class="notification-dot" aria-hidden="true"></span>':''}${n==='My Shift'&&ui.timer?`<span class="nx-mobile-shift-time" data-workpad-time>${clockfmt(workedSeconds(ui.timer))}</span>`:`<span>${esc(label)}</span>`}`}</button>`;
 }).join('')}</nav>${modalHtml()}${searchHtml()}<div class="toast ${ui.toast?'':'hidden'}" id="cc-toast" role="status">${esc(ui.toast)}</div></div>`;
 if(title==='Job Postings'&&!ui.teamMode)cc14RestoreJobDraft();
 const currentMain=root.querySelector('#cc-content');
 if(scrollTop)currentMain.scrollTop=scrollTop;
 const restoredNav=root.querySelector('.side-nav');
 if(restoredNav)restoredNav.scrollTop=ui.navScrollTop||0;
 if(ui.search){const input=document.getElementById('global-search');input?.focus();input?.setSelectionRange(input.value.length,input.value.length)}
}
function setupPage(){return `<div class="auth-page"><section class="auth-panel">${brandIcon()}<h1>Nexus by The Collectives</h1><p>Private workspace for The Collectives.</p><div class="noticebar">This hosted app requires a dedicated Supabase project and invite-only account provisioning. No local sample data will be treated as employee or client records.</div><p>Configure the publishable project URL/key in <code>collective-config.js</code>, apply the staging SQL to a dedicated Connect project, and invite the first Management account. See <b>README-DEPLOY.md</b> in the source package.</p></section></div>`}
function authPage(){return cc12AuthPage()}

function modalSubmit(form){if(ui.teamMode&&!navigator.onLine)return toast('Reconnect before saving shared records.');const kind=form.dataset.formKind,data=Object.fromEntries(new FormData(form));let prev=ui.modalData||{};let rec={...prev,...data,id:prev.id||uid()};
 if(kind==='project'){rec.progress=Math.min(100,Math.max(0,Number(data.progress)||0));rec.client=clientName(rec.clientId)}
 if(kind==='task'){const project=state.projects.find(p=>p.id===rec.projectId);rec.workspace=project?.workspace||ui.workspace;rec.clientId=project?.clientId||null;}
 if(kind==='candidate')rec.workspace='Job Collective';
 if(kind==='time'){rec.hours=Number(data.hours);if(!(rec.hours>0&&rec.hours<=24))return toast('Hours must be greater than zero and no more than 24.');rec.status=prev.status||'Draft';rec.workspace=state.projects.find(p=>p.id===rec.projectId)?.workspace||'Job Collective'}
 if(kind==='client')rec.monthly=Number(data.monthly)||0;
 if(kind==='invoice'){rec.amount=Number(data.amount)||0;rec.status=prev.status||'Draft';rec.date=today()}
 if(kind==='file'){rec.date=today();rec.status='Reference only';rec.type='Metadata only'}
 if(kind==='message'){rec.sender=ui.teamMode?ui.session?.user?.email||'Member':'You';rec.date=today();if(ui.teamMode&&ui.role==='client')rec.clientId=ui.member?.client_id||null;}
 if(kind==='automation'){rec.active=true}
 const collection={task:'tasks',project:'projects',time:'times',candidate:'candidates',person:'people',client:'clients',message:'messages',file:'files',invoice:'invoices',automation:'automations'}[kind];
 if(!collection)return;
 if(ui.teamMode&&!ui.orgId){toast('Choose an authorized organization first.');return}
 if(ui.role==='client'&&!['message'].includes(kind)){toast('Not authorized.');return}
 persistRecord(collection,rec);if(kind==='task'){if(rec.status==='Done'&&prev.status!=='Done'&&rec.title.startsWith('Client revision: ')){const proj=state.projects.find(p=>p.id===rec.projectId);if(proj&&!state.approvals.some(a=>a.type==='Deliverable'&&a.ref===proj.id&&a.status==='Pending')){const a={id:uid(),title:`Revised deliverable · ${proj.name}`,type:'Deliverable',ref:proj.id,status:'Pending',requester:proj.owner,date:today(),workspace:proj.workspace};persistRecord('approvals',a);auditHandoff(`Revised deliverable ready for review: ${proj.name}`,'Files & Approvals',{audience:'client',clientId:proj.clientId,workspace:proj.workspace,sourceId:a.id,ackRequired:true});}}syncProjectProgress(rec.projectId);if(prev.projectId&&prev.projectId!==rec.projectId)syncProjectProgress(prev.projectId)}if(ui.role!=='client'){eventLog(`${prev.id?'Updated':'Created'} ${kind}: ${rec.title||rec.name||'entry'}`,rec.workspace);if(kind==='task')notifyWorkflow(`${prev.id?'Task updated':'Task assigned'}: ${rec.title}`,'My Work',{audience:'staff',member:rec.assignee||'You',workspace:rec.workspace,sourceId:rec.id});}ui.modal=null;ui.modalData=null;render();toast(ui.teamMode?'Saving to the authorized workspace…':`${titles[kind]} saved.`)
}
function csvDownload(name,headers,rows){let escapeCsv=x=>'"'+String(x??'').replace(/"/g,'""')+'"';let s=[headers,...rows].map(r=>r.map(escapeCsv).join(',')).join('\r\n');const blob=new Blob(['\uFEFF'+s],{type:'text/csv;charset=utf-8'});downloadFile(name,blob)}
function downloadFile(name,blob){const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),3000)}
function act(action,id='',btnNode=null){
  if(action==='cc14-add-question')return cc14AddQuestion();
 if(action==='cc14-remove-question'){cc14CaptureJobDraft();cc14.questions=cc14.questions.filter(q=>q.id!==id);render();cc14RestoreJobDraft();return;}
 if(action==='cc14-open-apply')return showModal('cc14-apply',{id});
 if(action==='cc14-open-location'){cc91Messenger.draft=document.getElementById('cc91-compose-text')?.value||cc91Messenger.draft;return showModal('cc14-location');}
 if(action==='cc14-show-mentions'){const el=document.getElementById('cc91-compose-text');if(!el)return;const at=el.selectionStart||el.value.length;el.setRangeText('@',at,at,'end');cc91Messenger.draft=el.value;cc14UpdateMentionMenu(el);el.focus();return;}
 if(action==='cc14-remove-location'){cc91Messenger.location=null;render();return;}
 if(action==='cc14-attach-photo'){document.getElementById('cc14-image-input')?.click();return;}
 if(action==='cc14-attach-file'){document.getElementById('cc14-file-input')?.click();return;}
 if(action==='cc14-insert-mention')return cc14SelectMention(id);
 if(action==='cc14-remove-attachment'){cc91Messenger.attachment=null;render();return;}
 if(action==='cc13-select'){cc13.selected=id;render();return}
  if(action==='cc13-refresh'){void cc13Refresh().then(render);return}
  if(action==='cc13-approve'||action==='cc13-reject'){void cc13Review(id,action==='cc13-approve'?'approve':'reject');return}

 if(action==='cc12-goto-password'){
  if(!ui.teamMode)return toast('Password changes require a verified staging account.');
  document.getElementById('cc11-password')?.scrollIntoView({behavior:'smooth',block:'center'});
  document.querySelector('#cc11-password input[name=password]')?.focus();return;
 }
 if(action==='cc12-admin-reset'){
  void cc12RequestAdminReset(id);return;
 }
 if(action==='cc12-preview-role'){if(!previewFile)return;cc12State.previewRole=['management','hr','client','partner'].includes(id)?id:'management';render();return}
 if(action==='cc12-enter-preview'){if(!previewFile)return;cc12State.previewEntered=true;ui.role=cc12State.previewRole;ui.workspace='All Collectives';ui.route='Overview';ui.member=null;ui.teamMode=false;render();return}
 if(action==='cc12-recover'){cc12State.mode='recover';cc12State.feedback='';cc12State.email=document.getElementById('cc12-email')?.value?.trim()||cc12State.email;render();return}
 if(action==='cc12-back-login'){cc12State.mode='login';cc12State.feedback='';render();return}
 if(action==='cc12-toggle-password'){const input=document.getElementById('cc12-password');if(!input)return;input.type=input.type==='password'?'text':'password';const button=document.querySelector('[data-action="cc12-toggle-password"]');if(button){button.textContent=input.type==='text'?'Hide':'Show';button.setAttribute('aria-label',input.type==='text'?'Hide password':'Show password');button.setAttribute('aria-pressed',String(input.type==='text'))}return}
if(ui.teamMode&&action==='submit-time'&&state.times.find(row=>row.id===id)?.timeSource==='server_timer'){void nxSubmitServerTime(id);return;}if(ui.teamMode&&['start-timer','pause-work','resume-work','start-break','end-break','stop-timer'].includes(action)){void nxServerTimerAction(action,id);return;}if(action.startsWith('cc11-mfa-')||action==='cc11-change-password'||action==='cc11-reset-password'){void cc11AuthAction(action);return;}if(action==='cc11-refresh'){if(ui.teamMode){void cc11RefreshStagingData().then(render);toast('Refreshing connections…')}else toast('Preview only. No website credentials are configured.');return;}if(action.startsWith('orbit-'))return orbitAct(action,id);if(action==='inspect-role'){selectedInspector=id;render();return;}if(action==='inspect-va'){selectedVA=id;render();return;}if(action==='inspect-client'){selectedClient=id;render();return;}if(action.startsWith('ops-'))return opsAct(action,id,btnNode);if(action.startsWith('v8-'))return v8Action(action,id,btnNode);if(ui.teamMode&&!navigator.onLine&&['stop-timer','submit-time','approve','reject','next-candidate','ready-invoice','toggle-rule'].includes(action))return toast('Offline: reconnect before changing shared records.');const find=(kind)=>state[kind].find(x=>x.id===id);
 switch(action){
  case 'cc91-new-conversation':return showModal('conversation');
  case 'cc91-select-thread':cc91Messenger.thread=id;cc91Messenger.read.add(id);cc91SavePrefs();cc91Messenger.draft='';cc91Messenger.attachment=null;cc91Messenger.location=null;render();requestAnimationFrame(()=>{const el=document.getElementById('cc91-chat-scroll');if(el)el.scrollTop=el.scrollHeight});return;
  case 'cc91-simulate-reply':{if(ui.teamMode)return toast('Live messaging requires verified backend delivery.');const t=cc91Threads().find(t=>t.id===cc91Messenger.thread);if(!t)return;const m={id:uid(),threadId:t.id,threadType:t.type,groupName:t.name,participants:t.participants,body:'Thanks for the update. I’ve received this and will follow up on the next steps.',sender:t.type==='group'?'Team member':t.name,workspace:t.workspace,clientId:t.messages[0]?.clientId||null,createdAt:new Date().toISOString(),date:today(),unread:true};persistRecord('messages',m);cc91Messenger.read.delete(t.id);cc91SavePrefs();render();return toast('Sample incoming reply added locally.');}
  case 'cc91-back':cc91Messenger.thread=null;document.querySelector('.cc91-wrap')?.classList.remove('has-thread');return;
  case 'cc91-filter':cc91Messenger.view=['all','unread','groups'].includes(id)?id:'all';render();return;
  case 'cc91-pin':if(cc91Messenger.pinned.has(id))cc91Messenger.pinned.delete(id);else cc91Messenger.pinned.add(id);cc91SavePrefs();render();return;
  case 'cc91-remove-image':cc91Messenger.attachment=null;render();return;
  case 'cc84-density':{if(!ADAPTIVE_MODES.includes(id))return;ui.density=id;saveAdaptivePrefs();render();return;}
  case 'cc84-cycle-density':{ui.density=ADAPTIVE_MODES[(ADAPTIVE_MODES.indexOf(ui.density)+1)%ADAPTIVE_MODES.length];saveAdaptivePrefs();render();return toast('Layout: '+ui.density);}
  case 'cc84-focus':{ui.focusMode=!ui.focusMode;saveAdaptivePrefs();render();return;}
  case 'cc84-pin':{if(!can(id))return;ui.pinnedPages=ui.pinnedPages.includes(id)?ui.pinnedPages.filter(n=>n!==id):[...ui.pinnedPages.slice(-4),id];saveAdaptivePrefs();render();return;}
  case 'cc84-task-group':{ui.taskGroup=['All','Today','Upcoming','Blocked','Completed'].includes(id)?id:'All';render();return;}
  case 'cc84-inbox-tab':{ui.inboxTab=id==='all'?'all':'action';render();return;}
  case 'cc84-task-detail':{if(!scoped('tasks').some(t=>t.id===id)||ui.role==='client')return toast('Task unavailable.');ui.detailTaskId=id;ui.projectDetailId=null;render();document.querySelector('.cc84-drawer .circlebtn')?.focus({preventScroll:true});return;}
  case 'cc84-close-detail':{
   const taskId=ui.detailTaskId;
   ui.detailTaskId=null;ui.projectDetailId=null;render();
   if(taskId)document.querySelector(`button.nx-task-title[data-id="${CSS.escape(taskId)}"]`)?.focus({preventScroll:true});
   return;
  }
  case 'cc84-save-view':{if(id==='projects')adaptiveViews.projects={projectView:ui.projectView,projectQuery:ui.projectQuery,projectStatus:ui.projectStatus,projectSort:ui.projectSort,projectPeriod:ui.projectPeriod};if(id==='tasks')adaptiveViews.tasks={taskGroup:ui.taskGroup,taskPriority:ui.taskPriority,taskStatus:ui.taskStatus,taskQuery:ui.taskQuery};saveAdaptivePrefs();render();return toast('View saved on this device.');}
  case 'cc84-restore-view':{const obj=adaptiveViews[id];if(!obj)return toast('No saved view found.');if(id==='projects'){for(const k of ['projectView','projectQuery','projectStatus','projectSort','projectPeriod'])if(k in obj)ui[k]=obj[k]}if(id==='tasks'){for(const k of ['taskGroup','taskPriority','taskStatus','taskQuery'])if(k in obj)ui[k]=obj[k]}render();return toast('Saved view restored.');}
  case 'sidebar-open':{ui.sidebar=true;render();const activeNav=document.querySelector('.sidebar .nav-btn.active')||document.querySelector('.sidebar .nav-btn');activeNav?.focus({preventScroll:true});return;}case 'sidebar-close':{
 const origin=document.querySelector(window.matchMedia('(max-width: 600px)').matches?'.mobile-bottom [data-action="sidebar-open"]':'.menu-toggle');
 const closeNow=()=>{ui.sidebar=false;render();document.querySelector(window.matchMedia('(max-width: 600px)').matches?'.mobile-bottom [data-action="sidebar-open"]':'.menu-toggle')?.focus({preventScroll:true});};
 const panel=document.querySelector('#cc-mobile-navigation.sidebar.open');
 if(panel&&window.innerWidth<=850&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches){
   panel.classList.add('nx-more-leaving');
   document.querySelector('.mobile-nav-scrim')?.classList.add('nx-more-leaving');
   let closed=false;
   const complete=()=>{if(closed)return;closed=true;closeNow();};
   const onCloseAnimationEnd=(event)=>{if(event.target!==panel||event.animationName!=='nx-more-exit-to-left')return;panel.removeEventListener('animationend',onCloseAnimationEnd);complete();};
   panel.addEventListener('animationend',onCloseAnimationEnd);
   window.setTimeout(()=>{panel.removeEventListener('animationend',onCloseAnimationEnd);complete();},300);
   return;
 }
 return closeNow();
 }
  case 'search':ui.search=true;ui.filter='';return render();case 'close-search':ui.search=false;return render();
  case 'close-backdrop':if(btnNode?.classList.contains('modal-backdrop')){ui.modal=null;return render()}if(btnNode?.classList.contains('search-overlay')){ui.search=false;return render()}return;
  case 'close-modal':ui.modal=null;return render();case 'notifications':return routeTo('Inbox');case 'open-handoff':{const n=state.notifications.find(x=>x.id===id);if(!n)return;if(!n.seen)persistRecord('notifications',{...n,seen:true});return routeTo(n.route&&can(n.route)?n.route:'Inbox');}
  case 'toggle-theme':ui.dark=!ui.dark;save();return render();
  case 'dismiss-welcome':ui.welcomeDismissed=true;try{localStorage.setItem('cc:pwa:welcome-dismissed','yes')}catch{}return render();
  case 'install-app':if(pwa.installed)return toast('Collective Connect is already installed.');if(pwa.installPrompt){const prompt=pwa.installPrompt;pwa.installPrompt=null;prompt.prompt();prompt.userChoice.then(res=>{if(res.outcome==='accepted')toast('Install requested. Check your app launcher.');else toast('You can install whenever you are ready.');}).catch(()=>{ui.modal='install-help';render()});return}ui.modal='install-help';return render();
  case 'apply-update':if(navigator.serviceWorker?.controller){navigator.serviceWorker.getRegistration().then(reg=>{if(reg?.waiting)reg.waiting.postMessage({type:'SKIP_WAITING'});else location.reload()});}else location.reload();return;
  case 'ccu-project-view':{ui.projectView=['list','board','timeline'].includes(id)?id:'list';ui.projectDetailId=null;render();return;}
   case 'ccu-project-open':{if(!scoped('projects').some(p=>p.id===id))return toast('Project unavailable.');ui.projectDetailId=id;ui.detailTaskId=null;render();document.querySelector('.cc84-drawer .circlebtn')?.focus({preventScroll:true});return;}
   case 'ccu-project-close':ui.projectDetailId=null;render();return;
   case 'ccu-client-projects':return routeTo('Projects');case 'ccu-client-approvals':return routeTo('Files & Approvals');case 'ccu-client-support':return routeTo('Client Success');case 'ccu-hr-people':return routeTo('People & HR');case 'ccu-hr-vas':return routeTo('VA Oversight');case 'ccu-partner-tasks':return routeTo('My Work');case 'ccu-partner-shift':return routeTo('My Shift');case 'ccu-inbox':return routeTo('Inbox');
   case 'quick-create':return showModal('task');
  case 'add-task':return showModal('task');case 'add-project':return showModal('project');case 'add-time':return showModal('time');case 'add-candidate':return showModal('candidate');case 'add-person':return showModal('person');case 'add-client':return showModal('client');case 'add-message':return showModal('conversation');case 'add-file':return showModal('file');case 'add-invoice':return showModal('invoice');case 'add-automation':return showModal('automation');
  case 'edit-task':return showModal('task',find('tasks'));case 'edit-project':return showModal('project',find('projects'));case 'edit-client':return showModal('client',find('clients'));
  case 'detail-project':return toast('This project is available in your portfolio.');
  case 'show-workpad':ui.orbitChiefOpen=false;ui.workpadOpen=true;ui.workpadMinimized=false;return render();
  case 'minimize-workpad':ui.workpadMinimized=true;return render();
  case 'restore-workpad':ui.orbitChiefOpen=false;ui.workpadOpen=true;ui.workpadMinimized=false;return render();
  case 'close-workpad':ui.workpadOpen=false;ui.workpadMinimized=false;return render();
  case 'popout-workpad':return void openFloatingPad();
  case 'enable-break-alerts':{if(!('Notification' in window)||!window.isSecureContext)return toast('System notifications require HTTPS and a compatible browser.');Notification.requestPermission().then(permission=>{toast(permission==='granted'?'Break alerts enabled while the PWA remains active.':'Notifications not enabled. On-screen reminders remain available.');render()});return;}case 'floating-workpad':ui.orbitChiefOpen=false;ui.workpadOpen=true;ui.workpadMinimized=false;render();toast('Your timer and tasks are now pinned inside Collective Connect. Use Pop out for an always-on-top window when supported.');return;
  case 'start-timer':{if(ui.teamMode)return toast('Shared time tracking needs verified server-owned shift records before staging writes are enabled.');if(ui.timer)return toast('Finish your current shift first.');let projectId=document.getElementById('timer-project')?.value;if(!projectId)return toast('Create or choose a project.');ui.timer={start:Date.now(),projectId,status:'working',breakStart:null,breakType:null,breaks:[],notifiedBreak:{}};ui.workpadOpen=window.matchMedia('(min-width: 851px)').matches;ui.workpadMinimized=false;persistTimer();render();return toast('Work timer started. Your breaks will pause work hours.')}
  case 'start-break':{const type=id;if(!ui.timer)return toast('Start the work timer before taking a break.');if(ui.timer.status==='break')return toast('Finish your current break first.');if(!BREAK_TYPES[type])return;if(breakTaken(ui.timer,type))return toast('You have already taken this break in the current shift.');ui.timer.status='break';ui.timer.breakStart=Date.now();ui.timer.breakType=type;ui.timer.notifiedBreak={...(ui.timer.notifiedBreak||{}),[type]:false};persistTimer();render();return toast(BREAK_TYPES[type].name+' started. Work hours are paused.')}
  case 'end-break':{if(!ui.timer||ui.timer.status!=='break')return;endActiveBreak(ui.timer);persistTimer();render();return toast('Welcome back. Work tracking has resumed.')}

  case 'stop-timer':{if(!ui.timer)return;if(ui.timer.status==='break')endActiveBreak(ui.timer);const t=ui.timer;const workSeconds=workedSeconds(t),restSeconds=completedBreakSeconds(t);if(workSeconds<1)return toast('No tracked work yet. Finish or restart after working.');ui.timer=null;persistTimer();let p=state.projects.find(x=>x.id===t.projectId);const details=t.breaks.map(b=>(BREAK_TYPES[b.type]?.name||'Break')+': '+Math.round(b.seconds/60)+' min').join(' · ');persistRecord('times',{id:uid(),member:'You',projectId:t.projectId,date:today(),hours:Number((workSeconds/3600).toFixed(4)),workSeconds,breakSeconds:restSeconds,breaks:t.breaks,note:details?'Timed shift · '+details:'Timed shift',status:'Draft',workspace:p?.workspace||'Job Collective'});eventLog('Work session saved with separate breaks',p?.workspace);notifyWorkflow('Your shift was saved as a draft timesheet','Time & Attendance',{audience:'staff',member:'You',workspace:p?.workspace,sourceId:t.projectId});render();return toast('Work hours saved to a draft; '+Math.round(restSeconds/60)+' break minutes excluded.')}

  case 'submit-time':{let t=find('times');if(!t||!['Draft','Rejected'].includes(t.status))return;let nt={...t,status:'Submitted'};persistRecord('times',nt);persistRecord('approvals',{id:uid(),title:'Timesheet · '+t.member,type:'Timesheet',ref:t.id,status:'Pending',workspace:t.workspace,requester:t.member,date:today()});fireRule('Timesheet submitted',t.workspace);eventLog('Timesheet submitted for review',t.workspace);notifyWorkflow(`${t.member} submitted a timesheet for review`,'Approval Center',{audience:'hr',workspace:t.workspace,sourceId:t.id});render();return toast('Timesheet submitted for review.')}
  case 'approve':case 'reject':{if(!['management','hr'].includes(ui.role))return toast('Approval permission required.');let a=find('approvals');if(!a||a.status!=='Pending')return;let status=action==='approve'?'Approved':'Rejected';persistRecord('approvals',{...a,status,date:today()});if(a.type==='Timesheet'){let t=state.times.find(x=>x.id===a.ref);if(t){persistRecord('times',{...t,status});notifyWorkflow(`Your timesheet was ${status.toLowerCase()}`,'Time & Attendance',{audience:'staff',member:t.member,workspace:t.workspace,sourceId:t.id})}}else if(a.type==='Deliverable'){const p=state.projects.find(p=>p.id===a.ref);if(p){persistRecord('projects',{...p,status:status==='Approved'?'On track':'At risk'});if(status==='Rejected')persistRecord('tasks',{id:uid(),projectId:p.id,title:`Revise deliverable: ${a.title}`,assignee:p.owner,priority:'High',status:'To do',due:today(),workspace:p.workspace});notifyWorkflow(`Deliverable ${status.toLowerCase()}: ${a.title}`,'Projects',{audience:'management',workspace:p.workspace,sourceId:p.id,ackRequired:status==='Rejected'});if(p.clientId)notifyWorkflow(`Deliverable ${status.toLowerCase()}: ${a.title}`,'Projects',{audience:'client',clientId:p.clientId,workspace:p.workspace,sourceId:p.id})}}eventLog(`${status} ${a.type.toLowerCase()}: ${a.title}`,a.workspace);render();return toast(`${a.type} ${status.toLowerCase()}.`)}
  case 'nx-candidate-stage': ui.candidateStage=id;render();document.querySelector('.nx-stage-filters [aria-pressed="true"]')?.focus({preventScroll:true});return;
  case 'next-candidate':{let c=scoped('candidates').find(candidate=>candidate.id===id);if(!c||c.stage==='Hired')return;let next=nextCandidateStage(c.stage);persistRecord('candidates',{...c,stage:next});if(next==='Hired'&&c.stage!=='Hired')provisionOnboarding(c);eventLog(`Candidate ${c.name} moved to ${next}`,c.workspace);notifyWorkflow(`${c.name} moved to ${next}`,'People & HR',{audience:'hr',workspace:c.workspace,sourceId:c.id});render();return}
  case 'request-revision':{if(ui.role!=='client')return toast('Only the client can request a revision.');const a=find('approvals');if(!a||a.type!=='Deliverable'||a.status!=='Pending')return;const p=state.projects.find(x=>x.id===a.ref);if(!p||p.clientId!=='c1')return toast('Unauthorized deliverable.');persistRecord('approvals',{...a,status:'Revision requested'});persistRecord('projects',{...p,status:'At risk'});persistRecord('tasks',{id:uid(),title:`Client revision: ${a.title}`,projectId:p.id,assignee:p.owner,priority:'High',status:'To do',due:today(),workspace:p.workspace});auditHandoff(`Client requested revisions: ${a.title}`,'Files & Approvals',{audience:'management',workspace:p.workspace,sourceId:a.id,ackRequired:true});render();return toast('Revision requested. Your project team has been notified.');}
  case 'generate-billing':{if(ui.role!=='management')return toast('Management only.');const result=buildBillingDraft(id);if(result.error)return toast(result.error);persistRecord('invoices',result.invoice);eventLog(`Prepared billing draft from ${result.times.length} approved timesheets`,result.invoice.workspace);auditHandoff(`Billing draft needs review: ${clientName(id)}`,'Billing',{audience:'management',workspace:result.invoice.workspace,sourceId:result.invoice.id,ackRequired:true});render();return toast('Draft created from approved, previously unbilled hours. Nothing was sent.');}
  case 'acknowledge-handoff':{const n=find('notifications');if(!n||!n.ackRequired||n.acknowledgedAt)return;persistRecord('notifications',{...n,seen:true,acknowledgedAt:new Date().toISOString()});eventLog('Acknowledged update: '+n.title,n.workspace);render();return toast('Acknowledgement recorded in this preview.');}
  case 'ready-invoice':{if(!['management'].includes(ui.role))return toast('Finance permission required.');let v=find('invoices');if(v){if(v.source==='approved-times'&&!v.timesheetIds?.length)return toast('Missing approved hours.');persistRecord('invoices',{...v,status:'Ready',reviewedAt:new Date().toISOString()});eventLog('Billing draft reviewed',v.workspace);render();return toast('Marked ready. No invoice was sent.')}}
  case 'toggle-rule':{let r=find('automations');if(r){persistRecord('automations',{...r,active:!r.active});render()}return}
  case 'export-backup':{if(ui.teamMode)return toast('Export permissions are managed by your organization.');downloadFile('collective-connect-local-backup.json',new Blob([JSON.stringify({version:1,exported:new Date().toISOString(),data:state},null,2)],{type:'application/json'}));return toast('Local records exported.')}
  case 'reset-demo':{if(!confirm('Restore starter records? This replaces your current local records.'))return;state=seed();ui.role=previewPinnedRole||'management';ui.workspace=previewPinnedRole==='client'?'Job Collective':'All Collectives';save();render();return toast('Starter records restored.')}
  case 'export-report':{const projects=scoped('projects');csvDownload('collective-connect-project-report.csv',['Project','Collective','Client','Status','Progress','Due'],projects.map(p=>[p.name,p.workspace,p.client,p.status,p.progress,p.due]));return toast('Current project report exported.')}
  case 'sign-out':{if(previewFile){cc12State.previewEntered=false;cc12State.mode='login';ui.timer=null;persistTimer();ui.route='Overview';render();return;}void nxSessionBoundary.signOut();return}
  case 'open-search-result':{ui.search=false;let route={projects:'Projects',tasks:'My Work',clients:'Clients',people:'People & HR',candidates:'People & HR',messages:'Inbox',files:'Files & Approvals',invoices:'Billing'}[btnNode?.dataset.kind]||'Overview';return routeTo(route)}
 }
}
document.addEventListener('submit',e=>{
   if(e.target.id==='cc13-request-form'){e.preventDefault();e.stopImmediatePropagation();void cc13SubmitRequest(e.target)}
   if(e.target.id==='cc13-invite-form'){e.preventDefault();e.stopImmediatePropagation();void cc13Invite(e.target)}
 },true);
 document.addEventListener('click',e=>{
 const view=e.target.closest('[data-nx-view-target]');if(view)return nxSelectView(view);
 const b=e.target.closest('[data-go],[data-action],[data-workspace]');if(!b)return;if(b.dataset.action==='close-backdrop' && b!==e.target)return;
 if(b.dataset.go){e.preventDefault();return b.dataset.go==='_task'?showModal('task'):routeTo(b.dataset.go)}
 if(b.dataset.workspace)return switchWorkspace(b.dataset.workspace);
 if(b.dataset.action){e.preventDefault();return act(b.dataset.action,b.dataset.id,b)}
});
document.addEventListener('change',e=>{
 if(e.target.name==='messageId'&&e.target.form?.dataset.cc10==='message-task'){
  const message=scoped('messages').find(m=>m.id===e.target.value);
  const preview=e.target.form.querySelector('[data-nx-message-preview]');
  preview.textContent=message?(message.sender||'Message')+' · '+(message.body||message.message||message.title||'Conversation'):'';
  preview.hidden=!message;
 }
 if(e.target.id==='nx-workspace-picker'){switchWorkspace(e.target.value);document.getElementById('nx-workspace-picker')?.focus({preventScroll:true});return;}
 if(e.target.dataset.cc14Question!==undefined){const q=cc14.questions.find(x=>x.id===e.target.dataset.cc14Question);if(q){q[e.target.dataset.cc14Field]=e.target.dataset.cc14Field==='required'?e.target.checked:e.target.value;if(e.target.dataset.cc14Field==='type'){cc14CaptureJobDraft();render();cc14RestoreJobDraft()}}return;}
 if(e.target.name==='coverMode'&&e.target.closest('#cc14-application-form')){const value=e.target.value;document.getElementById('cc14-cover-text').hidden=value!=='text';document.getElementById('cc14-cover-file').hidden=value!=='file';return;}
 if(e.target.id==='cc14-image-input'||e.target.id==='cc14-file-input'){void cc14PickChatFile(e.target);return;}
 if(e.target.id==='cc91-chat-kind'){
  const group=e.target.value==='group';const f=e.target.closest('form');f?.querySelector('.cc91-group-fields')?.classList.toggle('hidden',!group);f?.querySelector('.cc91-direct-select')?.classList.toggle('hidden',group);return;
 }
 if(e.target.id==='cc91-attach'){
  const file=e.target.files?.[0];if(!file)return;
  if(ui.teamMode)return toast('Live attachments need secured private storage.');
  if(!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>500000){e.target.value='';return toast('Choose a PNG, JPG or WebP image under 500 KB.');}
  const reader=new FileReader();reader.onload=()=>{const dataUrl=String(reader.result||'');if(!/^data:image\/(?:png|jpeg|webp);base64,/.test(dataUrl))return toast('Image could not be read.');cc91Messenger.attachment={name:file.name.slice(0,90),type:file.type,dataUrl};cc91Messenger.draft=document.getElementById('cc91-compose-text')?.value||'';render();};reader.onerror=()=>toast('Could not attach this image.');reader.readAsDataURL(file);return;
 }
 if(e.target.dataset.ccuProjectStatus!==undefined){const id=e.target.dataset.ccuProjectStatus;const original=scoped('projects').find(p=>p.id===id);if(ui.role!=='management'||!original){toast('Project status change not permitted.');render();return;}if(ui.teamMode&&!navigator.onLine){toast('Offline. Reconnect to change a shared project.');render();return;}const next=e.target.value;if(!['On track','In review','At risk','Completed'].includes(next)){render();return;}if(next!==original.status){persistRecord('projects',{...original,status:next});eventLog(`Project status changed: ${original.name} → ${next}`,original.workspace);notifyWorkflow(`Project status updated: ${original.name}`,'Projects',{audience:'management',workspace:original.workspace,sourceId:original.id});toast('Project status updated in Connect.');}render();return;}
 const selects={'ccuProjectFilter':'projectStatus','ccuProjectSort':'projectSort','ccuProjectPeriod':'projectPeriod','ccuTaskPriority':'taskPriority','ccuTaskStatus':'taskStatus'};
 for(const [datasetKey,field] of Object.entries(selects)){if(e.target.dataset[datasetKey]!==undefined){ui[field]=e.target.value;render();return;}}
 if(e.target.dataset.v8Check!==undefined){v8LifecycleToggle(e.target);return;}if(e.target.id==='lunch-length'){lunchMinutes=Number(e.target.value);if(![30,45,60].includes(lunchMinutes))lunchMinutes=60;try{localStorage.setItem(LUNCH_KEY,String(lunchMinutes))}catch{}render();toast('Lunch target updated to '+lunchMinutes+' minutes.');return}if(e.target.dataset.reportPeriod!==undefined){ui.period=e.target.value;render()}if(e.target.dataset.checkTask){if(ui.teamMode&&!navigator.onLine){toast('Reconnect before changing shared tasks.');render();return}let t=state.tasks.find(x=>x.id===e.target.dataset.checkTask);if(!t)return;if(ui.role==='client')return;let next=e.target.checked?'Done':'To do';persistRecord('tasks',{...t,status:next});if(next==='Done'){fireRule('Task completed',t.workspace);notifyWorkflow(`Completed task: ${t.title}`,'My Work',{workspace:t.workspace,audience:'management',sourceId:t.id});}syncProjectProgress(t.projectId);if(next==='Done'&&t.title.startsWith('Client revision: ')){const proj=state.projects.find(p=>p.id===t.projectId);if(proj&&!state.approvals.some(a=>a.type==='Deliverable'&&a.ref===proj.id&&a.status==='Pending')){const approval={id:uid(),title:`Revised deliverable · ${proj.name}`,type:'Deliverable',ref:proj.id,status:'Pending',requester:proj.owner,date:today(),workspace:proj.workspace,version:state.approvals.filter(a=>a.type==='Deliverable'&&a.ref===proj.id).length+1};persistRecord('approvals',approval);auditHandoff(`Revised deliverable ready for review: ${proj.name}`,'Files & Approvals',{audience:'client',clientId:proj.clientId,workspace:proj.workspace,sourceId:approval.id,ackRequired:true});}}eventLog(`Task marked ${next.toLowerCase()}: ${t.title}`,t.workspace);render()}});
document.addEventListener('submit',e=>{
  if(e.target.dataset.inquiryEditor){e.preventDefault();void cc11SaveInquiry(e.target);return;}
  if(e.target.dataset.inquiryConvert){e.preventDefault();void cc11ConvertInquiry(e.target);return;}
  if(e.target.dataset.cc11Form){e.preventDefault();void cc11StaffForm(e.target);return;}if(e.target.dataset.cc10){e.preventDefault();cc10Form(e.target);return;}
 if(e.target.id==='cc14-application-form'){e.preventDefault();cc14SubmitApplication(e.target);return;}
 if(e.target.id==='cc14-location-form'){e.preventDefault();cc14SubmitLocation(e.target);return;}
 if(e.target.id==='cc91-new-thread-form'){e.preventDefault();cc91CreateConversation(e.target);return;}
 if(e.target.id==='cc91-send-form'){e.preventDefault();cc91Send(e.target);return;}
 if(e.target.dataset.v8Form){e.preventDefault();v8FormSubmit(e.target);return;}
 if(['invite-user','create-client'].includes(e.target.id)){
  e.preventDefault();const frm=e.target;
  if(!ui.teamMode||ui.role!=='management'||!supabase){toast('Account provisioning requires an authenticated Management session.');return}
  const data=Object.fromEntries(new FormData(frm));const action=frm.id==='invite-user'?'invite':'create_client';
  if(action==='invite'&&data.role==='client'&&!isUUID(data.client_id)){toast('Select an authorized client company.');return}
  if(action==='invite'&&data.role!=='client')data.client_id=null;
  if(action==='invite'&&data.role==='management')data.collective='all';
  supabase.functions.invoke('cc5-provision',{body:{action,...data}}).then(async({data:result,error})=>{
   if(error||result?.error){toast('Provisioning failed: '+(result?.error||error?.message||'Unknown error'));return}
   frm.reset();await refreshCloud();toast(action==='invite'?'Invitation sent.':'Client company registered.');
  });return;
 }
if(e.target.dataset.opsForm){e.preventDefault();opsSubmit(e.target);return}if(e.target.id==='record-form'){e.preventDefault();modalSubmit(e.target)}if(e.target.id==='auth-form'){e.preventDefault();void cc12SubmitLogin(e.target);return}if(e.target.id==='cc12-recover-form'){e.preventDefault();void cc12SubmitRecovery(e.target);return}if(e.target.id==='cc12-password-form'){e.preventDefault();void cc12SubmitNewPassword(e.target);return}if(e.target.id==='cc12-mfa-form'){e.preventDefault();void cc12SubmitMfa(e.target);return}});
// v8.5: persist navigation collapse state while preventing the active page from vanishing.
document.addEventListener('toggle',e=>{
 const group=e.target.closest?.('.cc85-nav-group');
 if(!group||e.target!==group)return;
 const name=group.dataset.navGroup;if(!name)return;
 navGroupPrefs[name]=group.open;
 try{localStorage.setItem(NAV_GROUP_STORAGE,JSON.stringify(navGroupPrefs));}catch{}
},true);
document.addEventListener('keydown',e=>{if(e.key==='Tab'&&ui.modal){
 const dialog=document.querySelector('.modal, [role="dialog"]');
 if(dialog){const nodes=[...dialog.querySelectorAll('button:not([disabled]),a[href],input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])')].filter(n=>n.getClientRects().length);
 if(nodes.length){const first=nodes[0],last=nodes[nodes.length-1];if(e.shiftKey&&(document.activeElement===first||!dialog.contains(document.activeElement))){e.preventDefault();last.focus()}else if(!e.shiftKey&&(document.activeElement===last||!dialog.contains(document.activeElement))){e.preventDefault();first.focus()}}}
 }
 if(e.key==='Tab'&&(ui.projectDetailId||ui.detailTaskId)&&!ui.modal){const drawer=document.querySelector('.cc84-drawer');if(drawer){const nodes=[...drawer.querySelectorAll('button:not([disabled]),a[href],input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])')].filter(n=>n.getClientRects().length);if(nodes.length){const first=nodes[0],last=nodes[nodes.length-1];if(e.shiftKey&&(document.activeElement===first||!drawer.contains(document.activeElement))){e.preventDefault();last.focus()}else if(!e.shiftKey&&(document.activeElement===last||!drawer.contains(document.activeElement))){e.preventDefault();first.focus()}}}}if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();ui.search=!ui.search;ui.filter='';render()}if(e.key==='Escape'&&(ui.modal||ui.search||ui.sidebar||ui.projectDetailId||ui.detailTaskId)){const wasSidebar=ui.sidebar;ui.modal=null;ui.search=false;ui.sidebar=false;ui.projectDetailId=null;ui.detailTaskId=null;render();if(wasSidebar)document.querySelector?.('.menu-toggle')?.focus?.()}});
let ccuSearchTimer=null;
document.addEventListener('input',e=>{
 if(e.target.name&&e.target.closest('.nx-vacancy-form'))cc14CaptureJobDraft();
 if(e.target.dataset.cc14Question!==undefined){const q=cc14.questions.find(x=>x.id===e.target.dataset.cc14Question);if(q)q[e.target.dataset.cc14Field]=e.target.value;return;}
 if(e.target.id==='cc91-compose-text'){cc91Messenger.draft=e.target.value;cc14UpdateMentionMenu(e.target);return;}
 if(e.target.id==='cc91-message-search'){
  cc91Messenger.filter=e.target.value;const at=e.target.selectionStart;clearTimeout(window.cc91SearchDelay);
  window.cc91SearchDelay=setTimeout(()=>{render();const input=document.getElementById('cc91-message-search');if(input){input.focus({preventScroll:true});try{input.setSelectionRange(at,at)}catch{}}},170);return;
 }
 const field=e.target.dataset.ccuProjectSearch!==undefined?'projectQuery':e.target.dataset.ccuTaskSearch!==undefined?'taskQuery':null;
 if(field){ui[field]=e.target.value;const pos=e.target.selectionStart;const selector=field==='projectQuery'?'[data-ccu-project-search]':'[data-ccu-task-search]';clearTimeout(ccuSearchTimer);ccuSearchTimer=setTimeout(()=>{render();const input=document.querySelector(selector);if(input){input.focus({preventScroll:true});try{input.setSelectionRange(pos,pos)}catch{}}},220);return;}
const costForm=e.target.closest?.('form[data-ops-form="cost"]');if(costForm)updateCostPreview(costForm);const guideForm=e.target.closest?.('form[data-ops-form="article"]');if(guideForm&&e.target.name==='body'){const counter=guideForm.querySelector('[data-guide-count]');if(counter)counter.textContent=e.target.value.length.toLocaleString('en-US')+' / 5,000 characters';}if(e.target.id==='global-search'){ui.filter=e.target.value;let val=ui.filter;const pos=e.target.selectionStart;const panel=e.target.closest('.search-panel');let hits=panel?.querySelectorAll('.search-result');let kinds=['projects','tasks','clients','people','candidates','messages','files','invoices','articles','staffing','tickets'];let results=kinds.flatMap(k=>scoped(k).map(o=>({k,o,label:o.title||o.name||'Record'}))).filter(r=>(r.label+' '+(r.o.client||'')+' '+(r.o.body||'')).toLowerCase().includes(val.toLowerCase())).slice(0,18);const old=panel.querySelector('.results');if(old)old.outerHTML=`<div class="results">${results.map(r=>`<button class="search-result" data-action="open-search-result" data-kind="${esc(r.k)}"><span>${esc(r.label)}</span><small>${esc(r.k)}</small></button>`).join('')||empty('No matches.')}</div>`;else {let hr=panel.querySelector('hr');if(hr){let children=[...panel.children];for(let child of children.slice(children.indexOf(hr)+1))child.remove();hr.insertAdjacentHTML('afterend',`<div class="results">${results.map(r=>`<button class="search-result" data-action="open-search-result" data-kind="${esc(r.k)}"><span>${esc(r.label)}</span><small>${esc(r.k)}</small></button>`).join('')}</div>`)}}e.target?.focus();e.target?.setSelectionRange(pos,pos)}});
window.addEventListener('hashchange',()=>{const r=decodeURIComponent(location.hash.slice(1)||'Overview');if(can(r)&&r!==ui.route){ui.route=r;render()}});
setInterval(()=>{refreshWorldClocks();syncWorkpad();syncFloatingPad();checkBreakAlerts();if(!ui.timer)return;const el=document.getElementById('timer-live');if(el)el.textContent=clockfmt(workedSeconds(ui.timer));const br=document.getElementById('break-remaining');if(br&&ui.timer.status==='break'){const remaining=breakDuration(ui.timer.breakType)-ongoingBreakSeconds(ui.timer);br.textContent=(remaining<0?'Over by ':'')+clockfmt(Math.abs(remaining));br.classList.toggle('overdue',remaining<0);}const nudge=document.getElementById('break-nudge');if(nudge){nudge.textContent=breakNudge(ui.timer);nudge.classList.toggle('is-visible',!!nudge.textContent)}},1000);
async function refreshCloud(){
 if(!supabase||!ui.session)return;
 const ticket=nxSessionBoundary.ticket(),userId=ui.session.user.id;
 const sameSession=()=>nxSessionBoundary.current(ticket)&&ui.session?.user.id===userId;
 state=Object.fromEntries(Object.keys(seed()).map(k=>[k,[]]));directory=[];
 const [rec,profiles,clients]=await Promise.all([
  supabase.from('cc5_records').select('*').order('created_at',{ascending:false}).limit(2000),
  supabase.from('cc5_profiles').select('user_id,display_name,role,collective,client_id,active,created_at').limit(400),
  supabase.from('cc5_clients').select('id,name,collective,status,created_at').limit(400)
 ]);
 if(!sameSession())return;
 if(rec.error){ui.connectionError=rec.error.message;toast('Records could not be loaded: '+rec.error.message);render();return}
 if(profiles.error)toast('Account directory unavailable: '+profiles.error.message);
 directory=profiles.data||[]; await cc12LoadSecurityEvents();
 if(!sameSession())return;
 const fresh=Object.fromEntries(Object.keys(seed()).map(k=>[k,[]]));
for(const row of rec.data||[]){if(fresh[row.kind]&&row.payload&&typeof row.payload==='object')
  fresh[row.kind].push({...row.payload,id:row.id,status:row.status,clientId:row.client_id,subjectUserId:row.subject_user_id,createdBy:row.created_by,revision:row.revision,workspace:row.workspace});}
 fresh.clients=(clients.data||[]).map(x=>({...x,workspace:workspaceForCollective[x.collective],health:x.status==='active'?'Healthy':'Inactive'}));
 state=fresh;cc10Init();await cc11RefreshStagingData();if(!sameSession())return;await nxLoadServerTimer();if(!sameSession())return;ui.connectionError='';render();
}
async function cloudInit(){if(!(CONFIG.supabaseUrl&&CONFIG.supabasePublishableKey)){render();return}
 try{const pkg=await import('https://esm.sh/@supabase/supabase-js@2.49.4');supabase=pkg.createClient(CONFIG.supabaseUrl,CONFIG.supabasePublishableKey,{auth:{autoRefreshToken:true,persistSession:true,detectSessionInUrl:true}});
  supabase.auth.onAuthStateChange((event,session)=>{
    if(event==='PASSWORD_RECOVERY'||event==='SIGNED_IN'&&(!nxSessionBoundary.isBlocked()||nxLoginRequested)){nxSessionBoundary.signedIn();nxLoginRequested=false;}
    if(!session){nxSessionBoundary.clear();return;}
    if(nxSessionBoundary.isBlocked())return;
    if(ui.session?.user.id!==session?.user.id){nxClearPrivateState();}
    ui.session=session;
    if(event==='PASSWORD_RECOVERY'){
     cc12State.recoveryPending=true;
     cc12State.mode='checkingRecovery';
     cc12State.feedback='';
     ui.teamMode=false;
     render();
     setTimeout(cc12PrepareRecovery,0);
     return;
    }
    if(!cc12State.recoveryPending)setTimeout(loadMembership,0);
   });
  const ticket=nxSessionBoundary.ticket();const {data:{session}}=await supabase.auth.getSession();if(!nxSessionBoundary.current(ticket))return;ui.session=session;if(session)await loadMembership();else render();
 }catch(e){ui.connectionError='Connection setup failed: '+(e?.message||'unknown error');document.getElementById('app').innerHTML=`<div class="auth-page"><div class="auth-panel"><h1>Configuration problem</h1><p>${esc(ui.connectionError)}</p><p>For safety, this app does not silently fall back to demo mode when cloud configuration is supplied.</p></div></div>`}
}
function nexusEntryWorkspace(profile, memberships, entry) {
 const fallback=profile.collective==='hq'?'All Collectives':(workspaceForCollective[profile.collective]||'Job Collective');
 if(!['job','code','creative','civic'].includes(entry))return fallback;
 if(profile.collective===entry)return workspaceForCollective[entry];
 if(profile.role!=='management')return fallback;
 const inDivision=memberships.some(membership=>membership.slug===entry);
 const inHQ=['hq','all'].includes(profile.collective)&&memberships.some(membership=>membership.slug==='hq');
 return inDivision||inHQ?workspaceForCollective[entry]:fallback;
}
async function nexusActiveMemberships(userId) {
 const {data:members,error:membershipError}=await supabase.from('cc_org_memberships')
   .select('unit_id,role,status,starts_at,ends_at').eq('user_id',userId).eq('status','active');
 if(membershipError)return {members:[],error:membershipError};
 const now=Date.now();
 const active=(members||[]).filter(member=>member.unit_id&&
   (!member.starts_at||new Date(member.starts_at).getTime()<=now)&&
   (!member.ends_at||new Date(member.ends_at).getTime()>now));
 if(!active.length)return {members:[],error:null};
 const unitIds=[...new Set(active.map(member=>member.unit_id))];
 const {data:units,error:unitsError}=await supabase.from('cc_org_units')
   .select('id,slug,name').eq('active',true).in('id',unitIds);
 if(unitsError)return {members:[],error:unitsError};
 const byId=new Map((units||[]).map(unit=>[unit.id,unit]));
 return {members:active.flatMap(member=>{
  const unit=byId.get(member.unit_id);
  return unit?.slug?[{...member,slug:unit.slug,name:unit.name}]:[];
 }),error:null};
}
function nexusAccessNotice(title,message) {
 ui.connectionError=message;ui.teamMode=false;ui.member=null;ui.orgId=null;ui.orgMemberships=[];
 document.getElementById('app').innerHTML=`<div class="auth-page"><div class="auth-panel">${brandIcon()}<h1>${esc(title)}</h1><p>${esc(message)}</p><button class="btn" data-action="sign-out">Sign out</button></div></div>`;
}
async function loadMembership(){
 if(!supabase||!ui.session||cc12State.recoveryPending)return;
 const userId=ui.session.user.id,ticket=nxSessionBoundary.ticket();
 const sameUser=()=>nxSessionBoundary.current(ticket)&&ui.session?.user.id===userId&&!cc12State.recoveryPending;
 try{
  const [level,factors]=await Promise.all([supabase.auth.mfa.getAuthenticatorAssuranceLevel(),supabase.auth.mfa.listFactors()]);
  if(!sameUser())return;
  if(level.error||factors.error)throw new Error('Unable to verify this session.');
  const current=level.data?.currentLevel||'aal1';const verified=(factors.data?.totp||[]).filter(f=>f.status==='verified');
  if(verified.length&&current!=='aal2'){ui.teamMode=false;cc12State.mfaFactorId=verified[0].id;cc12State.mode='mfa';render();return;}
  if(level.data?.nextLevel==='aal2'&&current!=='aal2')throw new Error('No supported authenticator found.');
  if(cc12State.mode==='mfa')cc12State.mode='login';
 }catch{
  if(!sameUser())return;
  return nexusAccessNotice('Identity verification unavailable','Nexus could not verify this session. Sign out and try again.');
 }
 const {data,error}=await supabase.from('cc5_profiles').select('user_id,display_name,role,collective,client_id,active').eq('user_id',userId).eq('active',true).maybeSingle();
 if(!sameUser())return;
 if(error)return nexusAccessNotice('Account access could not be checked','Refresh this page to try again.');
 if(!data||!access[data.role])return nexusAccessNotice('Access not granted','Your account is signed in but has not been granted access. Contact Management.');
 let memberships=[];
 if(data.role!=='client'){
  const result=await nexusActiveMemberships(userId);
  if(!sameUser())return;
  if(result.error)return nexusAccessNotice('Organization access could not be checked','Refresh this page to try again.');
  if(!result.members.length)return nexusAccessNotice('Organization access not granted','Your account has no active organizational membership. Contact authorized HR.');
  memberships=result.members;
 }
 ui.orgMemberships=memberships;
 ui.timer=null;persistTimer();ui.member=data;ui.orgId='the-collectives';ui.role=data.role;ui.teamMode=true;
 void cc13Refresh();
 void cc11RefreshMfaStatus();
 ui.workspace=nexusEntryWorkspace(data,memberships,new URLSearchParams(location.search).get('from'));
 ui.route=decodeURIComponent(location.hash.slice(1)||'Overview');if(!can(ui.route))ui.route='Overview';
 await refreshCloud();
}
// Offline caching is only for the public application shell; authenticated responses are never cached.
if(!nxPrivateStaging&&document.querySelector('link[rel=manifest]') && 'serviceWorker' in navigator && (location.protocol==='https:' || ['localhost','127.0.0.1'].includes(location.hostname))){
 navigator.serviceWorker.register('./sw.js').then(reg=>{if(reg.waiting){pwa.updateReady=true;render()}
  reg.addEventListener('updatefound',()=>{const worker=reg.installing;worker?.addEventListener('statechange',()=>{if(worker.state==='installed' && navigator.serviceWorker.controller){pwa.updateReady=true;render()}})});
 }).catch(err=>console.warn('PWA shell unavailable:',err?.message));
 let refreshing=false;navigator.serviceWorker.addEventListener('controllerchange',()=>{if(!refreshing){refreshing=true;location.reload()}});
}
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();pwa.installPrompt=e;});
window.addEventListener('appinstalled',()=>{pwa.installed=true;pwa.installPrompt=null;render()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden){checkBreakAlerts();syncFloatingPad()}});window.addEventListener('focus',()=>{checkBreakAlerts();syncFloatingPad()});
window.addEventListener('storage',e=>{
 if(ui.teamMode||!previewFile||e.key!==KEY||!e.newValue)return;
 try{const next=JSON.parse(e.newValue);if(next?.version===1&&next?.data){for(const k of Object.keys(state)){if(Array.isArray(next.data[k]))state[k]=next.data[k].slice(0,1000);}render();}}catch(err){console.warn('Local preview update could not be synchronized:',err?.message)}
});
setInterval(()=>{if(!document.hidden)checkOverdueHandoffs()},60*1000);
window.addEventListener('online',()=>{pwa.online=true;render()});
window.addEventListener('offline',()=>{pwa.online=false;render()});

/* Collective Connect v11 · Unified website integrations (staging-first).
   Preview users see illustrative configuration. No client secrets are ever present here. */
const cc11Sites=[
 {id:'central',name:'The Collectives',collective:'All Collectives',note:'General inquiries for Collectives HQ',icon:'folder',features:['General inquiries']},
 {id:'job',name:'Job Collectives',collective:'Job Collective',note:'Vacancies, job applications and staffing requests',icon:'users',features:['Careers feed','Applicant intake','Staffing leads']},
 {id:'code',name:'Code Collectives',collective:'Code Collective',note:'Product inquiries, demos and support requests',icon:'folder',features:['Product leads','Demo requests','Support intake']},
 {id:'creative',name:'Creative Collectives',collective:'Creative Collective',note:'Brand inquiries, project briefs and quotation requests',icon:'target',features:['Creative briefs','Quote requests','Client onboarding']},
 {id:'civic',name:'Civic Collectives',collective:'Civic Collective',note:'Public service, community programs and civic partnerships',parentIntake:true,website:'https://ourcollectives.github.io/home/civic.html',features:['Civic projects','Community programs','Public-sector partnerships']}
];
ui.cc11Sites=[];ui.cc11SiteStatusError=false;ui.cc11Jobs=[];ui.cc11RequestCount=0;ui.cc11Error='';
let cc11InquiryInbox={userId:null,rows:[],error:false};
const cc11InquiryUi={testOnly:nxPrivateStaging,filter:'open',page:0,opened:null,drafts:new Map(),pending:new Set(),request:0};
const cc11InquiryPageSize=30;
const cc11InquiryStatuses=['New','Contacted','Qualified','Closed'];
const cc11InquiryTeams=['All Collectives','Job Collective','Code Collective','Creative Collective'];
const cc11InquiryTeamName=workspace=>workspace==='All Collectives'?'Collectives HQ':workspace+'s';
function cc11ResetInquiryInbox(){
 ui.cc11Sites=[];
 ui.cc11SiteStatusError=false;
 cc11InquiryUi.request++;
 cc11InquiryInbox={userId:null,rows:[],error:false};
 Object.assign(cc11InquiryUi,{filter:'open',page:0,opened:null});
 cc11InquiryUi.drafts.clear();
 cc11InquiryUi.pending.clear();
 nxReplyRows.clear();nxReplyDrafts.clear();nxReplyBusy.clear();
}
const cc11Title=id=>id==='hq'?'Collectives HQ':(cc11Sites.find(s=>s.id===id)?.name||'Website');
const cc11Collective=id=>({job:'Job Collective',code:'Code Collective',creative:'Creative Collective'})[id]||'Job Collective';
function cc11Integrations(){
 if(ui.role!=='management')return empty('Management access required.');
 const rows=cc11Sites.map(x=>{
  const cfg=ui.teamMode?ui.cc11Sites.find(r=>r.collective===(x.parentIntake?'central':x.id)):undefined;
  const enabled=cfg?.enabled===true;
  const status=cfg?(enabled?(x.parentIntake?'Shared parent intake':'Configured'):'Disabled'):'Status unavailable';
  const intake=cfg?(enabled&&cfg.allow_intake?(x.parentIntake?'Via The Collectives':'Enabled'):'Not enabled'):'—';
  const jobs=cfg?(x.id==='job'&&enabled&&cfg.publish_jobs?'Enabled':'Not enabled'):'—';
  const modes=x.features.map(f=>`<span class="cc11-feature">${ic('check')}${esc(f)}</span>`).join('');
  const logos={central:'parent.svg',job:'job.png',code:'code.png',creative:'creative.png',civic:'civic.webp'};
  const website=x.website||cfg?.website_url;
  return `<section class="card cc11-site nx-brand-connection" data-brand="${esc(x.id)}"><div class="cc11-site-top"><span class="cc11-site-icon"><img src="assets/collectives/${logos[x.id]}" alt="${esc(x.name)} official logo" width="48" height="48"></span><div class="nx-connection-heading"><h2>${esc(x.name)}</h2><p class="card-sub">${esc(x.note)}</p></div><span class="cc11-connection ${enabled?'is-connected':''}">${status}</span></div><div class="cc11-site-body">${modes}</div><dl class="nx-connection-facts"><div><dt>Website</dt><dd>${website?`<a href="${esc(website)}" target="_blank" rel="noopener noreferrer">${esc(website.replace(/^https:\/\//,''))}</a>`:'—'}</dd></div><div><dt>Intake endpoint</dt><dd>${intake}</dd></div><div><dt>Published jobs</dt><dd>${x.parentIntake?'Not applicable':jobs}</dd></div></dl>${x.parentIntake?'<p class="nx-connection-note">Civic inquiries currently use the parent form and arrive in Collectives HQ. No separate Civic intake endpoint is configured.</p>':cfg&&!cfg.scoped_access?'<p class="nx-connection-note">Inbox access follows workspace permissions.</p>':''}</section>`;
 }).join('');
 const active=ui.cc11Sites.filter(s=>s.enabled).length;
 const label=ui.teamMode?'Authenticated staging session':'Preview, no external connections';
 return `<div class="cc11-wrap"><div class="cc11-head"><div><span class="eyebrow">MANAGEMENT · WEBSITE INTEGRATIONS</span><h2>Website connections</h2><p>Publish approved vacancies and route external inquiries to authorized workflows. Connect stays the private system of record.</p></div><span class="cc11-stage">${ui.teamMode?'STAGING DATA':'PREVIEW ONLY'}</span></div>
 <div class="metrics">${metric('Website pages',cc11Sites.length,'Parent and four Collectives','folder')}${metric('Configured connections',ui.teamMode&&!ui.cc11SiteStatusError?active:'—','Direct intake configurations','check')}${metric('Public job openings',ui.teamMode?ui.cc11Jobs.filter(x=>x.status==='published').length:state.jobPosts.filter(x=>x.status==='Publish-ready').length,'Approved listings only','briefcase')}${metric('Website inquiries',ui.teamMode&&!cc11InquiryInbox.error?ui.cc11RequestCount:'—','Inquiries in the selected queue','message')}</div>
 <div class="cc11-sitegrid">${rows}</div>${cc11WebsiteInquiries()}<div class="grid2 cc11-bottom"><section class="card"><div class="card-head"><div><h2>Integration map</h2><p class="card-sub">Information flows through protected endpoints, not shared admin accounts.</p></div></div><div class="cc11-flow">${[['Public websites','Approved vacancies and scoped forms'],['Edge functions','Origin + Turnstile verification and validation'],['Supabase RLS','Four verified roles, separated client data'],['Collective Connect','Recruitment, delivery, approvals, messaging'],['Collective Orbit','Approved assistance only']].map(([a,b],i)=>`<div class="cc11-step"><span>${i+1}</span><div><b>${esc(a)}</b><small>${esc(b)}</small></div></div>`).join('')}</div></section>
 <section class="card"><div class="card-head"><div><h2>Launch prerequisites</h2><p class="card-sub">None of these are automatically complete just because an HTML preview works.</p></div></div><div class="cc11-checklist">${[['Dedicated staging project','Requires migration, auth and test accounts'],['Verified site origins','Use each real website domain in Edge secrets'],['Publishing approvals','Management MFA and published-status check'],['Private intake','Turnstile and restricted applicant records'],['Four-role access tests','Separate Management, HR, Client and VA accounts'],['Backups and restore','Recovery must be verified before production']].map(([a,b])=>`<div class="cc11-check"><span>${ic('shield')}</span><div><b>${esc(a)}</b><small>${esc(b)}</small></div></div>`).join('')}</div><button type="button" class="btn primary" data-action="cc11-refresh">${ic('refresh')} Refresh connection status</button></section></div>
 <div class="cc11-footnote">${ic('alert')} ${esc(label)}. ${ui.cc11Error?esc(ui.cc11Error):'Inquiry intake status is shown separately for each website.'}</div></div>`;
}
function cc11LiveJobs(){
 const jobs=ui.cc11Jobs||[];
 const collective=ui.role==='hr'?ui.member?.collective:'job';
 const choices=ui.role==='management'?`<option value="hq">Collectives HQ</option><option value="job">Job Collectives</option><option value="code">Code Collectives</option><option value="creative">Creative Collectives</option>`:`<option value="${esc(collective)}">${esc(cc11Title(collective))}</option>`;
 const rows=jobs.map(j=>`<div class="cc10-item cc10-jobrow"><div><b>${esc(j.title)}</b><small>${esc(cc11Title(j.collective))} · ${esc(j.currency)} ${Number(j.salary_min).toLocaleString()}–${Number(j.salary_max).toLocaleString()} / ${esc(j.pay_interval)} · ${esc(j.location)}</small></div>${cc10Status(j.status)}<div class="cc10-buttons"><button class="btn small" data-action="cc14-open-apply" data-id="${esc(j.id)}">Preview application</button>${j.status==='draft'?`<button class="btn small" data-cc10-action="review-job" data-id="${esc(j.id)}">Submit for review</button>`:''}${j.status==='in_review'&&ui.role==='management'?`<button class="btn small" data-cc10-action="approve-job" data-id="${esc(j.id)}">Approve with MFA</button>`:''}${j.status==='approved'&&ui.role==='management'?`<button class="btn small" data-cc10-action="publish-job" data-id="${esc(j.id)}">Publish to website</button>`:''}</div></div>`).join('')||empty('No verified jobs yet. Create a draft.');
 return `<div class="cc10-heading"><span class="eyebrow">RECRUITMENT · STAGING DATABASE</span><h2>Job Postings</h2><p>HR drafts jobs, Management approves with MFA, and websites read only published vacancies. All changes are subject to database policies.</p></div><div class="cc14-balanced">${cc10Panel('Create vacancy','Production-shaped shared record. Requires live staging connection.',`<form data-cc10="job" class="cc10-form"><div class="cc10-formgrid">${cc10Field('Job title','title','text','e.g. Executive Virtual Assistant','required maxlength="160"')}${cc10Select('Collective','collective',choices)}${cc10Field('Location / work mode','location','text','Remote · Philippines','required')}${cc10Select('Employment type','employment',`<option value="full-time">Full-time</option><option value="part-time">Part-time</option><option value="contract">Contract</option><option value="project-based">Project-based</option>`)}${cc10Field('Minimum salary','salaryMin','number','30000','min="0" required')}${cc10Field('Maximum salary','salaryMax','number','45000','min="0" required')}${cc10Select('Currency','currency','<option>PHP</option><option>USD</option>')}${cc10Select('Pay interval','interval','<option value="monthly">Monthly</option><option value="hourly">Hourly</option><option value="annual">Annual</option>')}${cc10Field('Secure application URL','applyUrl','url','https://your-website.example/apply','required')}${cc10Field('Closing date','closes','date','','')}</div><label class="cc10-field"><span>Job description</span><textarea name="description" required minlength="20" maxlength="12000" placeholder="Position outcomes, responsibilities, team, schedule"></textarea></label><label class="cc10-field"><span>Qualifications</span><textarea name="requirements" placeholder="Experience, tools, skills, language"></textarea></label><label class="cc10-field"><span>Benefits</span><textarea name="benefits" placeholder="Only benefits you actually provide"></textarea></label><div class="cc10-formfoot">${cc10Button('Save shared draft')}</div></form>`)}${cc10Panel('Screening question builder','Shown to applicants before submission.',cc14QuestionUI())}${cc10Panel('Approval and publishing','Jobs remain private until Management approves and publishes.',`<div class="cc10-items">${rows}</div><div class="cc14-applicant-stat"><span>Applications received (scoped to this HR account)</span><strong>${(ui.cc14StageApplications||[]).length}</strong></div><div class="cc14-pipeline">${(ui.cc14StageApplications||[]).slice(0,12).map(a=>`<div class="cc14-pipeline-item"><div><strong>${esc(a.full_name)}</strong><small>${esc(a.email)} · ${esc(a.job_id)} · ${esc(a.status)} · File scan: ${esc(a.file_scan_status)}</small></div><span class="badge">${esc(a.file_scan_status==='clean'?'Scanned':'Quarantined')}</span></div>`).join('')||'<div class="cc14-empty">Applications received on the public websites will appear here after verified staging connection.</div>'}</div><div class="cc10-feedactions"><button type="button" class="btn" data-action="cc14-open-apply" data-id="demo-apply-1">Preview applicant form</button></div><p class="cc10-notice">Management approval and publication require an MFA-verified session. This is enforced in the database, not by hiding buttons.</p>`)}</div>`;
}
function cc11AssigneeOptions(workspace,selected){
 const managers=(cc11InquiryInbox.managers||[]).filter(person=>person.workspace===workspace);
 const unavailable=selected&&!managers.some(person=>person.user_id===selected);
 return '<option value="">Unassigned</option>'+
  (unavailable?'<option value="" disabled selected>Previous assignee unavailable</option>':'')+
  managers.map(person=>`<option value="${esc(person.user_id)}"${selected===person.user_id?' selected':''}>${esc(person.display_name)}</option>`).join('');
}
function cc11InquiryConversion(lead){
 if(lead.status==='Converted')return lead.project_id?`<p>Client and project linked. <button type="button" class="btn small" data-go="Projects">View projects</button></p>`:'';
 if(lead.status!=='Qualified'||!nxInquiryWritable(lead))return '';
 const workspace=lead.routed_workspace||lead.workspace;
 const userId=ui.session?.user.id;
 const canConvert=cc11InquiryInbox.managers?.some(person=>person.user_id===userId&&person.workspace===workspace);
 if(!canConvert)return `<p class="card-sub">${workspace==='All Collectives'?'Choose a receiving division before conversion.':'A manager in the receiving division can convert this inquiry.'}</p>`;
 const clientOptions=state.clients.filter(client=>client.workspace===workspace&&client.status==='active')
  .map(client=>`<option value="${esc(client.id)}">${esc(client.name)}</option>`).join('');
 return `<form class="cc10-form" data-inquiry-convert="${esc(lead.id)}">
  <input type="hidden" name="version" value="${esc(lead.updated_at)}">
  <div class="card-head"><h3>Convert to client project</h3></div>
  <div class="cc10-formgrid">
   <label class="cc10-field"><span>Client</span><select name="client"><option value="">Create client from inquiry</option>${clientOptions}</select></label>
   <label class="cc10-field"><span>Project name</span><input name="title" required minlength="2" maxlength="150" value="${esc((lead.company||lead.contact_name).slice(0,130)+' onboarding')}"></label>
   <label class="cc10-field"><span>Project due date</span><input type="date" name="due" required></label>
  </div>
  <div class="cc10-formfoot"><p data-inquiry-convert-feedback role="status"></p><button class="btn primary" type="submit"${cc11InquiryUi.pending.has(lead.id)?' disabled':''}>Create project</button></div>
 </form>`;
}
function cc11InquiryWeekly(){
 const weekly=cc11InquiryInbox.weekly;
 if(!weekly)return '<p class="card-sub">Weekly activity is unavailable. Refresh connection status to try again.</p>';
 const reminders=[['unassigned','Unassigned'],['followup','Follow-up due'],['expiry','Expires within 7 days']];
 const dateLabel=value=>new Date(value+'T12:00:00Z').toLocaleDateString('en-PH',{month:'short',day:'numeric',timeZone:'Asia/Manila'});
 const summary=weekly.sources?.length?table(['Website','Received','Converted'],weekly.sources.map(source=>[
  esc(ui.cc11Sites.find(site=>site.id===source.website_id)?.display_name||'Website'),Number(source.received),Number(source.converted)
 ])):'<p class="card-sub">No inquiry activity this week.</p>';
 return `<div class="cc10-formfoot">${reminders.map(([key,label])=>`<button type="button" class="btn small" data-inquiry-queue="${key}" aria-pressed="${String(cc11InquiryUi.filter===key)}">${label} · ${Number(weekly.queue[key==='followup'?'follow_up':key==='expiry'?'expiring':key])}</button>`).join('')}</div>
 <details class="card"><summary><strong>This week by website</strong> · ${dateLabel(weekly.week_start)} to ${dateLabel(weekly.week_end)} PHT</summary>${summary}</details>`;
}
function cc11InquiryCard(lead){
 const owner=cc11InquiryInbox.canRoute&&lead.workspace==='All Collectives';
 const converted=lead.status==='Converted';
 const values=cc11InquiryUi.drafts.get(lead.id)||{
  status:lead.status,assignee:lead.assigned_to||'',follow_up:lead.follow_up_on||'',
  route:lead.routed_workspace||'',note:'',version:lead.updated_at
 };
 const workspace=values.route||lead.workspace;
 const source=ui.cc11Sites.find(site=>site.id===lead.website_id)?.display_name||cc11InquiryTeamName(lead.workspace);
 const assignee=(cc11InquiryInbox.managers||[]).find(person=>person.user_id===lead.assigned_to&&person.workspace===(lead.routed_workspace||lead.workspace));
 const todayManila=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Manila',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
 const overdue=lead.follow_up_on&&lead.follow_up_on<todayManila&&!['Closed','Converted'].includes(lead.status);
 const notes=(lead.inquiry_notes||[]).slice().reverse().map(note=>`<li style="white-space:pre-wrap;overflow-wrap:anywhere"><strong>${esc(note.author)}</strong> · <time datetime="${esc(note.at)}">${esc(new Date(note.at).toLocaleString())}</time><br>${esc(note.text)}</li>`).join('');
 const teamOptions=cc11InquiryTeams.slice(1).map(team=>`<option value="${esc(team)}"${team===values.route?' selected':''}>${esc(cc11InquiryTeamName(team))}</option>`).join('');
 const teamControl=owner?`<label class="cc10-field"><span>Receiving workspace</span><select name="route"><option value="">Collectives HQ</option>${teamOptions}</select></label>`:`<input type="hidden" name="route" value="${esc(values.route)}">`;
 const deskHint=owner&&workspace!=='All Collectives'&&!(cc11InquiryInbox.managers||[]).some(person=>person.workspace===workspace);
 return `<details class="card" data-inquiry-card="${esc(lead.id)}"${cc11InquiryUi.opened===lead.id?' open':''}>
  <summary><strong>${esc(lead.company||lead.contact_name)}</strong> · ${esc(lead.status)} · ${esc(cc11InquiryTeamName(lead.routed_workspace||lead.workspace))}<br><small>${esc(assignee?.display_name||(lead.assigned_to?'Assignee unavailable':'Unassigned'))}${lead.follow_up_on?' · '+(overdue?'Overdue ':'Follow up ')+esc(lead.follow_up_on):''}</small></summary>
  <p>${esc(lead.contact_name)} · ${esc(lead.email)}<br><small>From ${esc(source)} · ${esc(new Date(lead.created_at).toLocaleDateString())}</small></p>
  <p style="white-space:pre-wrap;overflow-wrap:anywhere">${esc(lead.message||'')}</p>
  ${notes?`<h3>Internal notes</h3><ul>${notes}</ul>`:''}
  ${converted||cc11InquiryInbox.optionsError||!nxInquiryWritable(lead)?'':`<form class="cc10-form" data-inquiry-editor="${esc(lead.id)}">
   <input type="hidden" name="version" value="${esc(values.version)}">
   <fieldset data-inquiry-fields style="border:0;padding:0;margin:0;min-width:0"${cc11InquiryUi.pending.has(lead.id)?' disabled':''}>
   <div class="cc10-formgrid">
    ${teamControl}
    <label class="cc10-field"><span>Assigned manager</span><select name="assignee">${cc11AssigneeOptions(workspace,values.assignee)}</select></label>
    <label class="cc10-field"><span>Status</span><select name="status">${cc11InquiryStatuses.map(status=>`<option${status===values.status?' selected':''}>${status}</option>`).join('')}</select></label>
    <label class="cc10-field"><span>Follow-up date</span><input type="date" name="follow_up" value="${esc(values.follow_up)}"></label>
   </div>
   <p data-inquiry-desk role="status"${deskHint?'':' hidden'}>This workspace has no active manager. HQ will keep access to follow up.</p>
   <label class="cc10-field"><span>Add an internal note</span><textarea name="note" maxlength="1000" rows="2">${esc(values.note)}</textarea></label>
   </fieldset>
   <p data-inquiry-feedback role="status"></p>
   <div class="cc10-formfoot"><button class="btn small" type="button" data-inquiry-reload hidden>Load latest details</button><button class="btn primary" type="submit"${cc11InquiryUi.pending.has(lead.id)?' disabled':''}>Save changes</button></div>
  </form>`}
  ${nxInquiryReplyPanel(lead)}
  ${cc11InquiryConversion(lead)}</details>`;
}
function cc11WebsiteInquiries(){
 if(!ui.teamMode||ui.role!=='management'||cc11InquiryInbox.userId!==ui.session?.user.id)return '';
 const {rows,error,optionsError}=cc11InquiryInbox;
 const {filter,page}=cc11InquiryUi;
 const options=[['open','Open inquiries'],['mine','Assigned to me'],['unassigned','Unassigned'],['followup','Follow-up due'],['expiry','Expires within 7 days'],['all','All statuses']];
 const entries=error?empty('Inquiries could not be loaded. Refresh connection status to try again.'):rows.length?rows.map(cc11InquiryCard).join(''):empty('No inquiries in this queue.');
 const pageLabel=rows.length?`Showing ${page*cc11InquiryPageSize+1}–${page*cc11InquiryPageSize+rows.length} of ${ui.cc11RequestCount}`:'';
 return `<section class="card cc11-bottom" aria-label="Website inquiries"><div class="card-head"><div><h2>Website inquiries</h2><p class="card-sub">Assign the next action for inquiries in your permitted workspaces.</p></div></div>
 ${nxPrivateStaging?`<label class="cc10-field"><span>Private staging view</span><select id="nx-inquiry-data-mode"><option value="test"${cc11InquiryUi.testOnly?' selected':''}>Test inquiries only</option><option value="standard"${!cc11InquiryUi.testOnly?' selected':''}>Standard inbox — read only</option></select></label><p role="status">${cc11InquiryUi.testOnly?'Synthetic test inquiries. Changes affect test records only.':'Standard inquiries are read-only in this private preview.'} No emails or paid AI calls.</p>`:cc11InquiryWeekly()}
 <label class="cc10-field"><span>Show</span><select id="cc11-inquiry-filter">${options.map(([value,label])=>`<option value="${value}"${filter===value?' selected':''}>${label}</option>`).join('')}</select></label>
 ${optionsError?'<p role="status">Editing options could not be loaded. Refresh connection status to try again.</p>':''}
 ${entries}
 <div class="cc10-formfoot"><small>${pageLabel}</small>
 ${page>0?'<button class="btn small" type="button" data-inquiry-page="-1">Previous</button>':''}
 ${(page+1)*cc11InquiryPageSize<ui.cc11RequestCount?'<button class="btn small" type="button" data-inquiry-page="1">Next</button>':''}</div></section>`;
}
async function cc11LoadInquiries(){
 const userId=ui.session?.user.id;
 if(!userId||!supabase||!ui.teamMode||ui.role!=='management')return;
 const request=++cc11InquiryUi.request,ticket=nxSessionBoundary.ticket();
 const {filter,page}=cc11InquiryUi;
 const start=page*cc11InquiryPageSize;
 let query=supabase.from('nx_leads').select('id,website_id,workspace,contact_name,email,company,message,status,created_at,updated_at,assigned_to,follow_up_on,routed_workspace,inquiry_notes,project_id,is_test',{count:'exact'}).not('website_id','is',null).eq('is_test',nxPrivateStaging&&cc11InquiryUi.testOnly);
 if(filter!=='all'&&filter!=='expiry')query=query.in('status',['New','Contacted','Qualified']);
 if(filter==='mine')query=query.eq('assigned_to',userId);
 if(filter==='unassigned')query=query.is('assigned_to',null);
 if(filter==='followup')query=query.lte('follow_up_on',new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Manila',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date()));
 if(filter==='expiry')query=query.neq('status','Converted').is('project_id',null).eq('privacy_version','website-inquiries-v1')
  .lte('created_at',new Date(Date.now()-83*86400000).toISOString());
 const [intakes,options,weekly]=await Promise.all([
  query.order('follow_up_on',{ascending:true,nullsFirst:false}).order('created_at',{ascending:false}).order('id',{ascending:true}).range(start,start+cc11InquiryPageSize-1),
  supabase.rpc('nx_inquiry_options'),
  supabase.rpc('nx_website_inquiry_weekly')
 ]);
 if(!nxSessionBoundary.current(ticket)||ui.session?.user.id!==userId||!ui.teamMode||ui.role!=='management'||request!==cc11InquiryUi.request)return;
 if(!intakes.error&&page>0&&start>=(intakes.count||0)){
  cc11InquiryUi.page=Math.max(0,Math.ceil((intakes.count||0)/cc11InquiryPageSize)-1);
  return cc11LoadInquiries();
 }
 cc11InquiryInbox={userId,rows:intakes.data||[],error:!!intakes.error,optionsError:!!options.error,
  managers:options.data?.managers||[],canRoute:options.data?.can_route===true,weekly:weekly.data};
 ui.cc11RequestCount=intakes.count||0;
 await nxLoadInquiryReplies(userId,request,ticket);
}
function cc11CaptureInquiry(form){
 const draft=Object.fromEntries(new FormData(form));
 cc11InquiryUi.drafts.set(form.dataset.inquiryEditor,draft);
 return draft;
}
document.addEventListener('input',event=>{
 const form=event.target.form;
 if(form?.dataset.inquiryEditor)cc11CaptureInquiry(form);
});
document.addEventListener('change',event=>{
 if(event.target.id==='nx-inquiry-data-mode'&&nxPrivateStaging){
  cc11InquiryUi.testOnly=event.target.value==='test';cc11InquiryUi.page=0;cc11InquiryUi.opened=null;cc11InquiryUi.drafts.clear();nxReplyDrafts.clear();nxReplyRows.clear();
  void cc11LoadInquiries().then(render);return;
 }
 if(event.target.id==='cc11-inquiry-filter'){
  cc11InquiryUi.filter=event.target.value;
  cc11InquiryUi.page=0;
  void cc11LoadInquiries().then(()=>{render();document.getElementById('cc11-inquiry-filter')?.focus();});
  return;
 }
 const form=event.target.form;
 if(!form?.dataset.inquiryEditor||event.target.name!=='route')return;
 const workspace=event.target.value||'All Collectives';
 form.elements.namedItem('assignee').innerHTML=cc11AssigneeOptions(workspace,'');
 form.querySelector('[data-inquiry-desk]').hidden=workspace==='All Collectives'||cc11InquiryInbox.managers.some(person=>person.workspace===workspace);
 cc11CaptureInquiry(form);
});
document.addEventListener('toggle',event=>{
 const card=event.target;
 if(!card.dataset?.inquiryCard)return;
 if(card.open)cc11InquiryUi.opened=card.dataset.inquiryCard;
 else if(cc11InquiryUi.opened===card.dataset.inquiryCard)cc11InquiryUi.opened=null;
},true);
document.addEventListener('click',event=>{
 const queue=event.target.closest('[data-inquiry-queue]');
 if(queue){
  cc11InquiryUi.filter=queue.dataset.inquiryQueue;
  cc11InquiryUi.page=0;
  void cc11LoadInquiries().then(()=>{render();document.getElementById('cc11-inquiry-filter')?.focus({preventScroll:true});});
  return;
 }
 const page=event.target.closest('[data-inquiry-page]');
 const reload=event.target.closest('[data-inquiry-reload]');
 if(!page&&!reload)return;
 if(page){
  page.disabled=true;
  cc11InquiryUi.page+=Number(page.dataset.inquiryPage);
 }else{
  cc11InquiryUi.drafts.delete(reload.form.dataset.inquiryEditor);
 }
 void cc11LoadInquiries().then(()=>{render();document.getElementById('cc11-inquiry-filter')?.focus({preventScroll:true});});
});
async function cc11SaveInquiry(form){
 const id=form.dataset.inquiryEditor;
 if(!nxInquiryWritable(nxCurrentInquiry(id))||!supabase||cc11InquiryUi.pending.has(id))return;
 const userId=ui.session?.user.id;
 const draft=cc11CaptureInquiry(form);
 const button=form.querySelector('[type="submit"]');
 const feedback=form.querySelector('[data-inquiry-feedback]');
 cc11InquiryUi.pending.add(id);
 button.disabled=true;
 form.querySelector('[data-inquiry-fields]').disabled=true;
 feedback.textContent='Saving…';
 try{
  const {error}=await supabase.rpc('nx_update_website_inquiry',{
   lead_id:id,expected_updated_at:draft.version,update_status:draft.status,update_assignee:draft.assignee||null,
   update_follow_up:draft.follow_up||null,update_route:draft.route||null,new_note:draft.note
  });
  if(ui.session?.user.id!==userId)return;
  if(error){
   feedback.textContent=error.code==='40001'?'This inquiry changed while you were editing. Copy your note before loading the latest details.':error.message;
   form.querySelector('[data-inquiry-reload]').hidden=error.code!=='40001';
   if(!form.isConnected)toast(feedback.textContent);
   return;
  }
  cc11InquiryUi.drafts.delete(id);
  await cc11LoadInquiries();
  if(ui.session?.user.id!==userId)return;
  cc11InquiryUi.pending.delete(id);
  render();
  document.querySelector(`[data-inquiry-card="${id}"] > summary`)?.focus({preventScroll:true});
  toast('Inquiry updated.');
 }catch{
  feedback.textContent='The update could not be confirmed. Refresh before retrying.';
  if(!form.isConnected)toast(feedback.textContent);
 }finally{
  cc11InquiryUi.pending.delete(id);
  button.disabled=false;
  form.querySelector('[data-inquiry-fields]').disabled=false;
  for(const control of document.querySelectorAll(`[data-inquiry-editor="${id}"] [type="submit"], [data-inquiry-editor="${id}"] [data-inquiry-fields]`))control.disabled=false;
 }
}
async function cc11ConvertInquiry(form){
 const id=form.dataset.inquiryConvert;
 if(!nxInquiryWritable(nxCurrentInquiry(id))||!supabase||cc11InquiryUi.pending.has(id))return;
 const userId=ui.session?.user.id;
 const fields=Object.fromEntries(new FormData(form));
 const button=form.querySelector('[type="submit"]');
 const feedback=form.querySelector('[data-inquiry-convert-feedback]');
 if(cc11InquiryUi.drafts.has(id)){feedback.textContent='Save the inquiry edits before converting.';return;}
 cc11InquiryUi.pending.add(id);
 button.disabled=true;
 feedback.textContent='Creating project…';
 try{
  const {error}=await supabase.rpc('nx_convert_website_inquiry',{
   lead_id:id,expected_updated_at:fields.version,project_name:fields.title,
   project_due:fields.due,existing_client_id:fields.client||null
  });
  if(ui.session?.user.id!==userId)return;
  if(error){feedback.textContent=error.message;return;}
  cc11InquiryUi.drafts.delete(id);
  cc11InquiryUi.filter='all';
  cc11InquiryUi.page=0;
  await refreshCloud();
  if(ui.session?.user.id===userId)toast('Client project created and inquiry converted.');
 }catch{
  feedback.textContent='The conversion could not be confirmed. Refresh before retrying.';
 }finally{
  cc11InquiryUi.pending.delete(id);
  button.disabled=false;
 }
}
async function cc11RefreshStagingData(){
 if(!supabase||!ui.session)return;
 const ticket=nxSessionBoundary.ticket(),refreshUser=ui.session.user.id;
 const stillCurrent=()=>nxSessionBoundary.current(ticket)&&ui.session?.user.id===refreshUser;
 ui.cc11Error='';
 if(ui.role==='management'){
  const userId=ui.session.user.id;
  const [sites]=await Promise.all([
   supabase.rpc('nx_website_connection_status'),
   cc11LoadInquiries()
  ]);
  if(ui.session?.user.id!==userId||!ui.teamMode||ui.role!=='management')return;
  ui.cc11SiteStatusError=!!sites.error;
  ui.cc11Sites=sites.error?[]:(sites.data||[]);
  if(sites.error)ui.cc11Error='Website configuration could not be loaded. Refresh to retry.';
 }
 if(ui.role==='hr'||ui.role==='management'){
  const {data,error}=await supabase.from('cc_jobs').select('id,collective,title,location,employment_type,salary_min,salary_max,currency,pay_interval,status,screening_questions,created_at').order('created_at',{ascending:false}).limit(100);
  if(!stillCurrent())return;
  ui.cc11Jobs=error?[]:(data||[]);
  if(error)ui.cc11Error=error.message;
  const {data:appl,error:applErr}=await supabase.from('cc_job_applications').select('id,job_id,full_name,email,status,file_scan_status,submitted_at').order('submitted_at',{ascending:false}).limit(60);
  if(!stillCurrent())return;
  ui.cc14StageApplications=applErr?[]:(appl||[]);
  if(applErr)ui.cc11Error=applErr.message;
 }
 if(['management','hr'].includes(ui.role)){
  const [cap,alloc]=await Promise.all([supabase.from('cc_staff_capacity').select('user_id,weekly_hours,timezone,skill_tags'),supabase.from('cc_staff_allocations').select('id,user_id,project_id,hours_per_week')]);
  if(!stillCurrent())return;
  ui.cc11Capacity=cap.error?[]:(cap.data||[]);ui.cc11Allocations=alloc.error?[]:(alloc.data||[]);
 }
 if(['management','hr','client','partner'].includes(ui.role)){
  const [ps,reqs,deliveries,activities]=await Promise.all([
   supabase.from('cc5_project_delivery').select('id,collective,client_id,title,status,owner_user_id'),
   supabase.from('cc_client_requests').select('id,project_id,requested_by,title,description,status,created_at'),
   supabase.from('cc_deliverables').select('id,project_id,submitted_by,title,file_path,status,submitted_at'),
   supabase.from('cc_project_activity').select('id,project_id,actor_id,action,description,created_at')
  ]);
  if(!stillCurrent())return;
  if(ps.error||reqs.error||deliveries.error){ui.cc11Error=ps.error?.message||reqs.error?.message||deliveries.error?.message;return;}
  const canonical=(ps.data||[]).map(x=>({id:x.id,name:x.title,clientId:x.client_id,workspace:cc11Collective(x.collective),status:x.status,owner:'Project team',progress:0,due:''}));
  const loadedProjectIds=new Set((state.projects||[]).map(project=>project.id));
  state.projects=[...(state.projects||[]),...canonical.filter(project=>!loadedProjectIds.has(project.id))];
  state.clientRequests=(reqs.data||[]).map(x=>({...x,projectId:x.project_id,clientId:state.projects.find(p=>p.id===x.project_id)?.clientId||null,workspace:state.projects.find(p=>p.id===x.project_id)?.workspace||'Job Collective',date:x.created_at}));
  state.deliverables=(deliveries.data||[]).map(x=>({...x,status:x.status==='submitted'?'Submitted':x.status==='approved'?'Approved':'Changes requested',url:'',projectId:x.project_id,clientId:state.projects.find(p=>p.id===x.project_id)?.clientId||null,workspace:state.projects.find(p=>p.id===x.project_id)?.workspace||'Job Collective',date:x.submitted_at}));
  state.activityHistory=(activities.data||[]).map(x=>({id:x.id,subject:x.action.replaceAll('_',' '),details:x.description,actor:'Workspace member',date:x.created_at,projectId:x.project_id,clientId:state.projects.find(p=>p.id===x.project_id)?.clientId||null,workspace:state.projects.find(p=>p.id===x.project_id)?.workspace||'Job Collective'}));
 }
}
async function cc11SubmitJob(form){
 if(!ui.teamMode||!supabase||!ui.session)return;
 const f=Object.fromEntries(new FormData(form));const min=Number(f.salaryMin),max=Number(f.salaryMax);
 if(!Number.isFinite(min)||!Number.isFinite(max)||max<min||min<0||!/^https:\/\//.test(f.applyUrl||''))return toast('Check the salary range and HTTPS application URL.');
 let screening;try{screening=cc14NormalizeQuestions(cc14.questions)}catch(e){return toast(e.message)}
 const payload={collective:f.collective,title:String(f.title||'').trim(),location:String(f.location||'').trim(),employment_type:f.employment,salary_min:min,salary_max:max,currency:f.currency,pay_interval:f.interval,apply_url:f.applyUrl,closing_date:f.closes||null,description:f.description,requirements:f.requirements||'',benefits:f.benefits||'',screening_questions:screening,created_by:ui.session.user.id};
 const {data:cc13JobUnit,error:cc13JobUnitError}=await supabase.from('cc_org_units').select('id').eq('slug',payload.collective).maybeSingle();
  if(cc13JobUnitError||!cc13JobUnit)return toast('Job organization was not found in staging.');
  payload.org_unit_id=cc13JobUnit.id;
  const {error}=await supabase.from('cc_jobs').insert(payload);
 if(error)return toast('Could not save vacancy: '+error.message);
 toast('Shared draft saved. Await management review.');await cc11RefreshStagingData();render();
}
async function cc11SubmitRequest(form){
 if(!ui.teamMode||!supabase||!ui.session)return;
 const f=Object.fromEntries(new FormData(form));if(!isUUID(f.projectId)||String(f.title||'').trim().length<2||String(f.description||'').trim().length<2)return toast('Select a verified project and describe the request.');
 const {error}=await supabase.from('cc_client_requests').insert({project_id:f.projectId,requested_by:ui.session.user.id,title:f.title.trim(),description:f.description.trim()});
 if(error)return toast('Request not submitted: '+error.message);
 toast('Client request submitted to the shared workspace.');await refreshCloud();
}
async function cc11JobAction(button){
 const action=button.dataset.cc10Action,id=button.dataset.id;
 if(!['review-job','approve-job','publish-job'].includes(action))return toast('This action requires another protected workflow.');
 if(['approve','changes'].includes(action))return cc11ReviewDeliverable(button);
 const status=action==='review-job'?'in_review':action==='approve-job'?'approved':'published';
 if(!ui.cc11Jobs.some(j=>j.id===id))return toast('Job not found.');
 const {error}=await supabase.from('cc_jobs').update({status}).eq('id',id);
 if(error)return toast('Job action blocked: '+error.message);
 toast('Job moved to '+status+'.');await cc11RefreshStagingData();render();
}


/* Secure staged auth settings: no password or MFA secrets are retained after verification. */
ui.cc11MfaQr='';ui.cc11MfaFactorId='';ui.cc11MfaFactors=[];ui.cc11Aal='aal1';
async function cc11RefreshMfaStatus(){
 if(!ui.teamMode&&!ui.session)return;
 const userId=ui.session?.user.id,ticket=nxSessionBoundary.ticket();
 try{
  const [level,factors]=await Promise.all([supabase.auth.mfa.getAuthenticatorAssuranceLevel(),supabase.auth.mfa.listFactors()]);
  if(!nxSessionBoundary.current(ticket)||ui.session?.user.id!==userId)return;
  ui.cc11Aal=level.data?.currentLevel||'aal1';ui.cc11MfaFactors=factors.data?.totp||[];
  if(ui.route==='Security & Settings')render();
 }catch{/* Display pending rather than claiming MFA succeeded. */}
}
function cc11MfaPanel(){
 if(!ui.teamMode)return '';
 const verified=(ui.cc11MfaFactors||[]).filter(f=>f.status==='verified');
 const mfa=ui.cc11Aal==='aal2';
 return `<section class="card cc11-auth"><div class="card-head"><div><h2>Account protection</h2><p class="card-sub">Management approvals require a verified authenticator. All users may strengthen their account.</p></div></div><div class="cc11-auth-row"><span class="cc11-connection ${mfa?'is-connected':''}">${mfa?'MFA verified in this session':'MFA verification required for privileged actions'}</span><button type="button" class="btn" data-action="${verified.length?'cc11-mfa-challenge':'cc11-mfa-enroll'}">${verified.length?'Verify authenticator':'Set up authenticator'}</button></div>${ui.cc11MfaQr?`<div class="cc11-auth-qr"><p>Scan this QR code using your authenticator app. Never share this QR code or the resulting secret.</p><img src="${esc(ui.cc11MfaQr)}" width="190" height="190" alt="One-time authenticator enrollment QR code"><label class="field">6-digit verification code<input id="cc11-mfa-code" autocomplete="one-time-code" inputmode="numeric" maxlength="6" pattern="[0-9]{6}" placeholder="123456"></label><button class="btn primary" data-action="cc11-mfa-verify">Verify and finish</button></div>`:''}<form id="cc11-password" class="cc11-password" autocomplete="off"><label class="field">New password<input name="password" type="password" autocomplete="new-password" minlength="12" required placeholder="At least 12 characters"></label><label class="field">Confirm password<input name="confirm" type="password" autocomplete="new-password" minlength="12" required placeholder="Repeat your new password"></label><button type="button" class="btn" data-action="cc11-change-password">Update password</button></form><p class="smalltext muted">If you signed in through your initial invitation, set a password here before your next login.</p></section>`;
}
async function cc11AuthAction(action){
 if(!supabase&&action!=='cc11-reset-password')return toast('Sign in to manage your account.');
 if(action==='cc11-reset-password'){
  if(!supabase)return toast('Authentication is not configured.');
  const email=document.querySelector('#auth-form input[name="email"]')?.value?.trim()||'';
  if(!/^\S+@\S+\.\S+$/.test(email))return toast('Enter your work email first.');
  const {error}=await supabase.auth.resetPasswordForEmail(email,{redirectTo:location.origin+location.pathname});
  ui.connectionError=error?'Please contact Management if recovery fails.':'If your account exists, a password recovery email has been sent.';render();return;
 }
 if(!ui.session||!ui.teamMode)return toast('Sign in first.');
 if(action==='cc11-change-password'){
  const form=document.getElementById('cc11-password');if(!form||!form.reportValidity())return;
  const input=new FormData(form),pass=String(input.get('password')||''),confirm=String(input.get('confirm')||'');
  if(pass!==confirm||pass.length<12)return toast('Passwords must match and have at least 12 characters.');
  const {error}=await supabase.auth.updateUser({password:pass});
  if(error)return toast('Password could not be updated: '+error.message);form.reset();toast('Password updated. It is never visible to Management or HR.');await cc12LoadSecurityEvents();return;
 }
 if(action==='cc11-mfa-enroll'){
  const {data,error}=await supabase.auth.mfa.enroll({factorType:'totp'});
  if(error)return toast('Cannot set up MFA: '+error.message);
  ui.cc11MfaFactorId=data?.id||'';ui.cc11MfaQr=data?.totp?.qr_code||'';render();return;
 }
 if(action==='cc11-mfa-challenge'){
  const {data,error}=await supabase.auth.mfa.listFactors();if(error)return toast(error.message);
  const factor=data?.totp?.find(f=>f.status==='verified');if(!factor)return toast('Enroll a verified authenticator first.');
  ui.cc11MfaFactorId=factor.id;ui.cc11MfaQr='';
  const code=window.prompt('Enter the 6-digit authenticator code:');if(!code)return;
  return cc11VerifyMfa(code);
 }
 if(action==='cc11-mfa-verify'){
  const code=document.getElementById('cc11-mfa-code')?.value||'';return cc11VerifyMfa(code);
 }
}
async function cc11VerifyMfa(code){
 if(!/^\d{6}$/.test(String(code)))return toast('Enter exactly six digits.');
 const {data:challenge,error:e1}=await supabase.auth.mfa.challenge({factorId:ui.cc11MfaFactorId});
 if(e1)return toast('Authenticator challenge failed: '+e1.message);
 const {error:e2}=await supabase.auth.mfa.verify({factorId:ui.cc11MfaFactorId,challengeId:challenge.id,code:String(code)});
 if(e2)return toast('Verification unsuccessful: '+e2.message);
 ui.cc11MfaQr='';ui.cc11MfaFactorId='';await cc11RefreshMfaStatus();render();toast('Authenticator verified for this session.');
}


ui.cc11Capacity=[];ui.cc11Allocations=[];
function cc11LiveStaffing(){
 if(!['management','hr'].includes(ui.role))return empty('Staffing access required.');
 const people=(directory||[]).filter(p=>p.role==='partner'&&p.active).filter(p=>ui.role==='management'||p.collective===ui.member?.collective);
 const rows=(ui.cc11Capacity||[]).map(c=>{const name=people.find(p=>p.user_id===c.user_id)?.display_name||'Assigned team member';const reserved=(ui.cc11Allocations||[]).filter(a=>a.user_id===c.user_id).reduce((total,a)=>total+Number(a.hours_per_week||0),0);return `<tr><td><b>${esc(name)}</b></td><td>${esc(c.timezone)}</td><td>${esc((c.skill_tags||[]).join(', '))}</td><td>${Number(c.weekly_hours)} h</td><td>${reserved} h</td><td>${Math.max(0,Number(c.weekly_hours)-reserved)} h</td></tr>`});
 const personOpts=people.map(p=>`<option value="${esc(p.user_id)}">${esc(p.display_name)}</option>`).join('');
 const projectOpts=(state.projects||[]).filter(p=>isUUID(p.id)).map(p=>`<option value="${esc(p.id)}">${esc(p.name)}</option>`).join('');
 return `<div class="cc10-heading"><span class="eyebrow">STAFFING · SHARED CAPACITY</span><h2>Staffing & capacity</h2><p>Record weekly availability and reserve hours. The database rejects allocations that exceed recorded capacity.</p></div><div class="metrics">${metric('Partner profiles',people.length,'Verified account directory','users')}${metric('Capacity profiles',ui.cc11Capacity.length,'Explicit weekly availability','clock')}${metric('Assignments',ui.cc11Allocations.length,'Confirmed reservations','folder')}${metric('Available hours',ui.cc11Capacity.reduce((sum,c)=>sum+Math.max(0,Number(c.weekly_hours)-(ui.cc11Allocations||[]).filter(a=>a.user_id===c.user_id).reduce((s,a)=>s+Number(a.hours_per_week),0)),0),'Remaining total hours per week','chart')}</div>
 <div class="card">${cardHead('Capacity register','Remaining weekly availability based on actual reservations')}${table(['Partner / VA','Time zone','Skills','Weekly hours','Reserved','Available'],rows)}</div><div class="section-gap"></div><div class="grid2 cc10-grid cc14-balanced">${cc10Panel('Set weekly capacity','Create or update an authorized Partner / VA capacity profile.',`<form data-cc11-form="capacity" class="cc10-form"><label class="cc10-field"><span>Partner / VA</span><select name="user_id" required>${personOpts}</select></label>${cc10Field('Hours available each week','weekly_hours','number','40','min="1" max="80" required')}${cc10Field('Time zone','timezone','text','Asia/Manila','required')}${cc10Field('Skills, comma-separated','skills','text','CRM, customer support, design','maxlength="500"')}<div class="cc10-formfoot">${cc10Button('Save capacity')}</div></form>`)}${cc10Panel('Reserve project hours','Allocations are checked against capacity using a transactional database rule.',`<form data-cc11-form="allocation" class="cc10-form"><label class="cc10-field"><span>Partner / VA</span><select name="user_id" required>${personOpts}</select></label><label class="cc10-field"><span>Project</span><select name="project_id" required>${projectOpts}</select></label>${cc10Field('Weekly hours','hours_per_week','number','20','min="0.5" max="80" step="0.5" required')}<div class="cc10-formfoot">${cc10Button('Reserve hours')}</div></form>`)}</div>`;
}
async function cc11StaffForm(form){
 if(!supabase||!ui.session||!['management','hr'].includes(ui.role))return toast('Authorized staging role required.');
 const f=Object.fromEntries(new FormData(form)),kind=form.dataset.cc11Form;
 if(!isUUID(f.user_id))return toast('Select a verified partner.');
 if(kind==='capacity'){
  const hours=Number(f.weekly_hours);if(hours<1||hours>80)return toast('Weekly hours must be between 1 and 80.');
  const tags=String(f.skills||'').split(',').map(x=>x.trim()).filter(Boolean).slice(0,20);
  const {error}=await supabase.from('cc_staff_capacity').upsert({user_id:f.user_id,weekly_hours:hours,timezone:String(f.timezone||'Asia/Manila').slice(0,80),skill_tags:tags},{onConflict:'user_id'});
  if(error)return toast('Capacity update denied: '+error.message);
 }else if(kind==='allocation'){
  const hours=Number(f.hours_per_week);if(!isUUID(f.project_id)||hours<=0||hours>80)return toast('Choose a project and valid hours.');
  const {error}=await supabase.from('cc_staff_allocations').insert({user_id:f.user_id,project_id:f.project_id,hours_per_week:hours,assigned_by:ui.session.user.id});
  if(error)return toast('Reservation not created: '+error.message);
 }else return;
 toast(kind==='capacity'?'Capacity saved.':'Hours reserved.');await refreshCloud();
}
async function cc11ReviewDeliverable(button){
 if(!ui.teamMode||!supabase||!ui.session)return toast('Sign in first.');
 const decision=button.dataset.cc10Action==='approve'?'approved':'changes_requested';
 if(!isUUID(button.dataset.id))return toast('Invalid deliverable record.');
 const feedback=decision==='changes_requested'?window.prompt('What changes are required?')||'':'';
 if(decision==='changes_requested'&&!feedback.trim())return toast('Please provide revision instructions.');
 const {error}=await supabase.from('cc_deliverable_reviews').insert({deliverable_id:button.dataset.id,reviewer_id:ui.session.user.id,decision,feedback});
 if(error)return toast('Review denied: '+error.message);
 toast('Review recorded and audit event created.');await refreshCloud();
}

// Local QA is an environment selector, never an authorization grant. RLS applies
// to every read/write. Normal deployment continues to exclude synthetic data.
const nxReplyRows=new Map(),nxReplyDrafts=new Map(),nxReplyBusy=new Set();
let nxReplyLoadError=false,nxLoginRequested=false;
function nxCurrentInquiry(id){
 if(!ui.teamMode||ui.role!=='management'||cc11InquiryInbox.userId!==ui.session?.user.id)return null;
 return cc11InquiryInbox.rows.find(row=>row.id===id)||null;
}
function nxInquiryWritable(lead){return !!lead&&ui.teamMode&&ui.role==='management'&&(!nxPrivateStaging||lead.is_test===true);}
function nxReplyAllowed(lead){
 return nxInquiryWritable(lead)&&(cc11InquiryInbox.managers||[]).some(person=>person.user_id===ui.session?.user.id&&person.workspace===replyWorkspace(lead));
}
async function nxLoadInquiryReplies(userId,request,ticket){
 nxReplyRows.clear();nxReplyLoadError=false;
 const ids=cc11InquiryInbox.rows.map(row=>row.id);
 if(!ids.length)return;
 const result=await supabase.from('cc5_records').select('id,kind,workspace,status,payload,revision')
  .eq('kind','articles').eq('status','Draft').eq('payload->>draftType','lead_reply').in('payload->>leadId',ids).order('created_at',{ascending:true});
 if(!nxSessionBoundary.current(ticket)||ui.session?.user.id!==userId||request!==cc11InquiryUi.request)return;
 nxReplyLoadError=!!result.error;
 if(result.error)return;
 for(const row of result.data||[]){const lead=nxCurrentInquiry(row.payload?.leadId);if(lead&&replyMatches(row,lead)&&!nxReplyRows.has(lead.id))nxReplyRows.set(lead.id,row);}
}
function nxInquiryReplyPanel(lead){
 if(!nxReplyAllowed(lead))return '';
 const record=nxReplyRows.get(lead.id),unsaved=nxReplyDrafts.get(lead.id);
 const pending=nxReplyBusy.has(lead.id),buttonDisabled=pending?' disabled':'';
 const content=record&&replyMatches(record,lead)?`<form class="cc10-form" data-inquiry-reply="${esc(lead.id)}" data-revision="${esc(unsaved?.revision??record.revision)}" data-draft-id="${esc(record.id)}">
  <label class="cc10-field" for="reply-${esc(lead.id)}"><span>Editable reply</span><textarea id="reply-${esc(lead.id)}" name="body" required maxlength="5000" rows="10">${esc(unsaved?.body??record.payload.body??'')}</textarea></label>
  <p data-reply-feedback role="status"></p><button class="btn primary" type="submit"${buttonDisabled}>Save reply draft</button>
 </form>`:nxReplyLoadError?'<p role="status">Reply drafts could not be checked. Refresh connection status before preparing a draft.</p>':`<button type="button" class="btn" data-prepare-inquiry-reply="${esc(lead.id)}"${buttonDisabled}>Prepare clarification draft</button><p data-reply-feedback role="status"></p>`;
 return `<section class="cc11-bottom" aria-label="Orbit reply draft"><span class="eyebrow">ORBIT · REPLY DRAFT</span><h3>Review before sending</h3><p class="card-sub">Rules-based clarification template. Edit and save here, then review and send yourself in Gmail. Nothing is sent or published; no paid AI is called.</p>${content}</section>`;
}
async function nxPrepareInquiryReply(button){
 const lead=nxCurrentInquiry(button.dataset.prepareInquiryReply);if(!nxReplyAllowed(lead)||nxReplyBusy.has(lead.id)||nxReplyLoadError)return;
 const userId=ui.session.user.id,ticket=nxSessionBoundary.ticket();nxReplyBusy.add(lead.id);button.disabled=true;
 const feedback=button.parentElement.querySelector('[data-reply-feedback]');
 try{
  const id=await replyId(lead.id);if(!nxSessionBoundary.current(ticket))return;
  const result=await supabase.from('cc5_records').insert({id,kind:'articles',workspace:replyWorkspace(lead),status:'Draft',created_by:userId,
   payload:{title:'Orbit reply draft',body:clarificationReply(lead),status:'Draft',leadId:lead.id,draftType:'lead_reply',generationMethod:'rules_based',humanReviewRequired:true}});
  if(!nxSessionBoundary.current(ticket)||ui.session?.user.id!==userId)return;
  if(result.error&&result.error.code!=='23505')throw result.error;
  await cc11LoadInquiries();
  if(!nxSessionBoundary.current(ticket)||ui.session?.user.id!==userId)return;
  if(!nxReplyRows.has(lead.id))throw Error('Draft could not be confirmed. Refresh before retrying.');
  nxReplyBusy.delete(lead.id);render();toast('Clarification draft ready for your review. Nothing sent.');
 }catch(error){if(nxSessionBoundary.current(ticket)&&feedback)feedback.textContent='Draft not prepared: '+error.message;}
 finally{nxReplyBusy.delete(lead.id);button.disabled=false;}
}
async function nxSaveInquiryReply(form){
 const lead=nxCurrentInquiry(form.dataset.inquiryReply),record=lead&&nxReplyRows.get(lead.id);
 if(!nxReplyAllowed(lead)||!record||!replyMatches(record,lead)||record.id!==form.dataset.draftId||nxReplyBusy.has(lead.id))return;
 const body=String(new FormData(form).get('body')||'').trim();if(!body||body.length>5000)return;
 const userId=ui.session.user.id,ticket=nxSessionBoundary.ticket(),revision=Number(form.dataset.revision);
 const feedback=form.querySelector('[data-reply-feedback]'),button=form.querySelector('button');
 nxReplyBusy.add(lead.id);button.disabled=true;
 try{
  const current=await supabase.from('cc5_records').select('id,kind,workspace,status,payload,revision').eq('id',record.id).single();
  if(!nxSessionBoundary.current(ticket)||ui.session?.user.id!==userId)return;
  if(current.error||!replyMatches(current.data,lead)||current.data.revision!==revision)throw Error('The draft changed or access was removed. Copy your text, then refresh the inbox before saving.');
  const result=await supabase.from('cc5_records').update({payload:{...current.data.payload,body}}).eq('id',record.id).eq('workspace',replyWorkspace(lead)).eq('kind','articles').eq('status','Draft').eq('revision',revision).select('id');
  if(!nxSessionBoundary.current(ticket)||ui.session?.user.id!==userId)return;
  if(result.error)throw result.error;
  if(result.data?.length!==1)throw Error('The draft changed or access was removed. Copy your text and refresh before saving.');
  nxReplyDrafts.delete(lead.id);await cc11LoadInquiries();
  if(!nxSessionBoundary.current(ticket)||ui.session?.user.id!==userId)return;
  nxReplyBusy.delete(lead.id);render();toast('Reply draft saved. Nothing sent or published.');
 }catch(error){if(nxSessionBoundary.current(ticket))feedback.textContent='Draft not saved: '+error.message;}
 finally{nxReplyBusy.delete(lead.id);button.disabled=false;}
}
document.addEventListener('click',event=>{const button=event.target.closest('[data-prepare-inquiry-reply]');if(button)void nxPrepareInquiryReply(button);});
document.addEventListener('input',event=>{const form=event.target.form;if(form?.dataset.inquiryReply)nxReplyDrafts.set(form.dataset.inquiryReply,{body:form.elements.namedItem('body').value,revision:Number(form.dataset.revision)});});
document.addEventListener('submit',event=>{if(event.target.dataset.inquiryReply){event.preventDefault();void nxSaveInquiryReply(event.target);}});

const nxTimeSubmitRequests=new Map();
async function nxSubmitServerTime(id){
 const row=state.times.find(value=>value.id===id);if(!row||!nxServerTimeEnabled||!ui.nxTimerEnabled)return;
 const userId=ui.session?.user.id,ticket=nxSessionBoundary.ticket(),key=userId+':'+id+':'+row.revision;
 if(!nxTimeSubmitRequests.has(key))nxTimeSubmitRequests.set(key,uid());
 try{
  const result=await supabase.rpc('nx_submit_timer_entry',{timesheet_id:id,expected_revision:row.revision,request_id:nxTimeSubmitRequests.get(key)});
  if(!nxSessionBoundary.current(ticket)||ui.session?.user.id!==userId)return;
  if(result.error)throw result.error;nxTimeSubmitRequests.delete(key);await refreshCloud();toast('Timesheet submitted for review. Measured hours are unchanged.');
 }catch(error){if(nxSessionBoundary.current(ticket)){toast(error.message||'Submission not confirmed. Refresh before retrying.');await refreshCloud();}}
}
const nxServerTimer=new ServerTimerClient((name,args)=>supabase.rpc(name,args));
const nxTimerSignal='nexus:timer:'+new URL(CONFIG.supabaseUrl||location.origin).hostname;
async function nxLoadServerTimer(){
 if(!nxServerTimeEnabled||!ui.teamMode||!ui.session||!['management','hr','partner'].includes(ui.role)){ui.nxTimerEnabled=false;return;}
 const userId=ui.session.user.id,ticket=nxSessionBoundary.ticket();
 try{
  const loaded=await nxServerTimer.load();
  if(!loaded||!nxSessionBoundary.current(ticket)||ui.session?.user.id!==userId)return;
  ui.nxTimerEnabled=nxServerTimer.enabled;ui.nxTimerError='';ui.timer=serverTimerView(nxServerTimer.active);
  persistTimer();
 }catch(error){
  if(!nxSessionBoundary.current(ticket)||ui.session?.user.id!==userId)return;
  ui.nxTimerEnabled=false;
  if(error.code==='42501'){ui.timer=null;nxServerTimer.reset();}
  ui.nxTimerError='Timer connection could not be verified. Reconnect and refresh before changing or saving time.';
 }
}
async function nxServerTimerAction(action,id){
 if(!nxServerTimeEnabled||!ui.nxTimerEnabled)return toast('The shared timer is not enabled for this account.');
 if(ui.nxTimerBusy)return;
 if(!navigator.onLine)return toast('Reconnect before changing the server timer. No change was saved.');
 const userId=ui.session?.user.id,ticket=nxSessionBoundary.ticket();
 const actions={'start-timer':'start','pause-work':'pause','resume-work':'resume','start-break':'break','end-break':'end_break','stop-timer':'stop'};
 const projectId=action==='start-timer'?document.getElementById('timer-project')?.value:null;
 if(action==='start-timer'&&!projectId)return toast('Choose an assigned project first.');
 ui.nxTimerBusy=true;render();
 try{
  const result=await nxServerTimer.command(actions[action],{projectId,breakKind:action==='start-break'?id:null,lunchMinutes});
  if(!result||!nxSessionBoundary.current(ticket)||ui.session?.user.id!==userId)return;
  ui.timer=serverTimerView(nxServerTimer.active);ui.nxTimerEnabled=nxServerTimer.enabled;ui.nxTimerError='';
  try{localStorage.setItem(nxTimerSignal,JSON.stringify({userId,at:Date.now(),nonce:uid()}));}catch{}
  if(action==='stop-timer')await refreshCloud();
  if(!nxSessionBoundary.current(ticket)||ui.session?.user.id!==userId)return;
  toast(action==='stop-timer'?'Work hours saved once as a draft. Pauses and breaks excluded.':action==='start-break'?'Break started. Work hours are paused.':action==='pause-work'?'Work paused. Paused time is excluded.':action==='start-timer'?'Server work timer started.':'Work tracking resumed.');
 }catch(error){
  if(nxSessionBoundary.current(ticket)&&ui.session?.user.id===userId){
   ui.nxTimerError='Timer change was not confirmed. '+(error.message||'Reconnect and refresh before retrying.');
   await refreshCloud();toast(error.message||'Timer change not confirmed. Refresh before retrying.');
  }
 }finally{
  if(nxSessionBoundary.current(ticket)&&ui.session?.user.id===userId){ui.nxTimerBusy=false;render();}
 }
}
window.addEventListener('storage',event=>{if(event.key!==nxTimerSignal||!ui.session)return;try{if(JSON.parse(event.newValue||'{}').userId===ui.session.user.id){if(ui.modal||ui.search||document.activeElement?.closest('form'))void nxLoadServerTimer();else void refreshCloud();}}catch{}});
window.addEventListener('focus',()=>{if(nxServerTimeEnabled&&ui.teamMode&&!ui.nxTimerBusy&&!ui.modal&&!ui.search&&!document.activeElement?.closest('form')&&(ui.timer?.serverOwned||['My Shift','Time & Attendance'].includes(ui.route)))void nxLoadServerTimer().then(render);});
setInterval(()=>{if(nxServerTimeEnabled&&ui.teamMode&&ui.timer?.serverOwned&&!ui.nxTimerBusy&&!ui.modal&&!ui.search&&!document.activeElement?.closest('form')&&!document.hidden)void nxLoadServerTimer().then(render);},30000);
function nxClearPrivateState(){
 nxServerTimer.reset();nxTimeSubmitRequests.clear();Object.assign(ui,{nxTimerEnabled:false,nxTimerBusy:false,nxTimerError:''});
 state=Object.fromEntries(Object.keys(seed()).map(key=>[key,[]]));directory=[];
 cc11ResetInquiryInbox();nxReplyLoadError=false;
 for(const key of Object.keys(ui))if(key.startsWith('cc11')||key.startsWith('cc14Stage'))ui[key]=Array.isArray(ui[key])?[]:null;
 Object.assign(ui,{session:null,member:null,teamMode:false,orgId:null,orgMemberships:[],modal:null,modalData:null,search:false,filter:'',formDraft:{},timer:null,workpadOpen:false,projectDetailId:null,detailTaskId:null,orbitTaskId:null,orbitChiefOpen:false,orbitChiefSummary:'',connectionError:'',toast:''});
 for(const key of ['requests','members','directory','units','grants','scopes','events'])cc13[key]=[];
 cc13.loading=false;cc13.error='';ui.cc12SecurityEvents=[];
 Object.assign(cc14,{questions:[],draft:{},applications:[],applicantJob:null,location:null,stagedApps:[]});
 cc91Messenger={thread:null,filter:'',view:'all',draft:'',attachment:null,read:new Set(),pinned:new Set()};
 Object.assign(cc12State,{mode:'login',recoveryPending:false,feedback:'',feedbackError:false,busy:false,email:'',mfaFactorId:'',mfaFactors:[]});
 persistTimer();document.querySelectorAll('.toast').forEach(node=>node.remove());
}
const nxLogoutKey='nexus:logout:'+new URL(CONFIG.supabaseUrl||location.origin).hostname;
function nxRemoveStoredSession(){
 try{const ref=new URL(CONFIG.supabaseUrl).hostname.split('.')[0];localStorage.removeItem('sb-'+ref+'-auth-token');}catch{}
}
const nxSessionBoundary=createSessionBoundary({
 clear:nxClearPrivateState,render,
 signal:()=>{nxRemoveStoredSession();try{localStorage.setItem(nxLogoutKey,JSON.stringify({at:Date.now(),nonce:uid()}));}catch{}},
 prepareSignOut:()=>{
  const token=ui.session?.access_token;
  return async()=>{
   const ticket=nxSessionBoundary.ticket();
   // Capture before clearing browser storage so server revocation still receives
   // the existing session token. Never let a late response log out a new login.
   let error=false;
   try{if(token){const result=await fetch(CONFIG.supabaseUrl+'/auth/v1/logout',{method:'POST',credentials:'omit',headers:{apikey:CONFIG.supabasePublishableKey,Authorization:'Bearer '+token}});error=!result.ok&&![401,403,404].includes(result.status);}}
   catch{error=true;}
   if(ticket===nxSessionBoundary.ticket())try{await supabase?.auth.signOut({scope:'local'});}catch{}
   return {error};
  };
 },
 onError:()=>{cc12AuthFeedback('Signed out on this device. The server could not confirm revocation; sign in again if needed.',true);}
});
window.addEventListener('storage',event=>{if(event.key===nxLogoutKey&&event.newValue){nxRemoveStoredSession();nxSessionBoundary.clear();}});
window.addEventListener('pageshow',event=>{if(event.persisted&&!ui.session)nxSessionBoundary.clear();});
cloudInit();

