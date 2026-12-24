import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL || 'https://bzyorddefmqwsyipqttu.supabase.co';
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'sb_publishable_PYGNKIrDUCE-GTZCr9MZBQ_R-QgtstV';

if (!url || !anonKey) {
  console.error('Supabase configuration is missing. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in the GitHub Actions repository variables.');
}

export const supabase = createClient(url, anonKey);
export function assertSupabaseConfigured(){ if(!supabase) throw new Error('Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to GitHub Actions repository variables.'); }

export const ROLE_TO_DB = {
  'System Admin': 'system_admin', 'Website Admin': 'website_admin',
  'Principal': 'principal', 'Deputy Principal': 'deputy_principal',
  'Teacher': 'teacher', 'Accountant': 'accountant', 'Secretary': 'secretary',
  'Parent': 'parent', 'Student': 'student'
};
export const DB_TO_ROLE = Object.fromEntries(Object.entries(ROLE_TO_DB).map(([a,b]) => [b,a]));

export async function loadAppIdentity(authUser, schoolId=null, requestedRole=null) {
  assertSupabaseConfigured();
  const [{ data: profile, error: profileError }, { data: memberships, error: membershipError }, { data: platformRole, error: platformError }] = await Promise.all([
    supabase.from('profiles').select('id,full_name,email,phone').eq('id', authUser.id).maybeSingle(),
    supabase.from('school_memberships').select('school_id,role,assigned_class,is_active').eq('user_id', authUser.id).eq('is_active', true),
    supabase.from('platform_roles').select('role,is_active').eq('user_id', authUser.id).eq('is_active', true).maybeSingle()
  ]);
  if (profileError) throw profileError;
  if (membershipError) throw membershipError;
  if (platformError && platformError.code !== '42P01') throw platformError;

  const name = profile?.full_name || authUser.user_metadata?.full_name || authUser.email || 'User';
  const email = authUser.email || profile?.email || '';
  const isPlatformAdmin = platformRole?.role === 'system_admin';
  const activeMemberships = memberships || [];
  const availableWorkspaces = activeMemberships
    .filter(m => DB_TO_ROLE[m.role])
    .map(m => ({ schoolId: m.school_id, role: DB_TO_ROLE[m.role], schoolName: m.school_id === 'S2' ? 'Bethel Pro Learning' : 'Ka-Shali Pro Learning', assignedClass: m.assigned_class || '' }));

  // Restore an ordinary user's first approved workspace on refresh. A global
  // System Admin still opens the platform workspace by default.
  if (!requestedRole) {
    if (isPlatformAdmin) requestedRole = 'System Admin';
    else if (availableWorkspaces.length) {
      requestedRole = availableWorkspaces[0].role;
      schoolId = schoolId || availableWorkspaces[0].schoolId;
    } else {
      throw new Error('This account has no approved school access yet. Please wait for an administrator to approve your registration.');
    }
  }

  // A platform administrator may also enter any separately approved school role.
  // The platform permission remains active and is returned on the school identity,
  // allowing the user to switch back without signing out.
  if (requestedRole === 'System Admin') {
    if (!isPlatformAdmin) throw new Error('This account does not have platform System Admin permission.');
    return { id: authUser.id, authUserId: authUser.id, email, name, role: 'System Admin', schoolId: null, schoolName: 'Pro Learning Platform', assignedClass: '', platformAdmin: true, availableWorkspaces };
  }

  const wantedRole = ROLE_TO_DB[requestedRole];
  if (!wantedRole || wantedRole === 'system_admin') throw new Error('Select a valid workspace role.');
  const membership = activeMemberships.find(m => (!schoolId || m.school_id === schoolId) && m.role === wantedRole);
  if (!membership) throw new Error('This account has no active permission for the selected school and role. Ask the authorised administrator to approve access.');
  const role = DB_TO_ROLE[membership.role];
  return { id: authUser.id, authUserId: authUser.id, email, name, role, schoolId: membership.school_id, schoolName: membership.school_id === 'S2' ? 'Bethel Pro Learning' : 'Ka-Shali Pro Learning', assignedClass: membership.assigned_class || '', platformAdmin: isPlatformAdmin, availableWorkspaces };
}
