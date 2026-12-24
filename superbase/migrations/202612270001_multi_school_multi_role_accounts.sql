-- PRO LEARNING: allow one authenticated account to request additional roles
-- and memberships at either school without creating another auth.users row.
-- This is additive: existing memberships and approved roles are preserved.
begin;

create or replace function public.edulink_request_additional_role(
  p_school_id text,
  p_requested_role text,
  p_full_name text default null,
  p_phone text default null
)
returns uuid
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_user_id uuid := auth.uid();
  v_email text;
  v_name text;
  v_phone text;
  v_request_id uuid;
begin
  if v_user_id is null then
    raise exception 'Please sign in before requesting another role.';
  end if;

  if p_school_id not in ('S1','S2') then
    raise exception 'Please select a valid Pro Learning school.';
  end if;

  if p_requested_role not in (
    'parent','student','teacher','accountant','secretary',
    'deputy_principal','principal','website_admin'
  ) then
    raise exception 'That role cannot be requested through this process.';
  end if;

  select u.email into v_email from auth.users u where u.id = v_user_id;
  if v_email is null then
    raise exception 'Your authenticated account could not be verified.';
  end if;

  select nullif(trim(coalesce(p_full_name,'')), '') into v_name;
  if v_name is null then
    select nullif(trim(coalesce(pr.full_name,'')), '') into v_name
    from public.profiles pr where pr.id = v_user_id;
  end if;
  v_name := coalesce(v_name, split_part(v_email,'@',1));
  v_phone := nullif(trim(coalesce(p_phone,'')), '');

  -- Parent access is immediate by the established parent-registration rule.
  -- Every other role, including Website Admin, requires the appropriate approval.
  if exists (
    select 1 from public.school_memberships m
    where m.user_id=v_user_id and m.school_id=p_school_id
      and m.role=p_requested_role and m.is_active=true
  ) then
    raise exception 'This account already has active % access at this school.', replace(p_requested_role,'_',' ');
  end if;

  if p_requested_role = 'parent' then
    insert into public.school_memberships(user_id,school_id,role,is_active)
    values(v_user_id,p_school_id,'parent',true)
    on conflict(user_id,school_id,role) do update set is_active=true;
    return null;
  end if;

  if exists (
    select 1 from public.account_requests r
    where r.user_id=v_user_id and r.school_id=p_school_id
      and r.requested_role=p_requested_role and r.status='pending'
  ) then
    raise exception 'A request for this role at this school is already awaiting approval.';
  end if;

  -- Create an inactive membership placeholder. Approval activates only this
  -- exact school+role row; no other school or role is changed.
  insert into public.school_memberships(user_id,school_id,role,is_active)
  values(v_user_id,p_school_id,p_requested_role,false)
  on conflict(user_id,school_id,role) do update set is_active=false;

  insert into public.account_requests(
    user_id,school_id,requested_role,full_name,email,phone,status,created_at,reviewed_by,reviewed_at
  ) values (
    v_user_id,p_school_id,p_requested_role,v_name,v_email,v_phone,'pending',now(),null,null
  )
  on conflict(user_id,school_id,requested_role) do update
    set full_name=excluded.full_name,
        email=excluded.email,
        phone=excluded.phone,
        status='pending',
        created_at=now(),
        reviewed_by=null,
        reviewed_at=null
  returning id into v_request_id;

  return v_request_id;
end;
$$;

revoke all on function public.edulink_request_additional_role(text,text,text,text) from public, anon;
grant execute on function public.edulink_request_additional_role(text,text,text,text) to authenticated;

-- Keep account requests readable only by the requester and the authorised
-- approvers. Writes are performed by the SECURITY DEFINER function above.
alter table public.account_requests enable row level security;
revoke insert, update, delete on public.account_requests from anon, authenticated;
grant select on public.account_requests to authenticated;
drop policy if exists "account requests visible to authorised reviewers" on public.account_requests;
create policy "account requests visible to authorised reviewers"
on public.account_requests for select to authenticated
using (
  user_id=auth.uid()
  or public.edulink_is_platform_admin()
  or exists (
    select 1 from public.school_memberships m
    where m.user_id=auth.uid()
      and m.school_id=account_requests.school_id
      and m.is_active=true
      and m.role in ('principal','deputy_principal')
  )
);

-- Principal and Website Admin requests go to the global System Admin.
-- All other staff/student requests go to school leadership.
create or replace function public.edulink_list_account_requests()
returns setof public.account_requests
language sql
stable
security definer
set search_path=public
as $$
  select r.*
  from public.account_requests r
  where r.status='pending'
    and (
      (public.edulink_is_platform_admin() and r.requested_role in ('principal','website_admin'))
      or
      (r.requested_role not in ('principal','website_admin') and exists (
        select 1 from public.school_memberships m
        where m.user_id=auth.uid() and m.school_id=r.school_id
          and m.is_active=true and m.role in ('principal','deputy_principal')
      ))
    )
  order by r.created_at asc;
$$;
revoke all on function public.edulink_list_account_requests() from public, anon;
grant execute on function public.edulink_list_account_requests() to authenticated;

notify pgrst, 'reload schema';
commit;
