-- Keep measured drafts in the existing approval lifecycle, without emails.
create function collective_connect_private.nx_submit_timer_entry(p_timesheet uuid,p_revision integer,p_request uuid) returns jsonb
language plpgsql security definer set search_path='' as $$
declare actor uuid; s collective_connect_private.nx_time_sessions; entry public.cc5_records;
 prior collective_connect_private.nx_time_commands; fingerprint jsonb; approval uuid; result jsonb; person text;
begin
 actor:=collective_connect_private.nx_time_actor();
 if p_request is null or not exists(select 1 from collective_connect_private.nx_time_pilot_users where user_id=actor and enabled) then raise exception 'Timer pilot access required' using errcode='42501';end if;
 perform pg_advisory_xact_lock(hashtextextended('nexus-time:'||actor::text,0));
 fingerprint:=jsonb_build_object('action','submit_time','record',p_timesheet,'revision',p_revision);
 select * into prior from collective_connect_private.nx_time_commands where actor_id=actor and request_id=p_request;
 if found then
  if prior.fingerprint is distinct from fingerprint then raise exception 'Request ID belongs to a different command';end if;
  return prior.response;
 end if;
 select * into s from collective_connect_private.nx_time_sessions where timesheet_id=p_timesheet and owner_id=actor and state='saved' for update;
 if not found or not collective_connect_private.nx_time_can_track(s.project_id) then raise exception 'Timesheet is not owned or authorized' using errcode='42501';end if;
 select * into entry from public.cc5_records where id=p_timesheet and kind='times' for update;
 if entry.status not in ('Draft','Returned','Submitted') then raise exception 'This timesheet cannot be submitted';end if;
 if entry.status<>'Submitted' then
  if entry.revision is distinct from p_revision then raise exception 'Timesheet changed. Refresh before submitting.' using errcode='40001';end if;
  update public.cc5_records set status='Submitted',payload=payload||jsonb_build_object('status','Submitted') where id=p_timesheet;
 end if;
 select id into approval from public.cc5_records where kind='approvals' and workspace=entry.workspace and status='Pending'
  and payload->>'type'='Timesheet' and payload->>'ref'=p_timesheet::text limit 1;
 if approval is null then
  approval:=gen_random_uuid();select display_name into person from public.cc5_profiles where user_id=actor;
  insert into public.cc5_records(id,kind,workspace,status,client_id,created_by,payload)
  values(approval,'approvals',entry.workspace,'Pending',entry.client_id,actor,jsonb_build_object(
   'title','Timesheet · '||coalesce(person,'Team member'),'type','Timesheet','ref',p_timesheet,
   'requester',coalesce(person,'Team member'),'date',(clock_timestamp() at time zone 'Asia/Manila')::date));
 end if;
 result:=jsonb_build_object('timesheet_id',p_timesheet,'approval_id',approval,'status','Submitted');
 insert into collective_connect_private.nx_time_commands(actor_id,request_id,fingerprint,response) values(actor,p_request,fingerprint,result);
 return result;
end $$;
create function public.nx_submit_timer_entry(timesheet_id uuid,expected_revision integer,request_id uuid) returns jsonb
language sql security invoker set search_path='' as $$select collective_connect_private.nx_submit_timer_entry(timesheet_id,expected_revision,request_id)$$;
revoke all on function collective_connect_private.nx_submit_timer_entry(uuid,integer,uuid),public.nx_submit_timer_entry(uuid,integer,uuid) from public,anon,authenticated;
grant execute on function collective_connect_private.nx_submit_timer_entry(uuid,integer,uuid),public.nx_submit_timer_entry(uuid,integer,uuid) to authenticated;

create or replace function collective_connect_private.nx_guard_timer_record() returns trigger
language plpgsql security invoker set search_path='' as $$begin
 if tg_op='INSERT' then
  if (new.payload ? 'timerSessionId' or new.payload->>'timeSource'='server_timer') and current_user<>'postgres' then raise exception 'Timer entries are server managed' using errcode='42501';end if;
 elsif old.payload ? 'timerSessionId' then
  if new.kind<>old.kind or new.subject_user_id is distinct from old.subject_user_id or
    (new.payload-'status'-'note') is distinct from (old.payload-'status'-'note') then
   raise exception 'Recorded timer totals and ownership are immutable' using errcode='42501';end if;
 elsif new.payload ? 'timerSessionId' or new.payload->>'timeSource'='server_timer' then
  raise exception 'Cannot attach a timer session to a manual entry' using errcode='42501';
 end if;return new;
end $$;
revoke all on function collective_connect_private.nx_guard_timer_record() from public,anon,authenticated;
