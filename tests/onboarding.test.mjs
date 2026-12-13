import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {replyWorkspace,replyMatches,clarificationReply,replyId,privateStagingEnabled,createSessionBoundary} from '../app/scripts/inquiry-replies.js';

test('Sign-out removes private state before a slow server responds and invalidates old requests',async()=>{
 const events=[];let release;
 const boundary=createSessionBoundary({clear:()=>events.push('clear'),render:()=>events.push('render'),signal:()=>events.push('broadcast'),remoteSignOut:()=>new Promise(resolve=>{release=resolve}),onError:()=>events.push('error')});
 const ticket=boundary.ticket(),pending=boundary.signOut();
 assert.deepEqual(events,['clear','render','broadcast']);assert.equal(boundary.current(ticket),false);
 release({});await pending;assert.equal(boundary.isBlocked(),true);
 boundary.signedIn();assert.equal(boundary.current(ticket),false);assert.equal(boundary.current(boundary.ticket()),true);
});
test('Failed server revocation never restores the private screen',async()=>{
 const events=[];const boundary=createSessionBoundary({clear:()=>events.push('clear'),render:()=>events.push('login'),signal:()=>{},remoteSignOut:async()=>{throw Error('offline')},onError:()=>events.push('error')});
 await boundary.signOut();assert.deepEqual(events,['clear','login','error']);assert.equal(boundary.isBlocked(),true);
});
test('Server revocation captures the old session before local credentials clear',async()=>{
 let token='old-session',observed;
 const boundary=createSessionBoundary({prepareSignOut:()=>{const captured=token;return async()=>{observed=captured;return {}}},clear:()=>{token=null},render:()=>{},signal:()=>{},onError:()=>{}});
 await boundary.signOut();assert.equal(token,null);assert.equal(observed,'old-session');
});
test('A late logout failure cannot replace a newer signed-in screen',async()=>{
 let release,errors=0;const boundary=createSessionBoundary({clear:()=>{},render:()=>{},signal:()=>{},remoteSignOut:()=>new Promise(resolve=>{release=resolve}),onError:()=>errors++});
 const pending=boundary.signOut();boundary.signedIn();release({error:true});await pending;assert.equal(errors,0);assert.equal(boundary.isBlocked(),false);
});
test('Receiving division determines draft ownership and published/cross-lead drafts do not match',()=>{
 const lead={id:'lead',workspace:'All Collectives',routed_workspace:'Creative Collective'};
 const row={kind:'articles',workspace:'Creative Collective',status:'Draft',payload:{draftType:'lead_reply',leadId:'lead'}};
 assert.equal(replyWorkspace(lead),'Creative Collective');assert.ok(replyMatches(row,lead));
 for(const mismatch of[{status:'Published'},{workspace:'Code Collective'},{payload:{draftType:'lead_reply',leadId:'other'}}])assert.equal(replyMatches({...row,...mismatch},lead),false);
});
test('Concurrent preparation uses one deterministic record id per lead',async()=>{
 const [a,b,c]=await Promise.all([replyId('one'),replyId('one'),replyId('two')]);assert.equal(a,b);assert.notEqual(a,c);assert.match(a,/^[0-9a-f]{8}-[0-9a-f]{4}-5[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
});
test('Private test view requires loopback AND an explicit server flag',()=>{
 assert.ok(privateStagingEnabled(true,'localhost'));assert.equal(privateStagingEnabled(false,'localhost'),false);assert.equal(privateStagingEnabled(true,'ourcollectives.github.io'),false);
});

const app=readFileSync(new URL('../app/scripts/app-index.js',import.meta.url),'utf8');
function setup(){
 const lead={id:'lead',workspace:'Creative Collective',is_test:true,contact_name:'<script>alert(1)</script>'};
 const ui={teamMode:true,role:'management',session:{user:{id:'founder'}}};
 const rows=new Map(),drafts=new Map(),busy=new Set();
 const ctx=vm.createContext({ui,nxPrivateStaging:true,cc11InquiryInbox:{userId:'founder',rows:[lead],managers:[{user_id:'founder',workspace:'Creative Collective'}]},nxReplyRows:rows,nxReplyDrafts:drafts,nxReplyBusy:busy,nxReplyLoadError:false,replyWorkspace,replyMatches,clarificationReply,replyId,esc:s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))});
 const start=app.indexOf('function nxCurrentInquiry('),end=app.indexOf('async function nxPrepareInquiryReply(');
 vm.runInContext(app.slice(start,end),ctx);return{ctx,lead,ui,rows,drafts,run:s=>vm.runInContext(s,ctx)};
}
test('Current reply panel escapes content and never offers send/publish',()=>{
 const x=setup();x.rows.set('lead',{id:'draft',kind:'articles',workspace:x.lead.workspace,status:'Draft',revision:2,payload:{draftType:'lead_reply',leadId:'lead',body:'</textarea><script>private</script>'}});
 const html=x.run('nxInquiryReplyPanel(nxCurrentInquiry("lead"))');assert.match(html,/&lt;\/textarea&gt;/);assert.doesNotMatch(html,/<script>/);assert.match(html,/Save reply draft/);assert.doesNotMatch(html,/>Send|>Publish/);
});
test('Private preview blocks changes to real leads and hides drafts after account switch',()=>{
 const x=setup();assert.ok(x.run('nxReplyAllowed(nxCurrentInquiry("lead"))'));x.lead.is_test=false;assert.equal(x.run('nxReplyAllowed(nxCurrentInquiry("lead"))'),false);
 x.lead.is_test=true;x.ui.role='partner';assert.equal(x.run('nxCurrentInquiry("lead")'),null);x.ui.role='management';x.ui.session.user.id='other';assert.equal(x.run('nxCurrentInquiry("lead")'),null);
});
test('Unsaved reply retains its original revision during a background reload',()=>{
 const x=setup();x.rows.set('lead',{id:'draft',kind:'articles',workspace:x.lead.workspace,status:'Draft',revision:8,payload:{draftType:'lead_reply',leadId:'lead',body:'Remote revision'}});x.drafts.set('lead',{revision:7,body:'Unsaved local edit'});
 const html=x.run('nxInquiryReplyPanel(nxCurrentInquiry("lead"))');assert.match(html,/data-revision="7"/);assert.match(html,/Unsaved local edit/);
});
