// Server RPC is authoritative. Browser timestamps are display-only and never sent.
export function serverTimerView(row,monotonicNow=performance.now()){
 if(!row||row.state==='saved')return null;
 return {serverOwned:true,id:row.id,revision:row.revision,projectId:row.project_id,workspace:row.workspace,
  status:row.state,start:Date.parse(row.started_at),breakType:row.break_kind,
  plannedSeconds:Number(row.planned_seconds)||null,breakStart:row.state==='break'?Date.parse(row.server_now)-Number(row.segment_ms):null,
  breaks:row.breaks||[],notifiedBreak:{},sampledAt:monotonicNow,
  serverWorkMs:Number(row.work_ms),serverBreakMs:Number(row.break_ms),serverPauseMs:Number(row.pause_ms),segmentMs:Number(row.segment_ms)};
}
export function serverWorkSeconds(timer,monotonicNow=performance.now()){
 return Math.floor((timer.serverWorkMs+(timer.status==='working'?Math.max(0,monotonicNow-timer.sampledAt):0))/1000);
}
export function serverBreakSeconds(timer,monotonicNow=performance.now()){
 return timer.status==='break'?Math.floor((timer.segmentMs+Math.max(0,monotonicNow-timer.sampledAt))/1000):0;
}
export class ServerTimerClient{
 constructor(rpc,makeId=()=>crypto.randomUUID()){this.rpc=rpc;this.makeId=makeId;this.generation=0;this.sequence=0;this.reset();}
 reset(){this.generation++;this.sequence++;this.enabled=false;this.active=null;this.pending=null;this.busy=false;}
 async load(){
  const generation=this.generation,sequence=++this.sequence;
  const result=await this.rpc('nx_timer_state',{});
  if(generation!==this.generation||sequence!==this.sequence)return false;
  if(result.error)throw result.error;
  this.enabled=result.data?.enabled===true;this.active=result.data?.active||null;return true;
 }
 async command(action,{projectId=null,breakKind=null,lunchMinutes=60}={}){
  if(this.busy)throw Error('A timer change is already pending.');
  const generation=this.generation;
  const args={action,session_id:action==='start'?null:this.active?.id||null,project_id:action==='start'?projectId:null,
   expected_revision:action==='start'?null:this.active?.revision??null,break_kind:breakKind,lunch_minutes:lunchMinutes};
  const key=JSON.stringify(args);
  if(this.pending?.key!==key)this.pending={key,id:this.makeId()};
  this.busy=true;
  try{
   const result=await this.rpc('nx_timer_command',{...args,request_id:this.pending.id});
   if(generation!==this.generation)return null;
   if(result.error){if(result.error.code==='40001'){this.pending=null;await this.load();}throw result.error;}
   this.pending=null;await this.load();return generation===this.generation?result.data:null;
  }finally{if(generation===this.generation)this.busy=false;}
 }
}
