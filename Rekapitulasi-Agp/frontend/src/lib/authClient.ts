import { supabase } from './supabase';
import { resolveEffectiveRole, getDefaultRoleFullName, type EffectiveRole } from './role';

export interface AuthClientUser {
  id: string;
  email?: string | null;
  user_metadata?: {
    role?: string;
    username?: string;
    full_name?: string;
  };
}

export interface ResolvedProfile {
  username: string;
  full_name: string;
  role: EffectiveRole;
}

/**
 * Returns the active Supabase user, falling back to `agp_dev_user` in localStorage when offline/dev.
 */
export async function getClientAuthUser(): Promise<AuthClientUser | null> {
  const { data } = await supabase.auth.getSession();
  let currentUser: AuthClientUser | null = (data?.session?.user as AuthClientUser | undefined) ?? null;

  if (!currentUser && typeof window !== 'undefined') {
    const savedDevUser = localStorage.getItem('agp_dev_user');
    if (savedDevUser) {
      try {
        currentUser = JSON.parse(savedDevUser) as AuthClientUser;
      } catch {
        currentUser = null;
      }
    }
  }

  return currentUser;
}

/**
 * Resolves username, display name, and effective RBAC role for a Supabase user.
 */
export async function resolveUserProfile(user: AuthClientUser): Promise<ResolvedProfile> {
  const { data: profData } = await supabase
    .from('profiles')
    .select('username, full_name, role')
    .eq('id', user.id)
    .maybeSingle();

  const metaRole = user.user_metadata?.role;
  const dbRole = profData?.role;
  const username = String(
    profData?.username ||
      user.user_metadata?.username ||
      user.email?.split('@')[0] ||
      'operator'
  ).toLowerCase();

  const role = resolveEffectiveRole({
    dbRole,
    metaRole,
    username,
    email: user.email,
  });

  const full_name =
    profData?.full_name || user.user_metadata?.full_name || getDefaultRoleFullName(role);

  return { username, full_name, role };
}
