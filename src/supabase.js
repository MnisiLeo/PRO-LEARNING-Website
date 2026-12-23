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
  if (platformRole?.role === 'system_admin') {
    if (requestedRole && requestedRole !== 'System Admin') throw new Error('This account is registered as a platform System Admin. Select System Admin login.');
    return { id: authUser.id, authUserId: authUser.id, email, name, role: 'System Admin', schoolId: null, schoolName: 'Pro Learning Platform', assignedClass: '', platformAdmin: true };
  }
  if (requestedRole === 'System Admin') throw new Error('This account does not have platform System Admin permission.');
  const rows = memberships || [];
  const membership = rows.find(m => (!schoolId || m.school_id === schoolId) && (!requestedRole || m.role === ROLE_TO_DB[requestedRole]));
  if (!membership) throw new Error('This account has no active permission for the selected school and role. Ask the school administrator to approve access.');
  const role = DB_TO_ROLE[membership.role];
  if (!role) throw new Error('The account has an unsupported role.');
  const schoolName = membership.school_id === 'S2' ? 'Bethel Pro Learning' : 'Ka-Shali Pro Learning';
  return { id: authUser.id, authUserId: authUser.id, email, name, role, schoolId: membership.school_id, schoolName, assignedClass: membership.assigned_class || '' };
}
