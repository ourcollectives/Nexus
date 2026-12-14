-- Additive, allowlisted pilot. Existing time-entry tables and Auth are retained.
create table collective_connect_private.nx_time_pilot_users (
 user_id uuid primary key references auth.users(id), enabled boolean not null default true
);
create table collective_connect_private.nx_time_sessions (
 id uuid primary key default gen_random_uuid(), owner_id uuid not null references auth.users(id),
 project_id uuid not null references public.cc5_records(id), workspace text not null, client_id uuid,
 state text not null check(state in ('working','paused','break','saved')),
 started_at timestamptz not null, segment_started_at timestamptz not null, ended_at timestamptz,
 work_ms bigint not null default 0 check(work_ms>=0), break_ms bigint not null default 0 check(break_ms>=0),
 pause_ms bigint not null default 0 check(pause_ms>=0), break_kind text, planned_seconds integer,
 breaks jsonb not null default '[]', revision integer not null default 1,
 timesheet_id uuid unique references public.cc5_records(id),
 check((state='saved')=(ended_at is not null)), check((state='saved')=(timesheet_id is not null)),
 check((state='break')=(break_kind is not null))
);
create unique index nx_one_active_time_session on collective_connect_private.nx_time_sessions(owner_id) where state<>'saved';
create table collective_connect_private.nx_time_commands (
 actor_id uuid not null references auth.users(id), request_id uuid not null,
 fingerprint jsonb not null, response jsonb not null, created_at timestamptz not null default now(),
 primary key(actor_id,request_id)
);
alter table collective_connect_private.nx_time_pilot_users enable row level security;
alter table collective_connect_private.nx_time_sessions enable row level security;
alter table collective_connect_private.nx_time_commands enable row level security;
revoke all on collective_connect_private.nx_time_pilot_users,collective_connect_private.nx_time_sessions,collective_connect_private.nx_time_commands from public,anon,authenticated;

create function collective_connect_private.nx_time_actor() returns uuid
language plpgsql stable security definer set search_path='' as $$
declare actor uuid:=auth.uid();begin
 if actor is null or not exists(select 1 from public.cc5_profiles where user_id=actor and active and role in ('management','hr','partner')) then
  raise exception 'Active staff sign-in required' using errcode='42501';end if;
 if not exists(select 1 from auth.sessions where id=(auth.jwt()->>'session_id')::uuid and user_id=actor) then
  raise exception 'Session is no longer active' using errcode='42501';end if;
 return actor;
end $$;
create function collective_connect_private.nx_time_can_track(p_project uuid) returns boolean
language sql stable security definer set search_path='' as $$
 select exists(select 1 from public.cc5_records project where project.id=p_project and project.kind='projects'
 and (collective_connect_private.nx_role(project.workspace) in ('management','hr')
 or collective_connect_private.nx_role(project.workspace)='partner' and exists(
 select 1 from public.cc5_records task where task.kind='tasks' and task.workspace=project.workspace
 and task.subject_user_id=auth.uid() and task.payload->>'projectId'=project.id::text)))
$$;
create function collective_connect_private.nx_time_snapshot(s collective_connect_private.nx_time_sessions,n timestamptz) returns jsonb
language sql stable security invoker set search_path='' as $$
 select jsonb_build_object('id',s.id,'project_id',s.project_id,'workspace',s.workspace,'state',s.state,
 'started_at',s.started_at,'ended_at',s.ended_at,'revision',s.revision,'timesheet_id',s.timesheet_id,
 'break_kind',s.break_kind,'planned_seconds',s.planned_seconds,'breaks',s.breaks,
 'segment_ms',case when s.state<>'saved' then greatest(0,floor(extract(epoch from(n-s.segment_started_at))*1000)) else 0 end,
 'work_ms',s.work_ms+case when s.state='working' then greatest(0,floor(extract(epoch from(n-s.segment_started_at))*1000)) else 0 end,
 'break_ms',s.break_ms+case when s.state='break' then greatest(0,floor(extract(epoch from(n-s.segment_started_at))*1000)) else 0 end,
 'pause_ms',s.pause_ms+case when s.state='paused' then greatest(0,floor(extract(epoch from(n-s.segment_started_at))*1000)) else 0 end,
 'server_now',n)
