-- EduLink core cloud data layer. Run in Supabase SQL Editor.
create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  email text not null default '',
  phone text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.school_memberships (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  school_id text not null,
  role text not null check (role in ('system_admin','website_admin','principal','deputy_principal','teacher','accountant','secretary','parent','student')),
  assigned_class text,
  is_active boolean not null default false,
  created_at timestamptz not null default now(),
  unique(user_id, school_id, role)
);
create index if not exists school_memberships_user_active_idx on public.school_memberships(user_id, is_active);

create table if not exists public.edulink_records (
  id text not null,
  school_id text not null,
  collection text not null check (collection in (
    'students','applications','payments','notifications','calendar','pendingUsers',
    'feedback','suggestions','results','assignments','assignmentSubmissions',
    'chats','resources','pendingSchools','schools','websites'
  )),
  payload jsonb not null default '{}'::jsonb,
  updated_by uuid not null default auth.uid() references auth.users(id),
  updated_at timestamptz not null default now(),
  primary key (school_id, collection, id)
);
create index if not exists edulink_records_school_collection_idx on public.edulink_records(school_id, collection);

alter table public.profiles enable row level security;
drop policy if exists \"users read own profile\" on public.profiles;
create policy \"users read own profile\" on public.profiles for select to authenticated using (id=auth.uid());
drop policy if exists \"users update own profile\" on public.profiles;
create policy \"users update own profile\" on public.profiles for update to authenticated using (id=auth.uid()) with check (id=auth.uid());
grant select,update on public.profiles to authenticated;
alter table public.school_memberships enable row level security;
alter table public.edulink_records enable row level security;

drop policy if exists "members read own memberships" on public.school_memberships;
create policy "members read own memberships" on public.school_memberships
for select to authenticated using (user_id = auth.uid());

drop policy if exists "records read by authorised school role" on public.edulink_records;
create policy "records read by authorised school role" on public.edulink_records
for select to authenticated using (
  exists (
    select 1 from public.school_memberships m
    where m.user_id = auth.uid() and m.school_id = edulink_records.school_id and m.is_active
    and (
      m.role in ('system_admin','principal','deputy_principal','secretary')
      or (m.role = 'accountant' and edulink_records.collection in ('payments','students','schools','notifications'))
      or (m.role = 'teacher' and edulink_records.collection in ('students','assignments','assignmentSubmissions','chats','resources','calendar','notifications'))
      or (m.role = 'parent' and (
        (edulink_records.collection = 'students' and lower(coalesce(payload->>'parentEmail','')) = lower((select email from auth.users where id=auth.uid())))
        or (edulink_records.collection = 'applications' and lower(coalesce(payload->>'parentEmail','')) = lower((select email from auth.users where id=auth.uid())))
        or (edulink_records.collection = 'payments' and lower(coalesce(payload->>'parentEmail','')) = lower((select email from auth.users where id=auth.uid())))
        or edulink_records.collection in ('notifications','calendar','feedback','schools','websites')
      ))
      or (m.role = 'student' and (
        (edulink_records.collection = 'students' and (payload->>'userId') = auth.uid()::text)
        or edulink_records.collection in ('assignments','assignmentSubmissions','chats','resources','calendar','notifications','schools','websites')
      ))
    )
  )
);

drop policy if exists "records insert by authorised role" on public.edulink_records;
create policy "records insert by authorised role" on public.edulink_records
for insert to authenticated with check (
  exists (
    select 1 from public.school_memberships m
    where m.user_id=auth.uid() and m.school_id=edulink_records.school_id and m.is_active
    and (
      m.role in ('system_admin','principal','deputy_principal')
      or (m.role='secretary' and collection in ('applications','pendingUsers','notifications','calendar','students'))
      or (m.role='teacher' and collection in ('students','assignments','assignmentSubmissions','attendance','chats','resources'))
      or (m.role='accountant' and collection='payments')
      or (m.role='parent' and collection in ('applications','payments','feedback'))
      or (m.role='student' and collection in ('assignmentSubmissions','chats'))
    )
  )
);
drop policy if exists "records update by authorised role" on public.edulink_records;
create policy "records update by authorised role" on public.edulink_records
for update to authenticated using (
  exists (select 1 from public.school_memberships m where m.user_id=auth.uid() and m.school_id=edulink_records.school_id and m.is_active
    and (m.role in ('system_admin','principal','deputy_principal')
      or (m.role='secretary' and collection in ('applications','pendingUsers','notifications','calendar','students'))
      or (m.role='teacher' and collection in ('students','assignments','assignmentSubmissions','chats','resources'))
      or (m.role='accountant' and collection='payments')
      or (m.role='parent' and collection in ('applications','payments','feedback'))
      or (m.role='student' and collection in ('assignmentSubmissions','chats')))
  )
) with check (
  exists (select 1 from public.school_memberships m where m.user_id=auth.uid() and m.school_id=edulink_records.school_id and m.is_active
    and (m.role in ('system_admin','principal','deputy_principal')
      or (m.role='secretary' and collection in ('applications','pendingUsers','notifications','calendar','students'))
      or (m.role='teacher' and collection in ('students','assignments','assignmentSubmissions','chats','resources'))
      or (m.role='accountant' and collection='payments')
      or (m.role='parent' and collection in ('applications','payments','feedback'))
      or (m.role='student' and collection in ('assignmentSubmissions','chats')))
  )
);
drop policy if exists "records delete by leadership" on public.edulink_records;
create policy "records delete by leadership" on public.edulink_records
for delete to authenticated using (
  exists (select 1 from public.school_memberships m where m.user_id=auth.uid() and m.school_id=edulink_records.school_id and m.is_active
    and m.role in ('system_admin','principal','deputy_principal'))
);

grant select on public.school_memberships to authenticated;
grant select,insert,update,delete on public.edulink_records to authenticated;
