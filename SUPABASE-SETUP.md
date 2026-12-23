# Supabase setup for EduLink

This project now uses Supabase Auth for sign-in and `edulink_records` as the cloud record store, with an IndexedDB snapshot for offline read access.

## Required one-time setup

1. In Supabase, open SQL Editor and run `supabase/migrations/202612200001_edulink_core.sql`.
2. Confirm the project URL is `https://bzyorddefmqwsyipqttu.supabase.co` and configure the publishable key as `VITE_SUPABASE_ANON_KEY` in GitHub Actions repository variables. The supplied publishable key is included as a frontend fallback; never put a service-role or secret key in the website.
3. Create users through Supabase Auth. For each approved user, an authorised administrator must create an active `school_memberships` row with the correct `user_id`, `school_id` (`S1` or `S2`) and role. Do not allow users to self-assign privileged roles.
4. Create the matching `profiles` row for each user with their name and email. The sign-in flow reads this profile and membership.
5. Run a full test with separate accounts for each role before entering real learner information.

## Current implementation boundary

The portal's shared school collections are loaded from `edulink_records`; localStorage is no longer used as the main school-data persistence layer. IndexedDB keeps an offline snapshot. The current sync routine performs idempotent upserts, but it is not a conflict-aware per-record operation queue and it does not yet implement full private-file upload/download. The current RLS policies are a baseline and require a security review, especially for teacher class/subject assignment enforcement and parent/student row-level ownership. Do not use this build with real student data until those checks and the role-by-role acceptance tests are completed.
\n\n## Required migration order (updated)\n\nRun every SQL migration in `supabase/migrations/` in filename order, including `202612200001_edulink_core.sql` and `202612210001_profiles_storage_sync.sql`. The second migration creates the `profiles` table expected by the authentication identity loader, backfills existing Auth users, provisions the private `edulink-private` Storage bucket, and creates sync metadata and storage policies.\n\nSet `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in the deployment environment. The publishable key is intended for browser use; never put a service-role or secret key in the website. Create an active `school_memberships` row for each approved user before expecting school portal access. The `school_id` must match the school's ID used by the application.\n\n## Verification limitation\n\nThe repository changes have not been tested against your live Supabase project. RLS policies are a baseline and must be validated with separate test accounts for every role and school before production use. The offline queue retries a queued school snapshot when connectivity returns; it is not a field-level merge engine, and simultaneous edits can still overwrite one another. Review and tighten record-level parent/teacher access before storing real learner data.\n

## Important account provisioning

Authentication accounts and school permissions are separate. After a user is created in Supabase Authentication, a trusted administrator must add an active `school_memberships` row for the correct user UUID, school ID and role. Do not allow a public signup form to assign its own role. Use the SQL Editor with a trusted administrator account to provision memberships. The app will reject sign-ins without an active matching membership.

The security migration narrows the System Admin role to school-registration/administrative records and enables the Website Admin CMS role. Parent/teacher/student data is still stored in a JSON record layer; nested child/class ownership needs a future normalized schema and independent adversarial testing before production use. Do not put real learner records in this deployment until those controls have been independently tested.

## Deployment verification still required

The source project must be built in a network-enabled environment (`npm install` followed by `npm run build`), and the migrations must be executed against the target Supabase project. Then test each role with separate accounts, including cross-school access, parent-to-child boundaries, teacher class boundaries, uploads, and offline resync. The archive is an integration revision, not a claim of production certification.


## Administrator accounts and password recovery

System Admin and Website Admin are separate Supabase Auth accounts/roles. Create or invite each administrator account in Supabase Authentication, then assign its role using trusted SQL; never allow public self-registration to grant an administrator role. The platform System Admin is assigned in `public.platform_roles`. Website Admin is assigned as an active `website_admin` row in `public.school_memberships` for each school it may manage. Each account sets its own password through the Supabase invite or the Forgot password link on its corresponding login screen. Password recovery now returns to a dedicated new-password screen, then sends the user back to the matching admin login.

In Supabase Authentication → URL Configuration, add the deployed GitHub Pages origin and the deployed app URL to Redirect URLs (for example `https://mnisileo.github.io/EswatiniEdulink2/**`). Do not use the service-role key in the website.