$$;
create function collective_connect_private.nx_timer_state() returns jsonb
language plpgsql security definer set search_path='' as $$
declare actor uuid; s collective_connect_private.nx_time_sessions;begin
 actor:=collective_connect_private.nx_time_actor();
 if not exists(select 1 from collective_connect_private.nx_time_pilot_users where user_id=actor and enabled) then
  return jsonb_build_object('enabled',false,'active',null);end if;
 select * into s from collective_connect_private.nx_time_sessions where owner_id=actor and state<>'saved';
 if found and not collective_connect_private.nx_time_can_track(s.project_id) then raise exception 'Project access removed; ask Management to review the active session' using errcode='42501';end if;
 return jsonb_build_object('enabled',true,'active',case when s.id is null then null else collective_connect_private.nx_time_snapshot(s,clock_timestamp()) end);
end $$;
create function collective_connect_private.nx_timer_command(p_action text,p_request uuid,p_session uuid,p_project uuid,p_revision integer,p_break text,p_lunch integer) returns jsonb
language plpgsql security definer set search_path='' as $$
declare actor uuid; s collective_connect_private.nx_time_sessions; project public.cc5_records;
 prior collective_connect_private.nx_time_commands; n timestamptz; delta bigint; fingerprint jsonb; result jsonb;
 record_id uuid; person text;begin
 actor:=collective_connect_private.nx_time_actor();
 if not exists(select 1 from collective_connect_private.nx_time_pilot_users where user_id=actor and enabled) then raise exception 'Time tracking is not enabled for this pilot account' using errcode='42501';end if;
 if p_request is null or p_action not in ('start','pause','resume','break','end_break','stop') or p_action is null then raise exception 'Invalid timer command';end if;
 fingerprint:=jsonb_build_object('action',p_action,'session',p_session,'project',p_project,'revision',p_revision,'break',p_break,'lunch',p_lunch);
 perform pg_advisory_xact_lock(hashtextextended('nexus-time:'||actor::text,0));
 select * into prior from collective_connect_private.nx_time_commands where actor_id=actor and request_id=p_request;
 if found then
  if prior.fingerprint is distinct from fingerprint then raise exception 'Request ID belongs to a different command';end if;
  return prior.response;
 end if;
 n:=clock_timestamp();
 if p_action='start' then
  if p_session is not null or p_project is null then raise exception 'Choose one project to start';end if;
  if not collective_connect_private.nx_time_can_track(p_project) then raise exception 'Project is not assigned or authorized' using errcode='42501';end if;
  if exists(select 1 from collective_connect_private.nx_time_sessions where owner_id=actor and state<>'saved') then raise exception 'An active session already exists. Refresh to resume it.';end if;
  select * into project from public.cc5_records where id=p_project;
  insert into collective_connect_private.nx_time_sessions(owner_id,project_id,workspace,client_id,state,started_at,segment_started_at)
   values(actor,p_project,project.workspace,project.client_id,'working',n,n) returning * into s;
 else
  select * into s from collective_connect_private.nx_time_sessions where id=p_session and owner_id=actor for update;
  if not found then raise exception 'Session not found or not owned by this account' using errcode='42501';end if;
  if not collective_connect_private.nx_time_can_track(s.project_id) then raise exception 'Project access removed' using errcode='42501';end if;
  if s.state='saved' then
   if p_action<>'stop' then raise exception 'Session is already saved';end if;
  else
   if p_revision is distinct from s.revision then raise exception 'Timer changed in another tab. Refresh before retrying.' using errcode='40001';end if;
   if p_project is not null and p_project<>s.project_id then raise exception 'Active project cannot be changed';end if;
   if p_action='pause' and s.state<>'working' or p_action='resume' and s.state<>'paused'
     or p_action='break' and s.state<>'working' or p_action='end_break' and s.state<>'break' then raise exception 'Invalid timer state transition';end if;
   if p_action='break' then
    if p_break is null or p_break not in ('coffee1','coffee2','lunch') or coalesce(p_lunch,0) not in (30,45,60) then raise exception 'Invalid break';end if;
    if exists(select 1 from jsonb_array_elements(s.breaks) b where b->>'type'=p_break) then raise exception 'This break was already taken';end if;
   end if;
   delta:=greatest(0,floor(extract(epoch from(n-s.segment_started_at))*1000));
   if s.state='working' then s.work_ms:=s.work_ms+delta;
   elsif s.state='paused' then s.pause_ms:=s.pause_ms+delta;
   else
    s.break_ms:=s.break_ms+delta;
    s.breaks:=s.breaks||jsonb_build_array(jsonb_build_object('type',s.break_kind,'seconds',floor(delta/1000.0),'durationMs',delta,'start',extract(epoch from s.segment_started_at)*1000,'ended',extract(epoch from n)*1000,'plannedSeconds',s.planned_seconds));
   end if;
   s.break_kind:=null;s.planned_seconds:=null;
   s.state:=case p_action when 'pause' then 'paused' when 'break' then 'break' when 'stop' then 'saved' else 'working' end;
   if p_action='break' then s.break_kind:=p_break;s.planned_seconds:=case when p_break='lunch' then p_lunch*60 else 900 end;end if;
   s.segment_started_at:=n;s.revision:=s.revision+1;
   if p_action='stop' then
    s.ended_at:=n;record_id:=gen_random_uuid();s.timesheet_id:=record_id;
    select display_name into person from public.cc5_profiles where user_id=actor;
    insert into public.cc5_records(id,kind,workspace,status,client_id,subject_user_id,created_by,payload)
    values(record_id,'times',s.workspace,'Draft',s.client_id,actor,actor,jsonb_build_object(
     'member',coalesce(person,'Team member'),'projectId',s.project_id,'date',(s.started_at at time zone 'Asia/Manila')::date,
     'hours',round(s.work_ms/3600000.0,4),'workSeconds',floor(s.work_ms/1000.0),'breakSeconds',floor(s.break_ms/1000.0),
     'pauseSeconds',floor(s.pause_ms/1000.0),'workMs',s.work_ms,'breakMs',s.break_ms,'pauseMs',s.pause_ms,'breaks',s.breaks,
     'startedAt',s.started_at,'endedAt',s.ended_at,'timerSessionId',s.id,'timeSource','server_timer',
     'note','Server-timed session. Pauses and breaks excluded.'));
   end if;
   update collective_connect_private.nx_time_sessions set state=s.state,segment_started_at=s.segment_started_at,
    work_ms=s.work_ms,break_ms=s.break_ms,pause_ms=s.pause_ms,break_kind=s.break_kind,planned_seconds=s.planned_seconds,
    breaks=s.breaks,revision=s.revision,ended_at=s.ended_at,timesheet_id=s.timesheet_id where id=s.id;
  end if;
 end if;
 result:=collective_connect_private.nx_time_snapshot(s,n);
 insert into collective_connect_private.nx_time_commands(actor_id,request_id,fingerprint,response) values(actor,p_request,fingerprint,result);
 return result;
