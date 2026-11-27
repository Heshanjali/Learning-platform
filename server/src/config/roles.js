export const ROLES = Object.freeze({
  STUDENT: 'student',
  INSTRUCTOR: 'instructor',
  ADMIN: 'admin',
});

export const ALL_ROLES = Object.freeze(Object.values(ROLES));

// Public self-signup only allows student or instructor accounts.
export const SIGNUP_ROLES = Object.freeze([ROLES.STUDENT, ROLES.INSTRUCTOR]);

export const USER_STATUS = Object.freeze({
  ACTIVE: 'active',
  SUSPENDED: 'suspended',
});

export const ALL_STATUSES = Object.freeze(Object.values(USER_STATUS));

/**
 * Canonical role-to-permission matrix shared across all platform modules.
 */
export const ROLE_PERMISSIONS = Object.freeze({
  [ROLES.STUDENT]: [
    'profile:manage',
    'catalog:browse',
    'course:enroll',
    'lesson:watch',
    'quiz:attempt',
  ],
  [ROLES.INSTRUCTOR]: [
    'profile:manage',
    'catalog:browse',
    'course:create',
    'course:edit_own',
    'media:upload',
    'quiz:create',
  ],
  [ROLES.ADMIN]: [
    'profile:manage',
    'admin:dashboard',
    'users:read',
    'users:create',
    'users:update',
    'users:delete',
    'roles:assign',
    'catalog:browse',
    'course:manage_all',
    'quiz:manage_all',
  ],
});

export const getPermissionsForRole = (role) => ROLE_PERMISSIONS[role] || [];
