import { usePage } from '@inertiajs/react';

interface AuthUser {
  id: number;
  name: string;
  email: string;
  roles?: string[];
  permissions?: string[];
}

export function useRole() {
  const { auth } = usePage<{ auth?: { user?: AuthUser | null } }>().props;
  const roles = auth?.user?.roles ?? [];
  const permissions = auth?.user?.permissions ?? [];

  const hasRole = (...allowed: string[]): boolean => {
    if (roles.includes('system_admin') || roles.includes('project_coordinator')) {
      return true;
    }
    return allowed.some((r) => roles.includes(r));
  };

  const hasExactRole = (...allowed: string[]): boolean => {
    return allowed.some((r) => roles.includes(r));
  };

  const can = (permission: string): boolean => {
    if (roles.includes('system_admin')) return true;
    return permissions.includes(permission);
  };

  return {
    user: auth?.user ?? null,
    roles,
    permissions,
    hasRole,
    hasExactRole,
    can,
    primaryRole: roles[0] ?? 'authenticated_user',
  };
}
