PRO LEARNING — DUAL ROLE WORKSPACE UPDATE

SOURCE PROJECT
This update is based on the uploaded ProLearning_Full_Registration_Approval_Workflow.zip.
It preserves the existing project and adds dual-role workspace switching.

WHAT CHANGED
- A user with an active platform_roles.system_admin assignment can also enter any separately active school_memberships role.
- Active school roles are returned as available workspaces.
- The authenticated application header displays workspace-switch buttons for those roles.
- Switching workspaces rechecks the current Supabase session and reloads the identity from Supabase; it does not rely on browser-stored role claims.
- A Principal membership is additive and does not remove any existing Parent or other school membership.

DATABASE MIGRATION
Run supabase/migrations/202612240002_dual_role_system_admin_principal.sql in Supabase SQL Editor as a new query.

The migration is intentionally targeted to ninjasaint2@gmail.com and grants:
- global System Admin in public.platform_roles
- Principal at Ka-Shali (S1) in public.school_memberships

It requires that this email already exists in auth.users and that the existing platform_roles, school_memberships and account_requests tables have been installed by the earlier project migrations. It aborts if the Auth account is not found. It does not delete other memberships.

DEPLOYMENT
Replace the repository contents with the contents of this ZIP, preserving the .github/workflows/build.yml path. Commit to the configured deployment branch and check GitHub Actions.

VALIDATION LIMITS
The JavaScript Supabase module passed Node syntax checking. A full Vite build was not completed because npm dependency installation timed out in this environment. The SQL has not been executed against the live Supabase project. Back up the project and review the SQL target account before running it.

## IMPORTANT — superseded by the multi-role account update

For additional school roles on an existing email account, use `PRO-LEARNING-MULTI-ROLE-ACCOUNTS.sql` and follow `MULTI-ROLE-ACCOUNT-INSTALLATION.md`.

The earlier targeted SQL migration in `supabase/migrations/202612240002_dual_role_system_admin_principal.sql` was written for a separate, specific System Admin + Principal setup. Do not run it to solve ordinary multi-school/multi-role registration. It grants a global System Admin role to the named account and is not needed for a Principal who simply needs Principal access at both schools and Teacher access.
