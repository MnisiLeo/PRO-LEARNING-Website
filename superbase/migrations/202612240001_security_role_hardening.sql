-- Pro Learning security hardening (additive migration; run after existing migrations).
-- Does not create passwords or grant anyone a new role. Auth passwords remain in Supabase Auth.

-- Platform roles are managed only by trusted SQL/service-role administration.
create table if not exists public.platform_roles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null check (role in ('system_admin')),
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
returns boolean language sql stable security definer set search_path = public, pg_temp
as $$ select exists (
  select 1 from public.platform_roles p
  where p.user_id = auth.uid() and p.role = 'system_admin' and p.is_active = true
); $$;
revoke all on function public.edulink_is_platform_admin() from public, anon;
grant execute on function public.edulink_is_platform_admin() to authenticated;

-- Keep the known platform administrator active. No school membership is needed.
insert into public.platform_roles(user_id, role, is_active)
values ('fae511d4-1dce-494f-9738-2a4cc49e7f5a', 'system_admin', true)
on conflict (user_id) do update set role = excluded.role, is_active = true;

-- Explicit platform-wide school registry permissions only. These policies do not grant
-- access to learner, attendance, assessment, messaging or finance collections.
drop policy if exists "platform admin read school registry" on public.edulink_records;
create policy "platform admin read school registry" on public.edulink_records
for select to authenticated using (public.edulink_is_platform_admin() and collection in ('schools','pendingSchools'));
drop policy if exists "platform admin insert school registry" on public.edulink_records;
create policy "platform admin insert school registry" on public.edulink_records
for insert to authenticated with check (public.edulink_is_platform_admin() and collection in ('schools','pendingSchools'));
drop policy if exists "platform admin update school registry" on public.edulink_records;
create policy "platform admin update school registry" on public.edulink_records
for update to authenticated using (public.edulink_is_platform_admin() and collection in ('schools','pendingSchools'))
with check (public.edulink_is_platform_admin() and collection in ('schools','pendingSchools'));
drop policy if exists "platform admin delete school registry" on public.edulink_records;
create policy "platform admin delete school registry" on public.edulink_records
for delete to authenticated using (public.edulink_is_platform_admin() and collection in ('schools','pendingSchools'));

-- Memberships are provisioned by a trusted administrator only; clients cannot self-assign roles.
revoke insert, update, delete on public.school_memberships from anon, authenticated;
grant select on public.school_memberships to authenticated;

-- Website Admin is school-scoped. The existing school_memberships RLS policies must
-- continue to require an active membership matching the record's school_id and role.
-- Never add a broad website_admin policy without a school_id equality check.

-- Audit table: only school leadership can read audit rows for their own school.
-- Remove any prior global system_admin membership-based audit policy.
drop policy if exists "school leadership read audit" on public.edulink_audit_log;
create policy "school leadership read audit" on public.edulink_audit_log
for select to authenticated using (
  exists (select 1 from public.school_memberships m
    where m.user_id = auth.uid() and m.school_id = edulink_audit_log.school_id
      and m.is_active = true and m.role in ('principal','deputy_principal'))
);

-- Ensure platform roles cannot be changed through client-side table writes.
comment on table public.platform_roles is 'Trusted platform roles. Assignments must be made by trusted database administration; never expose role mutation to clients.';
