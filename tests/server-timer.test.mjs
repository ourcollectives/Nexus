import test from 'node:test';
import assert from 'node:assert/strict';
import {ServerTimerClient,serverTimerView,serverWorkSeconds,serverBreakSeconds} from '../app/scripts/server-timer.js';
const row={id:'session',project_id:'project',revision:1,state:'working',started_at:'2026-12-14T00:00:00Z',server_now:'2026-12-14T00:00:10Z',work_ms:10000,break_ms:0,pause_ms:0,segment_ms:10000,breaks:[]};
test('Display advances by monotonic elapsed time, not an editable wall clock',()=>{
 const t=serverTimerView(row,100);assert.equal(serverWorkSeconds(t,2100),12);assert.equal(serverWorkSeconds(t,0),10);
});
test('Paused time and breaks never increase work hours',()=>{
 for(const state of['paused','break']){const t=serverTimerView({...row,state},100);assert.equal(serverWorkSeconds(t,5100),10);}
 const t=serverTimerView({...row,state:'break',segment_ms:3000,break_kind:'coffee1'},100);assert.equal(serverBreakSeconds(t,2100),5);
});
test('A lost start response is retried with the same request ID',async()=>{
 let attempts=0;const requests=[];
 const c=new ServerTimerClient(async(name,args)=>{
  if(name==='nx_timer_state')return {data:{enabled:true,active:row}};
  requests.push(args);if(++attempts===1)throw Error('Response lost');return {data:row};
 },()=> 'stable-request');
 await assert.rejects(c.command('start',{projectId:'project'}),/Response lost/);await c.command('start',{projectId:'project'});
 assert.equal(requests.length,2);assert.deepEqual(requests[0],requests[1]);assert.equal(c.active.id,'session');
 assert.equal('work_ms' in requests[0],false);assert.equal('started_at' in requests[0],false);
});
test('Cross-tab conflict reloads authoritative state before reporting the stale action',async()=>{
 const c=new ServerTimerClient(async name=>name==='nx_timer_state'?{data:{enabled:true,active:{...row,state:'paused',revision:2}}}:{error:{code:'40001',message:'Timer changed'}});
 c.active=row;await assert.rejects(c.command('pause'));assert.equal(c.active.state,'paused');assert.equal(c.active.revision,2);assert.equal(c.pending,null);
});
test('Sign-out/account change discards an in-flight timer response',async()=>{
 let release;const c=new ServerTimerClient(()=>new Promise(resolve=>{release=resolve}));const pending=c.load();c.reset();release({data:{enabled:true,active:row}});assert.equal(await pending,false);assert.equal(c.active,null);assert.equal(c.enabled,false);
});
test('Double clicks cannot create a second simultaneous request',async()=>{
 let release,calls=0;const c=new ServerTimerClient(async name=>{if(name==='nx_timer_state')return {data:{enabled:true,active:row}};calls++;return new Promise(resolve=>{release=resolve})});
 const first=c.command('start',{projectId:'project'});await assert.rejects(c.command('start',{projectId:'project'}),/pending/);release({data:row});await first;assert.equal(calls,1);
});
