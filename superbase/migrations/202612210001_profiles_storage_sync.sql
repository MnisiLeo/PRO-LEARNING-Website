-- Compatibility, profile provisioning, private documents and sync metadata.
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  email text,
  phone text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.profiles enable row level security;
drop policy if exists "profile owner read" on public.profiles;
create policy "profile owner read" on public.profiles for select to authenticated using (id=auth.uid());
drop policy if exists "profile owner update" on public.profiles;
create policy "profile owner update" on public.profiles for update to authenticated using (id=auth.uid()) with check (id=auth.uid());
grant select,update on public.profiles to authenticated;

create or replace function public.edulink_profile_on_signup()
returns trigger language plpgsql security definer set search_path=public as $$
begin
  insert into public.profiles(id,full_name,email)
  values(new.id, coalesce(new.raw_user_meta_data->>'full_name',''), new.email)
  on conflict(id) do update set email=excluded.email;
  return new;
end $$;
drop trigger if exists edulink_auth_user_profile on auth.users;
create trigger edulink_auth_user_profile after insert on auth.users
for each row execute procedure public.edulink_profile_on_signup();

create table if not exists public.edulink_sync_events (
 id uuid primary key default gen_random_uuid(),
 school_id text not null,
 user_id uuid not null default auth.uid() references auth.users(id),
 event_key text not null,
 collection text not null,
 record_id text not null,
 operation text not null check(operation in ('upsert','delete')),
 created_at timestamptz not null default now(),
 unique(user_id,event_key)
);
alter table public.edulink_sync_events enable row level security;
drop policy if exists "sync events owner" on public.edulink_sync_events;
create policy "sync events owner" on public.edulink_sync_events
for all to authenticated using (user_id=auth.uid()) with check (user_id=auth.uid());
grant select,insert,update,delete on public.edulink_sync_events to authenticated;

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('edulink-private','edulink-private',false,15728640,
 array['application/pdf','image/jpeg','image/png','image/webp','application/msword','application/vnd.openxmlformats-officedocument.wordprocessingml.document'])
on conflict(id) do update set public=false;

drop policy if exists "school members read private files" on storage.objects;
create policy "school members read private files" on storage.objects for select to authenticated using (
 bucket_id='edulink-private' and exists (
  select 1 from public.school_memberships m
  where m.user_id=auth.uid() and m.is_active
  and split_part(name,'/',1)=m.school_id
 )
);
drop policy if exists "school members upload private files" on storage.objects;
create policy "school members upload private files" on storage.objects for insert to authenticated with check (
 bucket_id='edulink-private' and exists (
  select 1 from public.school_memberships m
  where m.user_id=auth.uid() and m.is_active
  and split_part(name,'/',1)=m.school_id
  and m.role in ('principal','deputy_principal','secretary','teacher','accountant','parent','student')
 )
);
drop policy if exists "school leadership manage private files" on storage.objects;
create policy "school leadership manage private files" on storage.objects for delete to authenticated using (
 bucket_id='edulink-private' and exists (
  select 1 from public.school_memberships m
  where m.user_id=auth.uid() and m.is_active
  and split_part(name,'/',1)=m.school_id
  and m.role in ('principal','deputy_principal')
 )
);
