-- Pro Learning account registration and approval workflow.
-- Parents self-register and receive parent access immediately for applications.
-- Staff/student requests remain pending; Principal and Website Admin require System Admin approval.
begin;

create table if not exists public.account_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  school_id text not null,
  requested_role text not null check (requested_role in ('parent','student','teacher','accountant','secretary','deputy_principal','principal','website_admin')),
  full_name text not null default '',
  email text not null,
  phone text,
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  created_at timestamptz not null default now(),
  reviewed_by uuid references auth.users(id),
  reviewed_at timestamptz,
  unique(user_id, school_id, requested_role)
);
alter table public.account_requests enable row level security;
revoke all on public.account_requests from anon, authenticated;
grant select on public.account_requests to authenticated;
drop policy if exists "account requests visible to authorised reviewers" on public.account_requests;
create policy "account requests visible to authorised reviewers" on public.account_requests
for select to authenticated using (
  user_id = auth.uid() or public.edulink_is_platform_admin() or exists (
    select 1 from public.school_memberships m
    where m.user_id=auth.uid() and m.school_id=account_requests.school_id and m.is_active
      and m.role in ('principal','deputy_principal')
  )
);

create or replace function public.edulink_on_auth_user_created()
returns trigger language plpgsql security definer set search_path=public,auth as $$
declare v_role text; v_school text; v_name text; v_phone text; v_active boolean;
begin
  v_role := coalesce(new.raw_user_meta_data->>'role','parent');
  v_school := coalesce(new.raw_user_meta_data->>'school_id','S1');
  v_name := coalesce(new.raw_user_meta_data->>'full_name','');
  v_phone := new.raw_user_meta_data->>'phone';
  if v_role not in ('parent','student','teacher','accountant','secretary','deputy_principal','principal','website_admin') then v_role := 'parent'; end if;
  if v_school not in ('S1','S2') then v_school := 'S1'; end if;
  insert into public.profiles(id,full_name,email,phone) values(new.id,v_name,new.email,v_phone)
  on conflict(id) do update set full_name=excluded.full_name,email=excluded.email,phone=excluded.phone;
  v_active := (v_role='parent');
  insert into public.school_memberships(user_id,school_id,role,is_active)
  values(new.id,v_school,v_role,v_active)
  on conflict(user_id,school_id,role) do update set is_active=excluded.is_active;
  if v_role <> 'parent' then
    insert into public.account_requests(user_id,school_id,requested_role,full_name,email,phone)
    values(new.id,v_school,v_role,v_name,new.email,v_phone)
    on conflict(user_id,school_id,requested_role) do nothing;
  end if;
  return new;
end $$;
drop trigger if exists edulink_auth_user_registration on auth.users;
create trigger edulink_auth_user_registration after insert on auth.users
for each row execute function public.edulink_on_auth_user_created();

create or replace function public.edulink_review_account_request(p_request_id uuid,p_approve boolean)
returns void language plpgsql security definer set search_path=public as $$
declare r public.account_requests%rowtype; v_platform boolean;
begin
  select * into r from public.account_requests where id=p_request_id for update;
  if not found or r.status <> 'pending' then raise exception 'This account request is no longer pending.'; end if;
  v_platform := public.edulink_is_platform_admin();
  if r.requested_role in ('principal','website_admin') then
    if not v_platform then raise exception 'Only the System Admin may approve Principals and Website Admins.'; end if;
  else
    if not exists(select 1 from public.school_memberships m where m.user_id=auth.uid() and m.school_id=r.school_id and m.is_active and m.role in ('principal','deputy_principal')) then
      raise exception 'Only school leadership may approve this account.';
    end if;
  end if;
  update public.account_requests set status=case when p_approve then 'approved' else 'rejected' end,reviewed_by=auth.uid(),reviewed_at=now() where id=p_request_id;
  update public.school_memberships set is_active=p_approve where user_id=r.user_id and school_id=r.school_id and role=r.requested_role;
end $$;
revoke all on function public.edulink_review_account_request(uuid,boolean) from public,anon;
grant execute on function public.edulink_review_account_request(uuid,boolean) to authenticated;

create or replace function public.edulink_list_account_requests()
returns setof public.account_requests language sql stable security definer set search_path=public as $$
  select * from public.account_requests r where r.status='pending' and (
    (public.edulink_is_platform_admin() and r.requested_role in ('principal','website_admin'))
    or (r.requested_role not in ('principal','website_admin') and exists(select 1 from public.school_memberships m where m.user_id=auth.uid() and m.school_id=r.school_id and m.is_active and m.role in ('principal','deputy_principal')))
  ) order by r.created_at asc;
$$;
revoke all on function public.edulink_list_account_requests() from public,anon;
grant execute on function public.edulink_list_account_requests() to authenticated;
commit;

-- Replace the parent record policies that previously attempted to read auth.users directly.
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
        (collection in ('students','applications','payments') and lower(coalesce(payload->>'parentEmail','')) = lower((auth.jwt() ->> 'email')))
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
      or (m.role = 'parent' and collection in ('applications','feedback') and lower(coalesce(payload->>'parentEmail','')) = lower((auth.jwt() ->> 'email')))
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
      or (m.role = 'parent' and collection in ('applications','feedback') and lower(coalesce(payload->>'parentEmail','')) = lower((auth.jwt() ->> 'email')))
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
      or (m.role = 'parent' and collection in ('applications','feedback') and lower(coalesce(payload->>'parentEmail','')) = lower((auth.jwt() ->> 'email')))
      or (m.role = 'student' and collection in ('assignmentSubmissions','chats'))
    )
));

