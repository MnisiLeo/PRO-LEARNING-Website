-- PRO LEARNING: platform System Admin + school-scoped Website Admin roles
-- Additive, idempotent migration. Run AFTER the existing core/security migrations.
-- This script does not create Auth passwords. Passwords are managed by Supabase Auth.

begin;

create extension if not exists pgcrypto;

-- Global System Admin identity. Website Admins remain school-scoped in school_memberships
-- because the current website login checks the selected school's active membership.
create table if not exists public.platform_roles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null check (role = 'system_admin'),
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.platform_roles enable row level security;
revoke all on public.platform_roles from anon, authenticated;
grant select on public.platform_roles to authenticated;
drop policy if exists "users read own platform role" on public.platform_roles;
create policy "users read own platform role" on public.platform_roles
  for select to authenticated using (user_id = auth.uid());

create or replace function public.edulink_is_platform_admin()
returns boolean
language sql
stable
security definer
set search_path = public
set row_security = off
as $$
  select exists (
    select 1
    from public.platform_roles p
    where p.user_id = auth.uid()
      and p.role = 'system_admin'
      and p.is_active = true
  );
$$;
revoke all on function public.edulink_is_platform_admin() from public, anon;
grant execute on function public.edulink_is_platform_admin() to authenticated;

-- Ensure the known System Admin account remains active globally.
insert into public.platform_roles (user_id, role, is_active)
values ('fae511d4-1dce-494f-9738-2a4cc49e7f5a', 'system_admin', true)
on conflict (user_id) do update
set role = excluded.role, is_active = true;

-- Global System Admin may manage only the platform school registry collections.
-- Existing school-member System Admin permissions are removed from the school role matrix below.
drop policy if exists "platform admin read school registry" on public.edulink_records;
create policy "platform admin read school registry" on public.edulink_records
  for select to authenticated
  using (public.edulink_is_platform_admin() and collection in ('schools','pendingSchools'));

drop policy if exists "platform admin insert school registry" on public.edulink_records;
create policy "platform admin insert school registry" on public.edulink_records
  for insert to authenticated
  with check (public.edulink_is_platform_admin() and collection in ('schools','pendingSchools'));

drop policy if exists "platform admin update school registry" on public.edulink_records;
create policy "platform admin update school registry" on public.edulink_records
  for update to authenticated
  using (public.edulink_is_platform_admin() and collection in ('schools','pendingSchools'))
  with check (public.edulink_is_platform_admin() and collection in ('schools','pendingSchools'));

drop policy if exists "platform admin delete school registry" on public.edulink_records;
create policy "platform admin delete school registry" on public.edulink_records
  for delete to authenticated
  using (public.edulink_is_platform_admin() and collection in ('schools','pendingSchools'));

-- Replace the school-role policies so a school_memberships row cannot grant a local
-- System Admin role broad access. Website Admin is restricted to website content.
drop policy if exists "records read by authorised school role" on public.edulink_records;
create policy "records read by authorised school role" on public.edulink_records
for select to authenticated using (exists (
  select 1 from public.school_memberships m
  where m.user_id = auth.uid()
    and m.school_id = edulink_records.school_id
    and m.is_active
    and (
      m.role in ('principal','deputy_principal')
      or (m.role = 'website_admin' and collection in ('websites','schools'))
      or (m.role = 'secretary' and collection in ('applications','pendingUsers','notifications','calendar','students','schools'))
      or (m.role = 'accountant' and collection in ('payments','students','schools','notifications'))
      or (m.role = 'teacher' and collection in ('students','assignments','assignmentSubmissions','chats','resources','calendar','notifications'))
      or (m.role = 'parent' and (
        (collection in ('students','applications','payments') and lower(coalesce(payload->>'parentEmail','')) = lower((select email from auth.users where id = auth.uid())))
        or collection in ('notifications','calendar','feedback','schools','websites')
      ))
      or (m.role = 'student' and (
        (collection = 'students' and payload->>'userId' = auth.uid()::text)
        or collection in ('assignments','assignmentSubmissions','chats','resources','calendar','notifications','schools','websites')
      ))
    )
));