end $$;

create function public.nx_timer_state() returns jsonb language sql security invoker set search_path='' as $$select collective_connect_private.nx_timer_state()$$;
create function public.nx_timer_command(action text,request_id uuid,session_id uuid default null,project_id uuid default null,expected_revision integer default null,break_kind text default null,lunch_minutes integer default 60)
returns jsonb language sql security invoker set search_path='' as $$select collective_connect_private.nx_timer_command(action,request_id,session_id,project_id,expected_revision,break_kind,lunch_minutes)$$;
revoke all on function collective_connect_private.nx_time_actor(),collective_connect_private.nx_time_can_track(uuid),collective_connect_private.nx_time_snapshot(collective_connect_private.nx_time_sessions,timestamptz),collective_connect_private.nx_timer_state(),collective_connect_private.nx_timer_command(text,uuid,uuid,uuid,integer,text,integer),public.nx_timer_state(),public.nx_timer_command(text,uuid,uuid,uuid,integer,text,integer) from public,anon,authenticated;
grant execute on function collective_connect_private.nx_timer_state(),collective_connect_private.nx_timer_command(text,uuid,uuid,uuid,integer,text,integer),public.nx_timer_state(),public.nx_timer_command(text,uuid,uuid,uuid,integer,text,integer) to authenticated;

-- Derived time cannot be forged through the generic records API. Status/note
-- review stays in the existing workflow. This trigger intentionally is INVOKER.
create function collective_connect_private.nx_guard_timer_record() returns trigger
language plpgsql security invoker set search_path='' as $$begin
 if tg_op='INSERT' then
  if new.payload ? 'timerSessionId' and current_user<>'postgres' then raise exception 'Timer entries are server managed' using errcode='42501';end if;
 elsif old.payload ? 'timerSessionId' then
  if new.kind<>old.kind or new.subject_user_id is distinct from old.subject_user_id or
    (new.payload-'status'-'note') is distinct from (old.payload-'status'-'note') then
   raise exception 'Recorded timer totals and ownership are immutable' using errcode='42501';end if;
 elsif new.payload ? 'timerSessionId' then raise exception 'Cannot attach a timer session to a manual entry' using errcode='42501';
 end if;return new;
end $$;
revoke all on function collective_connect_private.nx_guard_timer_record() from public,anon,authenticated;
create trigger nx_timer_record_guard before insert or update on public.cc5_records for each row execute function collective_connect_private.nx_guard_timer_record();
