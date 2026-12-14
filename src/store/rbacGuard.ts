import type { ErpLmsStore, NavTabId, UserRole } from '../types/erp';

export const ROLE_ALLOWED_TABS: Record<UserRole, NavTabId[]> = {
  Admin: [
    'dashboard',
    'live-classes',
    'video-lectures',
    'study-materials',
    'students',
    'users-roles',
    'settings',
    'backup-restore',
    'notifications',
    'profile',
  ],
  Student: [
    'dashboard',
    'live-classes',
    'video-lectures',
    'study-materials',
    'notifications',
    'profile',
  ],
};

export function canAccessTab(role: UserRole, tab: NavTabId): boolean {
  return ROLE_ALLOWED_TABS[role].includes(tab);
}

export type ProtectedAction =
  | 'manage_users'
  | 'manage_settings'
  | 'manage_backup';

const ACTION_ROLES: Record<ProtectedAction, UserRole[]> = {
  manage_users: ['Admin'],
  manage_settings: ['Admin'],
  manage_backup: ['Admin'],
};

export function hasActionPermission(role: UserRole, action: ProtectedAction): boolean {
  return ACTION_ROLES[action].includes(role);
}

export function assertActionPermission(role: UserRole, action: ProtectedAction): void {
  if (!hasActionPermission(role, action)) {
    throw new Error(`403 Forbidden: Role "${role}" does not have permission for "${action}".`);
  }
}

export function parseHashTab(): NavTabId {
  if (typeof window === 'undefined') return 'dashboard';
  const raw = window.location.hash.replace(/^#\/?/, '').trim();
  if (!raw) return 'dashboard';
  return raw as NavTabId;
}

export function setHashTab(tab: NavTabId): void {
  if (typeof window === 'undefined') return;
  const target = `#/${tab}`;
  if (window.location.hash !== target) {
    window.history.replaceState(null, '', target);
  }
}

export function getScopedStoreView(store: ErpLmsStore): ErpLmsStore {
  return store;
}