drop policy if exists "records insert by authorised role" on public.edulink_records;
create policy "records insert by authorised role" on public.edulink_records
for insert to authenticated with check (exists (
  select 1 from public.school_memberships m
  where m.user_id = auth.uid()
    and m.school_id = edulink_records.school_id
    and m.is_active
    and (
      m.role in ('principal','deputy_principal')
      or (m.role = 'website_admin' and collection = 'websites')
      or (m.role = 'secretary' and collection in ('applications','pendingUsers','notifications','calendar','students'))
      or (m.role = 'teacher' and collection in ('students','assignments','assignmentSubmissions','chats','resources'))
      or (m.role = 'accountant' and collection = 'payments')
      or (m.role = 'parent' and collection in ('applications','feedback') and lower(coalesce(payload->>'parentEmail','')) = lower((select email from auth.users where id = auth.uid())))
      or (m.role = 'student' and collection in ('assignmentSubmissions','chats'))
    )
));

drop policy if exists "records update by authorised role" on public.edulink_records;
create policy "records update by authorised role" on public.edulink_records
for update to authenticated
using (exists (
  select 1 from public.school_memberships m
  where m.user_id = auth.uid()
    and m.school_id = edulink_records.school_id
    and m.is_active
    and (
      m.role in ('principal','deputy_principal')
      or (m.role = 'website_admin' and collection = 'websites')
      or (m.role = 'secretary' and collection in ('applications','pendingUsers','notifications','calendar','students'))
      or (m.role = 'teacher' and collection in ('students','assignments','assignmentSubmissions','chats','resources'))
      or (m.role = 'accountant' and collection = 'payments')
      or (m.role = 'parent' and collection in ('applications','feedback') and lower(coalesce(payload->>'parentEmail','')) = lower((select email from auth.users where id = auth.uid())))
      or (m.role = 'student' and collection in ('assignmentSubmissions','chats'))
    )
))
with check (exists (
  select 1 from public.school_memberships m
  where m.user_id = auth.uid()
    and m.school_id = edulink_records.school_id
    and m.is_active
    and (
      m.role in ('principal','deputy_principal')
      or (m.role = 'website_admin' and collection = 'websites')
      or (m.role = 'secretary' and collection in ('applications','pendingUsers','notifications','calendar','students'))
      or (m.role = 'teacher' and collection in ('students','assignments','assignmentSubmissions','chats','resources'))
      or (m.role = 'accountant' and collection = 'payments')
      or (m.role = 'parent' and collection in ('applications','feedback') and lower(coalesce(payload->>'parentEmail','')) = lower((select email from auth.users where id = auth.uid())))
      or (m.role = 'student' and collection in ('assignmentSubmissions','chats'))
    )
));

drop policy if exists "records delete by authorised leadership" on public.edulink_records;
create policy "records delete by authorised leadership" on public.edulink_records
for delete to authenticated using (exists (
  select 1 from public.school_memberships m
  where m.user_id = auth.uid()
    and m.school_id = edulink_records.school_id
    and m.is_active
    and m.role in ('principal','deputy_principal')
));

commit;

-- WEBSITE ADMIN ACCOUNT PROVISIONING (run separately after creating the Auth user):
-- 1. Create the Website Admin user in Supabase Dashboard > Authentication > Users.
-- 2. Replace the email below with that exact Auth email, then run this block separately.
-- 3. This grants the same Website Admin account access to both school websites.
--    To grant access to only one school, remove the other VALUES row.
--
-- do $$
-- declare v_user_id uuid;
-- begin
--   select id into v_user_id from auth.users where lower(email) = lower('REPLACE_WITH_WEBSITE_ADMIN_EMAIL');
--   if v_user_id is null then
--     raise exception 'No Supabase Auth user found for that email. Create the Auth user first.';
--   end if;
--   insert into public.school_memberships (user_id, school_id, role, is_active)
--   values
--     (v_user_id, 'S1', 'website_admin', true),
--     (v_user_id, 'S2', 'website_admin', true)
--   on conflict (user_id, school_id, role)
--   do update set is_active = true;
-- end $$;
