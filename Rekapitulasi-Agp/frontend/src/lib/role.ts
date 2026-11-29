export type EffectiveRole = 'SUPER_ADMIN' | 'ADMIN' | 'OPERATOR_REKAP' | 'REVIEWER';

interface RoleSourceInput {
  dbRole?: string | null;
  metaRole?: string | null;
  username?: string | null;
  email?: string | null;
}

export function resolveEffectiveRole({
  dbRole,
  metaRole,
  username,
  email,
}: RoleSourceInput): EffectiveRole {
  const normDb = String(dbRole || '').toUpperCase();
  const normMeta = String(metaRole || '').toUpperCase();
  const normUname = String(username || '').toLowerCase();
  const normEmail = String(email || '').toLowerCase();

  if (
    normDb === 'REVIEWER' ||
    normMeta === 'REVIEWER' ||
    normUname === 'reviewer' ||
    normUname.startsWith('reviewer') ||
    normEmail.startsWith('reviewer@')
  ) {
    return 'REVIEWER';
  }

  if (
    normUname === 'superadmin' ||
    normUname === 'grandmaster' ||
    normDb === 'GRAND_MASTER' ||
    normDb === 'SUPER_ADMIN' ||
    normMeta === 'SUPER_ADMIN' ||
    normMeta === 'GRAND_MASTER' ||
    normEmail.includes('grandmaster') ||
    normEmail.includes('superadmin')
  ) {
    return 'SUPER_ADMIN';
  }

  if (
    normUname === 'admin' ||
    normUname.includes('admin') ||
    normDb === 'ADMIN' ||
    normMeta === 'ADMIN' ||
    normEmail.includes('admin')
  ) {
    return 'ADMIN';
  }

  return 'OPERATOR_REKAP';
}

export function isReadOnlyRole(role?: string | null): boolean {
  return String(role || '').toUpperCase() === 'REVIEWER';
}

export function getDefaultRoleFullName(role: EffectiveRole): string {
  switch (role) {
    case 'SUPER_ADMIN':
      return 'Sekretaris Utama AGP (Super Admin)';
    case 'ADMIN':
      return 'Pengelola Master Data (Admin)';
    case 'REVIEWER':
      return 'Reviewer Penilai (Read-Only)';
    default:
      return 'Operator Entri Nilai (PJ Rekap)';
  }
}
