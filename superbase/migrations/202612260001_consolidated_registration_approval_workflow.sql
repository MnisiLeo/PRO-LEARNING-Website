-- PRO LEARNING: consolidated registration and approval workflow repair.
-- Apply as a NEW Supabase SQL query. Existing school data is retained.
begin;

create extension if not exists pgcrypto;

create table if not exists public.account_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  school_id text not null,
  requested_role text not null check (requested_role in
    ('student','teacher','accountant','secretary','deputy_principal','principal','website_admin')),
  full_name text not null default '',
  email text not null,
  phone text,
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  created_at timestamptz not null default now(),
  reviewed_by uuid references auth.users(id),
  reviewed_at timestamptz,
  unique(user_id,school_id,requested_role)
);

create or replace function public.edulink_is_platform_admin()
returns boolean language sql stable security definer set search_path=public as $$
 select exists(select 1 from public.platform_roles p
   where p.user_id=auth.uid() and p.role='system_admin' and p.is_active=true);
$$;
revoke all on function public.edulink_is_platform_admin() from public,anon;
grant execute on function public.edulink_is_platform_admin() to authenticated;

alter table public.account_requests enable row level security;
revoke all on public.account_requests from anon,authenticated;
grant select on public.account_requests to authenticated;
drop policy if exists "account requests visible to authorised reviewers" on public.account_requests;
create policy "account requests visible to authorised reviewers"
on public.account_requests for select to authenticated
using (
 user_id=auth.uid()
 or public.edulink_is_platform_admin()
 or exists(select 1 from public.school_memberships m
   where m.user_id=auth.uid() and m.school_id=account_requests.school_id
     and m.is_active and m.role in ('principal','deputy_principal'))
);

-- Single authoritative trigger: create profile, role membership and approval request.
create or replace function public.edulink_on_auth_user_created()
returns trigger language plpgsql security definer set search_path=public,auth as $$
declare
 v_role text; v_school text; v_name text; v_phone text; v_active boolean;
begin
 v_role:=coalesce(new.raw_user_meta_data->>'role','parent');
 v_school:=coalesce(new.raw_user_meta_data->>'school_id','S1');
 v_name:=coalesce(new.raw_user_meta_data->>'full_name','');
 v_phone:=new.raw_user_meta_data->>'phone';

 if v_role not in ('parent','student','teacher','accountant','secretary','deputy_principal','principal','website_admin') then
   raise exception 'Unsupported account registration role.';
 end if;
 if v_school not in ('S1','S2') then raise exception 'Please select a valid school.'; end if;

 insert into public.profiles(id,full_name,email,phone)
 values(new.id,v_name,coalesce(new.email,''),v_phone)
 on conflict(id) do update set full_name=excluded.full_name,email=excluded.email,phone=excluded.phone;

 v_active:=(v_role='parent');
 insert into public.school_memberships(user_id,school_id,role,is_active)
 values(new.id,v_school,v_role,v_active)
 on conflict(user_id,school_id,role) do nothing;

 if v_role not in ('parent') then
   insert into public.account_requests(user_id,school_id,requested_role,full_name,email,phone)
   values(new.id,v_school,v_role,v_name,coalesce(new.email,''),v_phone)
   on conflict(user_id,school_id,requested_role) do nothing;
 end if;
 return new;
end $$;

-- Remove only the two duplicate profile-only signup triggers found in this project.
drop trigger if exists edulink_auth_user_profile on auth.users;
drop trigger if exists on_auth_user_created_profile on auth.users;
drop trigger if exists edulink_auth_user_registration on auth.users;
create trigger edulink_auth_user_registration after insert on auth.users
for each row execute function public.edulink_on_auth_user_created();

-- Backfill older Auth users whose metadata contains a supported role.
insert into public.profiles(id,full_name,email,phone)
select u.id,coalesce(u.raw_user_meta_data->>'full_name',''),coalesce(u.email,''),u.raw_user_meta_data->>'phone'
from auth.users u
where u.raw_user_meta_data->>'role' in ('parent','student','teacher','accountant','secretary','deputy_principal','principal','website_admin')
on conflict(id) do nothing;

insert into public.school_memberships(user_id,school_id,role,is_active)
select u.id,u.raw_user_meta_data->>'school_id',u.raw_user_meta_data->>'role',
       (u.raw_user_meta_data->>'role'='parent')
from auth.users u
where u.raw_user_meta_data->>'role' in ('parent','student','teacher','accountant','secretary','deputy_principal','principal','website_admin')
  and u.raw_user_meta_data->>'school_id' in ('S1','S2')
on conflict(user_id,school_id,role) do nothing;

insert into public.account_requests(user_id,school_id,requested_role,full_name,email,phone)
select u.id,u.raw_user_meta_data->>'school_id',u.raw_user_meta_data->>'role',
       coalesce(u.raw_user_meta_data->>'full_name',''),coalesce(u.email,''),u.raw_user_meta_data->>'phone'
from auth.users u
where u.raw_user_meta_data->>'role' in ('student','teacher','accountant','secretary','deputy_principal','principal','website_admin')
  and u.raw_user_meta_data->>'school_id' in ('S1','S2')
on conflict(user_id,school_id,requested_role) do nothing;

create or replace function public.edulink_list_account_requests()
returns setof public.account_requests
language sql stable security definer set search_path=public as $$
 select r.* from public.account_requests r
 where r.status='pending' and (
   (public.edulink_is_platform_admin() and r.requested_role in ('principal','website_admin'))
   or (r.requested_role not in ('principal','website_admin') and exists(
      select 1 from public.school_memberships m where m.user_id=auth.uid()
       and m.school_id=r.school_id and m.is_active and m.role in ('principal','deputy_principal')))
 ) order by r.created_at;
$$;

create or replace function public.edulink_review_account_request(p_request_id uuid,p_approve boolean)
returns void language plpgsql security definer set search_path=public as $$
declare r public.account_requests%rowtype;
begin
 if auth.uid() is null then raise exception 'Authentication required.'; end if;
 select * into r from public.account_requests where id=p_request_id for update;
 if not found or r.status<>'pending' then raise exception 'Request is not pending.'; end if;
 if r.requested_role in ('principal','website_admin') then
   if not public.edulink_is_platform_admin() then raise exception 'Only System Admin can approve this request.'; end if;
 else
   if not exists(select 1 from public.school_memberships m where m.user_id=auth.uid()
      and m.school_id=r.school_id and m.is_active and m.role in ('principal','deputy_principal')) then
     raise exception 'Only school leadership can approve this request.';
   end if;
 end if;
 update public.account_requests set status=case when p_approve then 'approved' else 'rejected' end,
   reviewed_by=auth.uid(),reviewed_at=now() where id=p_request_id;
 update public.school_memberships set is_active=p_approve
   where user_id=r.user_id and school_id=r.school_id and role=r.requested_role;
end $$;

revoke all on function public.edulink_list_account_requests() from public,anon;
grant execute on function public.edulink_list_account_requests() to authenticated;
revoke all on function public.edulink_review_account_request(uuid,boolean) from public,anon;
grant execute on function public.edulink_review_account_request(uuid,boolean) to authenticated;
notify pgrst,'reload schema';
commit;
