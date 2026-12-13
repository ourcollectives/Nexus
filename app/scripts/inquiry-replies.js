// Reply drafts use existing RLS-protected Nexus records. No AI or email service.
export function replyWorkspace(lead){return lead.routed_workspace||lead.workspace;}
export function replyMatches(record,lead){
 return record?.kind==='articles'&&record.status==='Draft'&&record.workspace===replyWorkspace(lead)&&record.payload?.draftType==='lead_reply'&&record.payload.leadId===lead.id;
}
export function clarificationReply(lead){
 return `DRAFT — HUMAN REVIEW REQUIRED\n\nHi ${lead.contact_name||'there'},\n\nThank you for reaching out to ${replyWorkspace(lead)}. To help us understand your request, could you share:\n\n1. Your goals and intended audience.\n2. The deliverables or support you need.\n3. Your target date and any fixed milestones.\n4. Your budget or budget range.\n5. Any existing materials or references.\n\nOnce we have these details, we can outline the next step.\n\nBest,\nThe Collectives team`;
}
export async function replyId(leadId){
 const hash=new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode('nexus:lead-reply:v1:'+leadId)));
 hash[6]=(hash[6]&15)|80;hash[8]=(hash[8]&63)|128;
 const h=[...hash.slice(0,16)].map(x=>x.toString(16).padStart(2,'0')).join('');
 return `${h.slice(0,8)}-${h.slice(8,12)}-${h.slice(12,16)}-${h.slice(16,20)}-${h.slice(20)}`;
}
export function privateStagingEnabled(flag,hostname){return flag===true&&['localhost','127.0.0.1','[::1]'].includes(hostname);}

export function createSessionBoundary({clear,render,signal,remoteSignOut,prepareSignOut,onError}){
 let epoch=0,blocked=false;
 return {
  ticket:()=>epoch,
  current:ticket=>ticket===epoch&&!blocked,
  signedIn:()=>{if(blocked)epoch++;blocked=false;},
  isBlocked:()=>blocked,
  clear(){epoch++;blocked=true;clear();render();},
  async signOut(){
   const revoke=prepareSignOut?.()||remoteSignOut;
   this.clear(); // Remove private DOM and in-memory state before any network await.
   signal();
   const logoutEpoch=epoch;
   try{const result=await revoke();if(result?.error&&epoch===logoutEpoch)onError();}catch{if(epoch===logoutEpoch)onError();}
  }
 };
}
