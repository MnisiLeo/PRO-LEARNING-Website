-- Pro Learning: repair System Admin pending-account request listing
-- Run this as a NEW query in Supabase SQL Editor.
-- The frontend calls supabase.rpc('edulink_list_account_requests') with NO arguments.

begin;

create or replace function public.edulink_list_account_requests()
returns setof public.account_requests
language sql
stable
security definer
set search_path = public
as $function$
  select r.*
  from public.account_requests as r
  where r.status = 'pending'
    and (
      (
        public.edulink_is_platform_admin()
        and r.requested_role in ('principal', 'website_admin')
      )
      or
      (
        r.requested_role not in ('principal', 'website_admin')
        and exists (
          select 1
          from public.school_memberships as m
          where m.user_id = auth.uid()
            and m.school_id = r.school_id
            and m.is_active = true
            and m.role in ('principal', 'deputy_principal')
        )
      )
    )
  order by r.created_at asc;
$function$;

revoke all on function public.edulink_list_account_requests() from public, anon;
grant execute on function public.edulink_list_account_requests() to authenticated;

-- Tell Supabase/PostgREST to refresh its function signature cache.
notify pgrst, 'reload schema';

commit;
