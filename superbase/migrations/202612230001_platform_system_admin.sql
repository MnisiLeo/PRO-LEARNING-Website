-- One platform-wide System Admin identity, separate from school memberships.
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
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.platform_roles p
    where p.user_id = auth.uid() and p.role = 'system_admin' and p.is_active = true
  );
$$;
revoke all on function public.edulink_is_platform_admin() from public;
grant execute on function public.edulink_is_platform_admin() to authenticated;

-- Platform administrators can see and verify school registrations across the platform,
-- but cannot read learner, attendance, assessment, payment or parent records.
drop policy if exists "platform admin read school registry" on public.edulink_records;
create policy "platform admin read school registry" on public.edulink_records
for select to authenticated using (
  public.edulink_is_platform_admin() and collection in ('schools','pendingSchools')
);
drop policy if exists "platform admin insert school registry" on public.edulink_records;
create policy "platform admin insert school registry" on public.edulink_records
for insert to authenticated with check (
  public.edulink_is_platform_admin() and collection in ('schools','pendingSchools')
);
drop policy if exists "platform admin update school registry" on public.edulink_records;
create policy "platform admin update school registry" on public.edulink_records
for update to authenticated using (
  public.edulink_is_platform_admin() and collection in ('schools','pendingSchools')
) with check (
  public.edulink_is_platform_admin() and collection in ('schools','pendingSchools')
);
drop policy if exists "platform admin delete school registry" on public.edulink_records;
create policy "platform admin delete school registry" on public.edulink_records
for delete to authenticated using (
  public.edulink_is_platform_admin() and collection in ('schools','pendingSchools')
);

-- The supplied account is a single global administrator, not a member of either school.
insert into public.platform_roles(user_id, role, is_active)
values ('fae511d4-1dce-494f-9738-2a4cc49e7f5a', 'system_admin', true)
on conflict (user_id) do update set role = excluded.role, is_active = true;
delete from public.school_memberships
where user_id = 'fae511d4-1dce-494f-9738-2a4cc49e7f5a'
  and role = 'system_admin';
