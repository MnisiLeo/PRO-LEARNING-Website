-- Pro Learning: grant one existing account both platform System Admin and
-- school Principal permissions. This is additive: it preserves other memberships.
-- Target account: ninjasaint2@gmail.com; Principal school: Ka-Shali (S1).
-- Run as a NEW query in the Supabase SQL Editor (postgres/admin context).
begin;

do $$
declare
  v_user_id uuid;
begin
  select id into v_user_id
  from auth.users
  where lower(email) = lower('ninjasaint2@gmail.com')
  limit 1;

  if v_user_id is null then
    raise exception 'No Supabase Auth account found for ninjasaint2@gmail.com. No changes were made.';
  end if;

  -- Global platform role, separately stored from school memberships.
  insert into public.platform_roles (user_id, role, is_active)
  values (v_user_id, 'system_admin', true)
  on conflict (user_id) do update
    set role = excluded.role,
        is_active = true;

  -- Add a Principal membership without deleting any existing Parent or other role.
  insert into public.school_memberships (user_id, school_id, role, is_active)
  values (v_user_id, 'S1', 'principal', true)
  on conflict (user_id, school_id, role) do update
    set is_active = true;

  -- If a Principal request already exists, mark it approved for audit consistency.
  update public.account_requests
     set status = 'approved', reviewed_at = now()
   where user_id = v_user_id
     and school_id = 'S1'
     and requested_role = 'principal'
     and status = 'pending';
end $$;

notify pgrst, 'reload schema';
commit;
