# Pro Learning — one email, multiple school roles

This update keeps the existing Pro Learning website and Supabase Auth account model. An email address has one Supabase login, and that login can hold separate approved role memberships at Ka-Shali (`S1`) and Bethel (`S2`).

## What this update changes

- An existing user can open the normal registration page, choose **Already have an account? Sign in to request another role or school**, sign in with their current email/password, and request an additional school role.
- A Principal can request Principal access at the second school without creating another Auth user or losing the first school's Principal membership.
- The same account can also request Teacher, Accountant, Secretary, Deputy Principal, Student or Parent access at either school.
- Principal and Website Admin requests are routed to the global System Admin. Other staff/student requests are routed to school leadership. Parent access follows the existing immediate-parent-registration rule.
- Website Admin requests remain on the dedicated Website Admin registration URL; existing accounts can sign in there and request access without creating another login.
- Approved workspaces are loaded from `school_memberships`. Users with multiple approved workspaces get workspace-switch buttons, and ordinary users retain their workspace after refreshing the page.
- The update does not automatically grant System Admin privileges to any account.

## Supabase installation

1. Open the existing Supabase project and go to **SQL Editor**.
2. Create a **new query**. Do not delete the earlier migrations or tables.
3. Paste and run `PRO-LEARNING-MULTI-ROLE-ACCOUNTS.sql` (also included as `supabase/migrations/202612270001_multi_school_multi_role_accounts.sql`).
4. Confirm the query completes successfully.

The migration adds a secure authenticated RPC. It does not create duplicate `auth.users` records. It writes role requests using the signed-in user's `auth.uid()`; users cannot choose another user's ID or self-approve a request.

## Website deployment

1. Replace the repository contents with the contents of this ZIP, preserving `.github/workflows/build.yml`.
2. Commit and push to the branch used by GitHub Pages.
3. Wait for the GitHub Actions workflow to finish, then open the deployed website.

## How the Principal should request Bethel access

1. Open the public website registration page.
2. Choose **Principal** as the account type and select the Bethel school site (`S2`).
3. Select **Already have an account? Sign in to request another role or school**.
4. Enter the Principal's existing email and current password.
5. Submit. The request is linked to the existing account and sent to the System Admin for approval.
6. The System Admin approves the Bethel Principal request. The existing Ka-Shali Principal and Teacher memberships remain untouched.

If the same person also needs Teacher access at a school, submit a separate Teacher request for that school. Each school+role request is independently approved.

## Validation note

The SQL has not been run against the live Supabase project from this environment. Back up the project and run the migration in a new query. The JavaScript files should be checked with the included build workflow after deployment.
