-- EduLink security and workflow hardening migration (run after the two earlier migrations).
create extension if not exists pgcrypto;

-- A membership is provisioned only by a trusted dashboard/database administrator.
-- Users may read their own active memberships; clients cannot grant themselves roles.
revoke insert, update, delete on public.school_memberships from anon, authenticated;
grant select on public.school_memberships to authenticated;

create table if not exists public.edulink_audit_log (
  id uuid primary key default gen_random_uuid(),
  school_id text not null,
  actor_id uuid not null default auth.uid() references auth.users(id),
  operation text not null,
  collection text not null,
  record_id text not null,
  occurred_at timestamptz not null default now()
);
alter table public.edulink_audit_log enable row level security;
drop policy if exists "school leadership read audit" on public.edulink_audit_log;
create policy "school leadership read audit" on public.edulink_audit_log
for select to authenticated using (exists (
  select 1 from public.school_memberships m where m.user_id=auth.uid()
  and m.school_id=edulink_audit_log.school_id and m.is_active
  and m.role in ('principal','deputy_principal','system_admin')
));
grant select on public.edulink_audit_log to authenticated;

create or replace function public.edulink_audit_record_change()
returns trigger language plpgsql security definer set search_path=public as $$
begin
  insert into public.edulink_audit_log(school_id,actor_id,operation,collection,record_id)
  values(coalesce(new.school_id,old.school_id),auth.uid(),tg_op,
         coalesce(new.collection,old.collection),coalesce(new.id,old.id));
  if tg_op='DELETE' then return old; else return new; end if;
end $$;
drop trigger if exists edulink_records_audit on public.edulink_records;
create trigger edulink_records_audit after insert or update or delete on public.edulink_records
for each row execute function public.edulink_audit_record_change();

-- Replace broad policies with an explicit role matrix. Website administrators manage
-- website content only. System administrators handle school registration records,
-- not learner marks, attendance, or finance.
drop policy if exists "records read by authorised school role" on public.edulink_records;
drop policy if exists "records insert by authorised role" on public.edulink_records;
drop policy if exists "records update by authorised role" on public.edulink_records;
drop policy if exists "records delete by leadership" on public.edulink_records;

create policy "records read by authorised school role" on public.edulink_records
for select to authenticated using (exists (
  select 1 from public.school_memberships m
  where m.user_id=auth.uid() and m.school_id=edulink_records.school_id and m.is_active
  and (
    (m.role='system_admin' and collection in ('pendingSchools','schools','pendingUsers','notifications'))
    or (m.role='website_admin' and collection in ('websites','schools'))
    or (m.role in ('principal','deputy_principal'))
    or (m.role='secretary' and collection in ('applications','pendingUsers','notifications','calendar','students','schools'))
    or (m.role='accountant' and collection in ('payments','students','schools','notifications'))
    or (m.role='teacher' and collection in ('students','assignments','assignmentSubmissions','chats','resources','calendar','notifications'))
    or (m.role='parent' and (
      (collection in ('students','applications','payments') and lower(coalesce(payload->>'parentEmail',''))=lower((select email from auth.users where id=auth.uid())))
      or collection in ('notifications','calendar','feedback','schools','websites')
    ))
    or (m.role='student' and (
      (collection='students' and payload->>'userId'=auth.uid()::text)
      or collection in ('assignments','assignmentSubmissions','chats','resources','calendar','notifications','schools','websites')
    ))
  )
));

create policy "records insert by authorised role" on public.edulink_records
for insert to authenticated with check (exists (
  select 1 from public.school_memberships m
  where m.user_id=auth.uid() and m.school_id=edulink_records.school_id and m.is_active
  and (
    (m.role='system_admin' and collection in ('pendingSchools','schools','pendingUsers','notifications'))
    or (m.role='website_admin' and collection='websites')
    or (m.role in ('principal','deputy_principal'))
    or (m.role='secretary' and collection in ('applications','pendingUsers','notifications','calendar','students'))
    or (m.role='teacher' and collection in ('students','assignments','assignmentSubmissions','chats','resources'))
    or (m.role='accountant' and collection='payments')
    or (m.role='parent' and collection in ('applications','feedback') and lower(coalesce(payload->>'parentEmail',''))=lower((select email from auth.users where id=auth.uid())))
    or (m.role='student' and collection in ('assignmentSubmissions','chats'))
  )
));

create policy "records update by authorised role" on public.edulink_records
for update to authenticated using (exists (
  select 1 from public.school_memberships m
  where m.user_id=auth.uid() and m.school_id=edulink_records.school_id and m.is_active
  and (
    (m.role='system_admin' and collection in ('pendingSchools','schools','pendingUsers','notifications'))
    or (m.role='website_admin' and collection='websites')
    or (m.role in ('principal','deputy_principal'))
    or (m.role='secretary' and collection in ('applications','pendingUsers','notifications','calendar','students'))
    or (m.role='teacher' and collection in ('students','assignments','assignmentSubmissions','chats','resources'))
    or (m.role='accountant' and collection='payments')
    or (m.role='parent' and collection in ('applications','feedback') and lower(coalesce(payload->>'parentEmail',''))=lower((select email from auth.users where id=auth.uid())))
    or (m.role='student' and collection in ('assignmentSubmissions','chats'))
  )
)) with check (exists (
  select 1 from public.school_memberships m
  where m.user_id=auth.uid() and m.school_id=edulink_records.school_id and m.is_active
  and (
    (m.role='system_admin' and collection in ('pendingSchools','schools','pendingUsers','notifications'))
    or (m.role='website_admin' and collection='websites')
    or (m.role in ('principal','deputy_principal'))
    or (m.role='secretary' and collection in ('applications','pendingUsers','notifications','calendar','students'))
    or (m.role='teacher' and collection in ('students','assignments','assignmentSubmissions','chats','resources'))
    or (m.role='accountant' and collection='payments')
    or (m.role='parent' and collection in ('applications','feedback') and lower(coalesce(payload->>'parentEmail',''))=lower((select email from auth.users where id=auth.uid())))
    or (m.role='student' and collection in ('assignmentSubmissions','chats'))
  )
));

create policy "records delete by authorised leadership" on public.edulink_records
for delete to authenticated using (exists (
  select 1 from public.school_memberships m where m.user_id=auth.uid()
  and m.school_id=edulink_records.school_id and m.is_active
  and (m.role in ('principal','deputy_principal') or (m.role='system_admin' and collection in ('pendingSchools','schools','pendingUsers')))
));

-- Parent and student insert/update rules must not permit writing another account's identity.
-- The collection-level JSON model still requires the app to enforce child/class ownership
-- for nested attendance and assessment objects; this migration does not pretend otherwise.
